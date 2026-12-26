import type {
  APIPromise,
  Bill,
  BillPart,
  BillDownloadOptions,
  BillsResource,
  FundFlowBillParams,
  PartnerBillsResource,
  PartnerClient,
  PartnerTradeBillParams,
  SubMerchantBill,
  SubMerchantFundFlowBillParams,
  TradeBillParams,
  WeChatPay,
} from 'wechatpay-next'

declare const merchant: WeChatPay
declare const partner: PartnerClient
declare const bill: Bill
declare const parts: SubMerchantBill
const direct: BillsResource = merchant.bills
const service: PartnerBillsResource = partner.bills
const date = { bill_date: '2026-12-24' }
const normal: TradeBillParams = { ...date, bill_type: 'ALL', tar_type: 'GZIP' }
const trade: PartnerTradeBillParams = { ...normal, sub_mchid: '1910000001' }
const account: FundFlowBillParams = { ...date, account_type: 'OPERATION' }
const encrypted: SubMerchantFundFlowBillParams = {
  ...date,
  sub_mchid: '1910000001',
  account_type: 'DEPOSIT',
  algorithm: 'AEAD_AES_256_GCM',
}
const options: BillDownloadOptions = {
  maxDownloadBytes: 128,
  maxOutputBytes: 256,
  timeout: 5000,
  signal: new AbortController().signal,
}
const { download, downloadToFile, subMerchantFundFlowBill } = service
const basic: APIPromise<Bill>[] = [
  direct.tradeBill(normal),
  direct.fundFlowBill(account),
  service.tradeBill(date),
  service.tradeBill(trade),
  service.fundFlowBill(account),
]
const sub: APIPromise<SubMerchantBill> = subMerchantFundFlowBill(encrypted)
const file: APIPromise<number> = downloadToFile(parts, 'test.csv', options)
const bytes: APIPromise<Buffer>[] = [
  download(parts),
  download(bill, options),
  direct.download(bill),
]
const entries: BillPart[] | undefined = parts.download_bill_list
void [basic, sub, file, bytes, entries]
// @ts-expect-error 普通商户不支持子商户资金账单
direct.subMerchantFundFlowBill(encrypted)
// @ts-expect-error 服务商资金账单不得混用子商户筛选
service.fundFlowBill({ ...account, sub_mchid: '1910000001' })
// @ts-expect-error 直连交易账单不能按子商户查询
direct.tradeBill({ ...date, sub_mchid: '1910000001' })
// @ts-expect-error 全量交易账单须省略 sub_mchid
service.tradeBill({ ...date, sub_mchid: undefined })
// @ts-expect-error V2 和 V3 枚举不同
direct.tradeBill({ ...date, bill_type: 'RECHARGE_REFUND' })
// @ts-expect-error 保证金仅适用于子商户资金账单
service.fundFlowBill({ ...date, account_type: 'DEPOSIT' })
// @ts-expect-error 必须指定加密算法
service.subMerchantFundFlowBill({ ...date, sub_mchid: '1910000001', account_type: 'BASIC' })
// @ts-expect-error 必须指定子商户号
subMerchantFundFlowBill({ ...date, account_type: 'FEES', algorithm: 'SM4_GCM' })
// @ts-expect-error 下载只接受同一客户端申请的结果
download(bill.download_url)
// @ts-expect-error 普通商户不接受加密分片结果
direct.download(parts)
// @ts-expect-error 下载不支持自动重试
download(bill, { maxRetries: 1 })
// @ts-expect-error 写入文件必须显式给出路径
downloadToFile(bill)
