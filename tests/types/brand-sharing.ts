import type {
  PartnerClient,
  WeChatPay,
  APIPromise,
  BrandSharingOrder,
  BrandSharingRatio,
  BrandSharingRemaining,
  BrandSharingReturn,
  BrandSharingAllocation,
} from 'wechatpay-next'
declare const partner: PartnerClient
declare const direct: WeChatPay
const dist = partner.brand.profitSharing
const get = { transaction_id: '42001', out_order_no: 'S1', sub_mchid: '1002' }
const brand_mchid = '1001'
const receiver = { type: 'MERCHANT_ID', account: '1018', name: '供货商' } as const
const payment = { amount: 100, description: '货款' }
const split = { ...get, brand_mchid, finish: false }
const original = { sub_mchid: '1002', out_order_no: 'S1', out_return_no: 'R1' }
dist.orders
  .create({ ...split, receivers: [{ ...receiver, ...payment }] })
  .then((order) => order.status satisfies 'PROCESSING' | 'FINISHED' | undefined)
dist.orders.get(get) satisfies APIPromise<BrandSharingOrder>
dist.finishOrder({ ...get, description: '解冻' })
dist.brandConfigs({ brand_mchid }) satisfies APIPromise<BrandSharingRatio>
dist.orders.amounts({ transaction_id: '42001' }) satisfies APIPromise<BrandSharingRemaining>
dist.returnOrders.get(original) satisfies APIPromise<BrandSharingReturn>
dist.returnOrders.create({ ...original, ...payment, return_mchid: receiver.account })
dist.receivers.add({ ...receiver, brand_mchid, relation_type: 'SUPPLIER' })
dist.receivers.delete({ brand_mchid, account: 'o1', type: 'PERSONAL_SUB_OPENID', sub_appid: 'wxB' })
// @ts-expect-error 商户号接收方必填名称
const unnamed: BrandSharingAllocation = { ...payment, type: 'MERCHANT_ID', account: '123' }
void unnamed
// @ts-expect-error 添加商户号接收方必填全称
dist.receivers.add({ brand_mchid, type: 'MERCHANT_ID', account: '123', relation_type: 'OTHERS' })
// @ts-expect-error 品牌主应用下的用户须指定 sub_appid
dist.receivers.delete({ brand_mchid, account: 'o1', type: 'PERSONAL_SUB_OPENID' })
// @ts-expect-error 品牌主 OpenID 分账同样要求 sub_appid
dist.orders.create({
  ...split,
  receivers: [{ type: 'PERSONAL_SUB_OPENID', account: 'o1', ...payment }],
})
// @ts-expect-error 不能指定两种原分账单号
dist.returnOrders.get({ ...original, order_id: 'abc' })
// @ts-expect-error 缺少原分账单号
dist.returnOrders.get({ out_return_no: 'R', sub_mchid: '321' })
// @ts-expect-error 直连无连锁品牌分账
void direct.brand.profitSharing
// @ts-expect-error 品牌号与收款商户号不是同一字段
dist.brandConfigs({ sub_mchid: '1001' })
// @ts-expect-error 品牌 ID 不能替代品牌主商户号
dist.brandConfigs({ brand_id: '1001' })
// @ts-expect-error 待分账金额按微信支付订单号查询
dist.orders.amounts({ brand_mchid })
