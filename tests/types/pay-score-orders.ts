import type {
  WeChatPay,
  PartnerClient,
  PayScoreOrderCreateParams,
  PayScoreOrderDetail,
  PayScoreOrderCreated,
  PayScoreOrderCanceled,
  PayScoreOrderModified,
  PayScoreOrderCompleted,
  PayScoreOrderSynced,
  PartnerPayScoreOrderCreated,
  PartnerPayScoreOrderDetail,
  APIPromise,
} from 'wechatpay-next'
declare const client: WeChatPay
declare const sp: PartnerClient
const { create, get, cancel, complete, modify, sync } = client.payScore.serviceOrder
const partner = sp.payScore.partner.serviceOrder
const key = { out_order_no: 'SC01', service_id: '1'.repeat(32) }
const child = { ...key, sub_mchid: '1900000109' }
const input = {
  ...key,
  service_introduction: '共享充电',
  notify_url: 'https://example.org/score',
  risk_fund: { name: 'CASH_DEPOSIT', amount: 1000 },
  time_range: { start_time: 'OnAccept' },
  need_user_confirm: true,
} as const satisfies PayScoreOrderCreateParams
create(input) satisfies APIPromise<PayScoreOrderCreated>
partner.create({
  ...input,
  ...child,
  sub_appid: 'wxApp',
}) satisfies APIPromise<PartnerPayScoreOrderCreated>
get(key) satisfies APIPromise<PayScoreOrderDetail>
get({ query_id: 'Q', service_id: key.service_id })
partner.get({
  query_id: 'Q',
  sub_mchid: child.sub_mchid,
}) satisfies APIPromise<PartnerPayScoreOrderDetail>
partner.get(child)
cancel({
  out_order_no: key.out_order_no,
  reason: '终止',
}) satisfies APIPromise<PayScoreOrderCanceled>
partner.cancel({ ...child, reason: '终止' }) satisfies APIPromise<void>
const bill = {
  total_amount: 200,
  post_payments: [
    { name: '收费标准', description: '2元/小时' },
    { name: '使用时长', description: '1小时' },
  ],
}
complete({ ...key, ...bill, profit_sharing: true }) satisfies APIPromise<PayScoreOrderCompleted>
partner.complete({
  ...child,
  ...bill,
  complete_time: '2026-12-21T01:22:33Z',
}) satisfies APIPromise<void>
modify({ ...key, ...bill, reason: '修正' }) satisfies APIPromise<PayScoreOrderModified>
partner.modify({ ...child, ...bill, reason: '修正' }) satisfies APIPromise<void>
const external = { type: 'Order_Paid', detail: { paid_time: '20261221' } } as const
sync({ ...key, ...external }) satisfies APIPromise<PayScoreOrderSynced>
partner.sync({ ...child, ...external }) satisfies APIPromise<void>
// @ts-expect-error 禁止跳过用户确认
create({ ...input, need_user_confirm: false })
// @ts-expect-error 应用由客户端注入
create({ ...input, appid: 'wx1' })
// @ts-expect-error 商户与服务商的业务字段不同
create({ ...input, sub_mchid: child.sub_mchid })
// @ts-expect-error 服务商须指定子商户
partner.create(input)
// @ts-expect-error 不能传空明细
partner.create({ ...input, ...child, post_payments: [{}] })
// @ts-expect-error 结束时间备注依赖对应时间
create({ ...input, time_range: { start_time: 'OnAccept', end_time_remark: '闭店' } })
// @ts-expect-error 服务时间段不可全空
partner.create({ ...input, ...child, time_range: {} })
// @ts-expect-error 只能传一种查询标识
get({ ...key, query_id: 'Q' })
// @ts-expect-error 单号或查单 ID 必填
partner.get({ sub_mchid: child.sub_mchid })
// @ts-expect-error 服务商也不能同时传两个查询标识
partner.get({ ...child, query_id: 'Q' })
// @ts-expect-error 直连查单需要服务 ID
get({ out_order_no: key.out_order_no })
// @ts-expect-error 取消需告知用户原因
cancel(key)
// @ts-expect-error 完结必须提供实际明细
complete({ ...key, total_amount: 0 })
// @ts-expect-error 直连完结不传 complete_time
complete({ ...key, ...bill, complete_time: '2026-12-21T01:22:33Z' })
// @ts-expect-error 调整须填写原因
partner.modify({ ...child, ...bill })
// @ts-expect-error 固定大小写
sync({ ...key, ...external, type: 'ORDER_PAID' })
// @ts-expect-error 同步须记录外部支付时间
partner.sync({ ...child, type: 'Order_Paid' })
