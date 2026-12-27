import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  PayGiftBase,
  PayGiftBaseInfo,
  PayGiftCreateParams,
  PayGiftGoodsPage,
  PayGiftMerchantPage,
  PayGiftMerchantsAdded,
  PayGiftPage,
  PayGiftRule,
  PayGiftRuleInfo,
  PayGiftSummary,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { marketingIdentity, validMarketingImage } from './marketing.js'

type Fields = Record<string, unknown>
const day = 86400000

function distinct(values: string[]) {
  return new Set(values).size === values.length
}
function validMerchants(ids: string[]) {
  return ids.every((id) => id.length <= 15) && distinct(ids)
}
function identifier(value: string) {
  return value !== '.' && value !== '..' && !/[\s/\\\p{Cc}]/u.test(value)
}

function validBase(info: PayGiftBase | PayGiftBaseInfo) {
  const { available_periods: periods, begin_time, end_time, background_color } = info
  const start = Date.parse(begin_time)
  const end = Date.parse(end_time)
  // 开发指引用 COLOR010，查询样例用 Color010。保留原始大小写参与签名。
  if (
    !validMarketingImage(info.merchant_logo_url) ||
    (background_color && !/^(?:Color|COLOR)\d{3}$/.test(background_color)) ||
    begin_time.length > 32 ||
    end_time.length > 32 ||
    start >= end ||
    end - start > 90 * day ||
    (info.delivery_purpose === 'JUMP_MINI_APP' &&
      (!info.mini_programs_appid || !info.mini_programs_path))
  )
    return false
  const hhmmss = /^(?:[01]\d|2[0-3])[0-5]\d[0-5]\d$/
  for (const { begin_day_time: from, end_day_time: to } of periods?.available_day_time ?? [])
    if (!hhmmss.test(from) || !hhmmss.test(to) || from >= to) return false
  for (const period of periods?.available_time ?? []) {
    const from = Date.parse(period.begin_time)
    const to = Date.parse(period.end_time)
    if (
      period.begin_time.length > 32 ||
      period.end_time.length > 32 ||
      from >= to ||
      from < start ||
      to > end
    )
      return false
  }
  return true
}

function validRule(rule: PayGiftRule | PayGiftRuleInfo) {
  const { award_list: awards, send_content, merchant_id_list } = rule
  const bundle = send_content === 'GIFT_PACKAGE'
  return (
    (bundle ? awards.length >= 3 && awards.length <= 5 : awards.length === 1) &&
    awards.every(
      (award) =>
        identifier(award.stock_id) &&
        validMarketingImage(award.original_image_url) &&
        (award.thumbnail_url ? validMarketingImage(award.thumbnail_url) : !bundle),
    ) &&
    // 查询活动时发券商户号可能省略，完整名单按 merchants.list 独立获取。
    (!merchant_id_list || validMerchants(merchant_id_list))
  )
}

export function validatePayGift(operation: string, values: Fields, merchant: MerchantIdentity) {
  function check(field: string, valid: boolean) {
    if (!valid) throw new RequestValidationError(operation, field, 'invalid_combination')
  }
  if (typeof values.activity_id === 'string') check('activity_id', identifier(values.activity_id))
  if (operation.endsWith('payGifts.list')) check('limit', (values.limit as number) <= 100)
  if (values.merchant_id_list)
    check('merchant_id_list', validMerchants(values.merchant_id_list as string[]))
  if (!values.activity_base_info) return
  const {
    activity_base_info: base,
    award_send_rule: rule,
    advanced_setting: advanced,
  } = values as PayGiftCreateParams
  const number = base.out_request_no
  const suffix = number.slice(merchant.mchId.length)
  const date = suffix.slice(0, 4) + '-' + suffix.slice(4, 6) + '-' + suffix.slice(6, 8)
  check(
    'activity_base_info.out_request_no',
    number.startsWith(merchant.mchId) &&
      /^\d{8}[A-Za-z0-9_|*-]+$/.test(suffix) &&
      paymentDateTime(date + 'T00:00:00Z'),
  )
  check('activity_base_info', validBase(base) && Date.parse(base.end_time) - Date.now() < 365 * day)
  check('award_send_rule', validRule(rule))
  if (advanced?.goods_tags) check('advanced_setting.goods_tags', distinct(advanced.goods_tags))
}

function validSummary(item: PayGiftSummary) {
  const base = item.activity_base_info
  const rule = item.award_send_rule?.full_send_rule
  const settings = item.advanced_setting
  const method = settings?.payment_method_information
  return (
    (!item.activity_id || identifier(item.activity_id)) &&
    (!base || validBase(base)) &&
    (!rule ||
      ((!item.activity_type || item.activity_type === 'FULL_SEND_ACT_TYPE') && validRule(rule))) &&
    (settings?.delivery_user_category !== 'DELIVERY_MEMBER_PERSON' ||
      !!settings.merchant_member_appid) &&
    (method?.payment_method !== 'SPECIFIC_BANK_CARD' || !!method.bank_abbreviation) &&
    (item.creator_merchant_id?.length ?? 0) <= 15 &&
    (item.belong_merchant_id?.length ?? 0) <= 15
  )
}

export function validPayGift(model: string, data: Fields) {
  if (typeof data.activity_id === 'string' && !identifier(data.activity_id)) return false
  if (model === 'PayGiftActivity') return validSummary(data)
  if (model === 'PayGiftMerchantsAdded') {
    const invalid = (data as PayGiftMerchantsAdded).invalid_merchant_id_list ?? []
    return validMerchants(invalid.flatMap((item) => (item.mchid ? [item.mchid] : [])))
  }
  if (model === 'PayGiftPage') {
    const page = data as PayGiftPage
    const rows = page.data ?? []
    return (
      (page.limit ?? 0) <= 100 &&
      rows.every(validSummary) &&
      distinct(rows.flatMap((item) => (item.activity_id ? [item.activity_id] : [])))
    )
  }
  if (model === 'PayGiftMerchantPage')
    return validMerchants(((data as PayGiftMerchantPage).data ?? []).map((item) => item.mchid))
  if (model === 'PayGiftGoodsPage')
    return distinct(((data as PayGiftGoodsPage).data ?? []).map((item) => item.goods_id))
  return true
}

export function matchesPayGift(
  model: string,
  value: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  if (!marketingIdentity(value, merchant)) return false
  if (
    params.activity_id !== undefined &&
    value.activity_id !== undefined &&
    params.activity_id !== value.activity_id
  )
    return false
  if (model === 'PayGiftMerchantsAdded') {
    const failed = (value as PayGiftMerchantsAdded).invalid_merchant_id_list ?? []
    return failed.every(
      (item) => !item.mchid || (params.merchant_id_list as string[]).includes(item.mchid),
    )
  }
  function owned(item: PayGiftSummary) {
    return (
      marketingIdentity(item, merchant) &&
      (!item.creator_merchant_id || item.creator_merchant_id === merchant.mchId) &&
      (!item.activity_status ||
        !params.activity_status ||
        item.activity_status === params.activity_status)
    )
  }
  if (model === 'PayGiftActivity') return owned(value)
  if (!model.endsWith('Page')) return true
  const {
    data: rows = [],
    total_count,
    limit,
    offset,
  } = value as PayGiftPage | PayGiftMerchantPage | PayGiftGoodsPage
  // offset 是从 0 起算的页码，不是已返回的记录数。总数与数据在不同页间可能发生变化。
  return (
    (params.limit === undefined || limit === undefined || params.limit === limit) &&
    (params.offset === undefined || offset === undefined || params.offset === offset) &&
    (total_count === undefined || rows.length <= total_count) &&
    rows.length <= (limit ?? (params.limit as number)) &&
    (model !== 'PayGiftPage' || (rows as PayGiftSummary[]).every(owned))
  )
}
