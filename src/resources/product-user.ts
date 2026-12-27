import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  ProductUserBundle,
  ProductUserCoupon,
  ProductUserPage,
  ProductUserPaymentInfo,
  ProductUserScorePaymentInfo,
  ProductUserUsage,
  ProductUserUseParams,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validProductCoupon } from './product-coupon.js'
import { validProductCode, validProductToken } from './product-frontend.js'
import { validStock } from './product-stock.js'

type Fields = Record<string, unknown>
const serial = /^[a-zA-Z0-9_-]{6,128}$/
function validId(v: string) {
  return v !== '.' && v !== '..' && !/[\s/\\\p{Cc}]/u.test(v)
}

function validProducts(products: string[]) {
  return (
    products.length <= 100 &&
    products.every((v) => /^[a-zA-Z0-9]{1,20}$/.test(v)) &&
    new Set(products).size === products.length
  )
}

// 核销可以同时提供微信侧和商户侧单号。提供商户单号时需要下单商户号。
// 下单商户可能是直连或其他服务商，不能从当前商品券服务商配置注入。
function validOrder(order: ProductUserPaymentInfo | ProductUserScorePaymentInfo, score: boolean) {
  const platform = score ? order.order_id : order.transaction_id
  const local = score ? order.out_order_no : order.out_trade_no
  if (
    score
      ? order.transaction_id !== undefined || order.out_trade_no !== undefined
      : order.order_id !== undefined || order.out_order_no !== undefined
  )
    return false
  if (typeof platform === 'string' && !validId(platform)) return false
  if (local === undefined && !platform) return false
  if (
    local !== undefined &&
    (!order.mchid || (score && !/^[0-9A-Za-z_|-]{1,32}$/.test(local as string)))
  )
    return false
  return !order.sub_mchid || (!!order.mchid && order.sub_mchid !== order.mchid)
}

/** 以本服务商的商户单号核销时，还须明确原下单的子商户。 */
export function validateProductOrder(operation: string, params: Fields, mchId: string) {
  const { associated_order_info: payment, associated_pay_score_order_info: score } =
    params as ProductUserUseParams
  if (payment?.out_trade_no && payment.mchid === mchId && !payment.sub_mchid)
    throw new RequestValidationError(
      operation,
      'associated_order_info.sub_mchid',
      'invalid_combination',
    )
  if (score?.out_order_no && score.mchid === mchId && !score.sub_mchid)
    throw new RequestValidationError(
      operation,
      'associated_pay_score_order_info.sub_mchid',
      'invalid_combination',
    )
}

export function validateProductUser(operation: string, model: string, params: Fields) {
  for (const key of [
    'openid',
    'brand_id',
    'product_coupon_id',
    'stock_id',
    'user_coupon_bundle_id',
    'stock_bundle_id',
    'store_id',
  ]) {
    const v = params[key]
    if (typeof v === 'string' && !validId(v)) throw new RequestValidationError(operation, key)
  }
  if (params.coupon_code !== undefined && !validProductCode(params.coupon_code))
    throw new RequestValidationError(operation, 'coupon_code')
  for (const key of ['send_request_no', 'out_request_no']) {
    const id = params[key]
    if (typeof id === 'string' && !serial.test(id)) throw new RequestValidationError(operation, key)
  }
  const tags = (params.coupon_tag_info as { coupon_tag_list?: string[] } | undefined)
    ?.coupon_tag_list
  if (tags && new Set(tags).size !== tags.length)
    throw new RequestValidationError(operation, 'coupon_tag_info.coupon_tag_list')
  if (typeof params.page_size === 'number' && params.page_size > 50)
    throw new RequestValidationError(operation, 'page_size')
  if (typeof params.page_token === 'string' && /\p{Cc}/u.test(params.page_token))
    throw new RequestValidationError(operation, 'page_token')
  if (model === 'ProductUserUseParams') {
    const data = params as ProductUserUseParams
    if (data.use_product_no_list && !validProducts(data.use_product_no_list))
      throw new RequestValidationError(operation, 'use_product_no_list')
    const score = data.associated_pay_score_order_info
    if (!validOrder(score ?? data.associated_order_info!, !!score))
      throw new RequestValidationError(
        operation,
        score ? 'associated_pay_score_order_info' : 'associated_order_info',
        'invalid_combination',
      )
  }
}

function validUsage(coupon: ProductUserCoupon, detail: ProductUserUsage) {
  const {
    use_time: used,
    use_request_no,
    return_time: returned,
    return_request_no,
    associated_order_info: payment,
    associated_pay_score_order_info: score,
    use_product_no_list: products,
  } = detail
  if (
    !!used !== !!use_request_no ||
    !!returned !== !!return_request_no ||
    (coupon.coupon_state === 'USED' && !used) ||
    (payment && score) ||
    (payment && !validOrder(payment, false)) ||
    (score && !validOrder(score, true)) ||
    (products && !validProducts(products))
  )
    return false
  // 退券和退券后的失效响应可能保留原核销记录。再次核销时也可能已有旧的退券记录。
  if (!used) return !payment && !score
  if (!payment && !score) return false
  if (coupon.coupon_state !== 'USED' && (!returned || Date.parse(returned) < Date.parse(used)))
    return false
  return (
    Date.parse(used) >= Date.parse(coupon.valid_begin_time) &&
    Date.parse(used) <= Date.parse(coupon.valid_end_time)
  )
}

export function validProductUserCoupon(coupon: ProductUserCoupon): boolean {
  const {
    stock,
    product_coupon: product,
    brand_id,
    coupon_state: state,
    single_usage_detail: single,
    progressive_bundle_usage_detail: multi,
    user_product_coupon_bundle_info: group,
  } = coupon
  const inactive = [coupon.deactivate_request_no, coupon.deactivate_time, coupon.deactivate_reason]
  if (
    !validProductCode(coupon.coupon_code) ||
    !validStock(stock) ||
    !validProductCoupon(product, stock) ||
    brand_id !== product.brand_id ||
    Date.parse(coupon.valid_begin_time) > Date.parse(coupon.valid_end_time) ||
    !!coupon.confirm_request_no !== !!coupon.confirm_time ||
    (state === 'CONFIRMING' && coupon.confirm_time) ||
    inactive.some((value) => (state === 'DEACTIVATED') !== (value !== undefined))
  )
    return false

  if (product.usage_mode === 'SINGLE')
    return !!single && !multi && !group && !!stock.single_usage_rule && validUsage(coupon, single)

  const batch = stock.stock_bundle_info
  return (
    !single &&
    !!multi &&
    !!group &&
    !!batch &&
    !!stock.progressive_bundle_usage_rule &&
    group.total_count === product.progressive_bundle_usage_info?.count &&
    group.used_count <= group.total_count &&
    group.user_coupon_bundle_index < group.total_count &&
    group.user_coupon_bundle_index === batch.stock_bundle_index &&
    validUsage(coupon, multi)
  )
}

export function validProductUser(model: string, data: Fields) {
  if (model === 'ProductUserPreSendToken') return validProductToken(data.token)
  if (model === 'ProductUserPage') {
    const { total_count, user_coupon_list: rows = [] } = data as ProductUserPage
    return (
      rows.length <= 50 &&
      (total_count === undefined || rows.length <= total_count) &&
      new Set(rows.map((r) => JSON.stringify([r.stock.stock_id, r.coupon_code]))).size ===
        rows.length &&
      rows.every(validProductUserCoupon)
    )
  }
  if (model === 'ProductUserBundle') {
    const { user_coupon_bundle_id, user_product_coupon_list: rows } = data as ProductUserBundle
    return (
      rows.length > 0 &&
      rows.length <= 15 &&
      rows.every(
        (row, index) =>
          validProductUserCoupon(row) &&
          row.user_product_coupon_bundle_info.user_coupon_bundle_id === user_coupon_bundle_id &&
          row.user_product_coupon_bundle_info.user_coupon_bundle_index === index,
      )
    )
  }
  return validProductUserCoupon(data as ProductUserCoupon)
}

function sameOrder(detail: ProductUserUsage, request: ProductUserUseParams) {
  const sent = request.associated_order_info ?? request.associated_pay_score_order_info
  const actual = request.associated_order_info
    ? detail.associated_order_info
    : detail.associated_pay_score_order_info
  if (!actual || !Object.entries(sent).every(([k, v]) => v === undefined || v === actual[k]))
    return false
  if (
    request.saved_amount !== undefined &&
    detail.saved_amount !== undefined &&
    request.saved_amount !== detail.saved_amount
  )
    return false
  const codes = request.use_product_no_list
  return (
    !codes ||
    !detail.use_product_no_list ||
    (codes.length === detail.use_product_no_list.length &&
      detail.use_product_no_list.every((code) => codes.includes(code)))
  )
}

export function matchesProductUser(
  model: string,
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  function sameIdentity(row: Fields) {
    const { appid, ...rest } = row
    return (
      matchesIdentity(merchant.role, rest, merchant.mchId, undefined, merchant.appId) &&
      row.sub_mchid === undefined &&
      row.sub_appid === undefined &&
      (appid === undefined || appid === params.appid) &&
      (row.openid === undefined || row.openid === params.openid) &&
      (row.brand_id === undefined || row.brand_id === params.brand_id)
    )
  }
  if (!sameIdentity(data)) return false
  if (model === 'ProductUserPreSendToken') return true
  // 无权改写已核销、已删除或已过期的历史。失效券组时应对返回的每张券按实际状态处理。
  function sameDeactivation(row: ProductUserCoupon) {
    if (params.deactivate_reason === undefined) return true
    if (row.coupon_state === 'DEACTIVATED')
      return (
        params.out_request_no === row.deactivate_request_no &&
        params.deactivate_reason === row.deactivate_reason
      )
    return (
      model === 'ProductUserBundle' && ['USED', 'DELETED', 'EXPIRED'].includes(row.coupon_state)
    )
  }
  function sameCoupon(row: ProductUserCoupon) {
    const { stock, user_product_coupon_bundle_info: group } = row
    return (
      sameIdentity(row) &&
      sameIdentity(stock) &&
      sameIdentity(row.product_coupon) &&
      (params.product_coupon_id === undefined ||
        stock.product_coupon_id === params.product_coupon_id) &&
      (params.stock_id === undefined || stock.stock_id === params.stock_id) &&
      (params.stock_bundle_id === undefined ||
        stock.stock_bundle_info?.stock_bundle_id === params.stock_bundle_id) &&
      (params.user_coupon_bundle_id === undefined ||
        group?.user_coupon_bundle_id === params.user_coupon_bundle_id) &&
      (params.coupon_code === undefined || row.coupon_code === params.coupon_code) &&
      (params.coupon_state === undefined || row.coupon_state === params.coupon_state) &&
      (params.send_request_no === undefined ||
        (params.send_request_no === row.send_request_no &&
          row.send_channel === 'API' &&
          (row.attach === undefined || params.attach === row.attach))) &&
      sameDeactivation(row)
    )
  }
  if (model === 'ProductUserPage') {
    const { user_coupon_list: rows = [], total_count } = data as ProductUserPage
    // 字段说明限制 total_count 仅首页返回，后续页按 next_page_token 判断结束。
    return (
      (params.page_token === undefined) === (total_count !== undefined) &&
      (data.next_page_token === undefined || data.next_page_token !== params.page_token) &&
      rows.length <= ((params.page_size as number | undefined) ?? 20) &&
      rows.every(sameCoupon)
    )
  }
  if (model === 'ProductUserBundle') {
    const rows = (data as ProductUserBundle).user_product_coupon_list
    // 多次优惠首次仅发第 0 张。后续由平台根据逐张核销结果发放。
    return (params.send_request_no === undefined || rows.length === 1) && rows.every(sameCoupon)
  }
  const row = data as ProductUserCoupon
  if (!sameCoupon(row)) return false
  const usage = row.single_usage_detail ?? row.progressive_bundle_usage_detail!
  if (model === 'ProductUserConfirmed') return row.confirm_request_no === params.out_request_no
  if (model === 'ProductUserReturned') return usage.return_request_no === params.out_request_no
  if (params.use_time !== undefined)
    return (
      usage.use_request_no === params.out_request_no &&
      !!usage.use_time &&
      Date.parse(usage.use_time) === Date.parse(params.use_time as string) &&
      sameOrder(usage, params as ProductUserUseParams)
    )
  if (params.send_request_no !== undefined)
    return (
      row.product_coupon.usage_mode === 'SINGLE' &&
      (row.stock.coupon_code_mode === 'API_ASSIGN') === (params.coupon_code !== undefined)
    )
  return params.deactivate_reason === undefined || row.product_coupon.usage_mode === 'SINGLE'
}
