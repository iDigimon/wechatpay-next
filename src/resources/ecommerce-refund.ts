import { RequestValidationError } from '../core/errors.js'
import type {
  EcommerceRefund,
  EcommerceRefundCreateParams,
  EcommerceRefundCreated,
} from '../generated/models.js'
import { validRefundSources } from './refund-sources.js'

/** 异常退款只加密用户卡号和姓名，银行类型仍以借记卡代码传入。 */
export const ecommerceRefundSecrets = ['bank_account', 'real_name'] as const

const platformAdvance = 'REFUND_SOURCE_PARTNER_ADVANCE'
const subMerchant = 'REFUND_SOURCE_SUB_MERCHANT'

export function validateEcommerceRefund(operation: string, values: Record<string, unknown>) {
  if (values.type === 'USER_BANK_CARD' && !/^[0-9]+$/.test(values.bank_account as string))
    throw new RequestValidationError(operation, 'bank_account')
  if (!values.amount) return
  const { amount, sub_mchid, sub_appid, funds_account, refund_account } =
    values as EcommerceRefundCreateParams
  // 个人收款可省略商户号，显式传入 undefined 则可能是调用方丢失了原单身份。
  if (
    !sub_mchid &&
    (Object.hasOwn(values, 'sub_mchid') || sub_appid || refund_account === platformAdvance)
  )
    throw new RequestValidationError(operation, 'sub_mchid', 'invalid_combination')
  if (amount.refund > amount.total) throw new RequestValidationError(operation, 'amount.refund')
  if (
    !validRefundSources(amount) ||
    (amount.from &&
      (funds_account || (amount.from.length > 1 && refund_account === platformAdvance)))
  )
    throw new RequestValidationError(operation, 'amount.from', 'invalid_combination')
}

function validAmounts({ amount, promotion_detail, refund_account }: EcommerceRefundCreated) {
  const { refund, payer_refund, discount_refund, advance = 0 } = amount
  if (
    !validRefundSources(amount) ||
    payer_refund > refund ||
    (discount_refund !== undefined && discount_refund > refund - payer_refund) ||
    advance > refund ||
    (advance > 0 && (refund_account === subMerchant || (amount.from?.length ?? 0) > 1))
  )
    return false
  let remaining = discount_refund ?? refund - payer_refund
  for (const item of promotion_detail ?? []) {
    if (item.refund_amount > item.amount || item.refund_amount > remaining) return false
    remaining -= item.refund_amount
  }
  return true
}

export function validEcommerceRefund(model: string, data: Record<string, unknown>) {
  if (model === 'EcommerceRefundAdvanceReturn')
    return data.success_time === undefined || data.result === 'SUCCESS'
  if (!validAmounts(data as EcommerceRefundCreated)) return false
  if (model === 'EcommerceRefundCreated') return true
  const { status, success_time, create_time } = data as EcommerceRefund
  return success_time === undefined
    ? status !== 'SUCCESS'
    : status === 'SUCCESS' && Date.parse(success_time) >= Date.parse(create_time)
}

/** 查询与受理均不保证回显全部标识。若返回额外的交易或商户标识，仍要核对。 */
export function matchesEcommerceRefund(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  for (const key of ['transaction_id', 'out_trade_no', 'refund_id', 'out_refund_no', 'sub_appid'])
    if (data[key] !== undefined && params[key] !== undefined && data[key] !== params[key])
      return false
  if (model === 'EcommerceRefundAdvanceReturn')
    return data.payer_mchid === params.sub_mchid && data.payee_mchid === mchId
  if (model !== 'EcommerceRefundCreated') return true
  // 受理结果可以不带商户号，但不能为未指定商户号的个人订单补入任意二级商户。
  if (data.sub_mchid !== undefined && data.sub_mchid !== params.sub_mchid) return false

  // 允许垫付不保证实际由平台出资。默认或指定二级商户出资时不能接受意外的垫付。
  const { amount: expected, refund_account } = params as EcommerceRefundCreateParams
  const { amount: actual, refund_account: source } = data as EcommerceRefundCreated
  if (
    expected.refund !== actual.refund ||
    (actual.total !== undefined && actual.total !== expected.total) ||
    (refund_account !== platformAdvance &&
      (source === platformAdvance || (actual.advance ?? 0) > 0))
  )
    return false
  if (!expected.from || !actual.from) return true
  const accounts = new Map(expected.from.map((item) => [item.account, item.amount]))
  return (
    accounts.size === actual.from.length &&
    actual.from.every(({ account, amount }) => accounts.get(account) === amount)
  )
}
