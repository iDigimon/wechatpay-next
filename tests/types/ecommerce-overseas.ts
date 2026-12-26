import type {
  APIPromise,
  EcommerceOverseasCreateParams,
  EcommerceOverseasOrder,
  EcommerceOverseasRemaining,
  PartnerClient,
  PartnerFundsToOverseaResource,
  WeChatPay,
} from 'wechatpay-next'

declare const direct: WeChatPay
declare const platform: PartnerClient
const { transactions, orders }: PartnerFundsToOverseaResource = platform.fundsToOversea
const { availableAbroadAmounts } = transactions
const { create, get } = orders
const payment = { sub_mchid: '1900000109', transaction_id: '4201001' }
const key = { ...payment, out_order_id: 'FX_01' }
const details = {
  ...key,
  amount: 100,
  foreign_currency: 'USD',
  goods_info: [
    { goods_name: '茶', goods_category: '饮品/茶', goods_unit_price: 100, goods_quantity: 1 },
  ],
  seller_info: {
    oversea_business_name: '示例企业',
    oversea_shop_name: '示例茶行',
    seller_id: 'T01',
  },
  payee_info: { payee_id: 'P001' },
}
const ordinary: EcommerceOverseasCreateParams = {
  ...details,
  express_info: { courier_number: 'F01', express_company_name: '示例快递' },
}
const available: APIPromise<EcommerceOverseasRemaining> = availableAbroadAmounts(payment)
const accepted: APIPromise<EcommerceOverseasOrder> = create(ordinary)
const queried: APIPromise<EcommerceOverseasOrder> = get(key)
void [available, accepted, queried]
create({ ...details, amount: 20, presale_info: { type: 'DEPOSIT', total_amount: 100 } })
create({
  ...ordinary,
  amount: 20,
  presale_info: { type: 'DEPOSIT', total_amount: 100, balance_transaction_id: '4201002' },
})
create({
  ...ordinary,
  amount: 80,
  presale_info: { type: 'BALANCE', total_amount: 100, deposit_transaction_id: '4201002' },
})

// @ts-expect-error 直连商户无平台收付通接口
void direct.fundsToOversea
// @ts-expect-error 剩余额度查询必须指定二级商户
availableAbroadAmounts({ transaction_id: '4201001' })
// @ts-expect-error 查询剩余可出境金额不接受出境单号
availableAbroadAmounts({ ...payment, out_order_id: key.out_order_id })
// @ts-expect-error 额度按微信支付订单查询
availableAbroadAmounts({ sub_mchid: '1900000109', out_trade_no: 'O01' })
// @ts-expect-error 出境结果必须带原微信支付单号
get({ sub_mchid: payment.sub_mchid, out_order_id: key.out_order_id })
// @ts-expect-error 缺少商户出境单号
get(payment)
// @ts-expect-error 缺少收款人、商品与卖家
create({ ...key, amount: 100, foreign_currency: 'USD' })
// @ts-expect-error 不指定其他平台身份
create({ ...ordinary, sp_mchid: '1900000001' })
// @ts-expect-error 金额为人民币分
create({ ...ordinary, amount: '100' })
// @ts-expect-error 商品单价和数量必填
create({ ...ordinary, goods_info: [{ goods_name: '茶', goods_category: '茶' }] })
// @ts-expect-error 收款人使用微信支付分配的识别号
create({ ...ordinary, payee_info: { openid: 'abc' } })
// @ts-expect-error 预售仅区分定金与尾款
create({ ...ordinary, presale_info: { type: 'PREPAY', total_amount: 100 } })
// @ts-expect-error 尾款须关联定金订单
create({ ...ordinary, presale_info: { type: 'BALANCE', total_amount: 100 } })
create({
  ...ordinary,
  // @ts-expect-error 定金不能填关联定金单号
  presale_info: { type: 'DEPOSIT', total_amount: 100, deposit_transaction_id: '4201001' },
})
