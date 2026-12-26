import {
  isPaidTransaction,
  matchesRefundAmount,
  type PartnerClient,
  type Refund,
  type WeChatPay,
} from 'wechatpay-next'
import type {
  Notifications,
  PaidTransaction,
  PartnerPaidTransaction,
} from 'wechatpay-next/callbacks'
import { receive, type Repository } from '../../examples/notifications.js'

declare const client: WeChatPay
declare const partner: PartnerClient
declare const notifications: Notifications
declare const store: Repository
declare const payment: PaidTransaction
declare const partnerPayment: PartnerPaidTransaction
declare const refund: Refund

const params = {
  out_trade_no: 'ORDER01',
  out_refund_no: 'RETURN01',
  amount: { refund: 2, total: 5, currency: 'CNY' },
} as const
partner.refund.domestic.refunds.create({ ...params, sub_mchid: '123', funds_account: 'PREPAID' })
// @ts-expect-error PREPAID 仅适用于服务商预付订单
client.refund.domestic.refunds.create({ ...params, funds_account: 'PREPAID' })
const matched: boolean = matchesRefundAmount(params.amount, refund.amount)
void matched

if (isPaidTransaction(payment)) {
  const owner: string = payment.payer.openid
  const optional: string | undefined = payment.promotion_detail?.[0]?.name
  // @ts-expect-error 直连支付通知的优惠券名称仍为选填
  const name: string = payment.promotion_detail![0]!.name
  void [owner, optional, name]
}
if (isPaidTransaction(partnerPayment)) {
  const owner: string = partnerPayment.payer.sp_openid
  const name: string = partnerPayment.promotion_detail![0]!.name
  void [owner, name]
}
// @ts-expect-error 退款记录不是交易
isPaidTransaction(refund)

const fixed = notifications.forSubMerchant('123')
const raw = { headers: {}, rawBody: new Uint8Array() }
receive(notifications, store, { ...raw, scenario: 'payment' })
receive(notifications, store, { ...raw, scenario: 'partner_payment', subMchId: '123' })
receive(fixed, store, { ...raw, scenario: 'partner_payment' })
receive(fixed, store, { ...raw, scenario: 'partner_refund' })
// @ts-expect-error 固定子商户入口不允许直连通知
receive(fixed, store, { ...raw, scenario: 'payment' })
// @ts-expect-error 固定入口不接受单次绑定
receive(fixed, store, { ...raw, scenario: 'partner_refund', subMchId: '456' })
// @ts-expect-error 共享入口只接受 subMchId
receive(notifications, store, { ...raw, scenario: 'partner_payment', sub_mchid: '123' })
// @ts-expect-error 固定入口也不能透传其他字段
receive(fixed, store, { ...raw, scenario: 'partner_payment', sub_mch_id: '123' })
