import {
  parseV2Promotions,
  V2SandboxClient,
  type APIPromise,
  type PayV2Client,
  type V2SandboxOptions,
  type V2SandboxNegativeTest,
  type V2SandboxResult,
  type V2ItemDetail,
  type V2Promotion,
  type V2PaymentScene,
  type V2StoreInfo,
  type V2PaymentNotification,
} from 'wechatpay-next/v2'
import { openTrials } from '../../examples/v2-sandbox.js'
import { appV2, h5V2, nativeV2, launchV2Payment } from '../../examples/v2-launch.js'

declare const client: PayV2Client
declare const config: V2SandboxOptions
declare const notice: V2PaymentNotification
const order = { out_trade_no: 'ORDER1' }
const purchase = { ...order, total_fee: 2, body: '测试', spbill_create_ip: '127.0.0.1' }
const micro = { ...purchase, auth_code: '120000000000000000' }
const payment = { ...purchase, notify_url: 'https://shop.example/pay' }
const jsapi = { ...payment, trade_type: 'JSAPI' as const, openid: 'payer' }
const store_info: V2StoreInfo = { id: 'shop1', name: '茶铺', area_code: '440305', address: '一层' }
const scene_info: V2PaymentScene = { store_info, custom: 'A' }
const detail: V2ItemDetail = {
  cost_price: 2,
  receipt_id: 'TEST1',
  goods_detail: [{ goods_id: 'X', quantity: 1, price: 2, goods_name: '茶' }],
}
const version = '1.0'
await client.transactions.prepay({ ...jsapi, version, detail, scene_info })
await client.transactions.prepay({
  ...payment,
  trade_type: 'MWEB',
  scene_info: { store_info, h5_info: { type: 'IOS', bundle_id: 'app', app_name: '店铺' } },
})
const promotions: V2Promotion[] = [
  ...parseV2Promotions(
    await client.transactions.micropay({ ...micro, version, detail, scene_info }),
  ),
  ...parseV2Promotions(await client.transactions.get({ ...order, version })),
  ...parseV2Promotions(notice),
]
const amount: number | undefined = promotions[0]?.amount
const price: number | undefined = promotions[0]?.goods_detail?.[0]?.price
const webId: string = (await launchV2Payment(client, payment, 'payer', 'jsapi', store_info, detail))
  .appId
const miniapp = await launchV2Payment(client, payment, 'payer', 'miniapp', store_info, detail)
// @ts-expect-error 小程序调起不传 AppID
void miniapp.appId
const app: string = (await appV2(client, payment)).prepayid
const h5: string = await h5V2(client, payment)
const native: string = await nativeV2(client, payment, 'ABC')
void [amount, price, app, h5, native, webId]

// @ts-expect-error 传入标准门店时必须有 id
client.transactions.micropay({ ...micro, scene_info: { store_info: { name: '店铺' } } })
// @ts-expect-error 单品优惠需要明细
client.transactions.prepay({ ...jsapi, version })
// @ts-expect-error 商品数量不能用字符串
client.transactions.micropay({
  ...micro,
  version,
  detail: { goods_detail: [{ goods_id: 'X', quantity: '1', price: 2 }] },
})
// @ts-expect-error 单品优惠的 version 只有 1.0
client.transactions.get({ ...order, version: '2.0' })
client.transactions.prepay({
  ...payment,
  trade_type: 'MWEB',
  // @ts-expect-error H5 尚不支持单品优惠
  version,
  detail,
  scene_info: { h5_info: { type: 'Wap', wap_name: '店铺', wap_url: 'https://shop.example' } },
})
// @ts-expect-error 退款结果不是支付营销明细
parseV2Promotions(await client.refunds.get(order))

const negativeTest: V2SandboxNegativeTest = 'MICROPAY_PAY_QUERY_TIMEOUT'
const opened: APIPromise<V2SandboxClient> = V2SandboxClient.open({ ...config, negativeTest })
const sandbox = await opened
const paid: V2SandboxResult<'micropay'> = await sandbox.micropay(micro)
const query: V2SandboxResult<'get'> = await sandbox.get(order)
const reverse: V2SandboxResult<'reverse'> = await sandbox.reverse({
  transaction_id: paid.data.transaction_id,
})
const trial: true = query.sandbox
const code: string = reverse.data.return_code
const { verifyMicropay, reverseTrial } = await openTrials(config)
void [trial, code, verifyMicropay, reverseTrial]

// @ts-expect-error 只能通过取钥创建仿真实例
new V2SandboxClient()
// @ts-expect-error 不支持任意异常头
V2SandboxClient.open({ ...config, negativeTest: 'OTHER' })
// @ts-expect-error 仿真不能切换生产地址
V2SandboxClient.open({ ...config, origin: 'https://api.mch.weixin.qq.com' })
// @ts-expect-error 不开放统一下单
sandbox.prepay(jsapi)
// @ts-expect-error 直连仿真不传子商户
sandbox.get({ ...order, sub_mch_id: '1900000002' })
// @ts-expect-error 单号互斥
sandbox.reverse({ ...order, transaction_id: 'WX123' })
// @ts-expect-error 不能自动重试支付
sandbox.micropay(micro, { maxRetries: 1 })
// @ts-expect-error 仿真结果与交易结果分层
void paid.transaction_id
// @ts-expect-error 禁止用生产客户端透传仿真用例
client.transactions.micropay(micro, { negativeTest })
