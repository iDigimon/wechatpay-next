import type {
  EventMap,
  Notifications,
  NotificationReply,
  TrafficNoticeScoreCollection,
  TrafficMobileContractNotificationData,
  PartnerTrafficMobileContractNotificationData,
  PartnerTrafficPayScoreNotificationData,
  TrafficMobilePaymentNotificationData,
  TrafficParkingEntryNotificationData,
  TrafficParkingPaymentNotificationData,
  TrafficRefundNotificationData,
  PartnerTrafficRefundNotificationData,
} from 'wechatpay-next/callbacks'
import {
  receiveTrafficNotice,
  entryAction,
  trafficTransition,
} from '../../examples/traffic-notifications.js'

declare const receiver: Notifications
const partner = receiver.forSubMerchant('1900012305')
const request = { headers: {}, rawBody: new Uint8Array() }
const contract = await receiver.parse({ ...request, scenario: 'mobile_plus_contract' })
contract satisfies EventMap['mobile_plus_contract']
const sign: TrafficMobileContractNotificationData = contract.plaintext
if (contract.event_type === 'HIGHWAY_MOBILE_PLUS.SIGN') {
  contract.resource.original_type satisfies 'highway_mobile_plus'
  contract.plaintext.change_type satisfies 'ADD'
}
if (contract.event_type === 'ENTRUST.TERMINATE') {
  contract.resource.original_type satisfies 'entrust'
  contract.plaintext.change_type satisfies 'DELETE'
}
sign.plate_color satisfies
  'BLUE' | 'YELLOW' | 'GREEN' | 'BLACK' | 'WHITE' | 'LIMEGREEN' | 1 | 2 | 3 | 4 | 5 | 6
const changed = { ...sign, mch_id: '2', mchid: '2' }
// @ts-expect-error 商户号两种字段不允许同时出现
changed satisfies TrafficMobileContractNotificationData
const child: PartnerTrafficMobileContractNotificationData = (
  await partner.parse({ ...request, scenario: 'partner_mobile_plus_contract' })
).plaintext
if (child.sub_appid !== undefined) child.sub_openid satisfies string
const wrongPlate = { ...child, plate_color: 7 } as const
// @ts-expect-error 车牌颜色数字只允许 1 至 6
wrongPlate satisfies PartnerTrafficMobileContractNotificationData
const paid = await receiver.parse({ ...request, scenario: 'mobile_plus_payment' })
paid.plaintext satisfies TrafficMobilePaymentNotificationData
if (paid.event_type === 'TRANSACTION.INDUSTRY_SUCCESS') {
  paid.plaintext.transaction_id satisfies string
  paid.plaintext.trade_state satisfies 'SUCCESS'
  paid.plaintext.amount.payer_total satisfies number
} else {
  paid.plaintext.trade_state satisfies 'PAY_FAIL'
  // @ts-expect-error 失败订单无交易号
  paid.plaintext.transaction_id satisfies string
}
const subPayment = await partner.parse({ ...request, scenario: 'partner_mobile_plus_payment' })
if (subPayment.plaintext.sub_appid !== undefined)
  subPayment.plaintext.payer.sub_openid satisfies string
const order = await receiver.parse({ ...request, scenario: 'pay_score_order' })
if (order.event_type === 'PAYSCORE.USER_PAID') {
  const result = order.plaintext
  result.notify_url satisfies string
  result.state satisfies 'DONE'
  if (result.collection) {
    const detail: TrafficNoticeScoreCollection = result.collection
    detail.state satisfies 'USER_PAID'
    const charge = detail.details?.[0]
    if (charge?.paid_type === 'NEWTON') charge.transaction_id satisfies string
    if (charge?.paid_type === 'MCH') charge.transaction_id satisfies undefined
  } else result.total_amount satisfies 0
} else {
  order.plaintext.state satisfies 'DOING'
  order.plaintext.state_description satisfies 'USER_CONFIRM'
  // @ts-expect-error 用户确认时尚未收款
  order.plaintext.collection satisfies TrafficNoticeScoreCollection
}
const subOrder = await partner.parse({ ...request, scenario: 'partner_pay_score_order' })
const identity: PartnerTrafficPayScoreNotificationData = subOrder.plaintext
if (identity.sub_appid !== undefined) {
  identity.sub_openid satisfies string
  // @ts-expect-error 两种用户身份不能同时出现
  identity.openid satisfies string
} else identity.openid satisfies string
const entry = await receiver.parse({ ...request, scenario: 'parking_entry' })
entry.resource.original_type satisfies 'transaction' | '' | undefined
const info: TrafficParkingEntryNotificationData = entry.plaintext
if (info.parking_state === 'BLOCKED')
  info.blocked_state_description satisfies 'OVERDUE' | 'REMOVE' | 'PAUSE'
else info.blocked_state_description satisfies undefined
entryAction(
  info,
  (await partner.parse({ ...request, scenario: 'partner_parking_entry' })).plaintext,
) satisfies 'ignore' | 'query' | 'apply'
const parking = await receiver.parse({ ...request, scenario: 'parking_payment' })
parking.plaintext satisfies TrafficParkingPaymentNotificationData
parking.plaintext.sp_mchid satisfies string
parking.plaintext.create_time satisfies string
// @ts-expect-error 停车扣费明文的订单时间是 RFC3339 字符串
parking.plaintext.create_time satisfies number
// @ts-expect-error 入场事件和停车扣费事件不可互换
parking.plaintext satisfies TrafficParkingEntryNotificationData
const back = await partner.parse({ ...request, scenario: 'partner_parking_payment' })
back.plaintext.create_time satisfies string
// @ts-expect-error 还款或扣款失败时也必须提供订单时间
back.plaintext.create_time satisfies undefined
if (back.event_type === 'TRANSACTION.PAY_BACK') {
  back.plaintext.user_repaid satisfies 'Y'
  back.plaintext.bank_type satisfies 'BPA'
  back.plaintext.trade_state satisfies 'SUCCESS'
}
const refund = await receiver.parse({ ...request, scenario: 'traffic_refund' })
refund.plaintext satisfies TrafficRefundNotificationData
if (refund.event_type === 'REFUND.SUCCESS') refund.plaintext.success_time satisfies string
else refund.plaintext.success_time satisfies undefined
const subRefund = await partner.parse({ ...request, scenario: 'partner_traffic_refund' })
subRefund.plaintext satisfies PartnerTrafficRefundNotificationData
subRefund.plaintext.sub_mchid satisfies string
// @ts-expect-error 退款不含服务单号
subRefund.plaintext.out_order_no satisfies string
for (const scenario of [
  'traffic_refund',
  'mobile_plus_contract',
  'mobile_plus_payment',
  'parking_payment',
  'parking_entry',
  'pay_score_order',
] as const) {
  // @ts-expect-error 直连场景不能绑定子商户
  await partner.parse({ ...request, scenario })
  // @ts-expect-error 直连请求不能传子商户
  await receiver.parse({ ...request, scenario, subMchId: '1900012305' })
}
trafficTransition('DOING', 'DONE') satisfies 'ignore' | 'apply'
const save = async () => 'duplicate' as const
const lookup = async () => undefined
;(await receiveTrafficNotice(
  receiver,
  { scenario: 'partner_traffic_refund', subMchId: '1900012305' },
  request,
  lookup,
  save,
)) satisfies NotificationReply
await receiveTrafficNotice(
  receiver,
  // @ts-expect-error 示例的服务商入口必须从可信配置绑定子商户
  { scenario: 'partner_mobile_plus_contract' },
  request,
  lookup,
  save,
)
// @ts-expect-error 同步查费不能使用 204 处理流程
await receiveTrafficNotice(receiver, { scenario: 'partner_parking_fee' }, request, lookup, save)
