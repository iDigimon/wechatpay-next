import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  OpeningApplicationCreateParams,
  OpeningBeneficiary,
  OpeningContact,
  OpeningIdentification,
  OpeningSubject,
} from '../generated/models.js'
import { checks, creditCode, documentNumbers } from './sub-application.js'

// 联系人证件号的字段说明未标注加密，官方 Java 和 curl 示例均发送密文。
// 营业执照与登记证书的 legal_person 则按示例保持原文。
export const openingApplicationSecrets = [
  'contact_info.name',
  'contact_info.mobile',
  'contact_info.id_card_number',
  'identification_info.identification_name',
  'identification_info.identification_number',
  'identification_info.identification_address',
  'ubo_info_list[].ubo_id_doc_name',
  'ubo_info_list[].ubo_id_doc_number',
  'ubo_info_list[].ubo_id_doc_address',
] as const

const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const idCard = 'IDENTIFICATION_TYPE_IDCARD'
const enterprise = 'SUBJECT_TYPE_ENTERPRISE'
const micro = 'SUBJECT_TYPE_MICRO'
const government = 'SUBJECT_TYPE_GOVERNMENT'
const institution = 'SUBJECT_TYPE_INSTITUTIONS_CLONED'

// 特殊行业 ID 对照表 https://kf.qq.com/faq/220228quYbQJ220228qiiYZF.html
// 不把表外新增编号误判为免证行业，具体结算规则仍须与平台核实。
const permitsRequired = new Set([22, 23, 32, 33, 41, 44, 49, 52, 54, 55])
const permitsExempt = new Set([50, 51])

function media(id: string | undefined) {
  return id === undefined || /^[a-zA-Z0-9_-]+$/.test(id)
}

// 接口要求有效期为数组的 JSON 字符串。检查内容，保留调用者的原始字符串参与签名。
function validity(operation: string, field: string, value: string) {
  let pair: unknown
  try {
    pair = JSON.parse(value)
  } catch {
    throw new RequestValidationError(operation, field)
  }
  if (!Array.isArray(pair) || pair.length !== 2 || !pair.every((item) => typeof item === 'string'))
    throw new RequestValidationError(operation, field)
  checks(operation, field + '.').period('', pair[0], pair[1])
}

function validateSubject(operation: string, subject: OpeningSubject) {
  const { check, combination, name } = checks(operation, 'subject_info.')
  const {
    subject_type: type,
    business_licence_info: licence,
    certificate_info: cert,
    assist_prove_info: assist,
    company_prove_copy: letter,
    finance_institution_info: finance,
    special_operation_list: industries,
  } = subject
  const individual = type === 'SUBJECT_TYPE_INDIVIDUAL'
  const publicUnit = type === institution || type === government
  combination('business_licence_info', !!licence === (type === enterprise || individual))
  combination('certificate_info', !!cert === (publicUnit || type === 'SUBJECT_TYPE_OTHERS'))
  combination('company_prove_copy', !!letter === publicUnit)
  check('company_prove_copy', media(letter))
  combination('assist_prove_info', !!assist === (type === micro))
  if (licence) {
    const number = licence.licence_number
    check(
      'business_licence_info.licence_number',
      (individual && /^\d{15}$/.test(number)) ||
        (number.startsWith('9') && creditCode.test(number)),
    )
    if (individual)
      check(
        'business_licence_info.merchant_name',
        !/(企业|公司|农民专业合作社)$/.test(licence.merchant_name),
      )
    check('business_licence_info.licence_copy', media(licence.licence_copy))
    validity(
      operation,
      'subject_info.business_licence_info.licence_valid_date',
      licence.licence_valid_date,
    )
  }
  if (cert) {
    const kind = cert.cert_type
    combination(
      'certificate_info.cert_type',
      type === institution
        ? kind === 'CERTIFICATE_TYPE_2388'
        : type === government
          ? kind === 'CERTIFICATE_TYPE_2389'
          : kind !== 'CERTIFICATE_TYPE_2388',
    )
    if (kind !== 'CERTIFICATE_TYPE_2400')
      check('certificate_info.cert_number', creditCode.test(cert.cert_number))
    check('certificate_info.cert_copy', media(cert.cert_copy))
    validity(operation, 'subject_info.certificate_info.cert_valid_date', cert.cert_valid_date)
  }
  const registration = licence ?? cert
  if (registration) {
    const key = licence ? 'business_licence_info.' : 'certificate_info.'
    name(key + 'merchant_name', registration.merchant_name)
    name(key + 'legal_person', registration.legal_person, 2, true)
    name(key + 'company_address', registration.company_address, 1)
  }
  if (assist) {
    name('assist_prove_info.store_name', assist.store_name, 1)
    check('assist_prove_info.store_address_code', /^\d+$/.test(assist.store_address_code))
    if (assist.micro_biz_type === 'MICRO_TYPE_MOBILE')
      check('assist_prove_info.store_address', assist.store_address === '无')
    else name('assist_prove_info.store_address', assist.store_address, 4)
    check('assist_prove_info.store_header_copy', media(assist.store_header_copy))
    check('assist_prove_info.store_indoor_copy', media(assist.store_indoor_copy))
  }
  combination('finance_institution_info', !!finance === !!subject.is_finance_institution)
  if (finance)
    check('finance_institution_info.finance_license_pics', finance.finance_license_pics.length <= 5)
  if (industries) {
    check(
      'special_operation_list',
      industries.length <= 5 &&
        new Set(industries.map((v) => v.category_id)).size === industries.length,
    )
    for (const [index, { category_id, operation_copy_list: pics }] of industries.entries()) {
      const key = 'special_operation_list.' + index + '.operation_copy_list'
      if (permitsRequired.has(category_id)) combination(key, !!pics)
      if (permitsExempt.has(category_id)) combination(key, !pics)
      if (pics) check(key, pics.length <= 5 && pics.every(media))
    }
  }
  return registration?.legal_person
}

function validateIdentity(
  operation: string,
  subject: OpeningSubject,
  person: OpeningIdentification,
  legalName?: string,
) {
  const { check, combination, name } = checks(operation, 'identification_info.')
  const type = subject.subject_type
  if (person.id_holder_type === 'SUPER') {
    combination('id_holder_type', type === government || type === institution)
    combination(
      'authorize_letter_copy',
      !!person.authorize_letter_copy && media(person.authorize_letter_copy),
    )
    combination(
      'id_holder_type',
      Object.keys(person).every((k) => k === 'id_holder_type' || k === 'authorize_letter_copy'),
    )
    return
  }
  const doc = person.identification_type
  combination('authorize_letter_copy', !person.authorize_letter_copy)
  combination(
    'identification_type',
    !!doc && ((type !== government && type !== micro) || doc === idCard),
  )
  combination(
    'identification_name',
    !!person.identification_name && (!legalName || person.identification_name === legalName),
  )
  name('identification_name', person.identification_name)
  check(
    'identification_number',
    !!person.identification_number && documentNumbers[doc].test(person.identification_number),
  )
  check(
    'identification_front_copy',
    !!person.identification_front_copy && media(person.identification_front_copy),
  )
  check(
    'identification_back_copy',
    (doc === passport || !!person.identification_back_copy) &&
      media(person.identification_back_copy),
  )
  if (person.identification_valid_date)
    validity(
      operation,
      'identification_info.identification_valid_date',
      person.identification_valid_date,
    )
  combination('identification_address', !!person.identification_address === (type === enterprise))
  name('identification_address', person.identification_address, 1)
  combination('owner', person.owner === undefined || type === enterprise)
}

function validateContact(
  operation: string,
  contact: OpeningContact,
  subject: OpeningSubject,
  person: OpeningIdentification,
  legalName?: string,
) {
  const { check, combination, name, period } = checks(operation, 'contact_info.')
  name('name', contact.name)
  check('mobile', /^(?=.*\d)[\d+-]{5,20}$/.test(contact.mobile))
  const doc = contact.contact_id_doc_type
  const number = contact.id_card_number
  if (contact.contact_type === 'SUPER') {
    combination('contact_type', subject.subject_type !== micro)
    if (doc !== passport)
      combination('contact_id_doc_copy_back', !!contact.contact_id_doc_copy_back)
  } else {
    const expected = person.identification_name ?? legalName
    combination('name', contact.name === expected)
    combination(
      'contact_id_doc_type',
      !doc || !person.identification_type || doc === person.identification_type,
    )
    combination(
      'id_card_number',
      !number || !person.identification_number || number === person.identification_number,
    )
  }
  if (number) {
    const kind = doc ?? person.identification_type
    check(
      'id_card_number',
      !!kind &&
        (kind === 'IDENTIFICATION_TYPE_FOREIGN_RESIDENT'
          ? /^\d{15}$/.test(number)
          : documentNumbers[kind].test(number)),
    )
  }
  check('contact_id_doc_copy', media(contact.contact_id_doc_copy))
  check('contact_id_doc_copy_back', media(contact.contact_id_doc_copy_back))
  period('contact_period_', contact.contact_period_begin, contact.contact_period_end)
}

function validateBeneficiary(operation: string, owner: OpeningBeneficiary, index: number) {
  const { check, name, period } = checks(operation, 'ubo_info_list.' + index + '.')
  check('ubo_id_doc_copy', media(owner.ubo_id_doc_copy))
  check(
    'ubo_id_doc_copy_back',
    (owner.ubo_id_doc_type === passport || !!owner.ubo_id_doc_copy_back) &&
      media(owner.ubo_id_doc_copy_back),
  )
  name('ubo_id_doc_name', owner.ubo_id_doc_name)
  check('ubo_id_doc_number', documentNumbers[owner.ubo_id_doc_type].test(owner.ubo_id_doc_number))
  name('ubo_id_doc_address', owner.ubo_id_doc_address, 1)
  period('ubo_period_', owner.ubo_period_begin, owner.ubo_period_end)
}

/** 渠道商直接签名，从业机构另填所属渠道商。实际受理关系在本地台账和微信支付侧确认。 */
export function validateOpeningApplication(
  operation: string,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const { check, combination } = checks(operation, '')
  const {
    channel_id,
    business_code,
    contact_info,
    subject_info,
    identification_info,
    ubo_info_list,
    addition_info,
  } = params as OpeningApplicationCreateParams
  combination(
    'channel_id',
    merchant.partnerType === 'channel'
      ? !channel_id
      : !!channel_id && channel_id !== merchant.mchId,
  )
  check('business_code', /^[a-zA-Z0-9_]+$/.test(business_code))
  const legalName = validateSubject(operation, subject_info)
  validateIdentity(operation, subject_info, identification_info, legalName)
  validateContact(operation, contact_info, subject_info, identification_info, legalName)
  if (ubo_info_list) {
    combination('ubo_info_list', subject_info.subject_type === enterprise)
    check('ubo_info_list', ubo_info_list.length <= (identification_info.owner ? 3 : 4))
    ubo_info_list.forEach((item, index) => validateBeneficiary(operation, item, index))
  }
  const ids = addition_info?.confirm_mchid_list
  if (ids)
    check(
      'addition_info.confirm_mchid_list',
      ids.length <= 20 &&
        new Set(ids).size === ids.length &&
        ids.every((id) => id !== merchant.mchId && id !== channel_id),
    )
  const files = addition_info?.business_addition_pics
  if (files) check('addition_info.business_addition_pics', files.length <= 5 && files.every(media))
}
