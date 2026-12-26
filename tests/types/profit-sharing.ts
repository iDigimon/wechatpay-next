import type {
  APIPromise,
  PartnerClient,
  PartnerProfitSharingOrder,
  ProfitSharingBill,
  ProfitSharingMaxRatio,
  ProfitSharingOrder,
  ProfitSharingRemaining,
  WeChatPay,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const partner: PartnerClient
const sub_mchid = '1900000109'
const transaction_id = '4200000000202612250000000001'
const base = { transaction_id, out_order_no: 'PS20261226' }
const personal = {
  type: 'PERSONAL_OPENID',
  account: 'user',
  amount: 50,
  description: '服务费',
} as const
const merchant = {
  ...personal,
  type: 'MERCHANT_ID',
  account: '1900000100',
  name: '示例商户',
} as const
const sub = { ...personal, type: 'PERSONAL_SUB_OPENID' } as const
const params = { ...base, unfreeze_unsplit: false }
const { create, get, unfreeze } = client.profitSharing.orders
const { amounts } = client.profitSharing.transactions
const query: APIPromise<ProfitSharingOrder> = get(base)
const money: APIPromise<ProfitSharingRemaining> = amounts({ transaction_id }, { maxRetries: 1 })
const order: ProfitSharingOrder = await create({ ...params, receivers: [merchant, personal] })
const sp: PartnerProfitSharingOrder = await partner.profitSharing.orders.create({
  ...params,
  sub_mchid,
  receivers: [merchant, personal],
})
await partner.profitSharing.orders.create({
  ...params,
  sub_mchid,
  sub_appid: 'wxSub',
  receivers: [merchant, sub],
})
await partner.profitSharing.orders.create({
  ...params,
  sub_mchid,
  receivers: [
    {
      type: 'MERCHANT_ID',
      account: '1900000100',
      name: '示例商户',
      amount: 25,
      description: '配送费',
    },
  ],
})
const configs: APIPromise<ProfitSharingMaxRatio> = partner.profitSharing.merchantConfigs({
  sub_mchid,
})
const ratio: number = (await configs).max_ratio
partner.profitSharing.transactions.amounts({
  transaction_id,
}) satisfies APIPromise<ProfitSharingRemaining>
await partner.profitSharing.orders.get({ ...base, sub_mchid })
await partner.profitSharing.orders.unfreeze({ ...base, sub_mchid, description: '完结' })
await unfreeze({ ...base, description: '完结' })
const bill: ProfitSharingBill = await client.profitSharing.bills({ bill_date: '2026-12-24' })
const content: Buffer = await client.bill.download(bill)
await partner.profitSharing.bills({ bill_date: '2026-12-24', sub_mchid, tar_type: 'GZIP' })
void [query, money, order, sp, ratio, content]
// @ts-expect-error 分账剩余金额仅使用路径末段 amounts
void client.profitSharing.remaining
// @ts-expect-error 最大比例查询仅服务商可用
client.profitSharing.merchantConfigs({ sub_mchid })
// @ts-expect-error 服务商必须指定特约商户号
partner.profitSharing.merchantConfigs({})
// @ts-expect-error 直连剩余金额查询需要微信支付订单号
amounts({ out_trade_no: 'T01' })
// @ts-expect-error 服务商剩余金额查询按交易号，无子商户查询参数
partner.profitSharing.transactions.amounts({ transaction_id, sub_mchid })
// @ts-expect-error 待分金额按微信支付订单号查，不接受商户分账单号
partner.profitSharing.transactions.amounts({ transaction_id, out_order_no: base.out_order_no })
// @ts-expect-error 查分账单要传原微信订单号
get({ out_order_no: 'PS1' })
// @ts-expect-error 服务商查分账单要指定出资方
partner.profitSharing.orders.get(base)
// @ts-expect-error 商户接收方需要实名
create({ ...params, receivers: [{ ...personal, type: 'MERCHANT_ID', account: sub_mchid }] })
// @ts-expect-error 子商户应用下的个人接收方需要 sub_appid
partner.profitSharing.orders.create({ ...params, sub_mchid, receivers: [sub] })
// @ts-expect-error 直连不接受子商户的 OpenID
create({ ...params, receivers: [sub] })
// @ts-expect-error 由客户端注入 appid
create({ ...params, receivers: [personal], appid: 'wxOther' })
// @ts-expect-error 须明确是否解冻
create({ ...base, receivers: [personal] })
// @ts-expect-error 解冻仅需原交易号、新单号以及描述
unfreeze({ ...base, description: '完结', receivers: [personal] })
// @ts-expect-error 直连不按子商户筛选分账账单
client.profitSharing.bills({ bill_date: '2026-12-24', sub_mchid })
// @ts-expect-error 服务商需有意省略子商户号才能申请全量账单
partner.profitSharing.bills({ bill_date: '2026-12-24', sub_mchid: undefined })
// @ts-expect-error 分账账单没有交易账单类型
client.profitSharing.bills({ bill_date: '2026-12-24', bill_type: 'ALL' })
