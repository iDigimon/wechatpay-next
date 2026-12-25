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
