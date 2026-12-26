import type {
  ComplaintMessage,
  ComplaintUpdateRefundProgressParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

type Channel = { merchant: WeChatPay; mchId: string } | { partner: PartnerClient }
type Job = {
  // 本地业务单号。同一次即时服务回复在入库时生成并保存唯一 jobId，重启后仍使用该值。
  jobId: string
  complaint_id: string
  complainted_mchid: string
  user_complaint_times: number
}
type Decision =
  | { kind: 'respond'; content: string; evidence?: { filename: string; file: Uint8Array } }
  | { kind: 'immediate'; message: ComplaintMessage }
  | { kind: 'approve'; launch_refund_day: number }
  | { kind: 'reject'; reject_reason: string; reject_media_list?: string[] }
  | { kind: 'complete'; resolved: true }

/**
 * 从受信任的服务端记录选择客户端、被诉商户、投诉单及当前轮次。直接商户的 mchId 从客户端配置取得。
 * reserve 在数据库事务内锁定该商户和投诉轮次，只有首次提交本任务时返回 true。
 * 网络中断或结果落库失败时保留占位。用原投诉单号查详情和协商历史，核实后再决定如何恢复。
 */
export async function handleComplaint(
  channel: Channel,
  job: Readonly<Job>,
  decision: Decision,
  store: {
    reserve(job: Readonly<Job>): Promise<boolean>
    save(job: Readonly<Job>, logId?: string): Promise<void>
  },
) {
  const saved = { ...job }
  const task = structuredClone(decision)
  const { complaint_id, complainted_mchid, user_complaint_times, jobId } = saved
  const owner = { complaint_id, complainted_mchid }
  const client = 'partner' in channel ? channel.partner : channel.merchant
  const { complaintsV2: complaints, images } = client.merchantService
  const current = await complaints.get({ complaint_id })
  const mchId = 'partner' in channel ? current.complainted_mchid : channel.mchId
  if (
    mchId !== complainted_mchid ||
    current.complaint_id !== complaint_id ||
    current.user_complaint_times !== user_complaint_times
  )
    throw new Error('请重新核对投诉商户、单号和投诉轮次')
  if (!['PENDING', 'PROCESSING'].includes(current.complaint_state))
    throw new Error('请先确认投诉当前状态')
  if ((task.kind === 'respond' || task.kind === 'immediate') && current.in_platform_service)
    throw new Error('平台协助期间商户留言不可见')
  if (task.kind === 'immediate' && !current.need_immediate_service)
    throw new Error('本投诉未标记为即时服务')
  if (
    (task.kind === 'approve' || task.kind === 'reject') &&
    (current.problem_type !== 'REFUND' || current.complaint_full_refunded)
  )
    throw new Error('请先核实退款申请与到账情况')
  if (task.kind === 'complete' && !task.resolved) throw new Error('仅在真实解决投诉后反馈完成')
  if (!(await store.reserve(saved))) return 'check-history'
  let logId: string | undefined
  switch (task.kind) {
    case 'respond': {
      const file = task.evidence && (await images.upload(task.evidence))
      await complaints.response({
        ...owner,
        response_content: task.content,
        ...(file && { response_images: [file.media_id] }),
      })
      break
    }
    case 'immediate': {
      const result = await complaints.responseImmediateService({
        ...owner,
        idempotent_id: jobId,
        message: task.message,
      })
      logId = result.log_id
      break
    }
    case 'approve':
    case 'reject': {
      const progress: ComplaintUpdateRefundProgressParams =
        task.kind === 'approve'
          ? { complaint_id, action: 'APPROVE', launch_refund_day: task.launch_refund_day }
          : {
              complaint_id,
              action: 'REJECT',
              reject_reason: task.reject_reason,
              ...(task.reject_media_list && { reject_media_list: task.reject_media_list }),
            }
      await complaints.updateRefundProgress(progress)
      break
    }
    case 'complete':
      await complaints.complete(owner)
      break
  }
  // 持久化操作结果和可选的 log_id。批准退款后按原订单核实金额与已退金额，再由独立流程发起原路退款。
  await store.save(saved, logId)
  return task.kind === 'approve' ? 'refund-required' : 'submitted'
}
