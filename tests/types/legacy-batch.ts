import type {
  APIPromise,
  LegacyBatchQuery,
  LegacyBatchGetParams,
  LegacyBatchDetailParams,
  LegacyBatchDetail,
  LegacyBatchReceipt,
  LegacyDetailReceipt,
  TransferReceipt,
  WeChatPay,
  PartnerClient,
} from 'wechatpay-next'

declare const client: WeChatPay,
  partner: PartnerClient,
  query: LegacyBatchGetParams,
  item: LegacyBatchDetailParams
declare const receipt: LegacyBatchReceipt, detail: LegacyDetailReceipt, modern: TransferReceipt
const { get } = client.transfer.batches
const { get: getDetail } = client.transfer.batches.details
const { billReceipt: receipts } = client.transfer
get(query) satisfies APIPromise<LegacyBatchQuery>
getDetail(item) satisfies APIPromise<LegacyBatchDetail>
get({ batch_id: '1', need_query_detail: true, detail_status: 'ALL', limit: 20 })
get({ out_batch_no: '1', need_query_detail: false })
client.transferDetail.electronicReceipts.get({
  accept_type: 'BATCH_TRANSFER',
  out_batch_no: '1',
  out_detail_no: '2',
})
client.transferDetail.electronicReceipts.apply({
  accept_type: 'TRANSFER_TO_POCKET',
  out_detail_no: '2',
})
receipts.download(receipt) satisfies APIPromise<Buffer>
receipts.downloadToFile(detail, 'one.pdf') satisfies APIPromise<number>
// @ts-expect-error 服务商不能直接提交旧批次
void partner.transfer.batches
// @ts-expect-error 两种批次号互斥
get({ batch_id: '1', out_batch_no: '2', need_query_detail: false })
// @ts-expect-error 查询明细需给出状态
get({ out_batch_no: '1', need_query_detail: true })
// @ts-expect-error 仅汇总不分页
get({ batch_id: '1', need_query_detail: false, offset: 0 })
// @ts-expect-error 微信批次号须配套微信明细号
getDetail({ batch_id: '1', out_detail_no: '2' })
// @ts-expect-error 企业付款无批次号
client.transferDetail.electronicReceipts.apply({
  accept_type: 'TRANSFER_TO_BANK',
  out_detail_no: '2',
  out_batch_no: '1',
})
// @ts-expect-error 批次明细需指定商家批次号
client.transferDetail.electronicReceipts.get({ accept_type: 'BATCH_TRANSFER', out_detail_no: '2' })
// @ts-expect-error 不能传入新产品回单
receipts.download(modern)
// @ts-expect-error 下载凭据不能用链接替代
receipts.downloadToFile('https://example.org/file', 'one.pdf')
