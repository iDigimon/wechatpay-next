import type {
  EcommerceSubjectChangeCreateParams,
  EcommerceSubjectChangeLegalPerson,
  EcommerceSubjectChangeOwner,
} from '../generated/models.js'
import { checks, creditCode, documentNumbers } from './sub-application.js'

export const ecommerceSubjectChangeSecrets = [
  'legal_person_info.card_name',
  'legal_person_info.card_number',
  'legal_person_info.card_address',
  'ubo_info_list[].card_name',
  'ubo_info_list[].card_number',
  'ubo_info_list[].card_address',
] as const

const idCard = 'IDENTIFICATION_TYPE_IDCARD'
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const requestNo = /^[A-Za-z0-9_]{1,64}$/

function validApplyId(value: unknown) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 64 &&
    value !== '.' &&
    value !== '..' &&
    !/[\\/\s\p{Cc}]/u.test(value)
  )
}

// 受益所有人的大陆居民身份证号码还须核对最后一位校验码。
function validCheckDigit(value: string) {
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const sum = weights.reduce((total, weight, i) => total + weight * Number(value[i]), 0)
  return '10X98765432'[sum % 11] === value[17]
}

type Legal = Extract<EcommerceSubjectChangeLegalPerson, { id_holder_type: 'LEGAL' }>
function checkDocument(
  operation: string,
  card: Legal | EcommerceSubjectChangeOwner,
  index?: number,
) {
  const prefix = index === undefined ? 'legal_person_info.' : 'ubo_info_list.' + index + '.'
  const { check, combination, name, period } = checks(operation, prefix)
  const { id_doc_type: kind, card_number: number } = card
  if (kind !== passport) combination('card_back', !!card.card_back)
  check('card_front', card.card_front.length <= 256)
  if (card.card_back) check('card_back', card.card_back.length <= 256)
  check(
    'card_number',
    documentNumbers[kind].test(number) &&
      (index === undefined || kind !== idCard || validCheckDigit(number)),
  )
  name('card_name', card.card_name)
  name('card_address', card.card_address, 4)
  period('card_period_', card.card_period_begin, card.card_period_end)
}

function checkBusiness(operation: string, data: EcommerceSubjectChangeCreateParams) {
  const {
    organization_type: type,
    business_license_info: license,
    certificate_info: cert,
    finance_institution_info: finance,
    legal_person_info: holder,
  } = data
  const { check, combination } = checks(operation, '')
  const individual = type === 'SUBJECT_TYPE_INDIVIDUAL'
  const enterprise = type === 'SUBJECT_TYPE_ENTERPRISE'
  const institution = type === 'SUBJECT_TYPE_INSTITUTIONS_CLONED'
  const government = type === 'SUBJECT_TYPE_GOVERNMENT'
  combination('organization_type', !!type)
  combination('finance_institution', data.finance_institution !== undefined)
  combination('finance_institution_info', !!finance === data.finance_institution)
  if (finance)
    check('finance_institution_info.finance_license_pics', finance.finance_license_pics.length <= 5)
  combination('business_license_info', !!license === (enterprise || individual))
  combination(
    'certificate_info',
    !!cert === (institution || government || type === 'SUBJECT_TYPE_OTHERS'),
  )
  if (license) {
    const { check, name, period } = checks(operation, 'business_license_info.')
    const number = license.license_number
    check(
      'license_number',
      (individual && /^\d{15}$/.test(number)) ||
        (number.startsWith('9') && creditCode.test(number)),
    )
    check('license_copy', license.license_copy.length <= 256)
    name('merchant_name', license.merchant_name)
    if (individual)
      check('merchant_name', !/(企业|公司|农民专业合作社)$/.test(license.merchant_name))
    name('legal_person', license.legal_person, 2, true)
    name('company_address', license.company_address, 1)
    period('license_period_', license.license_period_begin, license.license_period_end)
  }
  if (cert) {
    const { check, name, period, combination } = checks(operation, 'certificate_info.')
    const kind = cert.cert_type
    combination(
      'cert_type',
      institution
        ? kind === 'CERTIFICATE_TYPE_2388'
        : government
          ? kind === 'CERTIFICATE_TYPE_2389'
          : kind !== 'CERTIFICATE_TYPE_2388',
    )
    if (kind !== 'CERTIFICATE_TYPE_2400') check('cert_number', creditCode.test(cert.cert_number))
    check('cert_copy', cert.cert_copy.length <= 256)
    name('merchant_name', cert.merchant_name)
    name('legal_person', cert.legal_person, 2, true)
    name('company_address', cert.company_address, 1)
    period('cert_period_', cert.cert_period_begin, cert.cert_period_end)
  }
  combination('legal_person_info', !!holder)
  if (holder) {
    const { combination, check } = checks(operation, 'legal_person_info.')
    if (holder.id_holder_type === 'SUPER') {
      combination('id_holder_type', government || institution)
      combination('card_back', holder.card_back === undefined)
      combination('card_address', holder.card_address === undefined)
      combination('as_ubo', holder.as_ubo === undefined)
      check('authorize_letter_copy', holder.authorize_letter_copy.length <= 256)
    } else {
      combination('authorize_letter_copy', holder.authorize_letter_copy === undefined)
      if (government || type === 'SUBJECT_TYPE_MICRO')
        combination('id_doc_type', holder.id_doc_type === idCard)
      if (enterprise) {
        combination('card_address', !!holder.card_address)
        combination('as_ubo', holder.as_ubo !== undefined)
      }
      checkDocument(operation, holder)
    }
  }
}

export function validateEcommerceSubjectChange(operation: string, values: Record<string, unknown>) {
  const { check, combination } = checks(operation, '')
  if (values.apply_id !== undefined) check('apply_id', validApplyId(values.apply_id))
  if (values.out_request_no !== undefined)
    check('out_request_no', requestNo.test(values.out_request_no as string))
  if (!operation.endsWith('.create')) return
  const data = values as EcommerceSubjectChangeCreateParams
  const {
    alter_scope: scope,
    organization_type: type,
    ubo_info_list: owners,
    legal_person_info: holder,
  } = data
  const ownerOnly = scope === 'ALTER_SCOPE_UBO'
  if (!ownerOnly) checkBusiness(operation, data)
  else {
    for (const key of [
      'business_license_info',
      'certificate_info',
      'finance_institution_info',
      'finance_institution',
      'legal_person_info',
    ])
      combination(key, values[key] === undefined)
  }
  const acceptsOwners =
    type === 'SUBJECT_TYPE_ENTERPRISE' ||
    type === 'SUBJECT_TYPE_OTHERS' ||
    (ownerOnly && type === undefined)
  const canSupplyOwners = acceptsOwners && scope !== 'ALTER_SCOPE_BUSINESS_CERT'
  if (ownerOnly || (canSupplyOwners && holder?.as_ubo !== true))
    combination('ubo_info_list', !!owners)
  if (owners) {
    combination('ubo_info_list', canSupplyOwners)
    check('ubo_info_list', owners.length <= (holder?.as_ubo ? 3 : 4))
    owners.forEach((owner, i) => checkDocument(operation, owner, i))
  }
  for (const [field, pictures] of Object.entries(data.addition ?? {}))
    check('addition.' + field, pictures.length <= 5)
}

export function validEcommerceSubjectChange(model: string, data: Record<string, unknown>) {
  if (data.apply_id !== undefined && !validApplyId(data.apply_id)) return false
  if (
    data.out_request_no !== undefined &&
    (typeof data.out_request_no !== 'string' || !requestNo.test(data.out_request_no))
  )
    return false
  if (data.sub_mchid !== undefined || data.sub_appid !== undefined) return false
  if (model !== 'EcommerceSubjectChange') return true
  if (data.state === 'APPLYMENT_STATE_REJECTED') return true
  return data.audit_reject_reason === undefined && data.audit_reject_detail === undefined
}

export function matchesEcommerceSubjectChange(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  // 创建或撤销响应只承诺返回少量字段。若额外回显标识，仍须核对与请求一致。
  return ['apply_id', 'merchant_code', 'out_request_no'].every(
    (key) =>
      params[key] === undefined ||
      (model !== 'EcommerceSubjectChange' && data[key] === undefined) ||
      data[key] === params[key],
  )
}
