import type {
  EventMap,
  InvoiceCardNoticeItem,
  InvoiceDiscardNotificationData,
  InvoiceEvent,
  InvoiceInsertNotificationData,
  InvoiceIssueNotificationData,
  InvoiceNoticeItem,
  InvoiceReverseNotificationData,
  InvoiceTitleNotificationData,
  NotificationReply,
  Notifications,
} from 'wechatpay-next/callbacks'
import { receiveInvoiceNotice } from '../../examples/invoice-notifications.js'

declare const receiver: Notifications
const input = { headers: {}, rawBody: new Uint8Array() }
const bound = receiver.forSubMerchant('1900012305')
const event: InvoiceEvent = await receiver.parseInvoice(input)
await receiver.parseInvoice({ ...input, subMchId: '1900012305' })
;(await bound.parseInvoice(input)) satisfies InvoiceEvent
event.resource_type satisfies 'encrypt-resource' | 'encryptresource'
event.resource.original_type satisfies '' | undefined
event.summary satisfies string | undefined
// @ts-expect-error 发票通知摘要可省略
event.summary satisfies string
// @ts-expect-error 共用入口由验签后的事件类型决定场景
await receiver.parseInvoice({ ...input, scenario: 'partner_invoice_title' })
// @ts-expect-error 绑定的子商户不可替换
await bound.parseInvoice({ ...input, subMchId: '999' })
// @ts-expect-error 电子发票没有直连入口
await receiver.parse({ ...input, scenario: 'invoice_issue' })
// @ts-expect-error 不允许从共用入口选择一个虚拟场景
await receiver.parse({ ...input, scenario: 'partner_invoice' })

const title = await bound.parse({ ...input, scenario: 'partner_invoice_title' })
title satisfies EventMap['partner_invoice_title']
title.event_type satisfies 'FAPIAO.USER_APPLIED'
title.plaintext satisfies InvoiceTitleNotificationData
title.plaintext.apply_time satisfies string
title.plaintext.sub_mchid satisfies string | undefined
// @ts-expect-error 抬头完成通知无发票明细
title.plaintext.fapiao_information satisfies InvoiceNoticeItem[]

const issued = await receiver.parse({ ...input, scenario: 'partner_invoice_issue' })
issued.event_type satisfies 'FAPIAO.ISSUED'
const info: InvoiceIssueNotificationData = issued.plaintext
info.fapiao_information[0] satisfies InvoiceNoticeItem
info.sub_mchid satisfies string
const reversed = await bound.parse({ ...input, scenario: 'partner_invoice_reverse' })
reversed.event_type satisfies 'FAPIAO.REVERSED'
reversed.plaintext satisfies InvoiceReverseNotificationData
const failed = { fapiao_id: 'A', fapiao_status: 'REVERSE_FAILED', card_status: 'INSERTED' } as const
failed satisfies InvoiceNoticeItem
// @ts-expect-error 卡券通知只接受其文档列出的四个发票状态
failed satisfies InvoiceCardNoticeItem
// @ts-expect-error 结果快照不能为空
;({ ...info, fapiao_information: [] }) satisfies InvoiceIssueNotificationData
// @ts-expect-error 抬头与开具结果字段不可混用
;({ ...info, apply_time: '2026-12-25T10:00:00Z' }) satisfies InvoiceIssueNotificationData
// @ts-expect-error 禁止把未知状态当作插卡成功
;({ ...failed, card_status: 'SUCCESS' }) satisfies InvoiceNoticeItem

if (event.event_type === 'FAPIAO.USER_APPLIED') {
  event.plaintext.apply_time satisfies string
} else {
  event.plaintext.sub_mchid satisfies string
  event.plaintext.fapiao_information[0].fapiao_id satisfies string
  if (event.event_type === 'FAPIAO.CARD_INSERTED') {
    event.plaintext satisfies InvoiceInsertNotificationData
    event.plaintext.fapiao_information[0] satisfies InvoiceCardNoticeItem
  }
  if (event.event_type === 'FAPIAO.CARD_DISCARDED')
    event.plaintext satisfies InvoiceDiscardNotificationData
}
;(await receiveInvoiceNotice(receiver, undefined, input, async (receipt) =>
  receipt.decide(undefined),
)) satisfies NotificationReply
