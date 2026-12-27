import {
  BankAPI,
  Client,
  Credentials,
  OrderAPI,
  PartnerClient,
  PartnerOrderAPI,
  PartnerToolAPI,
  PartnerBillAPI,
  PartnerPapayPaymentAPI,
  PartnerProfitSharingReceiverAPI,
  PartnerProfitSharingOrderAPI,
  PapayOrderAPI,
  PapayRefundAPI,
  RefundAPI,
  SandboxClient,
  SandboxOrderAPI,
  SignKeyAPI,
  parseV2SharingReceivers,
  type V2Result,
  type V2SharingDetail,
  type APIPromise,
  type V2Credentials,
  type V2Params,
  type V2PayResource,
  type V2SandboxClient,
  type V2Transport,
  type V2Certificate,
} from 'wechatpay-next/v2'

declare const input: V2Credentials
declare const certificate: V2Certificate
declare const certificateTransport: V2Transport
const credentials = new Credentials(input)
const client = new Client({ credentials, certificateTransport })
const partner = new PartnerClient({ credentials, certificate })
const sandbox = new SandboxClient({ credentials })
const orders = new OrderAPI(client)
const partnerOrders = new PartnerOrderAPI(partner)
const child = { sub_mch_id: '1900000222' }
const sub = { ...child, sub_appid: 'wxSub' }
const order = { out_trade_no: 'ORDER123' }
const purchase = {
  ...order,
  body: '订单',
  notify_url: 'https://example.test/notify',
  total_fee: 100,
  spbill_create_ip: '127.0.0.1',
}
const byId = orders.query({ transaction_id: 'id' })
const native: APIPromise<{ code_url: string }> = orders.create({
  ...purchase,
  trade_type: 'NATIVE',
  product_id: 'item',
})
const pay: APIPromise<{ sub_mch_id: string; prepay_id: string }> = partnerOrders.create({
  ...purchase,
  ...sub,
  sub_openid: 'payer',
  trade_type: 'JSAPI',
})
const detail = [{ goods_detail: [{ goods_id: 'A', price: 10, quantity: 1 }] }] as const
orders.create({ ...purchase, trade_type: 'APP', detail })
partnerOrders.create({ ...purchase, ...child, trade_type: 'APP', detail })
const micro = { ...purchase, auth_code: '120000000000000000' }
orders.microPay({ ...micro, detail })
partnerOrders.microPay({ ...micro, ...child, detail })

// 旧代码将 detail 排除字符串后直接当对象访问，付款码与仿真入口也保留原类型。
function goods(params: V2Params<'pay.unifiedOrder'>) {
  const value = params.detail
  if (value && typeof value !== 'string') return value.goods_detail
  return undefined
}
type LegacyDetail = string | Record<string, unknown> | undefined
declare const legacyMicro: Parameters<V2PayResource['microPay']>[0]
declare const sandboxMicro: Parameters<V2SandboxClient['xdc']['apiV2Sandbox']['pay']['microPay']>[0]
const legacyDetail: LegacyDetail = legacyMicro.detail
const sandboxDetail: LegacyDetail = sandboxMicro.detail
void [goods, legacyDetail, sandboxDetail]
// @ts-expect-error 指定单品优惠版本时只接受单个商品明细对象。
orders.create({ ...purchase, trade_type: 'APP', detail, version: '1.0' })
// @ts-expect-error 子应用的 OpenID 在所有下单渠道都依赖子应用标识。
partnerOrders.create({ ...purchase, ...child, trade_type: 'APP', sub_openid: 'payer' })
const { query } = partnerOrders
query({ ...order, ...child }).withResponse()
const misplacedUser = { ...order, ...sub, sub_openid: 'payer' }
// @ts-expect-error 查询只接收子商户和子应用标识，变量也不能额外传入子用户。
query(misplacedUser)
new PapayOrderAPI(client).query({ out_trade_no: 'P@P' })
new PapayRefundAPI(client)
  .query({ refund_id: 'r' })
  .then((result) => result.cash_fee satisfies string)
new RefundAPI(client).query({ transaction_id: 't', refund_id: 'r' })
new PartnerPapayPaymentAPI(partner).apply({
  ...purchase,
  ...child,
  contract_id: 'wx',
  receipt: 'Y',
})
new PartnerBillAPI(partner).downloadTrade({ bill_date: '20261201' })
new PartnerBillAPI(partner).downloadTrade({ bill_date: '20261201', ...sub })
new PartnerToolAPI(partner).report({
  ...child,
  interface_url: 'https://example.test/report',
  trades: [{ ...order, state: 'OK', begin_time: '20261201123456', end_time: '20261201123457' }],
})
const receiver = new PartnerProfitSharingReceiverAPI(partner)
const subAccount = { type: 'PERSONAL_SUB_OPENID', account: 'payer' } as const
receiver.add({
  ...sub,
  receiver: { ...subAccount, relation_type: 'CUSTOM', custom_relation: '店员' },
})
// @ts-expect-error 自定义关系必须指定说明。
receiver.add({ ...sub, receiver: { ...subAccount, relation_type: 'CUSTOM' } })
receiver.add({
  ...sub,
  // @ts-expect-error 非自定义关系不能传说明。
  receiver: { ...subAccount, relation_type: 'STAFF', custom_relation: '店员' },
})
receiver.add({
  brand_mch_id: '1900000222',
  receiver: { type: 'MERCHANT_ID', account: '1900000333', name: '门店', relation_type: 'PLATFORM' },
})
receiver.add({
  ...sub,
  receiver: {
    type: 'PERSONAL_SUB_OPENID',
    account: 'payer',
    relation_type: 'CUSTOM',
    custom_relation: '门店',
  },
})
const sharing = new PartnerProfitSharingOrderAPI(partner)
const allocation = {
  type: 'PERSONAL_SUB_OPENID',
  account: 'payer',
  description: '分成',
  amount: 25,
} as const
const share = { transaction_id: 'tx', out_order_no: 's', receivers: [allocation] }
sharing.create({ ...share, ...sub }).then((data) => {
  const [item] = parseV2SharingReceivers(data)
  if (item?.type === 'PERSONAL_SUB_OPENID') return item.account
  return undefined
})
declare const directOrder: V2Result<'secapi.pay.profitSharing'>
const details: V2SharingDetail[] = parseV2SharingReceivers(directOrder)
details.map((row) => row.type satisfies 'MERCHANT_ID' | 'PERSONAL_OPENID')
const init: APIPromise<void> = new SignKeyAPI(sandbox).initialize()
new SandboxOrderAPI(sandbox).query(order)
client.frontend.payment({ channel: 'app', prepay_id: 'id' })
partner.frontend.payment({ channel: 'app', prepay_id: 'id', ...child })
const rawBody = new Uint8Array()
partner.notifications.parse({ scenario: 'papay_payment', subMchId: '1900000222', rawBody })
client.notifications.parse({ scenario: 'payment', rawBody })
void [byId, native, pay, init]

// @ts-expect-error 凭据必须显式创建并验证。
new Client({ credentials: input })
// @ts-expect-error 双向 TLS 的两种配置互斥。
new PartnerClient({ credentials, certificate, certificateTransport })
// @ts-expect-error 禁止将直连客户端绑定到服务商实体。
new PartnerOrderAPI(client)
// @ts-expect-error 银行卡只支持直连商户。
new BankAPI(partner)
// @ts-expect-error 仿真环境与正式环境隔离。
new OrderAPI(sandbox)
// @ts-expect-error 服务商无仿真入口。
new SignKeyAPI(partner)
// @ts-expect-error 直连请求拒绝变量中的子商户号。
orders.query({ ...order, ...child })
// @ts-expect-error 服务商查单缺少子商户号。
query(order)
// @ts-expect-error 查单标识互斥。
query({ ...order, ...child, transaction_id: 'id' })
// @ts-expect-error 代扣查单没有单品优惠版本。
new PapayOrderAPI(client).query({ ...order, version: '1.0' })
// @ts-expect-error 代扣退款查询不接受双标识。
new PapayRefundAPI(client).query({ transaction_id: 't', refund_id: 'r' })
// @ts-expect-error 服务商不提供支付中签约。
void new PartnerPapayPaymentAPI(partner).contractOrder
// @ts-expect-error 不允许在无子应用的情况下按其 OpenID 分账。
sharing.create({ ...share, ...child })
// @ts-expect-error 接收方品牌和子商户只能选择一个。
receiver.remove({
  ...child,
  brand_mch_id: '1900000333',
  receiver: { type: 'PERSONAL_OPENID', account: 'payer' },
})
// @ts-expect-error 服务商 APP 调起需要子商户号。
partner.frontend.payment({ channel: 'app', prepay_id: 'id' })
// @ts-expect-error 直连不能使用子应用。
client.frontend.payment({ channel: 'miniapp', prepay_id: 'id', sub_appid: 'wxSub' })
// @ts-expect-error 服务商通知必须传入可信子商户号。
partner.notifications.parse({ scenario: 'payment', rawBody })
// @ts-expect-error 普通商户通知不允许代收。
client.notifications.parse({ scenario: 'payment', rawBody, subMchId: '1900000222' })
