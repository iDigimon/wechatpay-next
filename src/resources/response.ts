import type { Merchant } from '../auth/merchant.js'
import type { Operation } from '../core/operation.js'
import { rules } from '../generated/rules.js'
import { isRecord } from './input.js'
import { validOutput } from './validate.js'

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

/** 优惠抵扣后实付和实退都可以为零，不假定不同资金来源的合计关系。 */
function validRefund(amount: unknown, settlement: boolean) {
  if (!isRecord(amount)) return false
  const { total, refund, payer_total, payer_refund } = amount
  return (
    atMost(payer_total, total) &&
    atMost(refund, total) &&
    atMost(payer_refund, payer_total) &&
    atMost(payer_refund, refund) &&
    (!settlement ||
      (atMost(amount.settlement_total, total) &&
        atMost(amount.settlement_refund, refund) &&
        atMost(amount.discount_refund, refund)))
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
    case 'refundNotification':
      return validRefund(data.amount, resource === 'refund')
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
  const { amount } = value
  const expected = params.amount
  if (rules[model]?.resource === 'refund' && isRecord(amount) && isRecord(expected)) {
    return ['total', 'refund', 'currency'].every((field) => amount[field] === expected[field])
  }
  return true
}
