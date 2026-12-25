import type { RefundAmount, RefundRequestAmount, Transaction } from '../generated/models.js'

/** 已知状态仅用于业务分支，平台新增的状态仍会原样返回。 */
const tradeStates = [
  'SUCCESS',
  'REFUND',
  'NOTPAY',
  'CLOSED',
  'REVOKED',
  'USERPAYING',
  'PAYERROR',
] as const
const refundStates = ['SUCCESS', 'CLOSED', 'PROCESSING', 'ABNORMAL'] as const
export type KnownTradeState = (typeof tradeStates)[number]
export type KnownRefundStatus = (typeof refundStates)[number]

export function isKnownTradeState(value: unknown): value is KnownTradeState {
  return tradeStates.some((state) => state === value)
}
export function isKnownRefundStatus(value: unknown): value is KnownRefundStatus {
  return refundStates.some((state) => state === value)
}

/** 支付成功且具备交易号、正整数总额和币种。入账前仍须与本地订单核对金额及归属。 */
export function isPaidTransaction<
  T extends Pick<Transaction, 'trade_state' | 'transaction_id' | 'amount'>,
>(
  order: T,
): order is T & {
  trade_state: 'SUCCESS'
  transaction_id: string
  amount: { total: number; currency: 'CNY' }
} {
  const { trade_state, transaction_id, amount } = order
  return (
    trade_state === 'SUCCESS' &&
    typeof transaction_id === 'string' &&
    transaction_id.trim().length > 0 &&
    typeof amount?.total === 'number' &&
    Number.isSafeInteger(amount.total) &&
    amount.total > 0 &&
    amount.currency === 'CNY'
  )
}

/**
 * 将已校验的申请金额与退款结果核对。仅双方都带出资明细时逐账户比对，忽略排列顺序。
 * 仍须核对原交易和退款单号，金额不匹配时保留原单号查证。
 */
export function matchesRefundAmount(expected: RefundRequestAmount, actual: RefundAmount) {
  if (
    expected.total !== actual.total ||
    expected.refund !== actual.refund ||
    expected.currency !== actual.currency
  )
    return false
  if (!expected.from || !actual.from) return true
  if (expected.from.length !== actual.from.length) return false
  const amounts = new Map<string, number>(expected.from.map((x) => [x.account, x.amount]))
  for (const { account, amount } of actual.from) {
    if (amounts.get(account) !== amount) return false
    amounts.delete(account)
  }
  return true
}
