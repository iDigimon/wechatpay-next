import type {
  InvoiceEvent,
  InvoiceNoticeItem,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type ApplicationKey = { mchid: string; sub_mchid: string; fapiao_apply_id: string }

export type LocalApplication = ApplicationKey & {
  /** 已回查的抬头填写时间。 */
  apply_time?: string
  /** 自开插卡请求未指定商户发票单号，首次查票核实前单独标记。 */
  invoices: readonly InvoiceNoticeItem[] | 'self_insert_pending'
}

type Action = 'query_title' | 'query_invoices' | 'duplicate' | 'conflict'

export type InvoiceReceipt = ApplicationKey & {
  id: string
  /** 同一申请单下，明细顺序变化不会改变业务去重键。 */
  key: readonly string[]
  decide: (local: LocalApplication | undefined) => Action
}

function decide(event: InvoiceEvent, local: LocalApplication | undefined): Action {
  const { mchid, sub_mchid, fapiao_apply_id } = event.plaintext
  if (
    !local ||
    local.mchid !== mchid ||
    local.sub_mchid !== sub_mchid ||
    local.fapiao_apply_id !== fapiao_apply_id
  )
    return 'conflict'
  if (event.event_type === 'FAPIAO.USER_APPLIED') {
    return local.apply_time &&
      Date.parse(local.apply_time) >= Date.parse(event.plaintext.apply_time)
      ? 'duplicate'
      : 'query_title'
  }
  if (local.invoices === 'self_insert_pending')
    return event.event_type === 'FAPIAO.CARD_INSERTED' ? 'query_invoices' : 'conflict'

  const known = new Map(local.invoices.map((invoice) => [invoice.fapiao_id, invoice]))
  let changed = false
  for (const item of event.plaintext.fapiao_information) {
    const previous = known.get(item.fapiao_id)
    if (!previous) return 'conflict'
    if (previous.fapiao_status !== item.fapiao_status || previous.card_status !== item.card_status)
      changed = true
  }
  // 快照没有版本号。迟到的开具、插卡通知不能把已冲红或已作废的票改回旧状态。
  return changed ? 'query_invoices' : 'duplicate'
}

/**
 * callback_url 共用时按可信配置选择服务商，subMchId 传 undefined，单一子商户入口传配置值。
 * commit 在同一事务中按服务商和通知 ID 去重，锁定子商户的本地申请单并调用 decide。
 * 同一 ID 内容冲突时返回 conflict。query_* 按 key 合并待查任务，与通知记录一并持久化后再返回。
 * 5 秒内应答。后台按原申请单查抬头或查票，自开插卡还要核对原票号及金额。
 * 回查确认后逐张更新，不凭事件名开票或冲红，也不记录回调明文。
 */
export async function receiveInvoiceNotice(
  receiver: Notifications,
  subMchId: string | undefined,
  request: Pick<NotificationRequest, 'headers' | 'rawBody'>,
  commit: (receipt: InvoiceReceipt) => Promise<Action>,
): Promise<NotificationReply> {
  try {
    const entry = subMchId === undefined ? receiver : receiver.forSubMerchant(subMchId)
    const event = await entry.parseInvoice(request)
    const { mchid, sub_mchid, fapiao_apply_id } = event.plaintext
    // 未绑定的抬头通知可能没有子商户号。此例要求能明确核实子商户后才处理。
    if (!sub_mchid) return receiver.reject()
    const changes =
      event.event_type === 'FAPIAO.USER_APPLIED'
        ? [event.plaintext.apply_time]
        : event.plaintext.fapiao_information
            .map((item) => [item.fapiao_id, item.fapiao_status, item.card_status].join(':'))
            .sort()
    const result = await commit({
      id: event.id,
      key: [mchid, sub_mchid, fapiao_apply_id, event.event_type, ...changes],
      mchid,
      sub_mchid,
      fapiao_apply_id,
      decide: (local) => decide(event, local),
    })
    return result === 'query_title' || result === 'query_invoices' || result === 'duplicate'
      ? receiver.acknowledge()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}
