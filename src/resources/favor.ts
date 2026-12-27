import type { MerchantIdentity } from '../auth/merchant.js'
import { validAppId } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import type { FavorCoupon, FavorStock, FavorStockCreateParams } from '../generated/models.js'
import { validMarketingImage } from './marketing.js'
import { matchesIdentity } from './identity.js'

function validId(value: unknown) {
  return (
    typeof value === 'string' &&
    value !== '.' &&
    value !== '..' &&
    !/[\s/\\\p{Cc}\p{Cs}]/u.test(value)
  )
}

function validateStock(operation: string, request: FavorStockCreateParams) {
  const { stock_name, pattern_info: pattern, stock_use_rule: stock, coupon_use_rule: use } = request
  if (/[_,;|]/.test(stock_name) || (stock_name.match(/\p{Script=Han}/gu)?.length ?? 0) > 9)
    throw new RequestValidationError(operation, 'stock_name')
  // 创建窗口由平台按受理时刻判断。客户端只按绝对时间核对先后顺序和有效期。
  const duration = Date.parse(request.available_end_time) - Date.parse(request.available_begin_time)
  if (duration <= 0 || duration > 90 * 86_400_000)
    throw new RequestValidationError(operation, 'available_end_time')
  if (stock.max_coupons < 5 || stock.max_coupons > 10_000_000)
    throw new RequestValidationError(operation, 'stock_use_rule.max_coupons')
  if (stock.max_amount !== stock.max_coupons * use.fixed_normal_coupon.coupon_amount)
    throw new RequestValidationError(operation, 'stock_use_rule.max_amount', 'invalid_combination')
  if (stock.max_amount_by_day !== undefined && stock.max_amount_by_day > stock.max_amount)
    throw new RequestValidationError(operation, 'stock_use_rule.max_amount_by_day')
  if (stock.max_coupons_per_user > Math.min(60, stock.max_coupons))
    throw new RequestValidationError(operation, 'stock_use_rule.max_coupons_per_user')
  if (use.available_merchants.length > 50 || use.available_merchants.some((id) => id.length > 20))
    throw new RequestValidationError(operation, 'coupon_use_rule.available_merchants')
  if (use.available_items && use.available_items.length > 50)
    throw new RequestValidationError(operation, 'coupon_use_rule.available_items')
  if (
    use.goods_tag &&
    (use.goods_tag.length > 50 || use.goods_tag.some((tag) => !/^[A-Za-z0-9_]+$/.test(tag)))
  )
    throw new RequestValidationError(operation, 'coupon_use_rule.goods_tag')
  const bins = use.limit_card?.bin
  if (bins && (bins.length > 10 || bins.some((id) => !/^\d{6,9}$/.test(id))))
    throw new RequestValidationError(operation, 'coupon_use_rule.limit_card.bin')
  if (pattern) {
    if (pattern.merchant_name && Buffer.byteLength(pattern.merchant_name) > 36)
      throw new RequestValidationError(operation, 'pattern_info.merchant_name')
    for (const field of ['merchant_logo', 'coupon_image'] as const)
      if (pattern[field] && !validMarketingImage(pattern[field]))
        throw new RequestValidationError(operation, 'pattern_info.' + field)
    if (pattern.jump_target === 'MINI_PROGRAM' && !/^[\w-]+$/.test(pattern.mini_program_appid))
      throw new RequestValidationError(operation, 'pattern_info.mini_program_appid')
  }
}

export function validateFavor(operation: string, values: Record<string, unknown>) {
  for (const key of ['stock_id', 'coupon_id', 'openid'])
    if (values[key] !== undefined && !validId(values[key]))
      throw new RequestValidationError(operation, key)
  for (const key of ['stock_creator_mchid', 'creator_mchid', 'available_mchid']) {
    const id = values[key]
    if (typeof id === 'string' && id.length > 20) throw new RequestValidationError(operation, key)
  }
  if (
    typeof values.out_request_no === 'string' &&
    !/^[A-Za-z0-9_|*-]+$/.test(values.out_request_no)
  )
    throw new RequestValidationError(operation, 'out_request_no')
  if (values.stock_use_rule) validateStock(operation, values as FavorStockCreateParams)
  if (typeof values.appid === 'string' && values.appid !== '' && !validAppId(values.appid))
    throw new RequestValidationError(operation, 'appid')
  const { offset, limit, create_start_time, create_end_time } = values
  if (
    typeof create_start_time === 'string' &&
    typeof create_end_time === 'string' &&
    Date.parse(create_start_time) > Date.parse(create_end_time)
  )
    throw new RequestValidationError(operation, 'create_end_time')
  if (operation.endsWith('.stocks.list') && typeof limit === 'number' && limit > 10)
    throw new RequestValidationError(operation, 'limit')
  const merchants = operation.endsWith('.stocks.merchants')
  if (merchants || operation.endsWith('.stocks.items')) {
    if (typeof offset === 'number' && offset > (merchants ? 1000 : 500))
      throw new RequestValidationError(operation, 'offset')
    if (typeof limit === 'number' && limit > (merchants ? 50 : 100))
      throw new RequestValidationError(operation, 'limit')
  }
  // 按可核销商户查询时这些筛选项均会被平台忽略，拒绝意外扩大查询范围。
  if (values.available_mchid !== undefined)
    for (const key of ['stock_id', 'status', 'offset', 'limit'])
      if (values[key] !== undefined)
        throw new RequestValidationError(operation, key, 'invalid_combination')
}

function validStock(row: FavorStock) {
  const rules = row.stock_use_rule
  return (
    validId(row.stock_id) &&
    row.stock_creator_mchid.length <= 20 &&
    Date.parse(row.available_begin_time) < Date.parse(row.available_end_time) &&
    (!rules ||
      (row.distributed_coupons <= rules.max_coupons &&
        (!rules.fixed_discount_coupon || rules.fixed_discount_coupon.discount_percent <= 100)))
  )
}
function validCoupon(row: FavorCoupon) {
  return (
    validId(row.stock_id) &&
    validId(row.coupon_id) &&
    row.stock_creator_mchid.length <= 20 &&
    Date.parse(row.available_begin_time) < Date.parse(row.available_end_time) &&
    (row.available_balance === undefined || row.business_type === 'MULTIUSE') &&
    (!row.discount_msg || row.discount_msg.discount_percent <= 100)
  )
}

export function validFavor(model: string, data: Record<string, unknown>) {
  if (model === 'FavorStock') return validStock(data as FavorStock)
  if (model === 'FavorCoupon') return validCoupon(data as FavorCoupon)
  for (const key of ['stock_id', 'coupon_id'])
    if (data[key] !== undefined && !validId(data[key])) return false
  if (data.appid !== undefined && data.appid !== '' && !validAppId(data.appid)) return false
  if (typeof data.total_count === 'number') {
    const list = (data.data ?? []) as unknown[]
    if (
      list.length > data.total_count ||
      (typeof data.limit === 'number' && list.length > data.limit)
    )
      return false
    switch (model) {
      case 'FavorStockPage':
        return (list as FavorStock[]).every(validStock)
      case 'FavorCouponPage':
        return (list as FavorCoupon[]).every(validCoupon)
      case 'FavorStockMerchants':
        return (list as string[]).every((id) => id.length <= 20)
      case 'FavorStockItems':
        return (list as string[]).every((item) => Array.from(item).length <= 128)
    }
  }
  return true
}

/** 代金券的创建方、发放方和核销方可不同。两个客户端的通知地址均属于签名商户。 */
export function matchesFavor(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const callback = model === 'FavorCallback' || model === 'FavorCallbackUpdated'
  function matches(row: Record<string, unknown>) {
    if (
      !matchesIdentity(
        'merchant',
        row,
        merchant.mchId,
        undefined,
        callback ? undefined : merchant.appId,
      )
    )
      return false
    for (const key of [
      'stock_id',
      'coupon_id',
      'openid',
      'out_request_no',
      'offset',
      'limit',
      'business_type',
    ])
      if (row[key] !== undefined && params[key] !== undefined && row[key] !== params[key])
        return false
    const creator = params.stock_creator_mchid ?? params.creator_mchid
    return (
      row.stock_creator_mchid === undefined ||
      creator === undefined ||
      row.stock_creator_mchid === creator
    )
  }
  if (!matches(data)) return false
  if (model === 'FavorCallbackUpdated')
    return (
      data.notify_url === params.notify_url &&
      (params.appid === undefined || (data.appid ?? '') === params.appid)
    )
  if (model === 'FavorStockPage')
    return ((data.data ?? []) as FavorStock[]).every(
      (row) =>
        matches(row) &&
        (params.status === undefined || row.status === params.status) &&
        (typeof params.create_start_time !== 'string' ||
          Date.parse(row.create_time) >= Date.parse(params.create_start_time)) &&
        (typeof params.create_end_time !== 'string' ||
          Date.parse(row.create_time) <= Date.parse(params.create_end_time)),
    )
  if (model === 'FavorCouponPage')
    return ((data.data ?? []) as FavorCoupon[]).every((row) => {
      if (
        !matches(row) ||
        (params.business_type !== undefined && row.business_type !== params.business_type)
      )
        return false
      // USED 查询会同时返回可用券和已实扣券。未指定状态时排除过期券。
      if (row.status === 'SENDED') return true
      if (params.available_mchid !== undefined || params.status === 'SENDED') return false
      return params.status === 'USED' ? row.status === 'USED' : row.status !== 'EXPIRED'
    })
  return true
}
