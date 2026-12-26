import type {
  EventMap,
  Notifications,
  NotificationReply,
  PartnerDeliveryPlanNotificationData,
  PartnerProductCouponNotificationData,
  PartnerProductImageNotificationData,
  ProductImageNoticeResult,
} from 'wechatpay-next/callbacks'
import type { PartnerClient, ProductImageNoticeResult as Image } from 'wechatpay-next'
import {
  confirmReceivedCoupon,
  deliveryPlanAction,
  imageTaskAction,
  receiveProductNotice,
} from '../../examples/product-notifications.js'

declare const receiver: Notifications
declare const partner: PartnerClient
const request = { headers: {}, rawBody: new Uint8Array() }
const placement = await receiver.parse({ ...request, scenario: 'partner_delivery_plan' })
placement.event_type satisfies 'DELIVERY_PLAN.CHANGE'
placement.resource.original_type satisfies 'delivery_plan'
const plan: PartnerDeliveryPlanNotificationData = placement.plaintext
deliveryPlanAction(plan, plan) satisfies 'ignore' | 'apply' | 'query'
plan.plan_state satisfies 'CREATED' | 'DELIVERING' | 'PAUSED' | 'TERMINATED' | 'EXPIRED'
plan.audit_state satisfies 'INITIAL' | 'PROCESSING' | 'PASSED' | 'REJECTED'
// @ts-expect-error 投放回调使用审核状态原值，与查询筛选字段区分
plan.audit_state satisfies 'AUDIT_PASSED'

const product = await receiver.parse({ ...request, scenario: 'partner_product_coupon' })
product satisfies EventMap['partner_product_coupon']
const issue = async () => ({ first: true, out_request_no: 'CONFIRM-123' })
switch (product.event_type) {
  case 'PRODUCT_COUPON_SP.SEND': {
    product.resource.original_type satisfies 'transaction' | 'coupon'
    const row: PartnerProductCouponNotificationData = product.plaintext
    row.coupon_code satisfies string
    row.channel_custom_info satisfies string | undefined
    if (row.stock_bundle_id !== undefined) row.user_coupon_bundle_id satisfies string
    const confirmed = await confirmReceivedCoupon(partner, product, issue)
    confirmed.confirmed satisfies boolean
    // @ts-expect-error 领券通知没有图片任务状态
    row.task_state satisfies string
    // @ts-expect-error 多次优惠的批次组与用户券组编号成对出现
    const half: PartnerProductCouponNotificationData = {
      ...row,
      stock_bundle_id: 'G1',
      user_coupon_bundle_id: undefined,
    }
    void half
    break
  }
  case 'PRODUCT_COUPON_SP.IMAGE_GENERATION': {
    product.resource.original_type satisfies 'product_coupon' | 'coupon'
    const task: PartnerProductImageNotificationData = product.plaintext
    imageTaskAction('PROCESSING', task) satisfies 'ignore' | 'apply' | 'query'
    if (task.task_state === 'SUCCESS') {
      const result: ProductImageNoticeResult =
        task.image_generation_type === 'CUT_OUT' ? task.cut_out_result : task.combine_image_result
      result satisfies Image
      result.image_url satisfies string
    } else {
      task.combine_image_result satisfies undefined
      task.cut_out_result satisfies undefined
    }
    // @ts-expect-error 图片通知不可用于确认发券
    await confirmReceivedCoupon(partner, product, issue)
    break
  }
  default:
    product satisfies never
}
const task = {
  brand_id: '71',
  task_id: 'image-1',
  image_generation_type: 'CUT_OUT',
  task_state: 'SUCCESS',
} as const
// @ts-expect-error 成功必须有对应类型图片
task satisfies PartnerProductImageNotificationData
const image = { image_url: 'https://wxpaylogo.qpic.cn/demo.png' }
const wrong = { ...task, combine_image_result: image }
// @ts-expect-error 抠图结果不能用拼图字段
wrong satisfies PartnerProductImageNotificationData
const done = { ...task, cut_out_result: image }
done satisfies PartnerProductImageNotificationData
const pending = { ...done, task_state: 'PROCESSING' } as const
// @ts-expect-error 进行中的任务没有成功结果
pending satisfies PartnerProductImageNotificationData

const scoped = receiver.forSubMerchant('1900000109')
for (const scenario of ['partner_delivery_plan', 'partner_product_coupon'] as const) {
  // @ts-expect-error 两种通知都不接受子商户绑定
  await scoped.parse({ scenario, ...request })
  // @ts-expect-error 不能用未经授权的子商户标识替代计划或品牌归属验证
  await receiver.parse({ scenario, subMchId: '1900000109', ...request })
  const reply: NotificationReply = await receiveProductNotice(
    receiver,
    scenario,
    request,
    async () => undefined,
    async () => 'conflict',
  )
  void reply
}
