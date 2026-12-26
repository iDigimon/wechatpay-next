import { RequestValidationError } from '../core/errors.js'
import type {
  EcommerceCancellation,
  EcommerceCancellationCreateParams,
  EcommerceCancellationEligibility,
  EcommerceSubjectList,
  EcommerceSubjectListParams,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { validApplicationBankNumber } from './sub-application.js'

/** 注销提现请求正文中的四项敏感信息。主体列表的证件号另在 GET 查询串中加密。 */
export const ecommerceCancellationSecrets = [
  'payee_info.bank_account_info.account_name',
  'payee_info.bank_account_info.account_number',
  'payee_info.identity_info.identification_name',
  'payee_info.identity_info.identification_no',
] as const

const requestNo = /^[a-zA-Z0-9]{1,32}$/
const identityCard = /^(?:\d{15}|\d{17}[0-9X])$/
const mediaId = /^[a-zA-Z0-9_-]+$/

// 微信支付注销单号是字符串，与进件单的 int64 不同。须能作为单个路径段复用。
function validApplymentId(id: unknown) {
  return typeof id === 'string' && id !== '.' && id !== '..' && !/[\s/\\\p{Cc}\p{Cs}]/u.test(id)
}

function validateList(operation: string, input: EcommerceSubjectListParams) {
  if (input.limit !== undefined && input.limit > 200)
    throw new RequestValidationError(operation, 'limit')
  const { cert_number: number, organization_type: type } = input
  // 登记证书的编号格式由发证单位决定。企业与个体户支持历史注册号及统一社会信用代码。
  if (
    /[\s\p{Cc}]/u.test(number) ||
    (type === 'SUBJECT_TYPE_MICRO' && !identityCard.test(number)) ||
    ((type === 'SUBJECT_TYPE_ENTERPRISE' || type === 'SUBJECT_TYPE_INDIVIDUAL') &&
      !/^[A-Za-z0-9]+$/.test(number))
  )
    throw new RequestValidationError(operation, 'cert_number')
}

function validateApplication(operation: string, input: EcommerceCancellationCreateParams) {
  const { proof_medias, additional_materials, remark, payee_info: payee } = input
  if (remark && !/^[\p{Script=Han}a-zA-Z0-9]+$/u.test(remark))
    throw new RequestValidationError(operation, 'remark')
  if (proof_medias && (proof_medias.length > 1 || !mediaId.test(proof_medias[0]!.proof_media)))
    throw new RequestValidationError(operation, 'proof_medias')
  if (
    additional_materials &&
    (additional_materials.length > 10 || additional_materials.some((id) => !mediaId.test(id)))
  )
    throw new RequestValidationError(operation, 'additional_materials')
  if (!payee) return
  const bank = payee.bank_account_info
  const prefix = 'payee_info.bank_account_info.'
  if (
    !validApplicationBankNumber(
      bank.account_bank,
      bank.account_number,
      payee.account_type === 'ACCOUNT_TYPE_PERSONAL',
    )
  )
    throw new RequestValidationError(operation, prefix + 'account_number')
  // 其他银行必须提供联行号或开户行全称。已知银行是否需要支行由银行列表决定。
  if (bank.account_bank === '其他银行' && !!bank.bank_branch_id === !!bank.bank_branch_name)
    throw new RequestValidationError(
      operation,
      prefix + 'bank_branch_id|bank_branch_name',
      'invalid_combination',
    )
  if (payee.account_type === 'ACCOUNT_TYPE_PERSONAL') {
    const { identification_no, identification_name, id_doc_type } = payee.identity_info
    if (
      identification_name !== bank.account_name ||
      !/^(?=.*[A-Za-z\p{Script=Han}])[^\d\p{Cc}]{2,30}$/u.test(identification_name)
    )
      throw new RequestValidationError(operation, 'payee_info.identity_info.identification_name')
    if (id_doc_type === 'IDENTIFICATION_TYPE_ID_CARD' && !identityCard.test(identification_no))
      throw new RequestValidationError(operation, 'payee_info.identity_info.identification_no')
  }
}

export function validateEcommerceCancellation(operation: string, values: Record<string, unknown>) {
  if (values.cert_number !== undefined)
    return validateList(operation, values as EcommerceSubjectListParams)
  if (values.out_request_no !== undefined && !requestNo.test(values.out_request_no as string))
    throw new RequestValidationError(operation, 'out_request_no')
  if (values.applyment_id !== undefined && !validApplymentId(values.applyment_id))
    throw new RequestValidationError(operation, 'applyment_id')
  if (values.sub_mchid !== undefined && values.out_request_no !== undefined)
    validateApplication(operation, values as EcommerceCancellationCreateParams)
}

function uniqueAccounts(items?: { out_account_type: string }[]) {
  return !items || new Set(items.map((item) => item.out_account_type)).size === items.length
}

function validConfirmation(url: string) {
  if (!/^https:\/\//i.test(url) || /[\\\s]/.test(url) || !URL.canParse(url)) return false
  const parsed = new URL(url)
  return !parsed.username && !parsed.password
}

export function validEcommerceCancellation(model: string, data: Record<string, unknown>) {
  if (model === 'EcommerceSubjectList') {
    const { data: items, total_count, offset, limit } = data as EcommerceSubjectList
    return (
      limit <= 200 &&
      items.length <= limit &&
      items.length <= Math.max(0, total_count - offset) &&
      new Set(items.map((item) => item.sub_mchid)).size === items.length &&
      items.every((item) => item.sign_time === '' || paymentDateTime(item.sign_time))
    )
  }
  if (model === 'EcommerceCancellationEligibility')
    return uniqueAccounts((data as EcommerceCancellationEligibility).account_info)
  if (data.applyment_id !== undefined && !validApplymentId(data.applyment_id)) return false
  if (data.out_request_no !== undefined && !requestNo.test(data.out_request_no as string))
    return false
  // 提交响应两项均标为可选。至少保留一项来关联原申请。
  if (model === 'EcommerceCancellationCreated') return !!(data.out_request_no || data.applyment_id)
  const status = data as EcommerceCancellation
  const url = status.confirm_cancel?.confirm_cancel_url
  if (
    (url && !validConfirmation(url)) ||
    (status.modify_time !== undefined && !paymentDateTime(status.modify_time))
  )
    return false
  if (
    status.withdraw === 'NOT_APPLY_WITHDRAW' &&
    (status.withdraw_state !== undefined ||
      status.account_info?.length ||
      status.account_withdraw_result?.length ||
      status.cancel_state === 'FUND_PROCESSING')
  )
    return false
  return uniqueAccounts(status.account_info) && uniqueAccounts(status.account_withdraw_result)
}

export function matchesEcommerceCancellation(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  if (model === 'EcommerceSubjectList')
    return data.offset === (params.offset ?? 0) && data.limit === (params.limit ?? 20)
  return ['applyment_id', 'out_request_no', 'sub_mchid'].every(
    (key) => params[key] === undefined || data[key] === undefined || params[key] === data[key],
  )
}
