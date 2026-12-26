import { RequestValidationError } from '../core/errors.js'
import type { EcommerceOverseasCreateParams, EcommerceOverseasOrder } from '../generated/models.js'

const businessId = /^[A-Za-z0-9_-]{1,64}$/
const currency = /^[A-Z]{3}$/

function validId(id: string) {
  return id !== '.' && id !== '..' && !/[\s/\\\p{Cc}]/u.test(id)
}

/** 定金单独出境时可同时省略物流和关联尾款。支付人、支付时间及累计出境额须用本地记录核对。 */
function validatePresale(operation: string, request: EcommerceOverseasCreateParams) {
  const { transaction_id, express_info, presale_info, amount } = request
  if (!express_info && presale_info?.type !== 'DEPOSIT')
    throw new RequestValidationError(operation, 'express_info', 'invalid_combination')
  if (!presale_info) return
  const { type, total_amount, deposit_transaction_id, balance_transaction_id } = presale_info
  if (
    amount > total_amount ||
    (type === 'DEPOSIT' && (amount >= 100000 || amount * 5 > total_amount))
  )
    throw new RequestValidationError(operation, 'amount', 'invalid_combination')
  if (type === 'BALANCE') {
    if (!validId(deposit_transaction_id) || deposit_transaction_id === transaction_id)
      throw new RequestValidationError(operation, 'presale_info.deposit_transaction_id')
    if (balance_transaction_id !== undefined)
      throw new RequestValidationError(
        operation,
        'presale_info.balance_transaction_id',
        'invalid_combination',
      )
  } else if (
    Boolean(express_info) !== Boolean(balance_transaction_id) ||
    (balance_transaction_id !== undefined &&
      (!validId(balance_transaction_id) || balance_transaction_id === transaction_id))
  )
    throw new RequestValidationError(
      operation,
      'presale_info.balance_transaction_id',
      'invalid_combination',
    )
}

export function validateEcommerceOverseas(operation: string, values: Record<string, unknown>) {
  if (typeof values.transaction_id === 'string' && !validId(values.transaction_id))
    throw new RequestValidationError(operation, 'transaction_id')
  if (typeof values.out_order_id === 'string' && !businessId.test(values.out_order_id))
    throw new RequestValidationError(operation, 'out_order_id')
  if (!values.goods_info) return
  const request = values as EcommerceOverseasCreateParams
  if (!currency.test(request.foreign_currency))
    throw new RequestValidationError(operation, 'foreign_currency')
  if (request.goods_info.length > 10) throw new RequestValidationError(operation, 'goods_info')
  for (const [i, item] of request.goods_info.entries()) {
    if (/[,|]/.test(item.goods_name))
      throw new RequestValidationError(operation, 'goods_info.' + i + '.goods_name')
    const levels = item.goods_category.split('/')
    if (levels.length > 2 || levels.some((level) => !level.trim() || /[,|]/.test(level)))
      throw new RequestValidationError(operation, 'goods_info.' + i + '.goods_category')
  }
  validatePresale(operation, request)
}

export function validEcommerceOverseas(model: string, data: Record<string, unknown>) {
  if (data.sub_appid !== undefined) return false
  if (model === 'EcommerceOverseasRemaining') return validId(data.transaction_id as string)
  const row = data as EcommerceOverseasOrder
  const { result, amount, departure_amount, fee, charge_mchid } = row
  if (
    !businessId.test(row.out_order_id) ||
    !validId(row.order_id) ||
    !currency.test(row.foreign_currency)
  )
    return false
  if (
    (result === 'FAIL') !== (row.fail_reason !== undefined) ||
    (result !== 'ACCEPT' && row.estimate_exchange_rate_time !== undefined) ||
    [row.foreign_amount, row.rate, row.exchange_rate_time].some(
      (value) => (result === 'SUCCESS') !== (value !== undefined),
    )
  )
    return false
  // 仅二级商户承担手续费且未收支分离时，实际出境金额会扣除手续费。
  if (departure_amount === undefined || departure_amount === amount) return true
  return (
    departure_amount < amount &&
    (charge_mchid === undefined || charge_mchid === row.sub_mchid) &&
    (fee === undefined || amount - departure_amount === fee)
  )
}

export function matchesEcommerceOverseas(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  if (data.transaction_id !== undefined && data.transaction_id !== params.transaction_id)
    return false
  if (model === 'EcommerceOverseasRemaining') return true
  return (
    data.out_order_id === params.out_order_id &&
    (params.amount === undefined || data.amount === params.amount) &&
    (params.foreign_currency === undefined || data.foreign_currency === params.foreign_currency) &&
    (data.charge_mchid === undefined ||
      data.charge_mchid === params.sub_mchid ||
      data.charge_mchid === mchId)
  )
}
