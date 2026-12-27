import {
  type ClientOptions,
  type WeChatPay,
  type PartnerClient,
  type APIPromise,
} from 'wechatpay-next'
import X402Client, {
  Client,
  Credentials,
  OrderAPI,
  type X402ClientOptions,
  type X402Credentials,
  type X402PreorderParams,
  type X402PreorderResult,
  type X402PayItem,
  type X402Transport,
} from 'wechatpay-next/x402'

declare const developer: X402Credentials
declare const merchant: ClientOptions
declare const direct: WeChatPay
declare const partner: PartnerClient
declare const transport: X402Transport
const config: X402ClientOptions = {
  ...developer,
  transport,
  onRequest(details) {
    details.protocol satisfies 'x402'
    // @ts-expect-error 不暴露签名
    void details.headers
  },
}
const { preorder, paymentRequired } = new X402Client(config)
const required = {
  skill_info: { skill_id: 'skill', skill_version: '1.0.0' },
  pay_type: 'GOODS_PAY',
  pay_mode: 'AUTH_AND_PAY',
  expires_at: '1798290000',
  pay_items: [
    {
      product_id: 'sku',
      pay_data: { type: 'code_url', value: 'weixin://wxpay/bizpayurl?pr=demo' },
    },
    { product_id: 'sku2', pay_data: { type: 'prepay_id', value: 'wx123' } },
    { product_id: 'sku3', pay_data: { type: 'h5_url', value: 'https://wx.tenpay.com/path' } },
  ],
} as const
const params: X402PreorderParams = { payment_required: required }
const pending: APIPromise<X402PreorderResult> = preorder(params, {
  timeout: 2000,
  signal: AbortSignal.timeout(1000),
})
pending.withResponse().then(({ data, response }) => {
  response.status satisfies number
  data.payment_code satisfies string
  paymentRequired(data) satisfies Response
  paymentRequired(data, { status: 200, includeBody: true }) satisfies Response
  // @ts-expect-error 有效期只在请求中提供
  void data.expires_at
  // @ts-expect-error 不可替换一次性凭证
  data.payment_code = 'other'
  // @ts-expect-error 只支持 200 和 402
  paymentRequired(data, { status: 302 })
  // @ts-expect-error 不能直接提交字符串
  paymentRequired(data.payment_code)
})
// @ts-expect-error 商户配置不是开发者身份
new X402Client(merchant)
// @ts-expect-error 平台固定
new X402Client({ ...developer, developerPlatform: 'WECHATPAY' })
// @ts-expect-error 不接收证书序列号
new X402Client({ ...developer, serialNo: 'serial' })
// @ts-expect-error 不可替换域名
new X402Client({ ...developer, origin: 'https://example.com' })
// @ts-expect-error 需要开发者私钥
new X402Client({ developerPlatform: 'SKILLHUB', developerId: 'dev', pubKeyId: 'id' })
// @ts-expect-error 普通商户客户端没有此方法
direct.preorder(params)
// @ts-expect-error 服务商客户端没有此方法
partner.preorder(params)
// @ts-expect-error 请求必须有 payment_required
preorder(required)
// @ts-expect-error 授权到期时间为字符串
preorder({ payment_required: { ...required, expires_at: 1798290000 } })
// @ts-expect-error 只支持商品付款
preorder({ payment_required: { ...required, pay_type: 'TRANSFER' } })
// @ts-expect-error 只支持授权即支付
preorder({ payment_required: { ...required, pay_mode: 'PAY_ONLY' } })
// @ts-expect-error 必填 Skill 版本
preorder({ payment_required: { ...required, skill_info: { skill_id: 'skill' } } })
// @ts-expect-error 不可设置重试
preorder(params, { maxRetries: 1 })
// @ts-expect-error 不接受普通支付交易号
const badItem: X402PayItem = { product_id: 'sku', pay_data: { type: 'transaction_id', value: '1' } }
void badItem

const credentials = new Credentials(developer)
const session = new Client({ credentials, transport, timeout: 500 })
const orders = new OrderAPI(session)
const entityCall: APIPromise<X402PreorderResult> = orders.preorder(params)
orders.paymentRequired(await entityCall) satisfies Response
new OrderAPI(new X402Client(config)).preorder(params) satisfies typeof entityCall
// @ts-expect-error 凭据不接受传输参数
new Credentials({ ...developer, transport })
// @ts-expect-error 只接受已构造的开发者凭据
new Client({ credentials: developer })
// @ts-expect-error 客户端不允许重试
new Client({ credentials, maxRetries: 1 })
// @ts-expect-error 预下单仅通过订单 API 发起
session.preorder(params)
// @ts-expect-error 普通支付客户端不能预下单
new OrderAPI(direct)
// @ts-expect-error 不向业务公开任意签名能力
credentials.authorization(0, '', Buffer.alloc(0))
