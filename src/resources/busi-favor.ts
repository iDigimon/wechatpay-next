import type { MerchantIdentity } from '../auth/merchant.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import type {
  BusiFavorCoupon,
  BusiFavorCouponPage,
  BusiFavorStockCreateParams,
  BusiFavorAvailability,
} from '../generated/models.js'
import { validMarketingImage, marketingIdentity } from './marketing.js'

const rules = {
  NORMAL: 'fixed_normal_coupon',
  DISCOUNT: 'discount_coupon',
  EXCHANGE: 'exchange_coupon',
} as const
const partyKeys = ['creator_merchant', 'belong_merchant', 'sender_merchant'] as const
function validWindow(time: BusiFavorAvailability) {
  const {
    available_begin_time: begin,
    available_end_time: end,
    available_second_after_receive: seconds,
    available_week: week,
    irregulary_avaliable_time: periods,
  } = time
  // 在起始时间的时区按日历年计算上限，跨过闰日的完整一年可能有 366 天。
  const nextYear = String(Number(begin.slice(0, 4)) + 1).padStart(4, '0')
  const anniversary =
    nextYear + (begin.slice(4, 10) === '-02-29' ? '-02-28' : begin.slice(4, 10)) + begin.slice(10)
  if (Date.parse(begin) >= Date.parse(end) || Date.parse(end) > Date.parse(anniversary))
    return false
  if (
    time.wait_days_after_receive !== undefined &&
    (time.wait_days_after_receive > 30 || time.available_day_after_receive === undefined)
  )
    return false
  if (
    seconds !== undefined &&
    (seconds > 86400 ||
      seconds % 3600 !== 0 ||
      week ||
      periods ||
      time.available_day_after_receive !== undefined ||
      time.wait_days_after_receive !== undefined)
  )
    return false
  if (week) {
    const { week_day: days = [], available_day_time: slots = [] } = week
    if (
      slots.length > 2 ||
      (slots.length && !days.length) ||
      days.some((n) => n > 6) ||
      new Set(days).size !== days.length
    )
      return false
    for (const slot of slots) {
      if ((slot.begin_time ?? 0) > (slot.end_time ?? 86399) || (slot.end_time ?? 0) > 86399)
        return false
    }
  }
  return !periods?.some(
    (slot) =>
      slot.begin_time !== undefined &&
      slot.end_time !== undefined &&
      Date.parse(slot.begin_time) >= Date.parse(slot.end_time),
  )
}

function validateStock(operation: string, stock: BusiFavorStockCreateParams) {
  const {
    stock_send_rule: send,
    coupon_use_rule: use,
    stock_type,
    display_pattern_info: display,
  } = stock
  const expected = rules[stock_type]
  if (Object.values(rules).some((k) => (use[k] !== undefined) !== (k === expected)))
    throw new RequestValidationError(operation, 'coupon_use_rule', 'invalid_combination')
  if (!validWindow(use.coupon_available_time))
    throw new RequestValidationError(operation, 'coupon_use_rule.coupon_available_time')
  for (const k of Object.values(rules)) {
    const row = use[k]
    if (row && Object.values(row).some((n) => n > 10000000))
      throw new RequestValidationError(operation, 'coupon_use_rule.' + k)
  }
  if ((use.discount_coupon?.discount_percent ?? 0) > 100)
    throw new RequestValidationError(operation, 'coupon_use_rule.discount_coupon.discount_percent')
  if (
    send.max_coupons_per_user > 100 ||
    (send.max_coupons ?? 0) > 1000000000 ||
    (send.max_coupons_by_day ?? 0) > 1000000000 ||
    (send.max_coupons_by_day !== undefined && stock_type === 'NORMAL')
  )
    throw new RequestValidationError(operation, 'stock_send_rule')
  if (
    [
      display?.merchant_logo_url,
      display?.coupon_image_url,
      display?.finder_info?.finder_video_cover_image_url,
    ].some((url) => url !== undefined && !validMarketingImage(url))
  )
    throw new RequestValidationError(operation, 'display_pattern_info')
}

export function validateBusiFavor(
  operation: string,
  values: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  for (const k of ['openid', 'coupon_code', 'stock_id']) {
    const id = values[k]
    if (typeof id === 'string' && (id === '.' || id === '..' || /[\s/\\\p{Cc}]/u.test(id)))
      throw new RequestValidationError(operation, k)
  }
  if (values.stock_type !== undefined) {
    if (merchant.role === 'merchant' && merchant.mchId.length > 15)
      throw new ConfigurationError(operation, 'mchId')
    if (
      merchant.role === 'partner' &&
      (values.belong_merchant === merchant.mchId || (values.belong_merchant as string).length > 15)
    )
      throw new RequestValidationError(operation, 'belong_merchant')
    validateStock(operation, values as BusiFavorStockCreateParams)
  }
  if (operation.endsWith('.coupons.list')) {
    for (const k of [...partyKeys, 'stock_id', 'coupon_state']) {
      if (Object.hasOwn(values, k) && values[k] === undefined)
        throw new RequestValidationError(operation, k)
    }
    if (!partyKeys.some((k) => values[k] !== undefined))
      throw new RequestValidationError(operation, 'creator_merchant', 'invalid_combination')
  }
}

function validCoupon(row: BusiFavorCoupon) {
  const key = rules[row.stock_type]
  const rule = row.coupon_use_rule
  if (
    Date.parse(rule.coupon_available_time.available_begin_time) >=
    Date.parse(rule.coupon_available_time.available_end_time)
  )
    return false
  if (Object.values(rules).some((k) => k !== key && rule[k] !== undefined)) return false
  return (
    !row.expire_time ||
    !row.available_start_time ||
    Date.parse(row.expire_time) >= Date.parse(row.available_start_time)
  )
}
export function validBusiFavor(model: string, data: Record<string, unknown>) {
  if (model === 'BusiFavorStockCreated') return true
  if (model === 'BusiFavorCoupon') return validCoupon(data as BusiFavorCoupon)
  const page = data as BusiFavorCouponPage
  const items = page.data ?? []
  return items.length <= page.limit && items.length <= page.total_count && items.every(validCoupon)
}
export function matchesBusiFavor(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  if (!marketingIdentity(data, merchant, params.appid)) return false
  if (model === 'BusiFavorStockCreated')
    return (
      (data.belong_merchant === undefined ||
        data.belong_merchant === (params.belong_merchant ?? merchant.mchId)) &&
      (data.out_request_no === undefined || data.out_request_no === params.out_request_no)
    )
  function matches(row: BusiFavorCoupon) {
    return (
      marketingIdentity(row, merchant, params.appid) &&
      ['openid', 'coupon_code', 'stock_id', 'coupon_state', ...partyKeys].every(
        (k) => params[k] === undefined || row[k] === undefined || row[k] === params[k],
      )
    )
  }
  if (model === 'BusiFavorCoupon') return matches(data as BusiFavorCoupon)
  const page = data as BusiFavorCouponPage
  return (
    (params.offset === undefined || page.offset === params.offset) &&
    (params.limit === undefined || page.limit === params.limit) &&
    (page.data ?? []).every(matches)
  )
}
