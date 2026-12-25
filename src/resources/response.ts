import type { Merchant } from '../auth/merchant.js'
import { isRecord, validOutput } from './validate.js'

/** 只核对当前报文中已声明的金额，优惠抵扣后实付和实退都可以为零。 */
export function validResource(model: string, data: unknown): data is Record<string, unknown> {
  if (!validOutput(model, data)) return false
  const refund = model === 'Refund' || model === 'RefundNotificationData'
  if (!refund && !['Transaction', 'TransactionById', 'PaidTransaction'].includes(model)) return true
  const { amount } = data
  if (!isRecord(amount)) return true // 必填项已由对应模型校验。
  const { total, payer_total, payer_refund } = amount
  if (typeof total === 'number' && typeof payer_total === 'number' && payer_total > total)
    return false
  if (!refund) return true
  return (
    typeof amount.refund === 'number' &&
    typeof total === 'number' &&
    amount.refund <= total &&
    typeof payer_refund === 'number' &&
    typeof payer_total === 'number' &&
    payer_refund <= payer_total &&
    payer_refund <= amount.refund
  )
}

export function matchesRequest(
  model: string,
  value: unknown,
  merchant: Merchant,
  params: Record<string, unknown>,
) {
  if (!validResource(model, value)) return false
  if (value.mchid !== undefined && value.mchid !== merchant.mchId) return false
  if (value.appid !== undefined && merchant.appId && value.appid !== merchant.appId) return false
  for (const k of ['transaction_id', 'out_trade_no', 'out_refund_no']) {
    if (params[k] !== undefined && value[k] !== undefined && value[k] !== params[k]) return false
  }
  const { amount } = value
  const expected = params.amount
  if (model === 'Refund' && isRecord(amount) && isRecord(expected)) {
    return ['total', 'refund', 'currency'].every((k) => amount[k] === expected[k])
  }
  return true
}
