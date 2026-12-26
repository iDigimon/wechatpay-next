import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  EcommerceSettleInfo,
  EcommerceCombineJsapiPrepayParams,
  EcommerceJsapiPrepayParams,
  EcommerceSubsidyReturnParams,
} from 'wechatpay-next'

declare const platform: PartnerClient
declare const client: WeChatPay
declare const order: EcommerceJsapiPrepayParams
declare const basket: EcommerceCombineJsapiPrepayParams
declare const reversal: EcommerceSubsidyReturnParams
const { ecommerce: single } = platform.pay.partner.transactions
const { ecommerce: combined } = platform.combineTransactions
const { subsidies } = platform.ecommerce
const settle_info = { profit_sharing: true, subsidy_amount: 25 } satisfies EcommerceSettleInfo
single.jsapi({ ...order, settle_info }).then((r) => r.prepay_id)
combined.jsapi({ ...basket, time_start: '2026-12-26T08:30:00+08:00' })
platform.combineTransactions.ecommerce({ combine_out_trade_no: 'C001' }).then((result) => {
  for (const item of result.sub_orders ?? [])
    if (item.amount) item.amount.payer_currency satisfies 'CNY'
})
platform.pay.partner.transactions
  .ecommerce({ sub_mchid: '123', transaction_id: 'TX01' })
  .then((row) => row.transaction_id satisfies string)
const child = { sub_mchid: '123', out_trade_no: 'NO1' }
platform.pay.partner.transactions.ecommerce.close(child) satisfies APIPromise<void>
platform.combineTransactions.ecommerce.close({
  combine_out_trade_no: 'C001',
  sub_orders: [child],
}) satisfies APIPromise<void>
const transaction = { sub_mchid: '123', transaction_id: 'TX01', description: '交易补差' }
subsidies
  .create({ ...transaction, amount: 25 })
  .then((row) => row.result satisfies 'SUCCESS' | 'FAIL' | 'REFUND')
subsidies
  .return({ ...reversal, from: [{ account: 'AVAILABLE', amount: 25 }] })
  .then((row) => row.subsidy_refund_id)
subsidies.cancel(transaction).then((row) => row.result satisfies 'SUCCESS' | 'FAIL')
// @ts-expect-error 直连没有电商入口
void client.ecommerce
platform.pay.partner.transactions.jsapi({
  ...order,
  // @ts-expect-error 普通服务商原交易入口不收补差字段
  settle_info: { profit_sharing: true, subsidy_amount: 100 },
})
// @ts-expect-error 补差需要开启分账
single.jsapi({ ...order, settle_info: { profit_sharing: false, subsidy_amount: 1 } })
// @ts-expect-error 省略分账开关不能设置补差金额
const invalid: EcommerceSettleInfo = { subsidy_amount: 10 }
void invalid
combined.native({
  combine_out_trade_no: 'C123456',
  sub_orders: basket.sub_orders,
  notify_url: 'https://test.example/notify',
  // @ts-expect-error Native 合单没有起始时间
  time_start: '2026-12-26T10:00:00Z',
})
// @ts-expect-error 普通查单两种单号互斥
platform.pay.partner.transactions.ecommerce({
  transaction_id: 'T1',
  out_trade_no: 'NO1',
  sub_mchid: '123',
})
// @ts-expect-error 二级商户号不可省略
subsidies.create({ transaction_id: 'TX1', amount: 1, description: '补差' })
// @ts-expect-error 补差回退的账户类型不接受退款来源枚举
subsidies.return({ ...reversal, from: [{ account: 'UNSETTLED', amount: 25 }] })
// @ts-expect-error 取消补差没有金额参数
subsidies.cancel({ ...transaction, amount: 1 })
