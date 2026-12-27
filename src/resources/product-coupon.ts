import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  ProductCoupon,
  ProductCouponCreated,
  ProductCouponCreateParams,
  ProductCouponDisplay,
  ProductCouponDisplayInfo,
  ProductCouponImageCreateParams,
  ProductCouponImageTask,
  ProductStockDetail,
} from '../generated/models.js'
import { validMarketingImage, marketingIdentity } from './marketing.js'
import {
  matchesStockConfig,
  validStock,
  validStockBundle,
  validStockConfig,
} from './product-stock.js'

type Fields = Record<string, unknown>
type Coupon = ProductCouponCreateParams | ProductCoupon | ProductCouponCreated
const ruleKeys = {
  NORMAL: 'normal_coupon',
  DISCOUNT: 'discount_coupon',
  EXCHANGE: 'exchange_coupon',
} as const
const requestNumber = /^[A-Za-z0-9_-]{6,40}$/

function identifier(id: string) {
  return id !== '.' && id !== '..' && !/[\s/\\\p{Cc}]/u.test(id)
}

function validDisplay(info: ProductCouponDisplay | ProductCouponDisplayInfo) {
  const {
    name,
    image_url,
    background_url,
    detail_image_url_list: details = [],
    original_price = 0,
    combo_package_list: combos = [],
  } = info
  return (
    Array.from(name).length >= 3 &&
    validMarketingImage(background_url) &&
    (image_url === undefined || validMarketingImage(image_url)) &&
    original_price <= 10000000 &&
    details.length <= 8 &&
    details.every(validMarketingImage) &&
    combos.length <= 50 &&
    combos.every(
      ({ pick_count, choice_list: choices }) =>
        choices.length >= pick_count &&
        choices.length <= 99 &&
        choices.every(
          (item) =>
            item.count <= 99 &&
            (item.mini_program_appid === undefined) === (item.mini_program_path === undefined) &&
            (item.image_url === undefined || validMarketingImage(item.image_url)),
        ),
    )
  )
}

function validCodes(codes: string[]) {
  return (
    codes.length <= 100 &&
    codes.every((x) => /^[A-Za-z0-9]{1,20}$/.test(x)) &&
    new Set(codes).size === codes.length
  )
}

type Offer = {
  normal_coupon?: unknown
  discount_coupon?: { percent_off: number } | undefined
  exchange_coupon?: unknown
}
function validScope(scope: Coupon['scope'], type: Coupon['type'], codes?: string[]) {
  return (
    (scope === 'SINGLE' || type !== 'EXCHANGE') &&
    (codes === undefined || (scope !== 'ALL' && validCodes(codes)))
  )
}
function offerMatches(offer: Offer, type?: Coupon['type']) {
  const rule = type && ruleKeys[type]
  return (
    Object.values(ruleKeys).every((key) => (offer[key] !== undefined) === (key === rule)) &&
    (offer.discount_coupon?.percent_off ?? 0) <= 100
  )
}

// scope 描述适用商品，usage_mode 描述使用次数。两者可独立选择 SINGLE。
function validTerms(coupon: Coupon) {
  const {
    type,
    scope,
    usage_mode,
    single_usage_info: single,
    progressive_bundle_usage_info: bundle,
    available_product_no_list: codes,
    display_info,
  } = coupon
  if (
    !identifier(coupon.brand_id) ||
    !validDisplay(display_info) ||
    (scope === 'SINGLE' && !display_info.combo_package_list?.length) ||
    !validScope(scope, type, codes)
  )
    return false
  if (usage_mode === 'PROGRESSIVE_BUNDLE')
    return (
      !single &&
      !!bundle &&
      bundle.count >= 3 &&
      bundle.count <= 15 &&
      (bundle.interval_days ?? 0) <= 7
    )
  if (bundle) return false
  return scope === 'SINGLE' ? !single : !!single && offerMatches(single, type)
}

function stockMatches(coupon: Coupon & { product_coupon_id: string }, stock: ProductStockDetail) {
  if (stock.brand_id !== coupon.brand_id || stock.product_coupon_id !== coupon.product_coupon_id)
    return false
  if (coupon.usage_mode === 'SINGLE')
    return (
      !!stock.single_usage_rule &&
      offerMatches(stock.single_usage_rule, coupon.scope === 'SINGLE' ? coupon.type : undefined)
    )
  return (
    !!stock.progressive_bundle_usage_rule &&
    offerMatches(stock.progressive_bundle_usage_rule, coupon.type) &&
    !!stock.stock_bundle_info &&
    stock.stock_bundle_info.stock_bundle_index < coupon.progressive_bundle_usage_info.count
  )
}

function validCreate(data: ProductCouponCreateParams) {
  if (!validTerms(data)) return false
  const { type, scope, stock, stock_bundle: bundle } = data
  if (data.usage_mode === 'SINGLE')
    return (
      !bundle &&
      !!stock &&
      validStockConfig(stock) &&
      offerMatches(stock.single_usage_rule, scope === 'SINGLE' ? type : undefined)
    )
  if (stock || !bundle || !validStockConfig(bundle)) return false
  const rule = bundle.progressive_bundle_usage_rule
  const key = (ruleKeys[type] + '_list') as
    'discount_coupon_list' | 'normal_coupon_list' | 'exchange_coupon_list'
  return rule[key]?.length === data.progressive_bundle_usage_info.count
}

export function validateProductCoupon(operation: string, model: string, data: Fields) {
  function check(field: string, ok: boolean) {
    if (!ok) throw new RequestValidationError(operation, field, 'invalid_combination')
  }
  for (const key of ['brand_id', 'product_coupon_id'])
    if (typeof data[key] === 'string') check(key, identifier(data[key]))
  for (const key of ['out_request_no', 'task_id'])
    if (typeof data[key] === 'string') check(key, requestNumber.test(data[key]))
  if (model === 'ProductCouponCreateParams')
    check('usage_mode', validCreate(data as ProductCouponCreateParams))
  if (model === 'ProductCouponUpdateParams') {
    const codes = data.available_product_no_list as string[] | undefined
    const display = data.display_info as ProductCouponDisplay | undefined
    check('display_info', !!display || !!codes?.length)
    if (display) check('display_info', validDisplay(display))
    if (codes) check('available_product_no_list', validCodes(codes))
  }
  if (model === 'ProductCouponImageCreateParams') {
    const task = data as ProductCouponImageCreateParams
    if (task.image_generation_type === 'CUT_OUT') {
      const image = task.cut_out.image_url
      check(
        'cut_out.image_url',
        validMarketingImage(image) && image.startsWith('https://wxpaylogo.qpic.cn/'),
      )
    } else {
      const image = task.combine_image
      check('combine_image.scope', validScope(image.scope, image.type))
      check('combine_image.discount_coupon', (image.discount_coupon?.percent_off ?? 0) <= 100)
      if (image.background_color !== undefined)
        check('combine_image.background_color', /^#[0-9a-fA-F]{6}$/.test(image.background_color))
    }
  }
}

/** 用户券详情携带领券时的商品券与批次快照，按同一套规则检查归属和优惠位置。 */
export function validProductCoupon(coupon: ProductCoupon, stock?: ProductStockDetail) {
  return (
    identifier(coupon.product_coupon_id) &&
    validTerms(coupon) &&
    [coupon.deactivate_request_no, coupon.deactivate_time, coupon.deactivate_reason].every(
      (field) => (field !== undefined) === (coupon.state === 'DEACTIVATED'),
    ) &&
    (!stock || stockMatches(coupon, stock))
  )
}

function validCreated(coupon: ProductCouponCreated) {
  if (!identifier(coupon.product_coupon_id) || !validTerms(coupon)) return false
  const { stock, stock_bundle: group } = coupon
  if (coupon.usage_mode === 'SINGLE')
    return !group && !!stock && validStock(stock) && stockMatches(coupon, stock)
  return (
    !stock &&
    !!group &&
    group.stock_list.length === coupon.progressive_bundle_usage_info.count &&
    validStockBundle(group) &&
    group.stock_list.every((item) => stockMatches(coupon, item))
  )
}

function validImageTask(task: ProductCouponImageTask) {
  const { combine_image_result: combined, cut_out_result: cut } = task
  if (task.task_state !== 'SUCCESS') return !combined && !cut
  return task.image_generation_type === 'COMBINE_IMAGE'
    ? !cut && validMarketingImage(combined?.image_url)
    : !combined && validMarketingImage(cut?.image_url)
}

export function validCouponResponse(model: string, data: Fields) {
  if (model === 'ProductCouponCreated') return validCreated(data as ProductCouponCreated)
  if (model === 'ProductCoupon') return validProductCoupon(data as ProductCoupon)
  if (model === 'ProductCouponImage') return validMarketingImage(data.image_url)
  if (model === 'ProductCouponImageTask') return validImageTask(data as ProductCouponImageTask)
  return true
}

export function matchesProductCoupon(
  model: string,
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  if (!marketingIdentity(data, merchant)) return false
  for (const k of [
    'brand_id',
    'product_coupon_id',
    'out_product_no',
    'type',
    'usage_mode',
    'scope',
    'notify_url',
    'task_id',
  ]) {
    if (params[k] !== undefined && data[k] !== params[k]) return false
  }
  if (model === 'ProductCouponImageTask')
    return data.image_generation_type === params.image_generation_type
  if (params.deactivate_reason !== undefined)
    return (
      data.state === 'DEACTIVATED' &&
      data.deactivate_reason === params.deactivate_reason &&
      data.deactivate_request_no === params.out_request_no
    )
  if (model !== 'ProductCouponCreated') return true
  const request = params as ProductCouponCreateParams
  const result = data as ProductCouponCreated
  const stocks = result.stock ? [result.stock] : result.stock_bundle!.stock_list
  return (
    result.progressive_bundle_usage_info?.count === request.progressive_bundle_usage_info?.count &&
    (result.progressive_bundle_usage_info?.interval_days ?? 0) ===
      (request.progressive_bundle_usage_info?.interval_days ?? 0) &&
    result.single_usage_info?.normal_coupon?.threshold ===
      request.single_usage_info?.normal_coupon?.threshold &&
    result.single_usage_info?.normal_coupon?.discount_amount ===
      request.single_usage_info?.normal_coupon?.discount_amount &&
    result.single_usage_info?.discount_coupon?.threshold ===
      request.single_usage_info?.discount_coupon?.threshold &&
    result.single_usage_info?.discount_coupon?.percent_off ===
      request.single_usage_info?.discount_coupon?.percent_off &&
    stocks.every(
      (row) =>
        marketingIdentity(row, merchant) &&
        matchesStockConfig(row, (request.stock ?? request.stock_bundle)!),
    )
  )
}
