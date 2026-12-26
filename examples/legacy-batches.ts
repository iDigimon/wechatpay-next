import type { LegacyBatchCreateParams, WeChatPay } from 'wechatpay-next'

// 仅限仍有旧产品权限的普通商户。新接入使用 client.fundApp.mchTransfer.transferBills。首次提交前保存完整原单和申请时间。
export function submitBatchOnce(client: WeChatPay, order: LegacyBatchCreateParams) {
  return client.transfer.batches.create(order)
}

// 首次距受理、后续距上次查询至少一分钟后，由任务队列按原商家单号调用。结果不明时不重发。
export async function checkBatchItem(
  client: WeChatPay,
  order: LegacyBatchCreateParams,
  out_detail_no: string,
) {
  const original = order.transfer_detail_list.find((item) => item.out_detail_no === out_detail_no)
  if (!original) throw new Error('未知的转账明细')
  const { out_batch_no } = order
  const { transfer_batch: batch } = await client.transfer.batches.get({
    out_batch_no,
    need_query_detail: false,
  })
  if (batch.total_num !== order.total_num || batch.total_amount !== order.total_amount)
    throw new Error('批次汇总与原单不符')
  if (batch.batch_status !== 'FINISHED') return batch.batch_status
  // FINISHED 可能含失败明细，必须逐笔核对。
  const item = await client.transfer.batches.details.get({ out_batch_no, out_detail_no })
  if (
    item.batch_id !== batch.batch_id ||
    item.appid !== batch.appid ||
    item.user_name !== original.user_name ||
    item.openid !== original.openid ||
    item.transfer_amount !== original.transfer_amount
  )
    throw new Error('转账明细与原单不符')
  return item.detail_status
}

// 仅针对已申请回单的实名批次。申请限近两年的订单，下载凭据十分钟有效，过期重新查询。
export async function readBatchReceipt(client: WeChatPay, out_batch_no: string) {
  const { billReceipt: receipts } = client.transfer
  const receipt = await receipts.get({ out_batch_no })
  if (receipt.signature_status === 'FINISHED') return receipts.download(receipt)
  return undefined
}
