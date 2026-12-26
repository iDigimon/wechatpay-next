import { RequestValidationError } from '../core/errors.js'
import type {
  LegacyCancellationCreateParams,
  LegacyCancellationWithdrawal,
  LegacyCancellationWithdrawalCreateParams,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { validApplicationBankNumber } from './sub-application.js'

const prefix = 'v3.partner.ecommerce.legacyCancellations.'
const merchantNo = /^[A-Za-z0-9]{1,32}$/

function validApplymentId(value: unknown) {
  return (
    typeof value === 'string' &&
    value !== '.' &&
    value !== '..' &&
    !/[\s/\\\p{Cc}\p{Cs}]/u.test(value)
  )
}

function validatePayee(
  operation: string,
  values: LegacyCancellationWithdrawalCreateParams,
  mchId: string,
) {
  const { payee_type, payee_mchid, payee_info: payee, sub_mchid, proof_media_list } = values
  const personal = payee.account_type === 'ACCOUNT_TYPE_PERSONAL'
  if (
    (payee_type === 'INDIVIDUAL' && payee_mchid !== undefined) ||
    (payee_type === 'CONTRIBUTION_MERCHANT' && payee_mchid !== sub_mchid) ||
    (payee_type === 'SERVICE_PROVIDER_MERCHANT' && payee_mchid !== mchId) ||
    (payee_type === 'OTHER_MERCHANT' &&
      (!payee_mchid || payee_mchid === mchId || payee_mchid === sub_mchid))
  )
    throw new RequestValidationError(operation, 'payee_mchid', 'invalid_combination')
  if (
    (payee_type === 'INDIVIDUAL' && !personal) ||
    (payee_type === 'SERVICE_PROVIDER_MERCHANT' && personal)
  )
    throw new RequestValidationError(operation, 'payee_info.account_type', 'invalid_combination')
  // 个人收款需对应函件。其他主体的材料与经营状态有关，须在业务侧另行确认。
  const proofs = proof_media_list?.proof_payee_media
  if (
    (payee_type === 'INDIVIDUAL' && !proofs?.length) ||
    proofs?.some((item) => !/^[A-Za-z0-9_-]+$/.test(item.proof_media))
  )
    throw new RequestValidationError(operation, 'proof_media_list.proof_payee_media')

  const additional = values.additional_materials?.additional_media
  if (
    additional &&
    (additional.length > 10 || additional.some((id) => !/^[A-Za-z0-9_-]+$/.test(id)))
  )
    throw new RequestValidationError(operation, 'additional_materials.additional_media')

  const bank = payee.bank_account_info
  if (!validApplicationBankNumber(bank.account_bank, bank.account_number, personal))
    throw new RequestValidationError(operation, 'payee_info.bank_account_info.account_number')
  if (
    (bank.bank_name && bank.bank_branch_id) ||
    (bank.account_bank === '其他银行' && !bank.bank_name && !bank.bank_branch_id)
  )
    throw new RequestValidationError(
      operation,
      'payee_info.bank_account_info.bank_branch_id|bank_name',
      'invalid_combination',
    )

  if (payee.account_type === 'ACCOUNT_TYPE_PERSONAL') {
    const { identification_no, identification_name, id_doc_type } = payee.identity_info
    if (
      identification_name !== bank.account_name ||
      !/^(?=.*[A-Za-z\p{Script=Han}])[^\d\p{Cc}]{2,30}$/u.test(identification_name)
    )
      throw new RequestValidationError(operation, 'payee_info.identity_info.identification_name')
    if (
      id_doc_type === 'IDENTIFICATION_TYPE_IDCARD' &&
      !/^(?:\d{15}|\d{17}[0-9X])$/.test(identification_no)
    )
      throw new RequestValidationError(operation, 'payee_info.identity_info.identification_no')
  }
}

/** 旧流程按原单区分注销与提现。收款商户须按签名主体与出资商户分别核对。 */
export function validateLegacyCancellation(
  operation: string,
  values: Record<string, unknown>,
  mchId: string,
) {
  if (!operation.startsWith(prefix)) return
  if (values.sub_mchid === mchId)
    throw new RequestValidationError(operation, 'sub_mchid', 'invalid_combination')
  for (const key of ['out_apply_no', 'out_request_no'])
    if (values[key] !== undefined && !merchantNo.test(values[key] as string))
      throw new RequestValidationError(operation, key)
  if (values.applyment_id !== undefined && !validApplymentId(values.applyment_id))
    throw new RequestValidationError(operation, 'applyment_id')
  if (operation === prefix + 'create') {
    const { application_info: forms } = values as LegacyCancellationCreateParams
    if (
      forms.length !== 2 ||
      forms[0].application_type === forms[1].application_type ||
      forms[0].application_media_id === forms[1].application_media_id
    )
      throw new RequestValidationError(operation, 'application_info', 'invalid_combination')
  }
  if (operation === prefix + 'withdrawals.create')
    validatePayee(operation, values as LegacyCancellationWithdrawalCreateParams, mchId)
}

export function validLegacyCancellation(model: string, data: Record<string, unknown>) {
  if (model === 'LegacyCancellationApplication') {
    // 旧单回包字段均标为选填。必须能关联原注销单，缺状态时仍需补查。
    return (
      typeof data.out_apply_no === 'string' &&
      merchantNo.test(data.out_apply_no) &&
      (data.update_time === undefined || paymentDateTime(data.update_time as string))
    )
  }
  if (model === 'LegacyCancellationWithdrawalCreated')
    return (
      (data.out_request_no !== undefined || data.applyment_id !== undefined) &&
      (data.out_request_no === undefined || merchantNo.test(data.out_request_no as string)) &&
      (data.applyment_id === undefined || validApplymentId(data.applyment_id))
    )
  if (model === 'LegacyCancellationWithdrawal') {
    const order = (data as LegacyCancellationWithdrawal).withdrawl_apply
    return (
      merchantNo.test(order.out_request_no) &&
      validApplymentId(order.applyment_id) &&
      (order.modify_time === undefined || paymentDateTime(order.modify_time))
    )
  }
  return model === 'LegacyCancellationImage'
}

export function matchesLegacyCancellation(
  value: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  if (value.sub_mchid === mchId) return false
  if (params.out_apply_no !== undefined) return value.out_apply_no === params.out_apply_no
  if (params.filename !== undefined) return value.sub_mchid === undefined
  if (params.amount !== undefined) {
    // 提交只保证返回申请单号。如扩展字段回显金额、付款账户或收款对象，也要与原申请匹配。
    return ['out_request_no', 'amount', 'out_account_type', 'payee_type', 'payee_mchid'].every(
      (key) => value[key] === undefined || value[key] === params[key],
    )
  }
  const order = (value as LegacyCancellationWithdrawal).withdrawl_apply
  // 旧查询仅约定二级对象中的两种单号、状态和更新时间，没有出款金额及收款方。
  return (
    (order.sp_mchid === undefined || order.sp_mchid === mchId) &&
    order.sub_mchid !== mchId &&
    (value.sub_mchid === undefined ||
      order.sub_mchid === undefined ||
      value.sub_mchid === order.sub_mchid) &&
    ['out_request_no', 'applyment_id'].every(
      (key) =>
        (params[key] === undefined || order[key] === params[key]) &&
        (value[key] === undefined || value[key] === order[key]),
    )
  )
}
