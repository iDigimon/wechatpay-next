export function callbackTypes(contracts) {
  const scenarios = [...new Set(contracts.map((c) => c.scenario))]
  const entries = scenarios.map((s) => {
    const types = contracts
      .filter((c) => c.scenario === s)
      .map((c) => {
        // 平台预约、二级商户预约和按日终余额提现共用一个事件，明文沿用各自的查单结果。
        if (c.scenario === 'partner_ecommerce_withdrawal')
          return `Notification<'${c.event}','${c.original}', PartnerEcommerceWithdrawalNotificationData>`
        if (c.event === 'MEDICAL_INSURANCE.SUCCESS') return `MedicalNotification<Types.${c.model}>`
        if (c.scenario.startsWith('partner_invoice_'))
          return `InvoiceNotification<'${c.event}',Types.${c.model}>`
        // 停车入场与扣款示例中 original_type 可为空串或省略，其他原始类型仍按事件限制。
        const original = [c.original, c.originalAlias]
          .filter((x) => x !== undefined)
          .map((x) => JSON.stringify(x))
          .join(' | ')
        const state = c.state ? ` & {${c.state}:'${c.value}'}` : ''
        // 仅授权关闭事件携带 close_info。运行时由 matchesTransferNotification 同步检查。
        const close =
          c.scenario !== 'transfer_authorization'
            ? ''
            : c.value === 'CLOSED'
              ? ' & {close_info: Types.TransferAuthorizationCloseInfo}'
              : ' & {close_info?: never}'
        const batch =
          c.scenario !== 'transfer_batch'
            ? ''
            : c.value === 'CLOSED'
              ? ' & {mchid: string;close_reason: string;success_amount?: never;success_num?: never;fail_amount?: never;fail_num?: never}'
              : ' & {success_amount: number;success_num: number;fail_amount: number;fail_num: number;close_reason?: never}'
        // 普通交易及平台收付通只有退款成功事件带到账时间。
        const refundTime = !['refund', 'partner_refund', 'partner_ecommerce_refund'].includes(
          c.scenario,
        )
          ? ''
          : c.value === 'SUCCESS'
            ? ' & {success_time: string}'
            : ' & {success_time?: never}'
        const repayment =
          c.event === 'TRANSACTION.PAY_BACK' ? " & {bank_type:'BPA';user_repaid:'Y'}" : ''
        const optional = c.optionalOriginal ? ', false' : ''
        return `Notification<'${c.event}',${original}, Types.${c.model}${state}${close}${batch}${refundTime}${repayment}${optional}>`
      })
    return s + ': ' + types.join(' | ')
  })
  return `import type * as Types from './models.js'
 import type {Notification,MedicalNotification,InvoiceNotification} from '../callbacks/envelope.js'
 import type {PartnerEcommerceWithdrawalNotificationData} from '../resources/ecommerce-withdrawal-notification.js'
 export const events=${JSON.stringify(contracts)} as const
 export interface EventMap {${entries.join('\n')}}`
}
