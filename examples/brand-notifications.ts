import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'
import type { ExampleSharingLedger } from './sharing-notifications.js'

type Delivery = Pick<NotificationRequest, 'headers' | 'rawBody'>
type MemberEvent = EventMap['partner_brand_member']

/** 由可信配置提供模板归属。多品牌时按验签后的品牌和模板号从本地授权表查证。 */
export type BrandTemplate = {
  brand_id: string
  card_id: string
  appid: string
  code_mode: 'SYSTEM_ALLOCATE' | 'MERCHANT_ALLOCATE'
}

export type BrandMemberJob = {
  event: MemberEvent
  key: readonly string[]
  action: 'confirmMembership' | 'checkRemoval' | 'settleExchange' | 'syncMemberBalance'
}

function memberJob(event: MemberEvent, template: BrandTemplate): BrandMemberJob {
  const { brand_id, card_id, openid } = event.plaintext
  if (template.brand_id !== brand_id || template.card_id !== card_id)
    throw new Error('品牌或模板不匹配')
  const key = [brand_id, card_id, event.event_type]
  switch (event.event_type) {
    case 'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE': {
      // 商家分配模式由商家生成并保存唯一码，确认开卡时才传给平台。
      const allocated = event.plaintext.user_card_code !== undefined
      if (allocated !== (template.code_mode === 'SYSTEM_ALLOCATE'))
        throw new Error('卡码分配方式不符')
      return {
        event,
        key: [...key, openid, event.plaintext.create_time],
        action: 'confirmMembership',
      }
    }
    case 'BRAND_MEMBER_CARD_SP.USER_CARD.DELETE':
      // 未分配卡码也可能收到删除。先核实这一代卡，防止旧事件撤销新开卡。
      return { event, key: [...key, openid, event.plaintext.create_time], action: 'checkRemoval' }
    case 'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON':
      if (event.plaintext.appid !== template.appid) throw new Error('模板应用不匹配')
      return { event, key: [...key, event.plaintext.record_id], action: 'settleExchange' }
    case 'BRAND_MEMBER_CARD_SP.SYNC_USER_POINT':
      // 同一用户每次打开页面都可能触发请求。余额实时展示事件失败不重发。
      return { event, key: [...key, event.id], action: 'syncMemberBalance' }
  }
}

/**
 * 同一模板的 notify_url 接收四类事件。由服务端的可信入口选择服务商的密钥。
 * 在数据库事务中按账户与通知 ID、业务键去重，核验本地用户及状态，写入受保护的任务表。
 * 队列按会员串行处理，冲突先补查，勿记录含手机号、表单或 OpenID 的明文和键。
 * 5 秒内完成验签、解密和可靠入库后应答。随后按 brand-members.ts 的示例进行业务同步。
 * 组件与商家名片开卡须确认，API 导入或下单同步开卡无需再次确认。兑券按 record_id 预占，
 * 收到明确失败时幂等回滚。同步余额时使用最新账本和持久化的唯一请求单号。
 */
export async function receiveBrandMember(
  receiver: Notifications,
  template: BrandTemplate,
  { headers, rawBody }: Delivery,
  insertOnce: (job: BrandMemberJob) => Promise<'created' | 'duplicate' | 'conflict'>,
): Promise<NotificationReply> {
  try {
    const event = await receiver.parse({ scenario: 'partner_brand_member', headers, rawBody })
    const result = await insertOnce(memberJob(event, template))
    return result === 'created' || result === 'duplicate'
      ? receiver.acknowledge()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}

/**
 * 使用分账接收方的商户号和 APIv3 密钥，按可信入口区分普通、平台及连锁品牌动账。
 * 绑定出资子商户。按 sharing-notifications.ts 的示例核对发起服务商、接收方、原单和可退金额。
 * 分账、回退均为 TRANSACTION.SUCCESS。需同时核对已验签摘要和本地单据才能确定方向。
 */
export async function receiveBrandSharing(
  receiver: Notifications,
  subMchId: string,
  ledger: Pick<ExampleSharingLedger, 'commitOnce'>,
  { headers, rawBody }: Delivery,
): Promise<NotificationReply> {
  try {
    const event = await receiver
      .forSubMerchant(subMchId)
      .parse({ scenario: 'partner_brand_profitsharing', headers, rawBody })
    await ledger.commitOnce(event)
    return receiver.acknowledge()
  } catch {
    return receiver.reject()
  }
}
