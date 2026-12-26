import {
  isPaidTransaction,
  type APIPromise,
  type PartnerClient,
  type PartnerTransaction,
  type PartnerTransactionById,
  type Transaction,
  type TransactionById,
  type WeChatPay,
} from 'wechatpay-next'
import type { EventMap, Notifications, SubMerchantNotifications } from 'wechatpay-next/callbacks'

declare const pay: WeChatPay
declare const partner: PartnerClient
declare const notifications: Notifications
const { transactions } = pay
const { transactions: partnerTransactions } = partner
const query = { out_trade_no: 'order' }
const id = { transaction_id: '123' }
const sub = { sub_mchid: '456' }
const direct: APIPromise<Transaction> = transactions(query)
const directById: APIPromise<TransactionById> = transactions(id, { maxRetries: 1 })
// @ts-expect-error 查单直接调用 transactions，不保留 get 别名
void pay.transactions.get
// @ts-expect-error 查单函数只附带 close，不暴露内部 query 方法
void partnerTransactions.query
// @ts-expect-error 直接查单仍须二选一
pay.transactions({ ...query, ...id })
// @ts-expect-error 商户号由客户端自动注入
pay.transactions({ ...id, mchid: '123' })
// @ts-expect-error 服务商查单需要子商户
partner.transactions(id)
const subOrder: APIPromise<PartnerTransaction> = partnerTransactions({ ...query, ...sub })
const subById: APIPromise<PartnerTransactionById> = partnerTransactions(
  { ...id, ...sub },
  { timeout: 500 },
)
const viaCallback: Promise<PartnerTransaction> = Promise.resolve({ ...query, ...sub }).then(
  partnerTransactions,
)
void [direct, directById, subOrder, subById, viaCallback]
// @ts-expect-error 按商户单号查询可能没有交易号
const invalid: APIPromise<TransactionById> = transactions(query)
void invalid
// @ts-expect-error 解构后的服务商方法仍要求子商户
partnerTransactions(id)

function checkPayment(order: Transaction | PartnerTransaction) {
  if (!isPaidTransaction(order)) return
  const state: 'SUCCESS' = order.trade_state
  const transactionId: string = order.transaction_id
  const total: number = order.amount.total
  const currency: 'CNY' = order.amount.currency
  // @ts-expect-error 实付仍为选填
  const payerTotal: number = order.amount.payer_total
  void [state, transactionId, total, currency, payerTotal]
}
void checkPayment

const { forSubMerchant } = notifications
const receiver: SubMerchantNotifications = forSubMerchant('456')
const { parse } = receiver
const raw = { headers: {}, rawBody: new Uint8Array() }
const payment: Promise<EventMap['partner_payment']> = parse({ ...raw, scenario: 'partner_payment' })
const refund: Promise<EventMap['partner_refund']> = parse({ ...raw, scenario: 'partner_refund' })
void [payment, refund]
// @ts-expect-error 子商户绑定需要配置
forSubMerchant()
// @ts-expect-error 固定子商户入口只接受服务商通知
parse({ ...raw, scenario: 'payment' })
// @ts-expect-error 不能覆盖固定入口的子商户
parse({ ...raw, scenario: 'partner_refund', subMchId: '777' })
// @ts-expect-error 共享入口可省略子商户号，但不能显式传入 undefined
notifications.parse({ ...raw, scenario: 'partner_payment', subMchId: undefined })
