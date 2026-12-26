import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  Bill,
  SubMerchantBill,
  PartnerEcommerceBillResource,
  EcommerceExceptionBillParams,
  EcommerceExchangeBillParams,
  EcommerceFundFlowBillParams,
} from 'wechatpay-next'
declare const client: PartnerClient
declare const merchant: WeChatPay
const bills = client.ecommerce.bill satisfies PartnerEcommerceBillResource
const bill_date = '2026-12-23'
const aggregate = {
  bill_date,
  account_type: 'ALL',
  algorithm: 'AEAD_AES_256_GCM',
} satisfies EcommerceFundFlowBillParams
const exceptions = { bill_date, bill_type: 'NO_SUCC' } satisfies EcommerceExceptionBillParams
const fx = { bill_date, sub_mchid: '1900000109' } satisfies EcommerceExchangeBillParams
client.merchant.fund.withdraw.billType(exceptions) satisfies APIPromise<Bill>
client.fundsToOversea.billDownloadUrl(fx) satisfies APIPromise<Bill>
bills.fundFlowBill({
  ...aggregate,
  algorithm: 'SM4_GCM',
}) satisfies APIPromise<SubMerchantBill>
bills
  .fundFlowBill(aggregate)
  .then((b) => bills.downloadToFile(b, 'fund.csv') satisfies APIPromise<number>)
client.profitSharing.bills
  .ecommerce({ bill_date })
  .then((b) => bills.download(b) satisfies APIPromise<Buffer>)
// @ts-expect-error 不提供跨平台的目录入口
void merchant.ecommerce.bill
// @ts-expect-error 单商户账单走 client.bill.subMerchantFundFlowBill
bills.fundFlowBill({ ...aggregate, sub_mchid: '1900000109' })
// @ts-expect-error 必须选择加密算法
bills.fundFlowBill({ bill_date, account_type: 'ALL' })
// @ts-expect-error 平台汇总只允许 ALL
bills.fundFlowBill({ ...aggregate, account_type: 'BASIC' })
// @ts-expect-error 购付汇账单不支持指定压缩
client.fundsToOversea.billDownloadUrl({ bill_date, tar_type: 'GZIP' })
// @ts-expect-error 异常文件类型不可遗漏
client.merchant.fund.withdraw.billType({ bill_date })
// @ts-expect-error 提现异常文件不支持交易账单类型
client.merchant.fund.withdraw.billType({ bill_date, bill_type: 'REFUND' })
// @ts-expect-error 不接受任意字符串地址
bills.download('https://example.com')
