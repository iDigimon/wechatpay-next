import type { FieldDecryptor } from '../auth/merchant.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type {
  EcommerceApplication,
  EcommerceApplicationCreateParams,
  EcommerceApplicationBeneficialOwner,
} from '../generated/models.js'
import {
  checks,
  creditCode,
  documentNumbers,
  residentNumber,
  validApplicationBankNumber,
  website,
} from './sub-application.js'

/** 仅加密字段表标出的明文。执照上的法定代表人姓名和 MediaID 按原值发送。 */
export const ecommerceApplicationSecrets = [
  'id_card_info.id_card_name',
  'id_card_info.id_card_number',
  'id_doc_info.id_doc_name',
  'id_doc_info.id_doc_number',
  'ubo_info_list[].ubo_id_doc_name',
  'ubo_info_list[].ubo_id_doc_number',
  'ubo_info_list[].ubo_id_doc_address',
  'account_info.account_name',
  'account_info.account_number',
  'contact_info.contact_name',
  'contact_info.contact_id_card_number',
  'contact_info.mobile_phone',
] as const

type Document = EcommerceApplicationBeneficialOwner['ubo_id_doc_type']
const mainland = 'IDENTIFICATION_TYPE_MAINLAND_IDCARD'
const passport = 'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'
const numbers: Record<Document, RegExp> = {
  [mainland]: residentNumber,
  [passport]: documentNumbers[passport],
  IDENTIFICATION_TYPE_HONGKONG: documentNumbers.IDENTIFICATION_TYPE_HONGKONG_PASSPORT,
  IDENTIFICATION_TYPE_MACAO: documentNumbers.IDENTIFICATION_TYPE_MACAO_PASSPORT,
  IDENTIFICATION_TYPE_TAIWAN: documentNumbers.IDENTIFICATION_TYPE_TAIWAN_PASSPORT,
  IDENTIFICATION_TYPE_FOREIGN_RESIDENT: documentNumbers.IDENTIFICATION_TYPE_FOREIGN_RESIDENT,
  IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT: residentNumber,
  IDENTIFICATION_TYPE_TAIWAN_RESIDENT: residentNumber,
}

function validNumber(value: string) {
  return value === value.trim() && value !== '.' && value !== '..' && !/[/\\\p{Cc}]/u.test(value)
}

// 微信要求这三个字段使用数组的 JSON 原文，校验后仍按原文发送。
function strings(operation: string, field: string, source: string, max: number) {
  try {
    const list: unknown = JSON.parse(source)
    if (
      Array.isArray(list) &&
      list.length > 0 &&
      list.length <= max &&
      list.every((x) => typeof x === 'string')
    )
      return list as string[]
  } catch {
    /* 统一返回字段位置，避免泄露材料。 */
  }
  throw new RequestValidationError(operation, field)
}

function license(operation: string, input: EcommerceApplicationCreateParams) {
  const { check, combination, name, period } = checks(operation, 'business_license_info.')
  const { organization_type: type, business_license_info: info } = input
  if (type === '2401' || type === '2500') {
    if (info)
      throw new RequestValidationError(operation, 'business_license_info', 'invalid_combination')
    return
  }
  const { business_license_number: number, merchant_name: merchant, cert_type: cert } = info
  if (type === '4' || type === '2') {
    combination('cert_type', !cert)
    check(
      'business_license_number',
      (number.startsWith('9') && creditCode.test(number)) ||
        (type === '4' && /^\d{15}$/.test(number)),
    )
    if (type === '4') check('merchant_name', !/(?:企业|公司|农民专业合作社)$/.test(merchant))
  } else {
    combination('company_address', !!info.company_address)
    combination('business_time', !!info.business_time)
    combination(
      'cert_type',
      type === '2502'
        ? cert === 'CERTIFICATE_TYPE_2389'
        : type === '3'
          ? cert === 'CERTIFICATE_TYPE_2388'
          : !!cert && cert !== 'CERTIFICATE_TYPE_2388',
    )
  }
  name('merchant_name', merchant)
  name('legal_person', info.legal_person, 2, true)
  name('company_address', info.company_address, 1)
  if (info.business_time) {
    const times = strings(operation, 'business_license_info.business_time', info.business_time, 2)
    check('business_time', times.length === 2)
    period('business_time.', times[0], times[1])
  }
}

function identity(operation: string, input: EcommerceApplicationCreateParams) {
  const { check, combination, name, period } = checks(operation, '')
  const {
    organization_type: type,
    id_holder_type: holder,
    id_card_info: card,
    id_doc_info: other,
    id_doc_type: doc = mainland,
  } = input
  if (holder === 'SUPER') {
    combination('id_holder_type', type === '3' || type === '2502')
    combination('authorize_letter_copy', !!input.authorize_letter_copy)
    combination('id_doc_type', !input.id_doc_type && !card && !other)
    return
  }
  combination('authorize_letter_copy', !input.authorize_letter_copy)
  if (type === '2401' || type === '2500' || type === '2502')
    combination('id_doc_type', doc === mainland)
  combination('id_card_info', !!card === (doc === mainland))
  combination('id_doc_info', !!other === (doc !== mainland))
  if (card) {
    name('id_card_info.id_card_name', card.id_card_name)
    check('id_card_info.id_card_number', residentNumber.test(card.id_card_number))
    check('id_card_info.id_card_copy', card.id_card_copy.length <= 256)
    check('id_card_info.id_card_national', card.id_card_national.length <= 256)
    period(
      'id_card_info.id_card_valid_time.',
      card.id_card_valid_time_begin,
      card.id_card_valid_time,
    )
  }
  if (other) {
    name('id_doc_info.id_doc_name', other.id_doc_name)
    check('id_doc_info.id_doc_number', numbers[doc].test(other.id_doc_number))
    check('id_doc_info.id_doc_copy', other.id_doc_copy.length <= 256)
    if (doc !== passport) combination('id_doc_info.id_doc_copy_back', !!other.id_doc_copy_back)
    if (other.id_doc_copy_back)
      check('id_doc_info.id_doc_copy_back', other.id_doc_copy_back.length <= 256)
    period('id_doc_info.doc_period_', other.doc_period_begin, other.doc_period_end)
  }
}

function beneficiaries(operation: string, input: EcommerceApplicationCreateParams) {
  const { organization_type: type, ubo_info_list: list } = input
  if (!list) return
  if ((type !== '2' && type !== '1708') || list.length > 4)
    throw new RequestValidationError(operation, 'ubo_info_list', 'invalid_combination')
  list.forEach((owner, index) => {
    const { check, combination, name, period } = checks(operation, 'ubo_info_list.' + index + '.')
    const doc = owner.ubo_id_doc_type
    if (doc !== passport) combination('ubo_id_doc_copy_back', !!owner.ubo_id_doc_copy_back)
    name('ubo_id_doc_name', owner.ubo_id_doc_name)
    name('ubo_id_doc_address', owner.ubo_id_doc_address, 1)
    check('ubo_id_doc_number', numbers[doc].test(owner.ubo_id_doc_number))
    period('ubo_id_doc_period_', owner.ubo_id_doc_period_begin, owner.ubo_id_doc_period_end)
  })
}

function contacts(operation: string, input: EcommerceApplicationCreateParams) {
  const { check, combination, name, period } = checks(operation, 'contact_info.')
  const {
    organization_type: type,
    contact_info: contact,
    id_card_info: card,
    id_doc_info: other,
  } = input
  const doc = contact.contact_id_doc_type
  const number = contact.contact_id_card_number
  name('contact_name', contact.contact_name)
  check('mobile_phone', /^(?=.*\d)[\d+-]{5,20}$/.test(contact.mobile_phone))
  if (contact.contact_type === '66') {
    combination('contact_type', type !== '2401' && type !== '2500')
    if (doc !== passport)
      combination('contact_id_doc_copy_back', !!contact.contact_id_doc_copy_back)
  } else {
    const legal =
      card?.id_card_name ?? other?.id_doc_name ?? input.business_license_info?.legal_person
    combination('contact_name', contact.contact_name === legal)
    if (number)
      combination(
        'contact_id_card_number',
        number === (card?.id_card_number ?? other?.id_doc_number),
      )
    if (doc) combination('contact_id_doc_type', doc === (input.id_doc_type ?? mainland))
  }
  if (number)
    check('contact_id_card_number', numbers[doc ?? input.id_doc_type ?? mainland].test(number))
  period(
    'contact_id_doc_period_',
    contact.contact_id_doc_period_begin,
    contact.contact_id_doc_period_end,
  )
}

function settlement(operation: string, input: EcommerceApplicationCreateParams) {
  const { check, combination } = checks(operation, 'account_info.')
  const { organization_type: type, account_info: bank } = input
  const personal = bank.bank_account_type === '75'
  combination(
    'bank_account_type',
    type === '4' || personal === (type === '2401' || type === '2500'),
  )
  const account = personal
    ? (input.id_card_info?.id_card_name ?? input.id_doc_info?.id_doc_name)
    : input.business_license_info?.merchant_name
  combination('account_name', bank.account_name === account)
  check(
    'account_number',
    validApplicationBankNumber(bank.account_bank, bank.account_number, personal),
  )
  if (bank.account_bank === '其他银行')
    combination('bank_branch_id', !!bank.bank_branch_id !== !!bank.bank_name)
}

export function validateEcommerceApplication(operation: string, values: Record<string, unknown>) {
  const { check, combination } = checks(operation, '')
  if (values.out_request_no !== undefined)
    check('out_request_no', validNumber(values.out_request_no as string))
  if (!values.organization_type) return
  const input = values as EcommerceApplicationCreateParams
  check('merchant_shortname', !!input.merchant_shortname.trim())
  license(operation, input)
  identity(operation, input)
  beneficiaries(operation, input)
  contacts(operation, input)
  settlement(operation, input)
  combination(
    'finance_institution_info',
    !!input.finance_institution === !!input.finance_institution_info,
  )
  if (input.finance_institution_info)
    check(
      'finance_institution_info.finance_license_pics',
      input.finance_institution_info.finance_license_pics.length <= 5,
    )
  const { store_url: url, store_qr_code: qr } = input.sales_scene_info
  if (url) check('sales_scene_info.store_url', /^https?:\/\//i.test(url) && website(url))
  if (qr) check('sales_scene_info.store_qr_code', qr.length <= 256)
  for (const field of ['qualifications', 'business_addition_pics'] as const) {
    const source = input[field]
    if (source)
      check(
        field,
        strings(operation, field, source, field === 'qualifications' ? 5 : 15).every((id) =>
          /^[a-zA-Z0-9_-]{1,512}$/.test(id),
        ),
      )
  }
}

export function validEcommerceApplication(model: string, data: Record<string, unknown>) {
  if (!validNumber(data.out_request_no as string)) return false
  const {
    applyment_state: state,
    account_validation: account,
    sign_url: sign,
    legal_validation_url: legal,
    audit_detail: audit,
    sub_mchid: sub,
    wxpay_sign_required: required,
  } = data as EcommerceApplication
  if (model !== 'EcommerceApplication')
    return account === undefined && sub === undefined && sign === undefined && legal === undefined
  if ((account || legal) && state !== 'ACCOUNT_NEED_VERIFY') return false
  if (legal && (!/^https:\/\//i.test(legal) || !website(legal))) return false
  if (
    sign &&
    ((state !== 'NEED_SIGN' && state !== 'REJECTED') ||
      !/^https:\/\//i.test(sign) ||
      !website(sign))
  )
    return false
  if (required !== undefined && state !== 'REJECTED') return false
  if (audit && (!audit.length || (state !== 'REJECTED' && state !== 'FROZEN'))) return false
  if (state === 'FINISH' || state === 'NEED_SIGN') return !!sub
  return sub === undefined
}

export function matchesEcommerceApplication(
  _model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  return (
    (params.applyment_id === undefined ||
      String(params.applyment_id) === String(data.applyment_id)) &&
    (params.out_request_no === undefined || params.out_request_no === data.out_request_no)
  )
}

/** 先验签并核对原单，再解密付款户名和卡号。收款账户为明文。 */
export function acceptEcommerceApplication(
  data: unknown,
  merchant: FieldDecryptor,
  operation: string,
) {
  const account = (data as EcommerceApplication).account_validation
  if (!account) return
  const name = merchant.decryptText(operation, account.account_name)
  const number =
    account.account_no === undefined
      ? undefined
      : merchant.decryptText(operation, account.account_no)
  if (!name.trim() || /\p{Cc}/u.test(name) || (number !== undefined && !/^\d+$/.test(number)))
    throw new ResponseValidationError(operation)
  account.account_name = name
  if (number !== undefined) account.account_no = number
}
