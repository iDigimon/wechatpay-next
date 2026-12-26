import type { TrustStore } from '../auth/platform.js'
import { RequestValidationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'

// 微信支付分配的申请号还要用于后续查询，必须能作为单个路径段原样传回。
function usableApplicationNo(value: unknown) {
  return (
    typeof value === 'string' &&
    value !== '.' &&
    value !== '..' &&
    !/[/\\\ud800-\udfff]/.test(value)
  )
}

export function validateSubSettlement(operation: string, values: Record<string, unknown>) {
  if (values.application_no !== undefined && !usableApplicationNo(values.application_no))
    throw new RequestValidationError(operation, 'application_no')
  if (typeof values.account_number === 'string' && !/^[0-9]+$/.test(values.account_number))
    throw new RequestValidationError(operation, 'account_number')
  // 其他开户行是否需要支行由银行列表的 need_bank_branch 决定。
  if (
    values.account_bank === '其他银行' &&
    (values.bank_name === undefined) === (values.bank_branch_id === undefined)
  )
    throw new RequestValidationError(operation, 'bank_name|bank_branch_id', 'invalid_combination')
}

/** 在签名前分别加密账号与可选的开户名称，使用发送 Wechatpay-Serial 对应的公钥。 */
export function protectSubSettlement(
  op: Operation,
  fields: Record<string, unknown>,
  trust: TrustStore,
  serial: string,
  now: number,
) {
  if (op.params !== 'SubSettlementModifyParams') return
  for (const field of ['account_number', 'account_name']) {
    const value = fields[field]
    if (typeof value === 'string') fields[field] = trust.encrypt(op.id, serial, now, field, value)
  }
}

const accountResults = ['VERIFY_SUCCESS', 'VERIFY_FAIL', 'VERIFYING']
const applicationResults = ['AUDIT_SUCCESS', 'AUDIT_FAIL', 'AUDITING']

/** 两个查询接口直接返回掩码。只验证展示规则，不尝试解密或补齐账号。 */
export function matchesSubSettlement(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  if (model === 'SubSettlementModifyResponse') return usableApplicationNo(data.application_no)
  if (data.application_no !== undefined && data.application_no !== params.application_no)
    return false
  // 账户验证与申请审核共用 verify_result，拒绝已知串单状态，保留未来新增值。
  const wrongResults = model === 'SubSettlement' ? applicationResults : accountResults
  if (wrongResults.includes(data.verify_result as string)) return false
  if (
    data.account_name !== undefined &&
    (typeof data.account_name !== 'string' || !data.account_name.includes('*'))
  )
    return false
  const mask =
    params.account_number_rule === 'ACCOUNT_NUMBER_RULE_MASK_V2'
      ? /^\d{6}\*+\d{4}$/
      : /^\d{2}\*+\d{2}$/
  return typeof data.account_number === 'string' && mask.test(data.account_number)
}
