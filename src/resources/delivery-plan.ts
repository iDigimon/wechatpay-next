import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type { DeliveryPlan, DeliveryPlanPage } from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { marketingIdentity } from './marketing.js'

type Fields = Record<string, unknown>
const custom = [
  'plan_name',
  'delivery_start_time',
  'delivery_end_time',
  'total_count',
  'daily_limit',
  'user_limit',
]
function identifier(id: string) {
  return id !== '.' && id !== '..' && !/[\s/\\\p{Cc}]/u.test(id)
}
function validWord(text: string) {
  return Array.from(text).reduce((n, c) => n + (/^[\x20-\x7e]$/.test(c) ? 1 : 2), 0) <= 18
}
function modeMatches(data: Fields) {
  const multi = data.usage_mode === 'PROGRESSIVE_BUNDLE'
  return (data.stock_id !== undefined) !== multi && (data.stock_bundle_id !== undefined) === multi
}

export function validatePromotion(operation: string, model: string, data: Fields) {
  function check(key: string, ok: boolean) {
    if (!ok) throw new RequestValidationError(operation, key, 'invalid_combination')
  }
  if (model.startsWith('GoldPlan')) {
    const filters = data.advertising_industry_filters as string[] | undefined
    if (filters)
      check(
        'advertising_industry_filters',
        filters.length <= 3 && new Set(filters).size === filters.length,
      )
    return
  }
  if (typeof data.out_request_no === 'string')
    check('out_request_no', /^[a-zA-Z0-9_-]{6,40}$/.test(data.out_request_no))
  for (const key of ['brand_id', 'plan_id', 'product_coupon_id', 'stock_id', 'stock_bundle_id']) {
    if (typeof data[key] === 'string') check(key, identifier(data[key]))
  }
  if (typeof data.page_size === 'number') check('page_size', data.page_size <= 50)
  const changes = (data.modify_content ?? data) as Fields
  if (typeof changes.total_count === 'number') check('total_count', changes.total_count >= 10000)
  if (data.modify_content)
    check(
      'modify_content',
      Object.values(changes).some((x) => x !== undefined),
    )
  if (typeof changes.recommend_word === 'string')
    check('recommend_word', validWord(changes.recommend_word))
  if (typeof changes.delivery_end_time === 'string')
    check('delivery_end_time', Date.parse(changes.delivery_end_time) > Date.now())
  if (model !== 'DeliveryPlanCreateParams') return
  check('usage_mode', modeMatches(data))
  // 自定义计划按 reuse_coupon_config 的条件表同时填写六项。真实可投放库存和有效期由平台判定。
  check(
    'reuse_coupon_config',
    custom.every((k) => (data[k] === undefined) === data.reuse_coupon_config),
  )
  // 投放计划开发指引 4071591111 要求多次优惠单独设置投放规则。
  check(
    'reuse_coupon_config',
    data.usage_mode !== 'PROGRESSIVE_BUNDLE' || data.reuse_coupon_config === false,
  )
  if (data.reuse_coupon_config === false) {
    const start = Date.parse(data.delivery_start_time as string)
    check(
      'delivery_start_time',
      start > Date.now() && Date.parse(data.delivery_end_time as string) - start >= 5 * 86400000,
    )
    check(
      'total_count',
      (data.total_count as number) >=
        Math.max(data.daily_limit as number, data.user_limit as number),
    )
  }
}

function validPlan(plan: DeliveryPlan) {
  return (
    modeMatches(plan) &&
    [
      plan.plan_id,
      plan.brand_id,
      plan.product_coupon_id,
      plan.stock_id ?? plan.stock_bundle_id!,
    ].every(identifier) &&
    !(plan.usage_mode === 'PROGRESSIVE_BUNDLE' && plan.reuse_coupon_config) &&
    Date.parse(plan.delivery_end_time) > Date.parse(plan.delivery_start_time) &&
    (plan.recommend_word === undefined || validWord(plan.recommend_word))
  )
}

export function validPromotion(model: string, data: Fields) {
  if (model === 'DeliveryPlanResult') return validPlan(data.plan as DeliveryPlan)
  if (model !== 'DeliveryPlanPage') return true
  const { plan_list: rows = [], total_count } = data as DeliveryPlanPage
  return (
    rows.length <= Math.min(total_count, 50) &&
    new Set(rows.map((row) => row.plan_id)).size === rows.length &&
    rows.every(validPlan)
  )
}

export function matchesPromotion(
  model: string,
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  if (model === 'GoldPlanMerchant')
    return (
      data.sub_mchid === params.sub_mchid &&
      data.sub_appid === undefined &&
      matchesIdentity('partner', data, merchant.mchId, params.sub_mchid as string, merchant.appId)
    )
  if (!marketingIdentity(data, merchant)) return false
  if (model === 'DeliveryPlanCallback') return data.notify_url === params.notify_url
  function matches(plan: DeliveryPlan) {
    return (
      marketingIdentity(plan, merchant) &&
      [
        'plan_id',
        'brand_id',
        'product_coupon_id',
        'usage_mode',
        'stock_id',
        'stock_bundle_id',
        'plan_state',
        'reuse_coupon_config',
      ].every((k) => params[k] === undefined || params[k] === plan[k])
    )
  }
  if (model === 'DeliveryPlanPage') {
    const { plan_list: rows = [], total_count } = data as DeliveryPlanPage
    return (
      rows.length <= ((params.page_size as number | undefined) ?? 10) &&
      rows.length <= Math.max(0, total_count - ((params.offset as number | undefined) ?? 0)) &&
      rows.every(matches)
    )
  }
  const plan = data.plan as DeliveryPlan
  if (!matches(plan)) return false
  if (params.modify_content)
    return (
      !plan.reuse_coupon_config ||
      !custom.some((k) => (params.modify_content as Fields)[k] !== undefined)
    )
  return (
    (params.exclude_expired_coupon_from_limit ?? false) ===
    (plan.exclude_expired_coupon_from_limit ?? false)
  )
}
