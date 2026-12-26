import type {
  BusinessCircleReply,
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type Delivery = Pick<NotificationRequest, 'headers' | 'rawBody'>
type Favor = 'favor_use' | 'partner_favor_use'
type Circle = Extract<keyof EventMap, `business_circle_${string}`>
type CircleRoute =
  { scenario: Circle; subMchId?: never } | { scenario: `partner_${Circle}`; subMchId: string }

export type MarketingJob = {
  /** 通知 ID 在账户及事件内去重。 */
  id: string
  /** 由可信配置和验签后的业务字段构成，在数据库中按元组唯一约束。 */
  key: readonly string[]
  action: 'reviewCoupon' | 'checkUse' | 'checkAuthorization' | 'checkPayment' | 'checkRefund'
  /** 在受保护的任务表中保存核对所需字段，避免打印 OpenID 等明文。 */
  event: EventMap[Favor | CircleRoute['scenario']]
}

type InsertOnce = (job: MarketingJob) => Promise<'created' | 'duplicate' | 'conflict'>

/**
 * 可信路由固定场景和批次创建方密钥。用本地事务去重并持久化待核对任务。
 * 多次使用的消费金按券号和交易号区分。缺少交易号时进入人工或明细复核。
 * 间连模式先下载批次核销明细确定实际核销商户，不能将收款商户号当作二级商户号。
 */
export async function receiveFavorUse(
  receiver: Notifications,
  scenario: Favor,
  { headers, rawBody }: Delivery,
  insertOnce: InsertOnce,
): Promise<NotificationReply> {
  try {
    const event = await receiver.parse({ scenario, headers, rawBody })
    const { id, plaintext: coupon } = event
    const { stock_creator_mchid, stock_id, coupon_id, consume_information } = coupon
    const key = [stock_creator_mchid, event.event_type, stock_id, coupon_id]
    const result = await insertOnce({
      id,
      event,
      key: consume_information
        ? [...key, 'transaction', consume_information.transaction_id]
        : [...key, 'review', id],
      action: consume_information ? 'checkUse' : 'reviewCoupon',
    })
    return result === 'created' || result === 'duplicate'
      ? receiver.acknowledge()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}

function circleJob(event: EventMap[CircleRoute['scenario']]): MarketingJob {
  const { id, event_type } = event
  const base = [event.plaintext.mchid, event_type]
  switch (event_type) {
    case 'MALL_AUTH.ACTIVATE_CARD':
      // 开卡不等同授权。即使是 REGISTERED_AND_AUTHORIZATION_MODE 也先补查最新授权。
      return { id, event, action: 'checkAuthorization', key: [...base, event.plaintext.code, id] }
    case 'MALL_TRANSACTION.SUCCESS':
      // 手动和自动提交可能对应同一笔支付，不按 commit_tag 重复入账。
      return { id, event, action: 'checkPayment', key: [...base, event.plaintext.transaction_id] }
    case 'MALL_REFUND.SUCCESS':
      // 退款可能先于原交易到达。同一交易可部分退款多次，按退款单号去重。
      return {
        id,
        event,
        action: 'checkRefund',
        key: [...base, event.plaintext.transaction_id, event.plaintext.refund_id],
      }
  }
}

/**
 * 启动时固定商圈、小程序 AppID 和 APIv3 密钥。服务商另从绑定记录取商圈号。
 * 先在事务内按通知 ID、业务唯一键和内容核对，再应答。内容冲突或写入失败须返回失败。
 * 后台任务按原交易串行核对门店、会员、授权及退款累计金额，再同步积分。
 */
export async function receiveBusinessCircle(
  receiver: Notifications,
  route: CircleRoute,
  { headers, rawBody }: Delivery,
  insertOnce: InsertOnce,
): Promise<BusinessCircleReply> {
  try {
    const event =
      route.subMchId === undefined
        ? await receiver.parse({ scenario: route.scenario, headers, rawBody })
        : await receiver
            .forSubMerchant(route.subMchId)
            .parse({ scenario: route.scenario, headers, rawBody })
    const result = await insertOnce(circleJob(event))
    return result === 'created' || result === 'duplicate'
      ? receiver.acknowledgeBusinessCircle()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}
