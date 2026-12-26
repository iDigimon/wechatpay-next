import type {
  APIPromise,
  Bill,
  PartnerClient,
  TransferReceipt,
  TransferReceiptApplication,
  TransferReceiptParams,
  WeChatPay,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const partner: PartnerClient
declare const bill: Bill
declare const key: TransferReceiptParams
const out_bill_no = 'B202612251'
const transfer_bill_no = '1330000071100999991182026122500019480001'
const { apply, get, download, downloadToFile } = client.fundApp.mchTransfer.elecSign
const applications: APIPromise<TransferReceiptApplication>[] = [
  apply({ out_bill_no }),
  apply({ transfer_bill_no }),
  apply(key),
]
const queries: APIPromise<TransferReceipt>[] = [
  get({ out_bill_no }),
  get({ transfer_bill_no }),
  get(key),
]
const receipt = await get(key)
const amount: APIPromise<number> = downloadToFile(receipt, 'receipt.pdf', {
  maxOutputBytes: 1_000_000,
})
const bytes: APIPromise<Buffer> = download(receipt, { timeout: 10_000 })
void [applications, queries, amount, bytes]
// @ts-expect-error 回单仅支持普通商户
partner.fundApp.mchTransfer.elecSign.get({ out_bill_no })
// @ts-expect-error 两种单号互斥
apply({ out_bill_no, transfer_bill_no })
// @ts-expect-error 查询也只能选一种单号
get({ out_bill_no, transfer_bill_no })
// @ts-expect-error 必须提供转账单号
apply({})
// @ts-expect-error 回单查询不能使用支付订单号
get({ transaction_id: '123' })
// @ts-expect-error 受理响应不能作为下载凭证
download(await apply({ out_bill_no }))
// @ts-expect-error 不接受下载地址
download('https://example.test')
// @ts-expect-error 回单与账单凭证隔离
download(bill)
// @ts-expect-error 账单与回单凭证隔离
client.bill.download(receipt)
// @ts-expect-error 不支持重放下载
download(receipt, { maxRetries: 2 })
// @ts-expect-error 文件下载需要目标路径
downloadToFile(receipt)
