import type { PartnerClient } from 'wechatpay-next'
import type {
  EventMap,
  LegacyViolationData,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'
import { receiveMerchantSubscription, type MerchantNoticeJob } from './merchant-subscription.js'

type Delivery = Pick<NotificationRequest, 'headers' | 'rawBody'>
export type ViolationSignal =
  | Readonly<{
      source: 'legacy'
      id: string
      subMchId: string
      event: EventMap['partner_legacy_violation']['event_type']
      recordId: string
      punishTime: string
      riskType: LegacyViolationData['risk_type']
    }>
  | (MerchantNoticeJob & { readonly source: 'subscription' })

// 在服务商的数据库事务中按来源和通知 ID 去重。旧记录另按子商户、事件和 recordId
// 核对。申诉进度按不同通知 ID 留存，避免忽略同一记录的后续变化。相同键内容冲突须核实。
// 对同一子商户合并待查任务，持久化失败时抛错。勿将公司名、处罚描述或原始报文写入日志。
type Persist = (signal: ViolationSignal) => Promise<'created' | 'duplicate' | 'conflict'>

/**
 * 存量入口，按本地受理关系选择密钥和子商户。处理期望在 5 秒以内，
 * 先持久化再应答 204，重投时继续应答，去重记录应覆盖最长 48 小时重试窗口。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012079216.md
 */
export async function receiveLegacyViolation(
  notifications: Notifications,
  subMchId: string,
  request: Delivery,
  persist: Persist,
): Promise<NotificationReply> {
  try {
    const { id, event_type, plaintext } = await notifications.forSubMerchant(subMchId).parse({
      scenario: 'partner_legacy_violation',
      headers: request.headers,
      rawBody: request.rawBody,
    })
    const result = await persist({
      source: 'legacy',
      id,
      subMchId,
      event: event_type,
      recordId: plaintext.record_id,
      punishTime: plaintext.punish_time,
      riskType: plaintext.risk_type,
    })
    if (result === 'created' || result === 'duplicate') return notifications.acknowledge()
    return notifications.reject()
  } catch {
    return notifications.reject()
  }
}

/**
 * 在独立入口接收“商户新增管控流水通知”，主题英文名取自合作伙伴平台订阅配置。
 * 调试消息使用 verifySubscriptionAddress 单独处理。其他主题另设入口。
 */
export async function receiveLimitationSubscription(
  notifications: Notifications,
  subMchId: string,
  limitationTopic: string,
  request: Delivery,
  persist: Persist,
): Promise<NotificationReply> {
  return receiveMerchantSubscription(notifications, subMchId, request, async (job) => {
    if (job.topic !== limitationTopic || job.topic === 'test' || job.businessState === 'TEST')
      return 'conflict'
    return persist({ ...job, source: 'subscription' })
  })
}

const limitationStates = new Set([
  'PUNISHMENT',
  'RECOVERY',
  'DELAYPUNISHMENT',
  'PUNISHMENTCANCELLED',
])

/**
 * 后台按已绑定的服务商、子商户串行处理。合并同批信号查一次，失败保留任务。
 * 按查询快照幂等更新管控情况，不能按通知到达顺序直接停用或恢复权限。
 * 申诉成功后仍须核实管控是否解除，拦截与申诉的具体进度另行核实。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4016550707.md
 */
export async function reconcileViolations(
  client: PartnerClient,
  subMchId: string,
  signals: readonly ViolationSignal[],
) {
  if (!signals.length || signals.some((item) => item.subMchId !== subMchId))
    throw new Error('缺少对应子商户的通知或存在跨商户记录')

  const codes = new Set<string>()
  const review: ViolationSignal[] = []
  for (const signal of signals) {
    if (signal.source === 'legacy') {
      if (signal.event !== 'VIOLATION.PUNISH') review.push(signal)
    } else if (!signal.businessState || !limitationStates.has(signal.businessState)) {
      review.push(signal)
    } else if (signal.businessCode) {
      // 只按订阅流水的业务编号关联管控单据，旧 record_id 没有相同语义保证。
      codes.add(signal.businessCode)
    }
  }
  const current = await client.mchOperationManage.merchantLimitations.get({ sub_mchid: subMchId })
  const related = current.recovery_specifications?.filter(
    (item) => item.limitation_case_id && codes.has(item.limitation_case_id),
  )
  return { current, related, review }
}
