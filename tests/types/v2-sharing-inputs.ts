import type {
  PayV2Client,
  V2Params,
  V2SharingAccount,
  V2SharingAllocation,
  V2SharingReceiver,
} from 'wechatpay-next/v2'

declare const client: PayV2Client
const sharing = client.profitSharing
const order = { transaction_id: 'TX01', out_order_no: 'P01' }
const merchant = { type: 'MERCHANT_ID', account: '1900000022' } as const
const personal = { type: 'PERSONAL_OPENID', account: 'openid' } as const
const account: V2SharingAccount = merchant
const receiver: V2SharingReceiver = { ...merchant, name: '甲商户', relation_type: 'STORE' }
sharing.receivers.add({ receiver })
sharing.receivers.add({ receiver: { ...personal, relation_type: 'STAFF' } })
sharing.receivers.add({
  receiver: { ...personal, name: '张三', relation_type: 'CUSTOM', custom_relation: '配送员' },
})
sharing.receivers.remove({ receiver: account })
// @ts-expect-error 添加商户接收方需要全称
sharing.receivers.add({ receiver: { ...merchant, relation_type: 'STORE' } })
// @ts-expect-error 自定义关系必须提供说明
sharing.receivers.add({ receiver: { ...personal, relation_type: 'CUSTOM' } })
sharing.receivers.add({
  // @ts-expect-error 自定义说明不能用于固定关系
  receiver: { ...personal, relation_type: 'STAFF', custom_relation: '店员' },
})
// @ts-expect-error 关系类型受枚举约束
sharing.receivers.add({ receiver: { ...personal, relation_type: 'UNKNOWN' } })
// @ts-expect-error 删除接收方只使用类型和账号
sharing.receivers.remove({ receiver: { ...personal, name: '张三' } })
// @ts-expect-error 不接受未校验的 JSON 文本
sharing.receivers.remove({ receiver: JSON.stringify(account) })

const allocation: V2SharingAllocation = { ...merchant, amount: 100, description: '分账' }
const items = [allocation, { ...allocation, ...personal, name: '张三' }] as const
const request: V2Params<'profitSharing.create'> = { ...order, receivers: items }
sharing.create(request)
sharing.createMulti(request)
sharing.get(order)
sharing.getAmounts({ transaction_id: order.transaction_id })
sharing.finish({ ...order, description: '完结' })
// @ts-expect-error 分账只允许个人校验姓名
sharing.create({ ...order, receivers: [{ ...allocation, name: '甲商户' }] })
// @ts-expect-error 分账列表按结构化数组传入
sharing.create({ ...order, receivers: JSON.stringify(items) })
// @ts-expect-error V2 无子应用接收方
sharing.createMulti({ ...order, receivers: [{ ...allocation, type: 'PERSONAL_SUB_OPENID' }] })
// @ts-expect-error 分账金额单位为分，类型为数字
sharing.createMulti({ ...order, receivers: [{ ...allocation, amount: '100' }] })
// @ts-expect-error 查询需要微信订单号和商户分账单号
sharing.get({ transaction_id: order.transaction_id })
// @ts-expect-error 剩余金额查询不接受商户分账单号
sharing.getAmounts({ transaction_id: order.transaction_id, out_order_no: 'P01' })
// @ts-expect-error 完结时需要原因
sharing.finish(order)

const refund = {
  out_return_no: 'R01',
  return_account_type: 'MERCHANT_ID',
  return_account: merchant.account,
  return_amount: 50,
  description: '退货',
} as const
const query = { out_return_no: refund.out_return_no }
sharing.returns.create({ ...refund, order_id: 'W01' })
sharing.returns.create({ ...refund, out_order_no: 'P01' })
sharing.returns.get({ ...query, order_id: 'W01' })
sharing.returns.get({ ...query, out_order_no: 'P01' })
// @ts-expect-error 回退需要指定原分账单
sharing.returns.create(refund)
// @ts-expect-error 原分账单号二选一
sharing.returns.create({ ...refund, order_id: 'W01', out_order_no: 'P01' })
// @ts-expect-error 仅支持商户接收方回退
sharing.returns.create({ ...refund, order_id: 'W01', return_account_type: 'PERSONAL_OPENID' })
// @ts-expect-error 查询回退也须指定原分账单
sharing.returns.get(query)
// @ts-expect-error 查询回退的原分账单号二选一
sharing.returns.get({ ...query, order_id: 'W01', out_order_no: 'P01' })
// @ts-expect-error 查询回退还需要商户回退单号
sharing.returns.get({ order_id: 'W01' })
