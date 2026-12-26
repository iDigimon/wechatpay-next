import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  EcommerceSharingAllocation,
  EcommerceSharingCreated,
  EcommerceSharingOrder,
  EcommerceSharingRemaining,
  EcommerceSharingReceiver,
  EcommerceSharingReturn,
  EcommerceSharingUnfrozen,
} from 'wechatpay-next'

declare const platform: PartnerClient
declare const direct: WeChatPay
const sharing = platform.ecommerce.profitSharing
const key = {
  sub_mchid: '1900000109',
  transaction_id: '4200000000202612260000000001',
  out_order_no: 'ES_1|@A',
}
const shop: EcommerceSharingAllocation = {
  type: 'MERCHANT_ID',
  receiver_account: '1900000001',
  receiver_name: '示例平台有限公司',
  amount: 20,
  description: '服务费',
}
const user: EcommerceSharingAllocation = {
  type: 'PERSONAL_OPENID',
  receiver_account: 'openID',
  amount: 3,
  description: '返现',
}
const request = { ...key, receivers: [shop, user], finish: false }
const split: APIPromise<EcommerceSharingCreated> = sharing.orders.create(request)
const check: APIPromise<EcommerceSharingOrder> = sharing.orders.get(key)
const unfreeze: APIPromise<EcommerceSharingUnfrozen> = sharing.finishOrder({
  ...key,
  out_order_no: 'ES_F',
  description: '完结',
})
const remaining: APIPromise<EcommerceSharingRemaining> = sharing.orders.amounts({
  transaction_id: key.transaction_id,
})
const status: string | undefined = (await split).status
const finish: number | undefined = (await check).finish_amount
const merchant = { type: 'MERCHANT_ID', account: shop.receiver_account } as const
const personal = { type: 'PERSONAL_OPENID', account: user.receiver_account } as const
const saved: APIPromise<EcommerceSharingReceiver> = sharing.receivers.add({
  ...merchant,
  relation_type: 'PLATFORM',
  name: '示例平台有限公司',
})
void sharing.receivers.add({ ...personal, relation_type: 'OTHERS' })
void sharing.receivers.delete(personal)
const pair = { sub_mchid: key.sub_mchid, out_return_no: 'ER|1' }
const byOrder = { ...pair, order_id: '3008450000202612260000000001' }
const byOriginal = { ...pair, out_order_no: key.out_order_no }
const details = { return_mchid: '1900000001', description: '退款', amount: 5 }
const returned: APIPromise<EcommerceSharingReturn> = sharing.returnOrders.create({
  ...details,
  ...byOrder,
  transaction_id: key.transaction_id,
})
void sharing.returnOrders.create({ ...details, ...byOriginal })
void sharing.returnOrders.get(byOrder)
const returnNo: string = (await sharing.returnOrders.get(byOriginal)).return_no
void [status, finish, saved, unfreeze, remaining, returned, returnNo]

// @ts-expect-error 直连商户无电商分账入口
direct.ecommerce.profitSharing.orders.create(request)
// @ts-expect-error 普通服务商分账使用不同的分账结构
platform.profitSharing.orders.create(request)
// @ts-expect-error 商户接收方必须提供全称或开户人姓名
const invalid: EcommerceSharingAllocation = {
  type: 'MERCHANT_ID',
  receiver_account: '1900000011',
  amount: 2,
  description: '交易',
}
void invalid
// @ts-expect-error 仅允许平台应用下的个人 OpenID
sharing.orders.create({ ...request, receivers: [{ ...user, type: 'PERSONAL_SUB_OPENID' }] })
// @ts-expect-error 平台 AppID 只取自配置
sharing.orders.create({ ...request, appid: 'wx00000' })
// @ts-expect-error 必须显式说明本次是否完结
sharing.orders.create({ ...key, receivers: [user] })
// @ts-expect-error 按二级商户范围查单
sharing.orders.get({ out_order_no: key.out_order_no, transaction_id: key.transaction_id })
// @ts-expect-error 解冻需要传描述
sharing.finishOrder(key)
// @ts-expect-error 剩余待分金额只按交易单号查询
sharing.orders.amounts({ transaction_id: key.transaction_id, sub_mchid: key.sub_mchid })
// @ts-expect-error 待分金额查询必须提供微信支付订单号
sharing.orders.amounts({ out_order_no: key.out_order_no })
// @ts-expect-error 平台接收方关系不支持普通分账的 CUSTOM
sharing.receivers.add({ ...personal, relation_type: 'CUSTOM' })
// @ts-expect-error 商户需明确名称
sharing.receivers.add({ ...merchant, relation_type: 'SUPPLIER' })
// @ts-expect-error 电商接收方全平台共享，不按子商户删除
sharing.receivers.delete({ ...merchant, sub_mchid: key.sub_mchid })
// @ts-expect-error 回退仅接受原分账的一个编号
sharing.returnOrders.create({ ...details, ...byOrder, ...byOriginal })
// @ts-expect-error 回退需要工单所对应的原分账单号
sharing.returnOrders.create({ ...details, ...pair })
// @ts-expect-error 回退查询不能只传回退单号
sharing.returnOrders.get(pair)
// @ts-expect-error 两种原分账单号不能并存
sharing.returnOrders.get({ ...byOrder, ...byOriginal })
// @ts-expect-error 本接口使用 return_no 而非普通分账的 return_id
const id: string = (await returned).return_id
void id
