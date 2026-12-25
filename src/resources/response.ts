import type { Merchant } from '../auth/merchant.js'
import type { Operation } from '../core/operation.js'
import type { Refund, RefundNotificationAmount, RefundRequestAmount } from '../generated/models.js'
import { rules } from '../generated/rules.js'
import { isRecord } from './input.js'
import { matchesRefundAmount } from './status.js'
import { validOutput, validRefundSources } from './validate.js'

function atMost(value: unknown, limit: unknown) {
  return typeof value === 'number' && typeof limit === 'number' && value <= limit
}

function validTransaction(data: Record<string, unknown>) {
  // 未付款和未来状态可以没有交易号。交易号若存在，模型已要求非空。
  if (data.trade_state === 'SUCCESS' && data.transaction_id === undefined) return false
  const { amount } = data
  return (
    !isRecord(amount) ||
    amount.total === undefined ||
    amount.payer_total === undefined ||
    atMost(amount.payer_total, amount.total)
  )
}

/** 支付订单可全额抵扣。退款通知未必包含结算和优惠明细。 */
function validRefundAmount(amount: RefundNotificationAmount) {
  const { total, refund, payer_total, payer_refund } = amount
  return (
    payer_total <= total && refund <= total && payer_refund <= payer_total && payer_refund <= refund
  )
}

function validRefund({ amount, promotion_detail }: Refund) {
  return (
    validRefundAmount(amount) &&
    validRefundSources(amount) &&
    amount.settlement_total <= amount.total &&
    amount.settlement_refund <= amount.settlement_total &&
    amount.settlement_refund <= amount.refund &&
    amount.discount_refund <= amount.refund - amount.payer_refund &&
    (promotion_detail === undefined ||
      (promotion_detail.every((item) => item.refund_amount <= item.amount) &&
        promotion_detail.reduce((sum, item) => sum + item.refund_amount, 0) <=
          amount.discount_refund))
  )
}

export function validResource(model: string, data: unknown): data is Record<string, unknown> {
  const resource = rules[model]?.resource
  if (!resource || !validOutput(model, data)) return false
  switch (resource) {
    case 'prepay':
      return true
    case 'transaction':
      return validTransaction(data)
    case 'partnerTransaction':
      return (
        (!isRecord(data.payer) ||
          data.payer.sub_openid === undefined ||
          data.sub_appid !== undefined) &&
        validTransaction(data)
      )
    case 'refund':
      return validRefund(data as Refund)
    case 'refundNotification':
      return validRefundAmount(data.amount as RefundNotificationAmount)
  }
}

/** 查单和通知的模型要求商户标识。退款 API 不一定返回标识，返回时仍须核对。 */
export function matchesIdentity(
  role: Operation['role'],
  value: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  if (role === 'partner') {
    return (
      value.mchid === undefined &&
      value.appid === undefined &&
      (value.sp_mchid === undefined || value.sp_mchid === mchId) &&
      (value.sp_appid === undefined || appId === undefined || value.sp_appid === appId) &&
      (value.sub_mchid === undefined || subMchId === undefined || value.sub_mchid === subMchId)
    )
  }
  return (
    subMchId === undefined &&
    value.sp_mchid === undefined &&
    value.sp_appid === undefined &&
    value.sub_mchid === undefined &&
    value.sub_appid === undefined &&
    (value.mchid === undefined || value.mchid === mchId) &&
    (value.appid === undefined || appId === undefined || value.appid === appId)
  )
}

export function matchesRequest(
  model: string,
  value: unknown,
  merchant: Merchant,
  params: Record<string, unknown>,
) {
  if (!validResource(model, value)) return false
  const subMchId = typeof params.sub_mchid === 'string' ? params.sub_mchid : undefined
  if (!matchesIdentity(merchant.role, value, merchant.mchId, subMchId, merchant.appId)) return false
  for (const field of ['transaction_id', 'out_trade_no', 'out_refund_no']) {
    if (params[field] !== undefined && value[field] !== undefined && value[field] !== params[field])
      return false
  }
  if (rules[model]?.resource === 'refund' && params.amount !== undefined) {
    return matchesRefundAmount(params.amount as RefundRequestAmount, (value as Refund).amount)
  }
  return true
}
