import WeChatPay, {
  APIPromise,
  PartnerClient,
  type PartnerTransaction,
  type PartnerTransactionById,
  isKnownRefundStatus,
  isKnownTradeState,
  type KnownRefundStatus,
  type KnownTradeState,
  type ClientOptions,
  type Transaction,
  type TransactionById,
  type TransactionGetParams,
  type Refund,
  type NativePrepayParams,
} from 'wechatpay-next'
import { Notifications, type NotificationConfig } from 'wechatpay-next/callbacks'
import PayV2Client, { type V2ClientOptions, type V2Params, type V2Result } from 'wechatpay-next/v2'

declare const config: ClientOptions
declare const notificationConfig: NotificationConfig
const client = new WeChatPay(config)
const notify = new Notifications(notificationConfig)
const params: NativePrepayParams = {
  description: '茶',
  out_trade_no: 'TEST1234',
  amount: { total: 10, currency: 'CNY' },
  notify_url: 'https://shop.example/notify',
}
const call: APIPromise<Transaction> = client.pay.transactions(
  { out_trade_no: 'TEST1234' },
  { timeout: 1000 },
)
const refund: APIPromise<Refund> = client.refund.domestic.refunds.create({
  transaction_id: '123',
  out_refund_no: 'REFUND_1',
  amount: { total: 10, refund: 5, currency: 'CNY' },
})
const closed: Promise<void> = client.pay.transactions.close({ out_trade_no: 'TEST1234' })
const byId: APIPromise<TransactionById> = client.pay.transactions({ transaction_id: '123' })
declare const either: TransactionGetParams
const byEither: APIPromise<Transaction> = client.pay.transactions(either)
void [call, refund, closed, byId, byEither]
async function check() {
  const { response, data } = await call.withResponse()
  const id: string | null = response.headers.get('request-id')
  const possible: number | undefined = data.amount?.payer_total
  const result = await client.pay.transactions.jsapi({ ...params, payer: { openid: 'test' } })
  const launch = await client.frontend.payment({ channel: 'miniapp', prepay_id: result.prepay_id })
  const jsapi = await client.frontend.payment({ channel: 'jsapi', prepay_id: result.prepay_id })
  const event = await notify.parse({ scenario: 'payment', headers: {}, rawBody: new Uint8Array() })
  const state: 'SUCCESS' = event.plaintext.trade_state
  const total: number = event.plaintext.amount.total
  const other = await notify.parse({
    scenario: 'refund',
    headers: new Headers(),
    rawBody: Buffer.alloc(0),
  })
  if (other.event_type === 'REFUND.ABNORMAL') {
    const status: 'ABNORMAL' = other.plaintext.refund_status
    void status
  }
  void [id, possible, launch.paySign, jsapi.appId, state, total]
  // @ts-expect-error 小程序不返回 appId
  void launch.appId
  // @ts-expect-error 响应元数据不暴露 URL
  void response.url
  // @ts-expect-error 未支付订单的金额可能缺失
  void data.amount.total
}
void check
// @ts-expect-error 单号二选一
client.pay.transactions({ transaction_id: 't', out_trade_no: 'o' })
// @ts-expect-error 缺少单号
client.pay.transactions({})
// @ts-expect-error 明确传 undefined 也不允许
client.pay.transactions({ transaction_id: 't', out_trade_no: undefined })
// @ts-expect-error 不能注入授权头
client.pay.transactions({ out_trade_no: 'a' }, { headers: {} })
// @ts-expect-error 配置不接受业务方覆盖
client.pay.transactions.native({ ...params, mchid: 'bad' })
// @ts-expect-error JSAPI 需要付款人
client.pay.transactions.jsapi(params)
// @ts-expect-error 渠道下单方法不再包含 prepay
void client.pay.transactions.jsapi.prepay
// @ts-expect-error 缺少场景中的 IP
client.pay.transactions.native({ ...params, scene_info: { device_id: '1' } })
// @ts-expect-error 金额不是字符串
client.pay.transactions.native({ ...params, amount: { total: '10' } })
client.refund.domestic.refunds.create({
  out_trade_no: 'o',
  out_refund_no: 'r',
  // @ts-expect-error 退款币种必填
  amount: { total: 10, refund: 5 },
})
// @ts-expect-error 退款的原订单标识互斥
client.refund.domestic.refunds.create({
  out_trade_no: 'o',
  transaction_id: 't',
  out_refund_no: 'r',
  amount: { total: 10, refund: 5, currency: 'CNY' },
})
// @ts-expect-error 退款查询使用商户退款单号
client.refund.domestic.refunds.get({ refund_id: 'r' })
// @ts-expect-error APP 调起必须指定平台
client.frontend.payment({ channel: 'app', prepay_id: 'x' })
// @ts-expect-error 不接受 JSON 对象替代原始字节
notify.parse({ scenario: 'payment', headers: {}, rawBody: {} })
// @ts-expect-error 普通商户通知不能指定子商户
notify.parse({ scenario: 'payment', subMchId: '123', headers: {}, rawBody: Buffer.alloc(1) })
// @ts-expect-error 不提供任意签名请求
client.request({})

declare const payment: import('wechatpay-next/callbacks').PaidTransaction
const couponName: string | undefined = payment.promotion_detail![0]!.name
// @ts-expect-error 通知里的优惠券名称允许省略
const requiredCouponName: string = payment.promotion_detail![0]!.name
declare const transaction: Transaction
const queryCouponName: string = transaction.promotion_detail![0]!.name
void [couponName, requiredCouponName, queryCouponName]

const successBody: null = notify.acknowledge().body
const failureBody: string = notify.reject().body
void [successBody, failureBody]

declare const state: string
if (isKnownTradeState(state)) {
  const known: KnownTradeState = state
  void known
}
if (isKnownRefundStatus(state)) {
  const known: KnownRefundStatus = state
  void known
}
const dataOnly: Promise<[Transaction, number]> = APIPromise.all([call, 1])
// @ts-expect-error 组合后的普通 Promise 不具有单次请求的 HTTP 元数据
dataOnly.withResponse()

const partner = new PartnerClient(config)
const sub = { sub_mchid: '1900000109' }
const subOrder = { ...params, ...sub }
const partnerQuery: APIPromise<PartnerTransaction> = partner.pay.partner.transactions({
  ...sub,
  out_trade_no: 'TEST1234',
})
const partnerById: APIPromise<PartnerTransactionById> = partner.pay.partner.transactions({
  ...sub,
  transaction_id: '123',
})
const partnerRefund: APIPromise<Refund> = partner.refund.domestic.refunds.create({
  ...sub,
  out_trade_no: 'TEST1234',
  out_refund_no: 'REFUND_1',
  amount: { total: 10, refund: 5, currency: 'CNY' },
})
void [partnerQuery, partnerById, partnerRefund]
partner.pay.partner.transactions.jsapi({ ...subOrder, payer: { sp_openid: 'sp' } })
partner.pay.partner.transactions.jsapi({
  ...subOrder,
  sub_appid: 'wx1',
  payer: { sub_openid: 'sub' },
})
partner.pay.partner.transactions.native(subOrder)
partner.pay.partner.transactions.close({ ...sub, out_trade_no: 'TEST1234' })
partner.refund.domestic.refunds.get({ ...sub, out_refund_no: 'REFUND_1' })
partner.frontend
  .payment({ channel: 'jsapi', prepay_id: 'p', sub_appid: 'wx1' })
  .then((r) => r.appId)
const raw = { headers: {}, rawBody: Buffer.alloc(0) }
notify.parse({ ...raw, scenario: 'partner_payment', subMchId: sub.sub_mchid }).then((event) => {
  const id: string = event.plaintext.payer.sp_openid
  const subId: string = event.plaintext.sub_mchid
  void [id, subId]
})
notify.parse({ ...raw, scenario: 'partner_refund' }).then((event) => {
  const id: string = event.plaintext.sp_mchid
  if (event.event_type === 'REFUND.CLOSED') {
    const status: 'CLOSED' = event.plaintext.refund_status
    void [status, id]
  }
})
// @ts-expect-error 服务商查单需要子商户号
partner.pay.partner.transactions({ transaction_id: '123' })
// @ts-expect-error 只允许一个原订单标识
partner.pay.partner.transactions({ ...sub, out_trade_no: 'TEST1234', transaction_id: '123' })
// @ts-expect-error 服务商退款查询需要子商户号
partner.refund.domestic.refunds.get({ out_refund_no: 'REFUND_1' })
// @ts-expect-error sp_mchid 由 SDK 注入
partner.pay.partner.transactions.native({ ...subOrder, sp_mchid: '123' })
// @ts-expect-error sub_openid 需要 sub_appid
partner.pay.partner.transactions.jsapi({ ...subOrder, payer: { sub_openid: 'sub' } })
partner.pay.partner.transactions.jsapi({
  ...subOrder,
  sub_appid: 'wx1',
  // @ts-expect-error 两种 OpenID 互斥
  payer: { sp_openid: 'sp', sub_openid: 'sub' },
})
// @ts-expect-error 服务商不使用普通商户付款人字段
partner.pay.partner.transactions.jsapi({ ...subOrder, payer: { openid: 'other' } })
// @ts-expect-error 普通商户不能替换调起应用
client.frontend.payment({ channel: 'jsapi', prepay_id: 'p', sub_appid: 'wx1' })
// @ts-expect-error 普通商户不能按子商户查单
client.pay.transactions({ sub_mchid: '123', transaction_id: '123' })

declare const v2Config: V2ClientOptions
const v2 = new PayV2Client(v2Config)
const v2Call: APIPromise<V2Result<'pay.orderQuery'>> = v2.pay.orderQuery({
  sub_mch_id: '123',
  out_trade_no: 'TEST1234',
})
v2Call.then((result): string => result.trade_state)
const v2Payment = {
  out_trade_no: 'TEST1234',
  body: '商品',
  notify_url: 'https://shop.example/notify',
  total_fee: 10,
  spbill_create_ip: '127.0.0.1',
  trade_type: 'JSAPI' as const,
}
const v2Params: V2Params<'pay.unifiedOrder'> = { ...v2Payment, openid: 'user' }
v2.pay
  .unifiedOrder(v2Params)
  .then(({ prepay_id }) =>
    v2.frontend.payment({ channel: 'miniapp', prepay_id }).then((r): string => r.paySign),
  )
v2.pay.unifiedOrder({ ...v2Payment, sub_mch_id: '123', sub_appid: 'wx1', sub_openid: 'sub' })
v2.pay.unifiedOrder({ ...v2Payment, trade_type: 'NATIVE', product_id: 'sku' }).then((r) => {
  if (r.trade_type === 'NATIVE') {
    const code: string = r.code_url
    void code
  }
})
v2.pay.downloadBill({ bill_date: '20261201' }).then((bill): Buffer => bill)
v2.notifications.parse({ scenario: 'refund', rawBody: Buffer.alloc(0) }).then((event) => {
  const status: 'SUCCESS' | 'CHANGE' | 'REFUNDCLOSE' = event.refund_status
  void status
})
// @ts-expect-error JSAPI 下单需要付款人
v2.pay.unifiedOrder(v2Payment)
// @ts-expect-error 子商户 OpenID 需要对应的应用和商户号
v2.pay.unifiedOrder({ ...v2Payment, sub_openid: 'sub' })
// @ts-expect-error 金额为整数分
v2.pay.unifiedOrder({ ...v2Params, total_fee: '10' })
// @ts-expect-error 查单只允许一个订单标识
v2.pay.orderQuery({ transaction_id: '123', out_trade_no: 'TEST1234' })
// @ts-expect-error 退款查询必须指定标识
v2.pay.refundQuery({})
// @ts-expect-error SDK 生成签名
v2.pay.closeOrder({ out_trade_no: 'TEST1234', sign: 'x' })
// @ts-expect-error v2 禁止重试
v2.pay.orderQuery({ transaction_id: '123' }, { maxRetries: 1 })
