import type { PartnerBrandMemberCardNotificationData } from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validMemberCode } from './brand-frontend.js'
import { validMarketingImage } from './marketing.js'

const exchangeFields = [
  'record_id',
  'exchange_coupon_template_id',
  'deduct_points',
  'product_coupon_id',
  'product_coupon_stock_type',
  'stock_id',
]
const cardFields = [
  'card_color',
  'card_picture_url',
  'card_type',
  'valid_date_information',
  'pickup_time',
  'user_information',
  'phone_number',
  'user_card_state',
  'invalid_time',
  'invalid_reason',
]

function validCard(card: PartnerBrandMemberCardNotificationData) {
  const {
    type,
    available_begin_time: begin,
    available_end_time: end,
    available_day_after_receive: days,
  } = card.valid_date_information
  if (
    !/^#[0-9A-Fa-f]{6}$/.test(card.card_color) ||
    !validMarketingImage(card.card_picture_url) ||
    [card.pickup_time, card.invalid_time, card.create_time, card.modify_time, begin, end].some(
      (time) => time !== undefined && time.length > 32,
    ) ||
    Date.parse(card.create_time) > Date.parse(card.modify_time) ||
    (days !== undefined && days > 0xffffffff) ||
    card.user_information?.custom_field_list?.some(
      (field) => (field.user_chosen_values?.length ?? 0) > 10,
    )
  )
    return false
  // 通知示例中永久有效也可能携带附加日期。仅在对应类型下解释有效范围。
  if (type === 'FIX_TIME_RANGE') return !!begin && !!end && Date.parse(begin) <= Date.parse(end)
  if (type === 'FIX_TERM') return days !== undefined && days <= 10958
  return true
}

/** 同一个 notify_url 根据签名覆盖的 event_type 分流。防止把含兑券记录的明文当作余额同步。 */
export function validBrandNotification(model: string, data: Record<string, unknown>) {
  if (data.user_card_code !== undefined && !validMemberCode(data.user_card_code)) return false
  if (
    model !== 'PartnerBrandMemberExchangeNotificationData' &&
    exchangeFields.some((field) => data[field] !== undefined)
  )
    return false
  if (model === 'PartnerBrandMemberCardNotificationData')
    return validCard(data as PartnerBrandMemberCardNotificationData)
  return cardFields.every((field) => data[field] === undefined)
}

/** 明文没有服务商或出资商户号。模板登记方仍须按可信记录核对品牌、卡模板、用户及应用。 */
export function matchesBrandNotification(
  data: Record<string, unknown>,
  mchId: string,
  appId?: string,
) {
  return data.mchid === undefined && matchesIdentity('merchant', data, mchId, undefined, appId)
}
