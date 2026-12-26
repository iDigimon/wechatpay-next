// 抬头通知和结果快照互斥。快照至少包含一张票，插卡和作废使用更小的状态枚举。
export function refineInvoiceNotificationType(name, result) {
  if (name === 'InvoiceTitleNotificationData') return result + ' & {fapiao_information?:never}'
  const item = /^Invoice(?:Insert|Discard)/.test(name)
    ? 'InvoiceCardNoticeItem'
    : 'InvoiceNoticeItem'
  return result + ` & {apply_time?:never; fapiao_information:[${item}, ...${item}[]]}`
}
