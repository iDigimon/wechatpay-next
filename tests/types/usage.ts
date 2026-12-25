import WeChatPay, {
  APIPromise,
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

declare const config: ClientOptions
declare const notificationConfig: NotificationConfig
const pay = new WeChatPay(config)
const notify = new Notifications(notificationConfig)
const params: NativePrepayParams = {
  description: '茶',
  out_trade_no: 'TEST1234',
  amount: { total: 10, currency: 'CNY' },
  notify_url: 'https://shop.example/notify',
}
const call: APIPromise<Transaction> = pay.transactions.get(
  { out_trade_no: 'TEST1234' },
  { timeout: 1000 },
)
const refund: APIPromise<Refund> = pay.refunds.create({
  transaction_id: '123',
  out_refund_no: 'REFUND_1',
  amount: { total: 10, refund: 5, currency: 'CNY' },
})
const closed: Promise<void> = pay.transactions.close({ out_trade_no: 'TEST1234' })
const byId: APIPromise<TransactionById> = pay.transactions.get({ transaction_id: '123' })
declare const either: TransactionGetParams
const byEither: APIPromise<Transaction> = pay.transactions.get(either)
void [call, refund, closed, byId, byEither]
async function check() {
  const { response, data } = await call.withResponse()
  const id: string | null = response.headers.get('request-id')
  const possible: number | undefined = data.amount?.payer_total
  const result = await pay.transactions.jsapi.prepay({ ...params, payer: { openid: 'test' } })
  const launch = await pay.frontend.payment({ channel: 'miniapp', prepay_id: result.prepay_id })
  const jsapi = await pay.frontend.payment({ channel: 'jsapi', prepay_id: result.prepay_id })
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
pay.transactions.get({ transaction_id: 't', out_trade_no: 'o' })
// @ts-expect-error 缺少单号
pay.transactions.get({})
// @ts-expect-error 明确传 undefined 也不允许
pay.transactions.get({ transaction_id: 't', out_trade_no: undefined })
// @ts-expect-error 不能注入授权头
pay.transactions.get({ out_trade_no: 'a' }, { headers: {} })
// @ts-expect-error 配置不接受业务方覆盖
pay.transactions.native.prepay({ ...params, mchid: 'bad' })
// @ts-expect-error JSAPI 需要付款人
pay.transactions.jsapi.prepay(params)
// @ts-expect-error 缺少场景中的 IP
pay.transactions.native.prepay({ ...params, scene_info: { device_id: '1' } })
// @ts-expect-error 金额不是字符串
pay.transactions.native.prepay({ ...params, amount: { total: '10' } })
// @ts-expect-error 退款币种必填
pay.refunds.create({ out_trade_no: 'o', out_refund_no: 'r', amount: { total: 10, refund: 5 } })
// @ts-expect-error 退款的原订单标识互斥
pay.refunds.create({
  out_trade_no: 'o',
  transaction_id: 't',
  out_refund_no: 'r',
  amount: { total: 10, refund: 5, currency: 'CNY' },
})
// @ts-expect-error 退款查询使用商户退款单号
pay.refunds.get({ refund_id: 'r' })
// @ts-expect-error 未实现的渠道不可用
pay.frontend.payment({ channel: 'app', prepay_id: 'x' })
// @ts-expect-error 不接受 JSON 对象替代原始字节
notify.parse({ scenario: 'payment', headers: {}, rawBody: {} })
// @ts-expect-error 服务商场景不在普通商户首版内
notify.parse({ scenario: 'partner_payment', headers: {}, rawBody: Buffer.alloc(1) })
// @ts-expect-error 不提供任意签名请求
pay.request({})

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
