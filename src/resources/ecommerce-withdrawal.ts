import { RequestValidationError } from '../core/errors.js'
import type {
  EcommerceWithdrawalDayEndDetail,
  EcommerceWithdrawalDetail,
  EcommerceWithdrawalSubMerchantDetail,
} from '../generated/models.js'

// 单笔上限 8 亿元，接口金额以分计。日终留存额单独计算。
const maximum = 80_000_000_000

function validWithdrawalId(id: unknown) {
  return typeof id === 'string' && id !== '.' && id !== '..' && !/[\s/\\\p{Cc}\p{Cs}]/u.test(id)
}

export function validateEcommerceWithdrawal(operation: string, values: Record<string, unknown>) {
  if (values.withdraw_id !== undefined && !validWithdrawalId(values.withdraw_id))
    throw new RequestValidationError(operation, 'withdraw_id')
  if (typeof values.amount === 'number' && values.amount > maximum)
    throw new RequestValidationError(operation, 'amount')
  if (
    typeof values.bank_memo === 'string' &&
    !/^[a-zA-Z0-9\p{Script=Han}]+$/u.test(values.bank_memo)
  )
    throw new RequestValidationError(operation, 'bank_memo')
}

function validDayEnd(detail: EcommerceWithdrawalDayEndDetail) {
  const {
    total_amount: total,
    success_amount: success,
    fail_amount: fail,
    refund_amount: refund,
  } = detail
  // 退票后成功金额相应减少。分项可缺省，在途金额不必等于零。
  const losses = (fail ?? 0) + (refund ?? 0)
  if (detail.amount !== undefined || total > maximum || (success ?? 0) + losses > total)
    return false
  switch (detail.status) {
    case 'CREATED':
      return !success && !losses && !detail.reason
    case 'PROCESSING':
      return true
    case 'FINISHED':
      return !losses && !detail.reason && (success === undefined || success === total)
    case 'ABNORMAL':
      return success !== total && (fail === undefined || refund === undefined || losses > 0)
  }
}

/** 提现通知与查询共用返回结构。普通预约与按日终余额预约有独立的状态和金额字段。 */
export function validEcommerceWithdrawal(model: string, data: Record<string, unknown>) {
  if (
    !validWithdrawalId(data.withdraw_id) ||
    data.sub_appid !== undefined ||
    data.sp_appid !== undefined
  )
    return false
  if (
    model !== 'EcommerceWithdrawalDayEndDetail' &&
    ['total_amount', 'success_amount', 'fail_amount', 'refund_amount'].some(
      (key) => data[key] !== undefined,
    )
  )
    return false
  if (model === 'EcommerceWithdrawalCreated' || model === 'EcommerceWithdrawalSubMerchantCreated')
    return true
  const detail = data as
    | EcommerceWithdrawalDetail
    | EcommerceWithdrawalSubMerchantDetail
    | EcommerceWithdrawalDayEndDetail
  if (
    !/^\d{4}$/.test(detail.account_number) ||
    Date.parse(detail.update_time) < Date.parse(detail.create_time)
  )
    return false
  if (model === 'EcommerceWithdrawalDayEndDetail')
    return validDayEnd(detail as EcommerceWithdrawalDayEndDetail)
  if (model === 'EcommerceWithdrawalDetail' && data.sub_mchid !== undefined) return false
  const { status, amount, reason } = data as
    EcommerceWithdrawalDetail | EcommerceWithdrawalSubMerchantDetail
  if (amount > maximum) return false
  return ['FAIL', 'REFUND', 'CLOSE'].includes(status) || (!reason && !data.solution)
}

export function matchesEcommerceWithdrawal(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  if (
    data.sub_mchid !== params.sub_mchid ||
    (data.sp_mchid !== undefined && data.sp_mchid !== mchId)
  )
    return false
  for (const key of ['out_request_no', 'withdraw_id'])
    if (params[key] !== undefined && data[key] !== params[key]) return false
  // 普通预约受理只回显单号。若附带金额、出款账户，也须与原单一致。
  if (model === 'EcommerceWithdrawalCreated' || model === 'EcommerceWithdrawalSubMerchantCreated')
    return (
      (data.amount === undefined || data.amount === params.amount) &&
      (data.account_type === undefined ||
        params.account_type === undefined ||
        data.account_type === params.account_type)
    )
  return true
}
