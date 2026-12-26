import type { PartnerClient } from 'wechatpay-next'
import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
  PartnerDeliveryPlanNotificationData,
  PartnerProductImageNotificationData,
} from 'wechatpay-next/callbacks'

type Scenario = 'partner_delivery_plan' | 'partner_product_coupon'
type Notice = EventMap[Scenario]
type CouponNotice = Extract<Notice, { event_type: 'PRODUCT_COUPON_SP.SEND' }>
type Delivery = Pick<NotificationRequest, 'headers' | 'rawBody'>

// 由服务商名下的投放计划、已授权批次或图片任务查出。不得从回调内容直接构造。
export type LocalTarget =
  | { kind: 'plan'; plan_id: string }
  | {
      kind: 'image'
      brand_id: string
      task_id: string
      image_generation_type: 'COMBINE_IMAGE' | 'CUT_OUT'
    }
  | {
      kind: 'coupon'
      brand_id: string
      product_coupon_id: string
      stock_id: string
      notify_appid: string
      stock_bundle_id?: string
    }

export type ProductJob = {
  event: Notice
  key: readonly string[]
}

function job(event: Notice, local: LocalTarget): ProductJob {
  const { event_type } = event
  switch (event_type) {
    case 'DELIVERY_PLAN.CHANGE': {
      const { plan_id, modify_time, plan_state, audit_state } = event.plaintext
      if (local.kind !== 'plan' || plan_id !== local.plan_id) throw new Error('计划归属不符')
      return { event, key: [event_type, plan_id, modify_time, plan_state, audit_state] }
    }
    case 'PRODUCT_COUPON_SP.IMAGE_GENERATION': {
      const { brand_id, task_id, image_generation_type, task_state } = event.plaintext
      if (
        local.kind !== 'image' ||
        local.brand_id !== brand_id ||
        local.task_id !== task_id ||
        local.image_generation_type !== image_generation_type
      )
        throw new Error('图片任务不符')
      return { event, key: [event_type, brand_id, task_id, task_state] }
    }
    case 'PRODUCT_COUPON_SP.SEND': {
      const { brand_id, product_coupon_id, stock_id, stock_bundle_id, appid, coupon_code } =
        event.plaintext
      if (
        local.kind !== 'coupon' ||
        local.brand_id !== brand_id ||
        local.product_coupon_id !== product_coupon_id ||
        local.stock_id !== stock_id ||
        local.stock_bundle_id !== stock_bundle_id ||
        local.notify_appid !== appid
      )
        throw new Error('批次或通知应用不符')
      // 多次优惠按每次收到的券逐张发放和确认，用户券组 ID 与发券单号可能重复。
      return { event, key: [event_type, brand_id, product_coupon_id, stock_id, coupon_code] }
    }
  }
}

/**
 * 服务端按通知地址绑定服务商密钥与场景。投放计划单独设置回调地址，领券和图片生成共用商品券通知地址。
 * 验签后在本地读取授权记录，5 秒内可靠入库并应答。用服务商、通知 ID 及业务键去重，重复时核对内容。
 * 异步任务按计划、图片任务或用户券组串行处理。不要记录含手机号、OpenID、券码或附加信息的任务明文。
 */
export async function receiveProductNotice(
  receiver: Notifications,
  scenario: Scenario,
  { headers, rawBody }: Delivery,
  lookup: (event: Notice) => Promise<LocalTarget | undefined>,
  insertOnce: (job: ProductJob) => Promise<'created' | 'duplicate' | 'conflict'>,
): Promise<NotificationReply> {
  try {
    const event = await receiver.parse({ scenario, headers, rawBody })
    const local = await lookup(event)
    if (!local) return receiver.reject()
    const result = await insertOnce(job(event, local))
    return result === 'created' || result === 'duplicate'
      ? receiver.acknowledge()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}

// 在更新前对本地计划加锁。同一时刻状态冲突时，用原品牌和计划 ID 查询投放计划列表再处理。
export function deliveryPlanAction(
  current: PartnerDeliveryPlanNotificationData,
  next: PartnerDeliveryPlanNotificationData,
) {
  if (current.plan_id !== next.plan_id) throw new Error('计划不符')
  const difference = Date.parse(next.modify_time) - Date.parse(current.modify_time)
  if (difference < 0) return 'ignore'
  if (difference === 0)
    return current.plan_state === next.plan_state && current.audit_state === next.audit_state
      ? 'ignore'
      : 'query'
  return current.plan_state === 'TERMINATED' || current.plan_state === 'EXPIRED' ? 'query' : 'apply'
}

// 图片通知无版本号。终态不能被执行中的旧消息覆盖，终态冲突时使用原任务 ID、类型和品牌补查。
export function imageTaskAction(
  current: PartnerProductImageNotificationData['task_state'],
  next: PartnerProductImageNotificationData,
) {
  if (next.task_state === 'PROCESSING') return current === 'PROCESSING' ? 'query' : 'ignore'
  if (current === 'PROCESSING') return 'apply'
  return 'query'
}

/**
 * 在后台执行。issueOnce 核验用户、发券单、券组次序和应用绑定关系，在品牌侧幂等发放同一张券。
 * 每张券保存唯一确认单号，只有取得首次提交权的任务才发送。超时保留原任务，再次执行时只查原券。
 * 本例要求通知 AppID 已与服务商绑定。会员卡积分兑券另走积分兑换流程。
 */
export async function confirmReceivedCoupon(
  partner: PartnerClient,
  event: CouponNotice,
  issueOnce: (event: CouponNotice) => Promise<{ out_request_no: string; first: boolean }>,
) {
  const {
    brand_id,
    product_coupon_id,
    stock_id,
    coupon_code,
    openid,
    appid,
    send_request_no,
    user_coupon_bundle_id,
  } = event.plaintext
  const id = { brand_id, product_coupon_id, stock_id, coupon_code, openid, appid }
  const { out_request_no, first } = await issueOnce(event)
  const { users } = partner.marketing.partner.productCoupon
  const coupon = first
    ? await users.coupons.confirm({ ...id, out_request_no })
    : await users.coupons.get(id)
  if (
    coupon.send_request_no !== send_request_no ||
    coupon.user_product_coupon_bundle_info?.user_coupon_bundle_id !== user_coupon_bundle_id ||
    (coupon.confirm_request_no !== undefined && coupon.confirm_request_no !== out_request_no)
  )
    throw new Error('发券记录不符，请核对原券')
  // 确认结果未明时保留待查状态。是否可以核销仍须另外判断券状态和有效期。
  return {
    state: coupon.coupon_state,
    confirmed: coupon.confirm_request_no === out_request_no && coupon.coupon_state !== 'CONFIRMING',
  }
}
