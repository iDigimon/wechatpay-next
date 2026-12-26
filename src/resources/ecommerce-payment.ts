import { RequestValidationError } from '../core/errors.js'
import type {
  EcommerceSubsidyReturnParams,
  EcommerceSettleInfo,
  EcommerceCombineSubOrder,
} from '../generated/models.js'

// 下单指定的补差上限以分计，合单按每个商品单核对。
const maximumSubsidy = 500_000

export function validateEcommercePrepay(operation: string, values: Record<string, unknown>) {
  function check(info: EcommerceSettleInfo | undefined, prefix: string) {
    if (info?.subsidy_amount !== undefined && info.subsidy_amount > maximumSubsidy)
      throw new RequestValidationError(operation, prefix + 'settle_info.subsidy_amount')
  }
  if (!values.sub_orders) {
    if ((values.out_trade_no as string).includes('|'))
      throw new RequestValidationError(operation, 'out_trade_no')
    return check(values.settle_info as EcommerceSettleInfo | undefined, '')
  }
  const orderNo = values.combine_out_trade_no as string
  if (operation.endsWith('.app.prepay') ? orderNo.includes('|') : orderNo.length < 2)
    throw new RequestValidationError(operation, 'combine_out_trade_no')
  for (const [i, item] of (values.sub_orders as EcommerceCombineSubOrder[]).entries()) {
    if (item.out_trade_no.length < 2)
      throw new RequestValidationError(operation, 'sub_orders.' + i + '.out_trade_no')
    check(item.settle_info, 'sub_orders.' + i + '.')
  }
  if (
    typeof values.time_start === 'string' &&
    typeof values.time_expire === 'string' &&
    Date.parse(values.time_start) >= Date.parse(values.time_expire)
  )
    throw new RequestValidationError(operation, 'time_expire', 'invalid_combination')
}

const subsidyNo = /^[A-Za-z0-9_|*@-]+$/
type Source = EcommerceSubsidyReturnParams['from']
function validSource(from: Source, amount: unknown) {
  return (
    from === undefined ||
    (Array.isArray(from) && from.length === 1 && from[0]?.amount === amount && amount !== undefined)
  )
}

export function validateEcommerceSubsidy(operation: string, values: Record<string, unknown>) {
  if (typeof values.out_subsidy_no === 'string' && !subsidyNo.test(values.out_subsidy_no))
    throw new RequestValidationError(operation, 'out_subsidy_no')
  if (typeof values.amount === 'number' && values.amount > maximumSubsidy)
    throw new RequestValidationError(operation, 'amount')
  if (!validSource(values.from as Source, values.amount))
    throw new RequestValidationError(operation, 'from', 'invalid_combination')
}

export function validEcommerceSubsidy(model: string, data: Record<string, unknown>) {
  if (
    data.sub_appid !== undefined ||
    (model !== 'EcommerceSubsidyReturn' && data.from !== undefined)
  )
    return false
  return (
    (data.out_subsidy_no === undefined ||
      (typeof data.out_subsidy_no === 'string' && subsidyNo.test(data.out_subsidy_no))) &&
    (data.amount === undefined ||
      (typeof data.amount === 'number' && data.amount <= maximumSubsidy)) &&
    validSource(data.from as Source, data.amount)
  )
}

export function matchesEcommerceSubsidy(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  for (const key of [
    'transaction_id',
    'description',
    'out_order_no',
    'out_subsidy_no',
    'amount',
    'subsidy_id',
  ]) {
    if (params[key] !== undefined && data[key] !== undefined && params[key] !== data[key])
      return false
  }
  if (params.refund_id !== undefined && params.refund_id !== data.refund_id) return false
  const sent = params.from as Source
  const received = data.from as Source
  return !sent || !received || sent[0]!.account === received[0]!.account
}
