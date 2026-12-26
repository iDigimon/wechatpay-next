import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  Bill,
  SubMerchantBill,
  PartnerEcommerceBillsResource,
  EcommerceExceptionBillParams,
  EcommerceExchangeBillParams,
  EcommerceFundFlowBillParams,
} from 'wechatpay-next'
declare const client: PartnerClient
declare const merchant: WeChatPay
const bills = client.ecommerce.bills satisfies PartnerEcommerceBillsResource
const bill_date = '2026-12-23'
const aggregate = {
  bill_date,
  account_type: 'ALL',
  algorithm: 'AEAD_AES_256_GCM',
} satisfies EcommerceFundFlowBillParams
const exceptions = { bill_date, bill_type: 'NO_SUCC' } satisfies EcommerceExceptionBillParams
const fx = { bill_date, sub_mchid: '1900000109' } satisfies EcommerceExchangeBillParams
bills.withdrawalExceptions(exceptions) satisfies APIPromise<Bill>
bills.overseas(fx) satisfies APIPromise<Bill>
bills.subMerchantFundFlow({
  ...aggregate,
  algorithm: 'SM4_GCM',
}) satisfies APIPromise<SubMerchantBill>
bills
  .subMerchantFundFlow(aggregate)
  .then((b) => bills.downloadToFile(b, 'fund.csv') satisfies APIPromise<number>)
bills.profitSharing({ bill_date }).then((b) => bills.download(b) satisfies APIPromise<Buffer>)
// @ts-expect-error 不提供跨平台的目录入口
void merchant.ecommerce.bills
// @ts-expect-error 单商户账单走 client.bills
bills.subMerchantFundFlow({ ...aggregate, sub_mchid: '1900000109' })
// @ts-expect-error 必须选择加密算法
bills.subMerchantFundFlow({ bill_date, account_type: 'ALL' })
// @ts-expect-error 平台汇总只允许 ALL
bills.subMerchantFundFlow({ ...aggregate, account_type: 'BASIC' })
// @ts-expect-error 购付汇账单不支持指定压缩
bills.overseas({ bill_date, tar_type: 'GZIP' })
// @ts-expect-error 异常文件类型不可遗漏
bills.withdrawalExceptions({ bill_date })
// @ts-expect-error 提现异常文件不支持交易账单类型
bills.withdrawalExceptions({ bill_date, bill_type: 'REFUND' })
// @ts-expect-error 不接受任意字符串地址
bills.download('https://example.com')
