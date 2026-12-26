import type { V2Result, V2SharingDetail } from 'wechatpay-next'
import { parseV2SharingReceivers, type PayV2Client } from 'wechatpay-next/v2'

declare const client: PayV2Client
const order = { transaction_id: '4200000000000000000000000001', out_order_no: 'SHARE01' }
const sharing = await client.pay.profitSharingQuery(order)
const status: 'FINISHED' | 'PROCESSING' = sharing.status
const raw: string = sharing.receivers
const details: V2SharingDetail[] = parseV2SharingReceivers(sharing)
for (const detail of details) {
  const result: 'SUCCESS' | 'CLOSED' | 'PENDING' = detail.result
  const amount: number | undefined = detail.amount
  const id: string = detail.detail_id
  // @ts-expect-error 分账查询可能没有金额
  const required: number = detail.amount
  void [result, amount, id, required]
}
declare const created: V2Result<'secapi.pay.profitSharing' | 'secapi.pay.multiProfitSharing'>
const appid: string = created.appid
parseV2SharingReceivers(created)
// @ts-expect-error 查询分账不使用 appid
const queryApp: string = sharing.appid
const amounts = await client.pay.profitSharingOrderAmountQuery({
  transaction_id: order.transaction_id,
})
const cents: string = amounts.unsplit_amount
// @ts-expect-error 弄清金额单位后由应用转换 XML 中的字符串
const numeric: number = amounts.unsplit_amount
// @ts-expect-error 查询待分账金额不要求 result_code
const business: 'SUCCESS' = amounts.result_code
const finished = await client.secapi.pay.profitSharingFinish({ ...order, description: '解冻' })
// @ts-expect-error 完结分账只返回受理凭据，不含明细
parseV2SharingReceivers(finished)
const returned = await client.pay.profitSharingReturnQuery({
  out_order_no: order.out_order_no,
  out_return_no: 'R01',
})
const type: 'MERCHANT_ID' = returned.return_account_type
const state: 'SUCCESS' | 'PROCESSING' | 'FAILED' = returned.result
if (returned.result === 'PROCESSING') {
  // @ts-expect-error 处理中的回退尚无确定完成时间
  const when: string = returned.finish_time
  void when
} else {
  const when: string = returned.finish_time
  void when
}
// @ts-expect-error 回退查询不要求 result_code
const code: 'SUCCESS' = returned.result_code
void [status, raw, appid, queryApp, cents, numeric, business, type, state, code]
