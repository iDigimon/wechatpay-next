import type {
  PayV2Client,
  V2H5Scene,
  V2Operation,
  V2Params,
  V2PaymentParams,
  V2ReportTrade,
} from 'wechatpay-next/v2'

declare const client: PayV2Client
const id = { out_trade_no: 'ORDER123' }
const sub = { sub_mch_id: '1900000109', sub_appid: 'wxSub' }
const query: V2Params<'transactions.get' | 'bills.trade'> = { ...id, ...sub }
const bill: V2Params<'transactions.get' | 'bills.trade'> = { bill_date: '20261201' }
const anyParams: V2Params<V2Operation> = { transaction_id: 'TX123' }
// @ts-expect-error 除取公钥外，其他操作都有业务必填字段
const empty: V2Params<Exclude<V2Operation, 'bankTransfers.getPublicKey'>> = {}
// @ts-expect-error 不能丢失其中一个操作对单号的要求
const incomplete: V2Params<'transactions.get' | 'bills.trade'> = { sub_mch_id: '1900000109' }
void [query, bill, anyParams, empty, incomplete]

// @ts-expect-error 提供子应用时必须指定子商户号
client.transactions.get({ ...id, sub_appid: 'wxSub' })
// @ts-expect-error 退款同样要求子商户号
client.refunds.get({ refund_id: 'RF123', sub_appid: 'wxSub' })
client.transactions.close({ ...id, ...sub })
client.transactions.get({ ...id, sub_mch_id: '1900000109' })

const prepay = {
  ...id,
  total_fee: 1,
  body: '商品',
  spbill_create_ip: '127.0.0.1',
  notify_url: 'https://shop.example/notify',
  trade_type: 'MWEB' as const,
}
const scene: V2H5Scene = {
  h5_info: { type: 'Wap', wap_url: 'https://shop.example', wap_name: '店铺' },
}
client.transactions.prepay({ ...prepay, scene_info: scene })
client.transactions.prepay({ ...prepay, scene_info: JSON.stringify(scene) })
// @ts-expect-error H5 场景必须包含 h5_info
client.transactions.prepay({ ...prepay, scene_info: {} })
// @ts-expect-error IOS 场景需要 bundle_id
const badScene: V2H5Scene = { h5_info: { type: 'IOS', app_name: '店铺', package_name: 'foo' } }
void badScene

const report = {
  interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total',
  user_ip: '127.0.0.1',
} as const
const trade: V2ReportTrade = {
  ...id,
  state: 'OK',
  begin_time: '20261201010101',
  end_time: '20261201010102',
}
client.reports.submit({ ...report, trades: [trade] })
// @ts-expect-error 上报需要交易时间和状态
client.reports.submit({ ...report, trades: [id] })
// @ts-expect-error 上报状态不接受其他拼写
client.reports.submit({ ...report, trades: [{ ...trade, state: 'SUCCESS' }] })

const app = { prepay_id: 'wx123', channel: 'app' } as const
client.frontend.payment(app).then((result): string => result.partnerid)
client.frontend.payment({ ...app, sub_mch_id: '1900000109' })
client.frontend.payment({ ...app, ...sub })
client.frontend.payment({ ...app, channel: 'miniapp', sub_appid: 'wxSub' })
// @ts-expect-error APP 调起时单独传子应用会导致商户号不明确
client.frontend.payment({ ...app, sub_appid: 'wxSub' })
// @ts-expect-error JSAPI 调起不接受子商户号
const wrongChannel: V2PaymentParams = { ...app, ...sub, channel: 'jsapi' }
void wrongChannel
