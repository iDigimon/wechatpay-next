import { RequestValidationError } from '../core/errors.js'
import { paymentDateTime } from './formats.js'

function validDate(value: unknown) {
  return (
    typeof value === 'string' &&
    value.length === 10 &&
    !value.startsWith('0000') &&
    paymentDateTime(value + 'T00:00:00Z')
  )
}

export function validateEcommerceBalance(operation: string, values: Record<string, unknown>) {
  // 由微信按账务日判定近 90 天的可查范围，避免客户端时钟偏差影响边界。
  if (values.date !== undefined && !validDate(values.date))
    throw new RequestValidationError(operation, 'date')
}

export function validEcommerceBalance(model: string, data: Record<string, unknown>) {
  // 平台余额仅返回两个金额，不能把二级商户余额当作平台余额。
  if (model === 'EcommerceBalance' && data.sub_mchid !== undefined) return false
  return data.sub_appid === undefined && (data.date === undefined || validDate(data.date))
}

export function matchesEcommerceBalance(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  if (data.sp_mchid !== undefined && data.sp_mchid !== mchId) return false
  if (data.sub_mchid !== params.sub_mchid) return false
  if (data.date !== undefined && params.date !== undefined && data.date !== params.date)
    return false
  // 仅二级商户日终文档指定缺省账户。实时余额未指定账户时不猜测默认值。
  const expected =
    params.account_type ?? (model === 'EcommerceSubMerchantDayEndBalance' ? 'BASIC' : undefined)
  return data.account_type === undefined || expected === undefined || data.account_type === expected
}
