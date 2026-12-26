import type {
  APIPromise,
  AppPrepayResponse,
  CombineTransaction,
  CombineTransactionsResource,
  H5PrepayResponse,
  JsapiPrepayResponse,
  NativePrepayResponse,
  PartnerClient,
  PartnerCombineTransaction,
  PartnerCombineTransactionsResource,
  WeChatPay,
} from 'wechatpay-next'
import type {
  EventMap,
  Notifications,
  PaidCombineTransaction,
  PartnerPaidCombineTransaction,
} from 'wechatpay-next/callbacks'

declare const merchant: WeChatPay
declare const partner: PartnerClient
const direct: CombineTransactionsResource = merchant.combineTransactions
const service: PartnerCombineTransactionsResource = partner.combineTransactions

const query = { combine_out_trade_no: 'C123456' }
const base = { ...query, notify_url: 'https://merchant.example/combine' }
const item = {
  description: '示例',
  attach: '发货单',
  out_trade_no: 'ORDER01',
  amount: { total_amount: 100, currency: 'CNY' as const },
}
const order = { ...item, mchid: '1900000001' }
const child = { ...item, sub_mchid: '1900000109', sub_appid: 'wxChild' }
const params = { ...base, sub_orders: [order, { ...order, out_trade_no: 'ORDER02' }] }
const other = { ...base, sub_orders: [child] }
const scene_info = { device_id: 'device', payer_client_ip: '127.0.0.1' }
const app: APIPromise<AppPrepayResponse>[] = [direct.app(params), service.app(other)]
const h5: APIPromise<H5PrepayResponse>[] = [direct.h5({ ...params, scene_info }), service.h5(other)]
const native: APIPromise<NativePrepayResponse>[] = [direct.native(params), service.native(other)]
const jsapi: APIPromise<JsapiPrepayResponse>[] = [
  direct.jsapi({ ...params, combine_payer_info: { openid: 'test' } }),
  service.jsapi({
    ...query,
    sub_orders: [child],
    combine_payer_info: { sub_openid: 'test' },
  }),
  service.jsapi({ ...other, combine_payer_info: { openid: 'test' } }),
]
const lookup: APIPromise<CombineTransaction> = merchant.combineTransactions(query)
const partnerLookup: APIPromise<PartnerCombineTransaction> = partner.combineTransactions(query, {
  maxRetries: 1,
})
const close: APIPromise<void>[] = [
  merchant.combineTransactions.close({
    ...query,
    sub_orders: params.sub_orders.map(({ mchid, out_trade_no }) => ({ mchid, out_trade_no })),
  }),
  partner.combineTransactions.close({
    ...query,
    sub_orders: [{ sub_mchid: child.sub_mchid, out_trade_no: child.out_trade_no }],
  }),
]
void [app, h5, native, jsapi, lookup, partnerLookup, close]

// @ts-expect-error 服务商商品单必须提供特约商户号。
service.app(params)
// @ts-expect-error 直连商品单必须提供商品单所属的商户号。
direct.native(other)
// @ts-expect-error 服务商商品单的 mchid 由签名配置注入。
service.native({ ...base, sub_orders: [{ ...child, mchid: '1900000001' }] })
// @ts-expect-error H5 场景信息需包含设备号。
direct.h5({ ...params, scene_info: { payer_client_ip: '127.0.0.1' } })
// @ts-expect-error 服务商订单的两种用户标识互斥。
service.jsapi({ ...other, combine_payer_info: { openid: 'test', sub_openid: 'child' } })
// @ts-expect-error 直连合单 JSAPI 需要合单发起方的用户标识。
direct.jsapi({ ...params, combine_payer_info: { sub_openid: 'child' } })
// @ts-expect-error 合单关单需指定全部商品单。
partner.combineTransactions.close(query)
// @ts-expect-error 只能使用合单号查单。
merchant.combineTransactions({ transaction_id: '42' })
// @ts-expect-error 合单查单直接调用 combineTransactions，不提供 get。
void partner.combineTransactions.get

declare const notifications: Notifications
const raw = { headers: {}, rawBody: new Uint8Array() }
const notice: Promise<EventMap['combine']> = notifications.parse({ ...raw, scenario: 'combine' })
const bound = notifications.forSubMerchant(child.sub_mchid)
const partnerNotice: Promise<EventMap['partner_combine']> = bound.parse({
  ...raw,
  scenario: 'partner_combine',
})
// @ts-expect-error 直连合单不能绑定子商户。
bound.parse({ ...raw, scenario: 'combine' })
// @ts-expect-error 直连合单不支持指定子商户。
notifications.parse({ ...raw, scenario: 'combine', subMchId: child.sub_mchid })
const paid: PaidCombineTransaction = (await notice).plaintext
const partnerPaid: PartnerPaidCombineTransaction = (await partnerNotice).plaintext
const tx: string = paid.sub_orders[0]!.transaction_id
const owner: string = partnerPaid.sub_orders[0]!.sub_mchid
const status: 'SUCCESS' = partnerPaid.sub_orders[0]!.trade_state
const currency: 'CNY' = paid.sub_orders[0]!.amount.currency
// @ts-expect-error 未支付的查询结果可能缺少交易号。
const pending: string = (await lookup).sub_orders![0]!.transaction_id
void [tx, owner, status, currency, pending]
