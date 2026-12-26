import type { PartnerClient, WeChatPay } from 'wechatpay-next'
import type {
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

/** 仅在已授权的管理操作中调用。按签名商户串行修改，变更前核对旧地址。 */
export async function changeComplaintAddress(
  client: WeChatPay | PartnerClient,
  change:
    | { action: 'create'; url: string }
    | { action: 'update'; previous: string; url: string }
    | { action: 'delete'; previous: string },
) {
  const addresses = client.merchantService.complaintNotifications
  if (change.action === 'create') return addresses.create({ url: change.url })
  const current = await addresses.get({})
  if (current.url !== change.previous) throw new Error('投诉通知地址已变动，请重新确认')
  // 任何写入结果不明时，先用 get({}) 查询，不自动重发或切换操作。
  if (change.action === 'update') return addresses.update({ url: change.url })
  if (change.action === 'delete') return addresses.delete({})
  throw new Error('不支持的变更')
}

type Endpoint = {
  account: string
  scenario: 'complaint' | 'partner_complaint'
}
export type ComplaintNoticeJob = Readonly<
  Endpoint & {
    id: string
    event_type: 'COMPLAINT.CREATE' | 'COMPLAINT.STATE_CHANGE'
    complaint_id: string
    action_type: string
  }
>

/**
 * endpoint、接收方密钥都由服务端按可信路由配置。account 代表商户或合作伙伴的本地账户。
 * 5 秒内完成验签解密和任务入库，提交成功后应答。不要等查单或工单处理完成。
 * 在同一事务中以（账户，场景，通知 ID）去重。重复且内容一致返回 duplicate，
 * 同一 ID 对应不同动作、事件或投诉单号时返回 conflict。存储不可用时抛错。
 */
export async function receiveComplaintNotification(
  notifications: Notifications,
  endpoint: Endpoint,
  request: Pick<NotificationRequest, 'headers' | 'rawBody'>,
  insertOnce: (job: ComplaintNoticeJob) => Promise<'created' | 'duplicate' | 'conflict'>,
): Promise<NotificationReply> {
  try {
    const { account, scenario } = endpoint
    const { id, event_type, plaintext } = await notifications.parse({
      scenario,
      headers: request.headers,
      rawBody: request.rawBody,
    })
    const { complaint_id, action_type } = plaintext
    const result = await insertOnce({
      account,
      scenario,
      id,
      event_type,
      complaint_id,
      action_type,
    })
    if (result === 'created' || result === 'duplicate') return notifications.acknowledge()
    return notifications.reject()
  } catch {
    return notifications.reject()
  }
}

/**
 * 后台按账户和投诉单号串行消费。通知可能乱序或漏投，新投诉、状态变化或未来新增动作均补查详情。
 * 以服务端配置选择同一账户的客户端。服务商在分派前，还要核对被诉商户的受理关系与本地绑定。
 * 查询失败时保留任务重试。不得依通知动作直接改写本地状态、退款或关闭投诉。
 */
export async function reconcileComplaintNotification(
  source:
    | { scenario: 'complaint'; account: string; client: WeChatPay }
    | {
        scenario: 'partner_complaint'
        account: string
        client: PartnerClient
        ownsComplaint: (complaintId: string, subMchId: string) => Promise<boolean>
      },
  job: ComplaintNoticeJob,
) {
  if (source.scenario !== job.scenario || source.account !== job.account) {
    throw new Error('投诉通知账户或场景不匹配')
  }
  const { complaint_id } = job
  if (source.scenario === 'partner_complaint') {
    const detail = await source.client.merchantService.complaintsV2.get({ complaint_id })
    if (!(await source.ownsComplaint(complaint_id, detail.complainted_mchid))) {
      throw new Error('无法核实被诉商户归属')
    }
    return detail
  }
  return source.client.merchantService.complaintsV2.get({ complaint_id })
}
