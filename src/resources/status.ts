import type { PartnerTransaction, Transaction } from '../generated/models.js'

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
export function isPaidTransaction<T extends Transaction | PartnerTransaction>(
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
