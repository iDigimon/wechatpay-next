import type {
  TrafficMobilePaymentNotificationData,
  TrafficParkingPaymentNotificationData,
  TrafficPayScoreNotificationData,
  TrafficRefundNotificationData,
  PartnerTrafficPayScoreNotificationData,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validPayScore } from './pay-score.js'
import { validTrafficPlate } from './traffic.js'

type Fields = Record<string, unknown>

function id(value: unknown) {
  return (
    typeof value === 'string' &&
    value !== '' &&
    value !== '.' &&
    value !== '..' &&
    !/[\s/\\\p{Cc}\p{Cs}]/u.test(value)
  )
}

function validTradeNo(value: string) {
  return id(value) && !/[<>"']/.test(value)
}

// 与查单共用风险金、明细、总额和收款状态校验。通知另外区分确认和付款事件。
function validScore(
  model: string,
  score: TrafficPayScoreNotificationData | PartnerTrafficPayScoreNotificationData,
) {
  const partner = model.startsWith('Partner')
  if (!validPayScore(model, score) || !/^[A-Za-z0-9_|*-]{1,32}$/.test(score.out_order_no))
    return false
  if (
    score.sub_appid !== undefined
      ? !id(score.sub_openid)
      : !id(score.openid) || score.sub_openid !== undefined
  )
    return false
  if (!score.post_payments.length || score.post_payments.some((p) => (p.count ?? 1) > 100))
    return false
  if (score.state === 'DOING')
    return (
      score.collection === undefined &&
      score.notify_url === undefined &&
      (partner || score.state_description === 'USER_CONFIRM')
    )
  if (!partner && score.notify_url === undefined) return false
  const { collection, total_amount: total } = score
  if (!collection) return total === 0
  return (collection.details ?? []).every(({ paid_type, transaction_id }) =>
    paid_type === 'NEWTON' || transaction_id !== undefined ? id(transaction_id) : true,
  )
}

function validPayment(
  order: TrafficMobilePaymentNotificationData | TrafficParkingPaymentNotificationData,
) {
  const { amount, payer, transaction_id } = order
  if (!validTradeNo(order.out_trade_no) || (transaction_id !== undefined && !id(transaction_id)))
    return false
  if (
    payer &&
    (!id(payer.openid) ||
      (payer.sub_openid !== undefined && (!id(payer.sub_openid) || !order.sub_appid)))
  )
    return false
  const { total, payer_total = 0 } = amount
  if (payer_total > total) return false
  let discounts = 0
  for (const promo of order.promotion_detail ?? []) {
    discounts += promo.amount ?? 0
    const wx =
      (order.trade_type === 'AUTH' ? promo.wxpay_contribute : promo.wechatpay_contribute) ?? 0
    if (
      typeof wx !== 'number' ||
      discounts > total ||
      wx + (promo.merchant_contribute ?? 0) + (promo.other_contribute ?? 0) >
        (promo.amount ?? total)
    )
      return false
  }
  return true
}

function validMobile(order: TrafficMobilePaymentNotificationData) {
  if (
    !validPayment(order) ||
    (order.payer.sub_openid !== undefined) !== (order.sub_appid !== undefined) ||
    (order.discount_total ?? 0) > order.amount.total - (order.amount.payer_total ?? 0)
  )
    return false
  if (order.device_info && !order.device_info.device_id && !order.device_info.device_ip)
    return false
  if (order.trade_state === 'PAY_FAIL')
    return order.transaction_id === undefined && order.success_time === undefined
  return (
    !!order.transaction_id &&
    !!order.success_time &&
    !!order.bank_type &&
    order.amount.payer_total !== undefined
  )
}

function validParking(order: TrafficParkingPaymentNotificationData) {
  const { parking_info: parking, amount, bank_type, user_repaid } = order
  return (
    validPayment(order) &&
    order.create_time.length <= 32 &&
    validTrafficPlate(parking.plate_number) &&
    id(parking.parking_id) &&
    parking.start_time.length <= 32 &&
    parking.end_time.length <= 32 &&
    Date.parse(parking.start_time) <= Date.parse(parking.end_time) &&
    (amount.discount_total ?? 0) <= amount.total - (amount.payer_total ?? 0) &&
    (order.success_time === undefined ||
      (order.trade_state === 'SUCCESS' && order.success_time.length <= 32)) &&
    (user_repaid === undefined || (order.trade_state === 'SUCCESS' && bank_type === 'BPA'))
  )
}

function validRefund(data: TrafficRefundNotificationData) {
  const { total, payer_total, refund, payer_refund } = data.amount
  return (
    validTradeNo(data.out_trade_no) &&
    id(data.transaction_id) &&
    id(data.refund_id) &&
    (data.refund_status === 'SUCCESS') === (data.success_time !== undefined) &&
    payer_total <= total &&
    refund <= total &&
    payer_refund <= payer_total &&
    payer_refund <= refund
  )
}

/** 先由生成模型校验类型，再区分共用地址、相同事件名和因状态变化而不同的字段。 */
export function validTrafficNotification(model: string, data: Fields) {
  const hasAny = (...keys: string[]) => keys.some((key) => data[key] !== undefined)
  const contract = model.endsWith('MobileContractNotificationData')
  if (!contract && hasAny('mch_id', 'change_type', 'contract_code')) return false
  if (
    !model.endsWith('RefundNotificationData') &&
    hasAny('refund_status', 'refund_id', 'out_refund_no')
  )
    return false
  if (!model.endsWith('ParkingEntryNotificationData') && hasAny('parking_state', 'out_parking_no'))
    return false
  if (
    !model.endsWith('PayScoreNotificationData') &&
    hasAny('state_description', 'collection', 'out_order_no')
  )
    return false
  if (
    !model.endsWith('PaymentNotificationData') &&
    hasAny('trade_state', 'trade_type', 'trade_scene', 'payer')
  )
    return false
  switch (model.replace(/^Partner/, '')) {
    case 'TrafficMobileContractNotificationData':
      return (
        (data.mch_id === undefined) !== (data.mchid === undefined) &&
        (data.sub_appid === undefined) === (data.sub_openid === undefined) &&
        id(data.openid) &&
        id(data.plan_id) &&
        id(data.contract_id) &&
        /^[\w-]{1,64}$/.test(data.contract_code as string) &&
        validTrafficPlate(data.plate_number) &&
        (data.operate_time as string).length <= 32
      )
    case 'TrafficMobilePaymentNotificationData':
      return (
        !hasAny('trade_scene', 'parking_info', 'user_repaid') &&
        validMobile(data as TrafficMobilePaymentNotificationData)
      )
    case 'TrafficPayScoreNotificationData':
      return (
        !hasAny('transaction_id', 'out_trade_no') &&
        validScore(
          model,
          data as TrafficPayScoreNotificationData | PartnerTrafficPayScoreNotificationData,
        )
      )
    case 'TrafficParkingEntryNotificationData':
      return (
        !hasAny('amount', 'out_trade_no', 'transaction_id', 'appid', 'sub_appid') &&
        id(data.parking_id) &&
        id(data.out_parking_no) &&
        validTrafficPlate(data.plate_number) &&
        (data.parking_state === 'BLOCKED') === (data.blocked_state_description !== undefined) &&
        (data.start_time as string).length <= 32 &&
        (data.state_update_time as string).length <= 32
      )
    case 'TrafficParkingPaymentNotificationData':
      return !hasAny('trade_type') && validParking(data as TrafficParkingPaymentNotificationData)
    case 'TrafficRefundNotificationData':
      return !hasAny('appid', 'sub_appid') && validRefund(data as TrafficRefundNotificationData)
    default:
      return false
  }
}

/** 停车两种角色均使用 sp_mchid。高速和支付分则用 mchid，签解约指引还使用 mch_id。 */
export function matchesTrafficNotification(
  scenario: string,
  event: string,
  data: Fields,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  const partner = scenario.startsWith('partner_')
  const contract = scenario.endsWith('mobile_plus_contract')
  const parking = scenario.endsWith('parking_entry') || scenario.endsWith('parking_payment')
  const refund = scenario.endsWith('traffic_refund')
  const { mchid, mch_id, sp_mchid, sub_mchid, sub_appid, sub_openid, ...account } = data
  if (!matchesIdentity('merchant', account, mchId, undefined, appId)) return false
  if (parking || (partner && refund)) {
    if (sp_mchid !== mchId || mchid !== undefined) return false
  } else if ((mchid ?? mch_id) !== mchId || sp_mchid !== undefined) return false
  if (partner) {
    if (sub_mchid === mchId || (subMchId !== undefined && sub_mchid !== subMchId)) return false
    if (
      sub_openid !== undefined &&
      (!id(sub_openid) || (!contract && !scenario.endsWith('pay_score_order')))
    )
      return false
  } else {
    // 直连签解约示例的三个子商户字段均为空串，不允许带实际子商户身份。
    if ([sub_mchid, sub_appid, sub_openid].some((v) => v !== undefined && (!contract || v !== '')))
      return false
  }
  return event !== 'TRANSACTION.PAY_BACK' || (data.bank_type === 'BPA' && data.user_repaid === 'Y')
}
