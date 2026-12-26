import type { V2Operation, V2Params, V2Result } from 'wechatpay-next'
import type PayV2Client from 'wechatpay-next/v2'
import { findV2Refund, validateV2Bill } from 'wechatpay-next/v2'

declare const client: PayV2Client
const bill: V2Result<'pay.downloadBill' | 'pay.orderQuery'> = await client.pay.downloadBill({
  bill_date: '20261201',
})
await validateV2Bill('trade', bill, { maxOutputBytes: 1024 })
// @ts-expect-error 关单成功的 XML 必须签名
const unsigned: V2Result<'pay.downloadBill' | 'pay.closeOrder'> = {
  return_code: 'SUCCESS',
  result_code: 'SUCCESS',
}
// @ts-expect-error 除取公钥外，其他操作都有业务必填字段
const empty: V2Params<Exclude<V2Operation, 'risk.getPublicKey'>> = {}
const common = {
  out_trade_no: 'ORDER01',
  total_fee: 100,
  body: 'demo',
  notify_url: 'https://merchant.example/payment',
  spbill_create_ip: '127.0.0.1',
}
const { unifiedOrder } = client.pay
const native = await unifiedOrder({ ...common, trade_type: 'NATIVE', product_id: 'SKU1' })
const code: string = native.code_url
const h5 = await unifiedOrder({
  ...common,
  trade_type: 'MWEB',
  scene_info: { h5_info: { type: 'Wap', wap_url: 'https://shop.example', wap_name: '店铺' } },
}).withResponse()
const url: string = h5.data.mweb_url
const app: 'APP' = (await unifiedOrder({ ...common, trade_type: 'APP' })).trade_type
const jsapi: 'JSAPI' = (await unifiedOrder({ ...common, trade_type: 'JSAPI', openid: 'payer' }))
  .trade_type
declare const request: V2Params<'pay.unifiedOrder'>
const result: V2Result<'pay.unifiedOrder'> = await unifiedOrder(request)
declare const packet: V2Result<'mmpaymkttransfers.sendRedPack'>
const id: string = packet.send_listid
declare const page: V2Result<'pay.refundQuery'>
const row = findV2Refund(page, { out_refund_no: 'REF01' })
const fee: string | undefined = row?.refund_fee
// @ts-expect-error 只能按一种退款单号定位
findV2Refund(page, { out_refund_no: 'REF01', refund_id: 'WX001' })
void [unsigned, empty, code, url, app, jsapi, result, id, fee]
