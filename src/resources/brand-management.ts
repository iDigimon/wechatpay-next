import type { MerchantIdentity } from '../auth/merchant.js'
import type {
  BrandApplication,
  BrandApplicationAdmin,
  BrandApplicationCertificate,
  BrandApplicationCreateParams,
  BrandCardCreateParams,
  BrandCardLinkPage,
  BrandStore,
  BrandStorePage,
  BrandStoreUpdateParams,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { matchesIdentity } from './identity.js'
import { checks, documentNumbers, residentNumber } from './sub-application.js'

/** 仅入驻的管理员姓名与证件号加密。授权书和图片均传已上传的 MediaID。 */
export const brandManagementSecrets = [
  'admin_info.admin_name',
  'admin_info.id_card_number',
] as const

const docFormats: Record<BrandApplicationAdmin['id_doc_type'], RegExp> = {
  IDENTIFICATION_TYPE_MAINLAND_ID_CARD: residentNumber,
  IDENTIFICATION_TYPE_HONGKONG: documentNumbers.IDENTIFICATION_TYPE_HONGKONG_PASSPORT,
  IDENTIFICATION_TYPE_MACAO: documentNumbers.IDENTIFICATION_TYPE_MACAO_PASSPORT,
  IDENTIFICATION_TYPE_TAIWAN: documentNumbers.IDENTIFICATION_TYPE_TAIWAN_PASSPORT,
  IDENTIFICATION_TYPE_HONGKONG_MACAO_RESIDENT: residentNumber,
  IDENTIFICATION_TYPE_TAIWAN_RESIDENT: residentNumber,
}

const businessCode = /^[A-Za-z0-9_]+$/
const brandNumber = /^\d{1,20}$/
function identifier(id: string) {
  return id !== '.' && id !== '..' && !/[\s/\\\p{Cc}]/u.test(id)
}
function webLink(url: string) {
  if (!/^https:\/\/[^/?#@\s]+/i.test(url) || /[\s\\\p{Cc}]/u.test(url) || !URL.canParse(url))
    return false
  const link = new URL(url)
  return !link.username && !link.password
}
function date(value: string) {
  return paymentDateTime(value + 'T00:00:00Z')
}

function validateCertificate(
  operation: string,
  key: string,
  cert: BrandApplicationCertificate,
  subject?: string,
) {
  const { check, combination, name } = checks(operation, 'trademark.' + key + '.')
  const {
    valid_begin_time: begin,
    valid_end_time: end,
    authorization_begin_time: start,
    authorization_end_time: expiry,
  } = cert
  name('holder', cert.holder)
  check('holder', !/[\p{Cc}\p{Cf}]/u.test(cert.holder))
  check('number', /^[0-9A-Za-z]+$/.test(cert.number))
  check(
    'international_class',
    /^\d+$/.test(cert.international_class) &&
      Number(cert.international_class) >= 1 &&
      Number(cert.international_class) <= 45,
  )
  check('certificate_list', (cert.certificate_list?.length ?? 0) <= 5)
  check('license_list', (cert.license_list?.length ?? 0) <= 5)
  combination('license', !(cert.license && cert.license_list))
  const licensed = !!(cert.license || cert.license_list)
  if (subject && subject !== cert.holder) combination('license_list', licensed)
  combination('authorization_end_time', licensed === !!expiry)
  combination('authorization_begin_time', licensed || !start)
  const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10)
  check('valid_end_time', date(end) && end > today)
  if (begin) check('valid_begin_time', date(begin) && begin < end)
  if (expiry) check('authorization_end_time', date(expiry) && expiry > today && expiry <= end)
  if (start) check('authorization_begin_time', date(start) && start < expiry!)
}
function validateApplication(
  operation: string,
  params: BrandApplicationCreateParams,
  merchant: MerchantIdentity,
) {
  const { admin_info: admin, subject_info: subject, sub_mchid, trademark } = params
  const { check, combination, name } = checks(operation, '')
  if (sub_mchid) combination('sub_mchid', sub_mchid !== merchant.mchId)
  else combination('admin_info', !!admin && !!subject)
  if (admin) {
    name('admin_info.admin_name', admin.admin_name)
    check('admin_info.admin_name', !/[\p{Cc}\p{Cf}]/u.test(admin.admin_name))
    check('admin_info.id_card_number', docFormats[admin.id_doc_type].test(admin.id_card_number))
  }
  if (subject)
    check(
      'subject_info.unified_social_credit_code',
      /^[A-Z0-9]{18}$/.test(subject.unified_social_credit_code),
    )
  const { no_trademark_addition_prove: legacy, no_trademark_addition_prove_list: additional } =
    trademark
  if (trademark.trademark_exists === 'TRADEMARK_NONE') {
    combination(
      'trademark.logo_trademark_registration_certificate',
      !trademark.logo_trademark_registration_certificate,
    )
    combination('trademark.no_trademark_addition_prove', !(legacy && additional))
    check('trademark.no_trademark_addition_prove_list', (additional?.length ?? 0) <= 5)
    return
  }
  combination('trademark.no_trademark_addition_prove', !legacy && !additional)
  validateCertificate(
    operation,
    'trademark_registration_certificate',
    trademark.trademark_registration_certificate,
    subject?.subject_name,
  )
  if (trademark.logo_trademark_registration_certificate)
    validateCertificate(
      operation,
      'logo_trademark_registration_certificate',
      trademark.logo_trademark_registration_certificate,
      subject?.subject_name,
    )
}

function validateCard(operation: string, params: BrandCardCreateParams) {
  const {
    brand_customer_service: service,
    brand_mini_program_info: header,
    service_list: items = [],
  } = params
  const {
    customer_service_type: type,
    customer_service_path: path,
    customer_service_phone: phone,
    appid,
  } = service
  const { check, combination } = checks(operation, '')
  if (type === 'SERVICE_PHONE')
    combination('brand_customer_service.customer_service_phone', !!phone)
  if (type === 'MINI_PROGRAM' || type === 'CUSTOMIZE_MP')
    combination('brand_customer_service.appid', !!appid)
  if (type === 'WECOM' || type === 'CUSTOMIZE_MP' || type === 'CUSTOMIZE_WEB')
    combination('brand_customer_service.customer_service_path', !!path)
  if (type === 'CUSTOMIZE_WEB' && path)
    check('brand_customer_service.customer_service_path', webLink(path))
  if (appid) check('brand_customer_service.appid', identifier(appid))
  if (header) check('brand_mini_program_info.appid', identifier(header.appid))
  check('service_list', items.length !== 1 && items.length <= 15)
  const groups = new Map<string, number>()
  for (const [i, item] of items.entries()) {
    const category = item.service_classify_name
    const size = (groups.get(category) ?? 0) + 1
    groups.set(category, size)
    check('service_list.' + i + '.service_classify_name', groups.size <= 3 && size <= 5)
    if (item.service_jump_type === 'JUMP_WEB_PAGE')
      check('service_list.' + i + '.service_jump_path', webLink(item.service_jump_path))
    else check('service_list.' + i + '.appid', identifier(item.appid))
  }
}

type LinkAccount = {
  payment_scene?: unknown
  appid?: unknown
  card_link_mchid?: unknown
  service_id?: unknown
}
function validLinkAccount(row: LinkAccount) {
  const { payment_scene: scene, appid, card_link_mchid: mch, service_id: service } = row
  if (mch && (typeof mch !== 'string' || !brandNumber.test(mch))) return false
  if (scene === 'PAYMENT_CODE') return !!mch && !appid && !service
  if (scene === 'PAYMENT_SCORE')
    return typeof service === 'string' && /^\d{32}$/.test(service) && !mch && !appid
  return (
    typeof appid === 'string' &&
    !!appid &&
    identifier(appid) &&
    !service &&
    (!mch || scene === 'MINI_PROGRAM')
  )
}

function validHours(value: string) {
  const periods = value.split('|')
  return (
    periods.length <= 7 &&
    periods.every((period) => {
      const match =
        /^周[一二三四五六日](?:至周[一二三四五六日])? ([01]?\d|2[0-3]):([0-5]\d)-(次日)?([01]?\d|2[0-3]):([0-5]\d)$/.exec(
          period,
        )
      if (!match) return false
      const start = Number(match[1]) * 60 + Number(match[2])
      const end = Number(match[4]) * 60 + Number(match[5])
      return match[3] ? end <= start : end > start
    })
  )
}
function validateStore(operation: string, params: Partial<BrandStoreUpdateParams>) {
  const { store_basics: basics, store_address: address, store_business: business } = params
  const { check, combination } = checks(operation, '')
  if (operation.endsWith('.update')) combination('params', !!(address || business || basics))
  if (basics) {
    combination('store_basics', !!(basics.store_reference_id || basics.branch_name))
    if (basics.branch_name)
      check('store_basics.branch_name', !/[()（）【】—\-\p{Cc}]/u.test(basics.branch_name))
  }
  if (address) {
    check('store_address.address_code', /^\d+$/.test(address.address_code))
    for (const key of ['longitude', 'latitude'] as const) {
      const v = address[key]
      if (v !== undefined)
        check(
          'store_address.' + key,
          /^-?\d+(?:\.\d+)?$/.test(v) && Math.abs(Number(v)) <= (key === 'longitude' ? 180 : 90),
        )
    }
  }
  if (business) {
    const { service_phone: phone, business_hours: hours } = business
    combination('store_business', !!(phone || hours))
    if (phone !== undefined) {
      const list = phone.split('|')
      check(
        'store_business.service_phone',
        list.length <= 2 && list.every((number) => /^\d+(?:-\d+)*$/.test(number)),
      )
    }
    if (hours !== undefined) check('store_business.business_hours', validHours(hours))
  }
}

export function validateBrandManagement(
  operation: string,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const { check, combination } = checks(operation, '')
  const {
    business_code,
    applyment_id,
    brand_id,
    store_id,
    publish_type,
    payment_scene,
    limit,
    page_size,
  } = params
  if (typeof business_code === 'string') check('business_code', businessCode.test(business_code))
  if (typeof applyment_id === 'string')
    check(
      'applyment_id',
      operation.includes('.applications.')
        ? /^\d{1,16}$/.test(applyment_id)
        : identifier(applyment_id),
    )
  if (typeof brand_id === 'string')
    check(
      'brand_id',
      operation.includes('.cards.links.') ? brandNumber.test(brand_id) : identifier(brand_id),
    )
  if (typeof store_id === 'string') check('store_id', identifier(store_id))
  if (operation.endsWith('.applications.create'))
    validateApplication(operation, params as BrandApplicationCreateParams, merchant)
  if (operation.endsWith('.cards.create')) validateCard(operation, params as BrandCardCreateParams)
  if (publish_type)
    combination(
      'scheduled_publish_time',
      (publish_type === 'SCHEDULED_PUBLISH') === !!params.scheduled_publish_time,
    )
  if (payment_scene && !operation.endsWith('.list'))
    combination('payment_scene', validLinkAccount(params))
  if (operation.includes('.stores.')) validateStore(operation, params)
  if (typeof limit === 'number') check('limit', limit <= 200)
  if (typeof page_size === 'number') check('page_size', page_size <= 50)
  for (const filter of ['store_state', 'payment_scene'])
    if (Object.hasOwn(params, filter) && params[filter] === undefined) check(filter, false)
}

function validApplication(data: BrandApplication) {
  const {
    brand_id,
    authorization_confirmation_qr_code: qr,
    applyment_state: state,
    reject_reason,
  } = data
  if (brand_id && !brandNumber.test(brand_id)) return false
  if (qr && !webLink(qr)) return false
  if (state === 'APPLYMENT_STATE_FINISH') return !!brand_id
  if (state === 'APPLYMENT_STATE_AUDIT_REJECTED') return !!reject_reason
  return true
}
function validStore(row: BrandStore) {
  return (
    identifier(row.brand_id) &&
    (!row.store_id || identifier(row.store_id)) &&
    !row.store_recipient?.some((r) => r.mchid !== undefined && !/^\d+$/.test(r.mchid))
  )
}
function validLinkPage(page: BrandCardLinkPage) {
  const rows = page.active_link_list ?? []
  return (
    rows.length <= page.total_num &&
    rows.length <= (page.page_size ?? 50) &&
    (page.page_size ?? 0) <= 50 &&
    rows.every(({ appid_list, ...row }) => {
      if (!appid_list?.length) return validLinkAccount(row)
      return appid_list.every((appid) => validLinkAccount({ ...row, appid }))
    })
  )
}

export function validBrandManagement(model: string, data: Record<string, unknown>) {
  if (typeof data.business_code === 'string' && !businessCode.test(data.business_code)) return false
  if (typeof data.brand_id === 'string' && !identifier(data.brand_id)) return false
  if (
    typeof data.applyment_id === 'string' &&
    (model.startsWith('BrandApplication')
      ? !brandNumber.test(data.applyment_id)
      : !identifier(data.applyment_id))
  )
    return false
  switch (model) {
    case 'BrandApplication':
      return validApplication(data as BrandApplication)
    case 'BrandCardPreview':
      return webLink(data.card_preview_url as string)
    case 'BrandCardPublication':
      return (data.publish_type === 'SCHEDULED_PUBLISH') === !!data.scheduled_publish_time
    case 'BrandCardLink':
    case 'BrandCardLinkCreated':
    case 'BrandCardLinkUnbound':
      return validLinkAccount(data)
    case 'BrandCardLinkPage':
      return validLinkPage(data as BrandCardLinkPage)
    case 'BrandStore':
      return validStore(data as BrandStore)
    case 'BrandStorePage': {
      const { data: items = [], limit = 200, total_count } = data as BrandStorePage
      return (
        limit <= 200 &&
        items.length <= limit &&
        (total_count === undefined || items.length <= total_count) &&
        items.every(validStore)
      )
    }
    default:
      return true
  }
}

export function matchesBrandManagement(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  // 交易连接的 AppID 按品牌下单应用核对，服务商身份另用 sp_mchid 校验。
  const link = ['BrandCardLinkCreated', 'BrandCardLinkUnbound', 'BrandCardLink'].includes(model)
  function matchesParty(row: Record<string, unknown>) {
    const { appid, ...rest } = row
    return (
      (link || appid === undefined) &&
      row.sub_mchid === undefined &&
      row.sub_appid === undefined &&
      matchesIdentity('partner', rest, merchant.mchId, undefined, merchant.appId)
    )
  }
  if (!matchesParty(data)) return false
  // 共用收银小程序还以商户号区分连接，创建和解除不能接受缺失或新增的商户号。
  if (
    (model === 'BrandCardLinkCreated' || model === 'BrandCardLinkUnbound') &&
    (data.card_link_mchid || undefined) !== params.card_link_mchid
  )
    return false
  for (const key of [
    'brand_id',
    'store_id',
    'business_code',
    'applyment_id',
    'publish_type',
    'payment_scene',
    'appid',
    'service_id',
    'offset',
    'limit',
    'page_index',
    'page_size',
  ])
    if (data[key] !== undefined && params[key] !== undefined && params[key] !== data[key])
      return false
  if (
    model === 'BrandCardPublication' &&
    typeof params.scheduled_publish_time === 'string' &&
    Date.parse(params.scheduled_publish_time) !== Date.parse(data.scheduled_publish_time as string)
  )
    return false
  if (model === 'BrandCardLinkPage') {
    const rows = (data as BrandCardLinkPage).active_link_list ?? []
    return (
      rows.length <= Number(params.page_size ?? 20) &&
      rows.every(
        (row) =>
          matchesParty(row) &&
          (params.payment_scene === undefined || row.payment_scene === params.payment_scene),
      )
    )
  }
  if (model === 'BrandStorePage') {
    const rows = (data as BrandStorePage).data ?? []
    return (
      rows.length <= Number(params.limit ?? 20) &&
      rows.every(
        (row) =>
          matchesParty(row) &&
          row.brand_id === params.brand_id &&
          (params.store_state === undefined ||
            row.store_state === undefined ||
            row.store_state === params.store_state),
      )
    )
  }
  return true
}
