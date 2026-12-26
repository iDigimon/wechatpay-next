import type { PartnerClient } from 'wechatpay-next'
import type {
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type Delivery = Pick<NotificationRequest<'partner_merchant_notify'>, 'headers' | 'rawBody'>
export type MerchantNoticeJob = Readonly<{
  id: string
  subMchId: string
  topic: string
  businessCode: string | undefined
  businessState: string | undefined
  businessTime: string | undefined
}>

/**
 * 合作伙伴平台调试订阅地址时使用。测试消息仅用于验证接收地址，不产生业务任务。
 * 见 https://pay.weixin.qq.com/doc/v3/partner/4016022264.md
 */
export async function verifySubscriptionAddress(
  notifications: Notifications,
  request: Delivery,
): Promise<NotificationReply> {
  try {
    const { plaintext } = await notifications.forSubMerchant('00000000000').parse({
      scenario: 'partner_merchant_notify',
      headers: request.headers,
      rawBody: request.rawBody,
    })
    if (
      plaintext.topic_name.topic_english_name === 'test' &&
      plaintext.message_content.business_state === 'TEST'
    )
      return notifications.acknowledge()
    return notifications.reject()
  } catch {
    return notifications.reject()
  }
}

/**
 * 由服务端路由配置本服务商的密钥和已确认受理关系的子商户号。未提供 merchant_code 的
 * 平台公告等主题应由专用入口处理。调试主题 test 也不能用于生产业务。
 *
 * 在同一数据库事务内以（服务商号，通知 ID）为唯一键持久化任务。相同内容重复投递
 * 返回 duplicate，已有 ID 的商户、主题或业务内容冲突返回 conflict。提交失败应抛错。
 */
export async function receiveMerchantSubscription(
  notifications: Notifications,
  subMchId: string,
  request: Delivery,
  insertOnce: (job: MerchantNoticeJob) => Promise<'created' | 'duplicate' | 'conflict'>,
): Promise<NotificationReply> {
  try {
    const { id, plaintext } = await notifications.forSubMerchant(subMchId).parse({
      scenario: 'partner_merchant_notify',
      headers: request.headers,
      rawBody: request.rawBody,
    })
    const { message_content: content, topic_name } = plaintext
    const result = await insertOnce({
      id,
      subMchId,
      topic: topic_name.topic_english_name,
      businessCode: content.business_code,
      businessState: content.business_state,
      businessTime: content.business_time,
    })
    if (result === 'created' || result === 'duplicate') return notifications.acknowledge()
    return notifications.reject()
  } catch {
    return notifications.reject()
  }
}

const limitationStates = new Set([
  'PUNISHMENT',
  'RECOVERY',
  'DELAYPUNISHMENT',
  'PUNISHMENTCANCELLED',
])

/**
 * 后台按子商户串行处理已持久化的任务。limitationTopic 来自合作伙伴平台已订阅的
 * “商户新增管控流水通知”英文标识。未知主题或状态留待人工核实，补查失败时保留任务重试。
 */
export async function reconcileMerchantSubscription(
  client: PartnerClient,
  limitationTopic: string,
  job: MerchantNoticeJob,
) {
  if (
    job.topic === 'test' ||
    job.topic !== limitationTopic ||
    !job.businessState ||
    !limitationStates.has(job.businessState)
  )
    return { action: 'review' } as const

  // 通知可能乱序。即使收到解除流水，仍须查询当前全部受限能力，不能直接恢复业务。
  const current = await client.mchOperationManage.merchantLimitations.get({
    sub_mchid: job.subMchId,
  })
  const related = job.businessCode
    ? current.recovery_specifications?.find((row) => row.limitation_case_id === job.businessCode)
    : undefined
  return { action: 'queried', current, related } as const
}
