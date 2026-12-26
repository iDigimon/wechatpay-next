import type { TrustStore } from '../auth/platform.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  SubApplication,
  SubApplicationBeneficialOwner,
  SubApplicationContact,
  SubApplicationCreateParams,
  SubApplicationSales,
  SubApplicationSubject,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { isRecord } from './input.js'

const businessCode = /^[A-Za-z0-9_]{1,124}$/
const phone = /^(?=.*\d)[\d+-]{5,20}$/
export const creditCode = /^[0-9A-HJ-NP-RTUWXY]{18}$/
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const idCard = 'IDENTIFICATION_TYPE_IDCARD'
export const residentNumber = /^\d{17}[\dX]$/
export const documentNumbers: Record<SubApplicationBeneficialOwner['ubo_id_doc_type'], RegExp> = {
  IDENTIFICATION_TYPE_IDCARD: residentNumber,
  IDENTIFICATION_TYPE_OVERSEA_PASSPORT: /^[A-Za-z0-9-]{4,15}$/,
  IDENTIFICATION_TYPE_HONGKONG_PASSPORT: /^[Hh][A-Za-z0-9]{8}([A-Za-z0-9]{2})?$/,
  IDENTIFICATION_TYPE_MACAO_PASSPORT: /^[Mm][A-Za-z0-9]{8}([A-Za-z0-9]{2})?$/,
  IDENTIFICATION_TYPE_TAIWAN_PASSPORT: /^\d{8}(\d{2})?$/,
  IDENTIFICATION_TYPE_FOREIGN_RESIDENT: /^[A-Za-z0-9]{15}$/,
  IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT: residentNumber,
  IDENTIFICATION_TYPE_TAIWAN_RESIDENT: residentNumber,
}

// 字段长度、枚举、非空数组和互斥参数由生成模型约束。这里校验明文格式与跨层关系。
export function checks(operation: string, prefix: string) {
  function check(field: string, valid: boolean) {
    if (!valid) throw new RequestValidationError(operation, prefix + field)
  }
  function combination(field: string, valid: boolean) {
    if (!valid) throw new RequestValidationError(operation, prefix + field, 'invalid_combination')
  }
  function name(field: string, value: string | undefined, min = 2, digits = false) {
    if (value === undefined) return
    const meaningful = digits ? /[a-zA-Z0-9\p{Script=Han}]/u : /[a-zA-Z\p{Script=Han}]/u
    check(field, value.trim() === value && value.length >= min && meaningful.test(value))
  }
  function period(key: string, start?: string, end?: string) {
    // 微信支付按北京时间判断证件生效日期，结束日期还可填写“长期”。
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10)
    if (start !== undefined)
      check(
        key + 'begin',
        start >= '1900-01-01' && start < today && paymentDateTime(start + 'T00:00:00Z'),
      )
    if (end !== undefined && end !== '长期')
      check(key + 'end', paymentDateTime(end + 'T00:00:00Z') && (!start || end > start))
  }
  return { check, combination, name, period }
}

function validateContact(operation: string, contact: SubApplicationContact) {
  const { check, combination, name, period } = checks(operation, 'contact_info.')
  name('contact_name', contact.contact_name)
  check('mobile_phone', phone.test(contact.mobile_phone))
  check('contact_email', /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(contact.contact_email))
  const type = contact.contact_id_doc_type
  if (contact.contact_type === 'SUPER' && type !== passport)
    combination('contact_id_doc_copy_back', !!contact.contact_id_doc_copy_back)
  if (contact.contact_id_number)
    check('contact_id_number', !!type && documentNumbers[type].test(contact.contact_id_number))
  period('contact_period_', contact.contact_period_begin, contact.contact_period_end)
}

function validateIdentity(operation: string, subject: SubApplicationSubject) {
  const { check, combination, name, period } = checks(operation, 'subject_info.identity_info.')
  const { subject_type: type, identity_info: identity } = subject
  const { id_doc_type: doc, id_card_info: card, id_doc_info: other } = identity
  if (identity.id_holder_type === 'SUPER') {
    combination(
      'id_holder_type',
      type === 'SUBJECT_TYPE_GOVERNMENT' || type === 'SUBJECT_TYPE_INSTITUTIONS',
    )
    combination('authorize_letter_copy', !!identity.authorize_letter_copy)
    combination('id_doc_type', !doc && !card && !other)
    return
  }
  combination('authorize_letter_copy', !identity.authorize_letter_copy)
  if (!doc || (type === 'SUBJECT_TYPE_GOVERNMENT' && doc !== idCard))
    throw new RequestValidationError(
      operation,
      'subject_info.identity_info.id_doc_type',
      'invalid_combination',
    )
  combination('id_card_info', !!card === (doc === idCard))
  combination('id_doc_info', !!other === (doc !== idCard))
  if (card) {
    name('id_card_info.id_card_name', card.id_card_name)
    check('id_card_info.id_card_number', residentNumber.test(card.id_card_number))
    if (type === 'SUBJECT_TYPE_ENTERPRISE')
      combination('id_card_info.id_card_address', !!card.id_card_address)
    name('id_card_info.id_card_address', card.id_card_address, 1)
    period('id_card_info.card_period_', card.card_period_begin, card.card_period_end)
  }
  if (other) {
    if (doc !== passport) combination('id_doc_info.id_doc_copy_back', !!other.id_doc_copy_back)
    name('id_doc_info.id_doc_name', other.id_doc_name)
    check('id_doc_info.id_doc_number', documentNumbers[doc].test(other.id_doc_number))
    if (type === 'SUBJECT_TYPE_ENTERPRISE')
      combination('id_doc_info.id_doc_address', !!other.id_doc_address)
    name('id_doc_info.id_doc_address', other.id_doc_address, 1)
    period('id_doc_info.doc_period_', other.doc_period_begin, other.doc_period_end)
  }
}

function validateOwner(operation: string, owner: SubApplicationBeneficialOwner, index: number) {
  const { check, combination, name, period } = checks(
    operation,
    'subject_info.ubo_info_list.' + index + '.',
  )
  if (owner.ubo_id_doc_type !== passport)
    combination('ubo_id_doc_copy_back', !!owner.ubo_id_doc_copy_back)
  name('ubo_id_doc_name', owner.ubo_id_doc_name)
  check('ubo_id_doc_number', documentNumbers[owner.ubo_id_doc_type].test(owner.ubo_id_doc_number))
  name('ubo_id_doc_address', owner.ubo_id_doc_address, 1)
  period('ubo_period_', owner.ubo_period_begin, owner.ubo_period_end)
}

function validateSubject(operation: string, subject: SubApplicationSubject) {
  const { check, combination, name, period } = checks(operation, 'subject_info.')
  const {
    subject_type: type,
    business_license_info: license,
    certificate_info: cert,
    finance_institution_info: finance,
    ubo_info_list: owners,
  } = subject
  const individual = type === 'SUBJECT_TYPE_INDIVIDUAL'
  const government = type === 'SUBJECT_TYPE_GOVERNMENT'
  const institution = type === 'SUBJECT_TYPE_INSTITUTIONS'
  combination(
    'business_license_info',
    !!license === (individual || type === 'SUBJECT_TYPE_ENTERPRISE'),
  )
  combination('certificate_info', !!cert !== !!license)
  if (license) {
    const number = license.license_number
    check(
      'business_license_info.license_number',
      (individual && /^\d{15}$/.test(number)) ||
        (number.startsWith('9') && creditCode.test(number)),
    )
    name('business_license_info.merchant_name', license.merchant_name)
    if (individual)
      check(
        'business_license_info.merchant_name',
        !/(企业|公司|农民专业合作社)$/.test(license.merchant_name),
      )
    name('business_license_info.legal_person', license.legal_person, 2, true)
    name('business_license_info.license_address', license.license_address, 1)
    period('business_license_info.period_', license.period_begin, license.period_end)
  }
  if (cert) {
    const kind = cert.cert_type
    combination(
      'certificate_info.cert_type',
      institution
        ? kind === 'CERTIFICATE_TYPE_2388'
        : government
          ? kind === 'CERTIFICATE_TYPE_2389'
          : kind !== 'CERTIFICATE_TYPE_2388',
    )
    if (kind !== 'CERTIFICATE_TYPE_2400')
      check('certificate_info.cert_number', creditCode.test(cert.cert_number))
    name('certificate_info.merchant_name', cert.merchant_name)
    name('certificate_info.legal_person', cert.legal_person, 2, true)
    name('certificate_info.company_address', cert.company_address, 1)
    period('certificate_info.period_', cert.period_begin, cert.period_end)
  }
  if (subject.certificate_letter_copy)
    combination('certificate_letter_copy', government || institution)
  combination('finance_institution_info', !!finance === !!subject.finance_institution)
  if (finance)
    check('finance_institution_info.finance_license_pics', finance.finance_license_pics.length <= 5)
  validateIdentity(operation, subject)
  if (owners) {
    combination(
      'ubo_info_list',
      type === 'SUBJECT_TYPE_ENTERPRISE' || type === 'SUBJECT_TYPE_OTHERS',
    )
    check('ubo_info_list', owners.length <= 4)
    owners.forEach((owner, i) => validateOwner(operation, owner, i))
  }
}

export function website(value: string) {
  const url = /^https?:\/\//i.test(value) ? value : 'https://' + value
  if (!/^https?:\/\/[^/?#\s]+/i.test(url) || /[\s\\]/.test(url) || !URL.canParse(url)) return false
  const parsed = new URL(url)
  return !parsed.username && !parsed.password && parsed.hostname.includes('.')
}

const scenes = {
  SALES_SCENES_STORE: 'biz_store_info',
  SALES_SCENES_MP: 'mp_info',
  SALES_SCENES_MINI_PROGRAM: 'mini_program_info',
  SALES_SCENES_APP: 'app_info',
  SALES_SCENES_WEB: 'web_info',
  SALES_SCENES_WEWORK: 'wework_info',
} as const satisfies Record<
  SubApplicationSales['sales_scenes_type'][number],
  keyof SubApplicationSales
>

function validateSales(operation: string, sales: SubApplicationSales) {
  const { check, combination, name } = checks(operation, 'business_info.sales_info.')
  const selected = new Set(sales.sales_scenes_type)
  check('sales_scenes_type', selected.size === sales.sales_scenes_type.length)
  for (const scene of selected) combination(scenes[scene], !!sales[scenes[scene]])
  for (const key of Object.values(scenes)) {
    for (const [k, v] of Object.entries(sales[key] ?? {})) {
      if (typeof v === 'string' && (k.endsWith('_appid') || k === 'sub_corp_id'))
        check(key + '.' + k, /^[a-zA-Z0-9_-]+$/.test(v))
    }
  }
  const {
    biz_store_info: store,
    mp_info: mp,
    mini_program_info: mini,
    app_info: app,
    web_info: web,
    wework_info: work,
  } = sales
  if (store) {
    name('biz_store_info.biz_store_name', store.biz_store_name, 1)
    check('biz_store_info.biz_address_code', /^\d+$/.test(store.biz_address_code))
    name('biz_store_info.biz_store_address', store.biz_store_address, 4)
  }
  if (mp) check('mp_info.mp_pics', mp.mp_pics.length <= 5)
  if (mini?.mini_program_pics)
    check('mini_program_info.mini_program_pics', mini.mini_program_pics.length <= 5)
  if (app) check('app_info.app_pics', app.app_pics.length === 4)
  if (web) check('web_info.domain', website(web.domain))
  if (work) check('wework_info.wework_pics', work.wework_pics.length <= 5)
}

// 进件的卡号长度表（2025-02-19）。开户银行取银行列表的 account_bank，不能用展示别名。
// https://pay.weixin.qq.com/doc/v3/partner/4012082813.md
function bankLengths(name: string, personal: number[], corporate: number[]) {
  return [name, { personal, corporate }] as const
}
const accountLengths = new Map([
  bankLengths('工商银行', [16, 17, 18, 19], [16, 19, 23, 26, 29]),
  bankLengths('交通银行', [16, 17, 18, 19, 21], [8, 18, 20, 21, 24, 27]),
  bankLengths('招商银行', [10, 12, 15, 16], [13, 15, 16, 17, 18, 19, 20, 21, 25]),
  bankLengths('民生银行', [12, 16, 18, 19], [9, 15, 16, 20, 22, 23, 24]),
  bankLengths('中信银行', [16, 19], [16, 19]),
  bankLengths('浦发银行', [12, 16, 19], [13, 14, 15, 16, 17, 18, 19, 20, 23]),
  bankLengths('兴业银行', [16, 18], [17, 18, 20, 22, 24]),
  bankLengths('光大银行', [16, 17], [17, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]),
  bankLengths('广发银行', [16, 18, 19], [15, 16, 17, 18, 19, 23, 24]),
  bankLengths('平安银行', [11, 13, 14, 16, 19], [13, 14, 18, 19]),
  bankLengths('北京银行', [13, 16], [19, 21, 23, 28]),
  bankLengths('华夏银行', [16], [16, 17, 22]),
  bankLengths('农业银行', [16, 17, 18, 19], [15, 17, 18, 19, 27, 28]),
  bankLengths('建设银行', [16, 17, 18, 19, 20], [16, 19, 20, 21, 24, 25, 26, 27]),
  bankLengths('邮政储蓄银行', [14, 18, 19], [16, 18, 23, 24, 27, 28]),
  bankLengths('中国银行', [12, 16, 18, 19], [12, 13, 15, 16, 17, 18, 19, 20]),
  bankLengths('宁波银行', [16, 17, 19], [16, 17, 19, 21, 23]),
])

export function validApplicationBankNumber(bank: string, accountNumber: string, personal: boolean) {
  const lengths = accountLengths.get(bank)?.[personal ? 'personal' : 'corporate']
  return /^\d{1,30}$/.test(accountNumber) && (!lengths || lengths.includes(accountNumber.length))
}

function validateSettlement(operation: string, input: SubApplicationCreateParams) {
  const { check, combination } = checks(operation, '')
  const { settlement_info: settlement, bank_account_info: bank, subject_info: subject } = input
  for (const key of ['debit_activities_rate', 'credit_activities_rate'] as const) {
    const rate = settlement[key]
    combination('settlement_info.' + key, !!rate === !!settlement.activities_id)
    if (rate) check('settlement_info.' + key, /^\d+(\.\d{1,2})?$/.test(rate))
  }
  if (settlement.activities_additions) {
    combination('settlement_info.activities_id', !!settlement.activities_id)
    check('settlement_info.activities_additions', settlement.activities_additions.length <= 5)
  }
  if (settlement.qualifications)
    check('settlement_info.qualifications', settlement.qualifications.length <= 5)
  const personal = bank.bank_account_type === 'BANK_ACCOUNT_TYPE_PERSONAL'
  if (personal)
    combination(
      'bank_account_info.bank_account_type',
      subject.subject_type === 'SUBJECT_TYPE_INDIVIDUAL',
    )
  const identity = subject.identity_info
  const account = personal
    ? (identity.id_card_info?.id_card_name ?? identity.id_doc_info?.id_doc_name)
    : (subject.business_license_info?.merchant_name ?? subject.certificate_info?.merchant_name)
  combination('bank_account_info.account_name', bank.account_name === account)
  check(
    'bank_account_info.account_number',
    validApplicationBankNumber(bank.account_bank, bank.account_number, personal),
  )
  if (bank.account_bank === '其他银行')
    combination('bank_account_info.bank_branch_id', !!bank.bank_name !== !!bank.bank_branch_id)
}

export function validateSubApplication(operation: string, values: Record<string, unknown>) {
  const { check, name } = checks(operation, '')
  if (values.business_code !== undefined)
    check('business_code', businessCode.test(values.business_code as string))
  if (!values.subject_info) return
  const input = values as SubApplicationCreateParams
  validateContact(operation, input.contact_info)
  validateSubject(operation, input.subject_info)
  name('business_info.merchant_shortname', input.business_info.merchant_shortname, 1, true)
  check('business_info.service_phone', phone.test(input.business_info.service_phone))
  validateSales(operation, input.business_info.sales_info)
  validateSettlement(operation, input)
  if (input.addition_info?.business_addition_pics)
    check(
      'addition_info.business_addition_pics',
      input.addition_info.business_addition_pics.length <= 5,
    )
}

// 仅以下字段在进件契约中标注加密。证照上的 legal_person 等普通字段仍按原文上传。
const sensitive = new Set([
  'contact_name',
  'contact_id_number',
  'mobile_phone',
  'contact_email',
  'id_card_name',
  'id_card_number',
  'id_card_address',
  'id_doc_name',
  'id_doc_number',
  'id_doc_address',
  'ubo_id_doc_name',
  'ubo_id_doc_number',
  'ubo_id_doc_address',
  'account_name',
  'account_number',
])

export function protectSubApplication(
  operation: string,
  fields: Record<string, unknown>,
  trust: TrustStore,
  serial: string,
  now: number,
) {
  function copy(value: unknown, path: string): unknown {
    if (Array.isArray(value)) return value.map((item, i) => copy(item, path + '.' + i))
    if (!isRecord(value)) return value
    const result: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value)) {
      const field = path + '.' + key
      result[key] =
        sensitive.has(key) && typeof child === 'string'
          ? trust.encrypt(operation, serial, now, field, child)
          : copy(child, field)
    }
    return result
  }
  for (const key of ['contact_info', 'subject_info', 'bank_account_info'])
    fields[key] = copy(fields[key], key)
}

export function validSubApplication(model: string, data: Record<string, unknown>) {
  if (model === 'SubApplicationCreated') return true
  const {
    business_code,
    sign_url,
    applyment_state: state,
    sub_mchid,
    audit_detail,
  } = data as SubApplication
  if (!businessCode.test(business_code) || !/^https:\/\//i.test(sign_url) || !website(sign_url))
    return false
  switch (state) {
    case 'APPLYMENT_STATE_TO_BE_SIGNED':
    case 'APPLYMENT_STATE_SIGNING':
    case 'APPLYMENT_STATE_FINISHED':
      return sub_mchid !== undefined && audit_detail === undefined
    case 'APPLYMENT_STATE_REJECTED':
      return sub_mchid === undefined && (audit_detail === undefined || audit_detail.length > 0)
    case 'APPLYMENT_STATE_EDITTING':
    case 'APPLYMENT_STATE_AUDITING':
    case 'APPLYMENT_STATE_TO_BE_CONFIRMED':
    case 'APPLYMENT_STATE_CANCELED':
      return sub_mchid === undefined && audit_detail === undefined
    default:
      return true
  }
}

export function matchesSubApplication(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  // 提交成功只返回申请单号。若额外回显业务编号，也须与提交值相同。
  return (
    (params.applyment_id === undefined ||
      String(params.applyment_id) === String(data.applyment_id)) &&
    (params.business_code === undefined ||
      data.business_code === undefined ||
      params.business_code === data.business_code)
  )
}
