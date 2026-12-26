import type { InvoiceNoticeItem } from '../generated/models.js'
import { matchesIdentity } from './identity.js'

/** 生成模型已校验各字段。通知给出申请单下的全部发票，不能要求每张票同时变更。 */
export function validInvoiceNotification(model: string, data: Record<string, unknown>) {
  const id = data.fapiao_apply_id as string
  if (model === 'InvoiceTitleNotificationData')
    return data.fapiao_information === undefined && /^[A-Za-z0-9_|*-]{1,64}$/.test(id)
  // 自行收集抬头的开票申请不经过填写链接，申请单号不套用链接接口的字符集。
  if (id === '.' || id === '..' || /[\s/\\\p{Cc}\p{Cs}]/u.test(id)) return false
  const items = data.fapiao_information as InvoiceNoticeItem[]
  if (data.apply_time !== undefined || items.length < 1 || items.length > 5) return false
  const ids = new Set<string>()
  for (const { fapiao_id } of items) {
    if (!/^[A-Za-z0-9_|*-]{1,32}$/.test(fapiao_id) || ids.has(fapiao_id)) return false
    ids.add(fapiao_id)
  }
  // 开具和冲红的结果表还列出失败状态。以明细及补查确定结果，不能只看事件名。
  switch (model) {
    case 'InvoiceIssueNotificationData':
      return items.some((i) => i.fapiao_status === 'ISSUED' || i.fapiao_status === 'ISSUE_FAILED')
    case 'InvoiceReverseNotificationData':
      return items.some(
        (i) => i.fapiao_status === 'REVERSED' || i.fapiao_status === 'REVERSE_FAILED',
      )
    case 'InvoiceInsertNotificationData':
      return items.some((i) => i.card_status === 'INSERTED')
    case 'InvoiceDiscardNotificationData':
      return items.some((i) => i.card_status === 'DISCARDED')
    default:
      return false
  }
}

/** 此处 mchid 指接收方服务商。抬头通知可省略子商户号，但绑定子商户的入口必须能核对。 */
export function matchesInvoiceNotification(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
) {
  const { sub_mchid, ...identity } = data
  return (
    sub_mchid !== mchId &&
    data.mch_id === undefined &&
    data.appid === undefined &&
    (subMchId === undefined || sub_mchid === subMchId) &&
    matchesIdentity('merchant', identity, mchId)
  )
}
