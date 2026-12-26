import type {
  PayScoreRefund,
  WeChatPay,
  PartnerClient,
  PartnerPayScoreRefund,
  Refund,
  APIPromise,
} from 'wechatpay-next'
declare const merchant: WeChatPay
declare const partner: PartnerClient
const base = { out_refund_no: 'R1', transaction_id: 'T001', amount: { total: 100, refund: 80 } }
const complete = { ...base, amount: { ...base.amount, currency: 'CNY' as const } }
const direct: APIPromise<PayScoreRefund> = merchant.payScore.refunds.create(complete)
const args = { ...base, sub_mchid: '1900000002' }
const result: APIPromise<PartnerPayScoreRefund> = partner.payScore.refunds.create(args)
const account: string = (await result).funds_account
// @ts-expect-error 直连支付分出资账户可缺省
const required: string = (await direct).funds_account
// @ts-expect-error 缺省币种只允许普通服务商支付分退款
merchant.payScore.refunds.create(base)
// @ts-expect-error 通用退款仍须币种
partner.refunds.create(args)
// @ts-expect-error 服务商必须指定子商户
partner.payScore.refunds.create(complete)
const mixed = { ...complete, out_order_no: 'S123' }
// @ts-expect-error 禁止把商户服务订单号混入支付分退款
merchant.payScore.refunds.create(mixed)
partner.payScore.refunds.create({
  sub_mchid: '111',
  // @ts-expect-error 支付分退款必须指定 transaction_id
  out_trade_no: 'S1',
  out_refund_no: 'R1',
  amount: base.amount,
})
const ordinary: Refund = await merchant.parking.refunds.get({ out_refund_no: 'R1' })
partner.mobilePlus.refunds.create({ ...complete, sub_mchid: '1111' })
// @ts-expect-error 高速退款的交易单号必须二选一
merchant.mobilePlus.refunds.create({ ...complete, out_trade_no: 'T1' })
void [account, required, ordinary]
