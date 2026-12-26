import type {
  APIPromise,
  EcommerceRefund,
  EcommerceRefundAdvanceReturn,
  EcommerceRefundCreated,
  EcommerceRefundGetParams,
  PartnerClient,
  PartnerEcommerceRefundsResource,
  WeChatPay,
} from 'wechatpay-next'

declare const platform: PartnerClient
declare const direct: WeChatPay
declare const query: EcommerceRefundGetParams

const { apply, get, applyAbnormalRefund }: PartnerEcommerceRefundsResource =
  platform.ecommerce.refunds
const { get: getReturnAdvance, create: returnAdvance } = platform.ecommerce.refunds.returnAdvance
const sub_mchid = '1900000109'
const business = { sub_mchid, out_refund_no: 'RE0101' }
const key = { sub_mchid, refund_id: '50001' }
const order = { ...business, transaction_id: '42001', amount: { total: 200, refund: 100 } }
const created: APIPromise<EcommerceRefundCreated> = apply({
  ...order,
  refund_account: 'REFUND_SOURCE_PARTNER_ADVANCE',
})
apply({
  ...business,
  out_trade_no: 'E01',
  amount: { total: 200, refund: 100, from: [{ account: 'AVAILABLE', amount: 100 }] },
})
apply({
  transaction_id: '420001',
  out_refund_no: 'R01',
  amount: order.amount,
  funds_account: 'UNSETTLED',
})
const byId: APIPromise<EcommerceRefund> = get(key)
const byBusiness: APIPromise<EcommerceRefund> = get(business)
const either: APIPromise<EcommerceRefund> = get(query)
const advance: APIPromise<EcommerceRefundAdvanceReturn> = returnAdvance(key)
const checked: APIPromise<EcommerceRefundAdvanceReturn> = getReturnAdvance(key)
const both = { ...business, ...key }
const processed: APIPromise<EcommerceRefund> = applyAbnormalRefund({
  ...both,
  type: 'MERCHANT_BANK_CARD',
})
applyAbnormalRefund({
  ...both,
  type: 'USER_BANK_CARD',
  bank_type: 'CMB_DEBIT',
  bank_account: '6222000000000000001',
  real_name: '测试用户',
})
void [created, byId, byBusiness, either, advance, checked, processed]

// @ts-expect-error 直连入口没有平台收付通
void direct.ecommerce.refunds
// @ts-expect-error 平台标识由客户端注入
apply({ ...order, sp_appid: 'wx0000000000000001' })
// @ts-expect-error 原交易标识必须二选一
apply({ ...order, out_trade_no: 'E01' })
// @ts-expect-error 缺少原交易标识
apply({ ...business, amount: order.amount })
// @ts-expect-error 资金账户与退款出资商户的枚举不同
apply({ ...order, refund_account: 'AVAILABLE' })
// @ts-expect-error 分账不可用余额通过 amount.from 指定
apply({ ...order, funds_account: 'UNAVAILABLE' })
// @ts-expect-error 只支持 CNY
apply({ ...order, amount: { ...order.amount, currency: 'USD' } })
// @ts-expect-error 查询标识不能同时传入
get(both)
// @ts-expect-error 缺少查询标识
get({ sub_mchid })
// @ts-expect-error 查询需要二级商户号
get({ refund_id: '50001' })
// @ts-expect-error 回补使用微信支付退款号
returnAdvance(business)
// @ts-expect-error 查回补需要二级商户号
getReturnAdvance({ refund_id: '50001' })
// @ts-expect-error 个人银行卡需要银行代码、卡号和姓名
applyAbnormalRefund({ ...both, type: 'USER_BANK_CARD' })
// @ts-expect-error 商户银行卡不传用户资料
applyAbnormalRefund({ ...both, type: 'MERCHANT_BANK_CARD', real_name: '测试用户' })
applyAbnormalRefund({
  ...both,
  type: 'USER_BANK_CARD',
  // @ts-expect-error 不接受信用卡
  bank_type: 'CMB_CREDIT',
  bank_account: '6222000000000000001',
  real_name: '测试用户',
})
