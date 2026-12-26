import type { Merchant } from '../auth/merchant.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type {
  BrandMemberCard,
  BrandMemberCardPage,
  BrandMemberForm,
  BrandMemberPersonalFieldInfo,
  BrandMemberPersonalInfo,
  BrandMemberUserCard,
  BrandMemberUserCardPage,
  BrandMemberDiscountActivity,
  BrandMemberDiscountActivityCreateParams,
} from '../generated/models.js'
import { validMarketingImage } from './marketing.js'
import { notificationURL } from './input.js'
import { matchesIdentity } from './identity.js'
import { paymentDateTime } from './formats.js'
import { validBrandCell } from './brand-frontend.js'

export const brandMemberSecrets = [
  'phone_number',
  'user_information.common_field_list[].value',
  'user_information.custom_field_list[].user_chosen_values[]',
] as const

type Fields = Record<string, unknown>
type Validity = {
  type: 'FIX_TERM' | 'FIX_TIME_RANGE' | 'PERMANENT'
  available_begin_time?: string
  available_end_time?: string
  available_day_after_receive?: number
}

const requestNo = /^[A-Za-z0-9_-]+$/
const rgb = /^#[0-9A-Fa-f]{6}$/
const phone = /^\+?[0-9]{7,15}$/

function validCode(code: string) {
  return /^[!-~]+$/.test(code) && code !== '.' && code !== '..'
}

// 请求按错误码表执行互斥。回包示例同时展示其他类型的字段，仅按 type 解释生效的部分。
function validPeriod(period: Validity, request: boolean) {
  const {
    type,
    available_begin_time: begin,
    available_end_time: end,
    available_day_after_receive: days,
  } = period
  if (type === 'FIX_TIME_RANGE')
    return (
      !!begin && !!end && Date.parse(begin) <= Date.parse(end) && (!request || days === undefined)
    )
  if (request && (begin !== undefined || end !== undefined)) return false
  if (type === 'FIX_TERM') return days !== undefined && days <= 10958
  return !request || days === undefined
}

function unique(items: readonly string[]) {
  return items.length === new Set(items).size
}
function validAnswer(field: BrandMemberPersonalFieldInfo) {
  const { name, value } = field
  if (value === undefined) return true
  if (!value.trim() || /[\p{Cc}\p{Cs}]/u.test(value)) return false
  switch (name) {
    case 'USER_FORM_FLAG_SEX':
      return value === '男' || value === '女'
    case 'USER_FORM_FLAG_BIRTHDAY':
      return !value.startsWith('0000') && paymentDateTime(value + 'T00:00:00Z')
    case 'USER_FORM_FLAG_EMAIL':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    case 'USER_FORM_FLAG_CITY':
      return /^[^,]+,[^,]+$/.test(value)
    default:
      return true
  }
}
function validChoices(items: string[]) {
  return (
    items.length <= 10 &&
    unique(items) &&
    items.every(
      (value) => !!value.trim() && Array.from(value).length <= 8 && !/[\p{Cc}\p{Cs}]/u.test(value),
    )
  )
}

function validForm(form: BrandMemberForm | BrandMemberPersonalInfo, isTemplate: boolean) {
  const { common_field_list: common = [], custom_field_list: custom = [] } = form
  if (!(common.length || custom.length) || custom.length > 1) return false
  if (isTemplate) {
    const { common_field_list: fields = [], custom_field_list: choices = [] } =
      form as BrandMemberForm
    return unique(fields) && choices.every((row) => validChoices(row.values))
  }
  const { common_field_list: fields = [], custom_field_list: choices = [] } =
    form as BrandMemberPersonalInfo
  return (
    unique(fields.map((x) => x.name)) &&
    fields.every(validAnswer) &&
    choices.every((row) => validChoices(row.user_chosen_values))
  )
}

type Activity = BrandMemberDiscountActivity | BrandMemberDiscountActivityCreateParams

// 校验请求能确定的条件。平台按受理时刻、活动原单及券批次库存判断可用性。
function validActivity(data: Activity) {
  const {
    activity_type: type,
    gift_coupon_type: coupon,
    activity_gift_rule: policy,
    scene,
    member_gift_rule: gift,
    single_coupon_rule: single,
    multi_coupon_rule: multi,
  } = data
  if (
    data.quota > 1000000000 ||
    Date.parse(data.end_time) - Date.parse(data.begin_time) < 7 * 86400000
  )
    return false
  if (type === 'MEMBER_GIFT') {
    if (
      !gift ||
      single ||
      multi ||
      !policy ||
      coupon !== 'PRODUCT_COUPON' ||
      scene !== 'MERCHANT_OWNED'
    )
      return false
    const { stock_list: stocks, image } = gift
    return (
      validMarketingImage(image) &&
      stocks.length >= 2 &&
      stocks.length <= 15 &&
      unique(stocks.map((s) => s.stock_id))
    )
  }
  if (policy !== undefined || gift) return false
  if (type === 'SINGLE_COUPON')
    return (
      !!single &&
      !multi &&
      (coupon === 'PRODUCT_COUPON') === (single.product_coupon_id !== undefined)
    )
  if (!multi || single) return false
  if (coupon === 'PRODUCT_COUPON')
    return !!multi.product_coupon_id && !!multi.stock_bundle_id && multi.stock_id === undefined
  return (
    !!multi.stock_id && multi.product_coupon_id === undefined && multi.stock_bundle_id === undefined
  )
}

function validateCard(operation: string, model: string, data: Fields) {
  if (
    typeof data.card_title === 'string' &&
    !/^[\p{Script=Han}A-Za-z0-9\p{P}]+$/u.test(data.card_title)
  )
    throw new RequestValidationError(operation, 'card_title')
  if (model === 'BrandMemberCardCreateParams') {
    if (data.support_user_active_join !== false) {
      for (const k of ['benefits', 'notify_url', 'legal_agreement'])
        if (data[k] === undefined)
          throw new RequestValidationError(operation, k, 'invalid_combination')
    }
    if ((data.need_display_level === true) !== (data.init_level !== undefined))
      throw new RequestValidationError(operation, 'init_level', 'invalid_combination')
  }
  if (
    model === 'BrandMemberCardUpdateParams' &&
    data.need_display_level === false &&
    data.init_level !== undefined
  )
    throw new RequestValidationError(operation, 'init_level', 'invalid_combination')
}

export function validateBrandMember(operation: string, model: string, data: Fields) {
  for (const key of ['brand_id', 'card_id', 'openid', 'record_id', 'exchange_coupon_template_id']) {
    const value = data[key]
    if (
      typeof value === 'string' &&
      (value === '.' || value === '..' || /[\s/\\\p{Cc}]/u.test(value))
    )
      throw new RequestValidationError(operation, key)
  }
  if (typeof data.user_card_code === 'string' && !validCode(data.user_card_code))
    throw new RequestValidationError(operation, 'user_card_code')
  if (typeof data.out_request_no === 'string' && !requestNo.test(data.out_request_no))
    throw new RequestValidationError(operation, 'out_request_no')
  if (typeof data.limit === 'number' && data.limit > 20)
    throw new RequestValidationError(operation, 'limit')
  for (const key of ['state', 'user_card_state'])
    if (Object.hasOwn(data, key) && data[key] === undefined)
      throw new RequestValidationError(operation, key)
  if (typeof data.card_color === 'string' && !rgb.test(data.card_color))
    throw new RequestValidationError(operation, 'card_color')
  if (data.card_picture_url !== undefined && !validMarketingImage(data.card_picture_url))
    throw new RequestValidationError(operation, 'card_picture_url')
  if (typeof data.phone_number === 'string' && !phone.test(data.phone_number))
    throw new RequestValidationError(operation, 'phone_number')
  if (typeof data.cell === 'string' && !validBrandCell(data.cell))
    throw new RequestValidationError(operation, 'cell')
  if (
    model.endsWith('UpdateParams') &&
    !Object.keys(data).some(
      (k) =>
        !['card_id', 'brand_id', 'openid', 'user_card_code'].includes(k) && data[k] !== undefined,
    )
  )
    throw new RequestValidationError(operation, 'params', 'invalid_combination')
  const period = data.valid_date_information as Validity | undefined
  if (period && !validPeriod(period, true))
    throw new RequestValidationError(operation, 'valid_date_information', 'invalid_combination')
  if (model === 'BrandMemberUserCardImportParams') {
    if (period?.type === 'FIX_TERM' && !data.pickup_time)
      throw new RequestValidationError(operation, 'pickup_time', 'invalid_combination')
    if (typeof data.pickup_time === 'string' && Date.parse(data.pickup_time) >= Date.now())
      throw new RequestValidationError(operation, 'pickup_time')
    if (period?.type === 'FIX_TIME_RANGE' && Date.parse(period.available_end_time!) <= Date.now())
      throw new RequestValidationError(operation, 'valid_date_information.available_end_time')
  }
  const template = model.startsWith('BrandMemberCard')
  if (template) validateCard(operation, model, data)
  if (
    data.user_information !== undefined &&
    !validForm(data.user_information as BrandMemberForm | BrandMemberPersonalInfo, template)
  )
    throw new RequestValidationError(operation, 'user_information')
  if (
    model === 'BrandMemberDiscountActivityCreateParams' &&
    !validActivity(data as BrandMemberDiscountActivityCreateParams)
  )
    throw new RequestValidationError(operation, 'activity_type', 'invalid_combination')
}

function validCard(row: BrandMemberCard | BrandMemberUserCard) {
  if (
    !validPeriod(row.valid_date_information, false) ||
    Date.parse(row.modify_time) < Date.parse(row.create_time) ||
    (row.card_color !== undefined && !rgb.test(row.card_color)) ||
    (row.card_picture_url !== undefined && !validMarketingImage(row.card_picture_url))
  )
    return false
  if (typeof row.user_card_code === 'string') return validCode(row.user_card_code)
  const card = row as BrandMemberCard
  const fields = card.user_information
  return (
    requestNo.test(card.out_request_no) &&
    (!card.notify_url || notificationURL(card.notify_url)) &&
    unique(fields?.common_field_list ?? []) &&
    (fields?.custom_field_list?.length ?? 0) <= 1 &&
    (fields?.custom_field_list ?? []).every((f) => !f.values || validChoices(f.values))
  )
}

export function validBrandMember(model: string, data: Fields) {
  if (typeof data.user_card_code === 'string' && !validCode(data.user_card_code)) return false
  if (typeof data.out_request_no === 'string' && !requestNo.test(data.out_request_no)) return false
  switch (model) {
    case 'BrandMemberCard':
    case 'BrandMemberUserCard':
      return validCard(data as BrandMemberCard | BrandMemberUserCard)
    case 'BrandMemberCardPage':
    case 'BrandMemberUserCardPage': {
      const {
        data: rows = [],
        offset,
        limit,
        total_count,
      } = data as BrandMemberCardPage | BrandMemberUserCardPage
      return (
        limit <= 20 &&
        rows.length <= limit &&
        rows.length <= Math.max(0, total_count - offset) &&
        rows.every(validCard)
      )
    }
    case 'BrandMemberDiscountActivity': {
      const activity = data as BrandMemberDiscountActivity
      return (
        validActivity(activity) &&
        (activity.quota_used ?? 0) <= activity.quota &&
        Date.parse(activity.modify_time) >= Date.parse(activity.create_time)
      )
    }
    case 'BrandMemberExchange':
      return data.state !== 'POINT_EXCHANGE_COUPON_SUCCESS' || !!data.coupon_code
    case 'BrandMemberFeed':
      return validBrandCell(data.cell as string)
    case 'BrandMemberPreAuthToken':
      return !/[\s\p{Cc}]/u.test(data.token as string)
    case 'BrandMemberPoints':
      return true
    default:
      return false
  }
}

function sameActivity(
  request: BrandMemberDiscountActivityCreateParams,
  actual: BrandMemberDiscountActivity,
) {
  if (
    request.activity_type !== actual.activity_type ||
    request.scene !== actual.scene ||
    request.gift_coupon_type !== actual.gift_coupon_type ||
    request.activity_gift_rule !== actual.activity_gift_rule
  )
    return false
  if (request.member_gift_rule) {
    const received = actual.member_gift_rule!.stock_list
    const expected = request.member_gift_rule.stock_list
    return (
      expected.length === received.length &&
      expected.every(
        (stock, i) =>
          stock.stock_id === received[i]!.stock_id &&
          stock.product_coupon_id === received[i]!.product_coupon_id,
      )
    )
  }
  const a = request.single_coupon_rule ?? request.multi_coupon_rule
  const b = actual.single_coupon_rule ?? actual.multi_coupon_rule
  return (
    a?.product_coupon_id === b?.product_coupon_id &&
    a?.stock_id === b?.stock_id &&
    request.multi_coupon_rule?.stock_bundle_id === actual.multi_coupon_rule?.stock_bundle_id
  )
}

export function matchesBrandMember(
  model: string,
  data: Fields,
  params: Fields,
  merchant: Merchant,
) {
  function matches(row: Fields) {
    // 会员模板的 appid 是品牌绑定的商家应用，独立于服务商应用。
    const { appid, ...identity } = row
    return (
      matchesIdentity(merchant.role, identity, merchant.mchId, undefined, merchant.appId) &&
      row.sub_mchid === undefined &&
      row.sub_appid === undefined &&
      (params.appid === undefined || appid === undefined || params.appid === appid) &&
      [
        'brand_id',
        'card_id',
        'openid',
        'user_card_code',
        'out_request_no',
        'state',
        'user_card_state',
        'record_id',
        'exchange_coupon_template_id',
        'point_balance',
        'cell',
        'offset',
        'limit',
      ].every((k) => row[k] === undefined || params[k] === undefined || row[k] === params[k])
    )
  }
  if (!matches(data)) return false
  if (model === 'BrandMemberCardPage' || model === 'BrandMemberUserCardPage')
    return ((data as BrandMemberCardPage | BrandMemberUserCardPage).data ?? []).every(matches)
  if (model === 'BrandMemberDiscountActivity')
    return sameActivity(
      params as BrandMemberDiscountActivityCreateParams,
      data as BrandMemberDiscountActivity,
    )
  if (model === 'BrandMemberExchange' && params.result === 'POINT_EXCHANGE_COUPON_REJECT')
    return (
      data.state === 'POINT_EXCHANGE_COUPON_FAIL' && data.reject_reason === params.reject_reason
    )
  return true
}

/** 先验签、核对整页身份，再逐条解密手机号及开卡表单中的每一个敏感值。 */
export function acceptBrandMember(
  operation: string,
  data: unknown,
  params: Fields,
  merchant: Merchant,
) {
  const rows = operation.endsWith('.list')
    ? ((data as BrandMemberUserCardPage).data ?? [])
    : [data as BrandMemberUserCard]
  for (const row of rows) {
    if (row.phone_number !== undefined) {
      const value = merchant.decryptText(operation, row.phone_number)
      if (
        !phone.test(value) ||
        (params.phone_number !== undefined && value !== params.phone_number)
      )
        throw new ResponseValidationError(operation)
      row.phone_number = value
    }
    const { common_field_list: common = [], custom_field_list: custom = [] } =
      row.user_information ?? {}
    if (custom.length > 1 || !unique(common.flatMap((x) => (x.name ? [x.name] : []))))
      throw new ResponseValidationError(operation)
    for (const field of common) {
      if (field.value !== undefined) field.value = merchant.decryptText(operation, field.value)
      if (!validAnswer(field)) throw new ResponseValidationError(operation)
    }
    for (const field of custom) {
      if (field.user_chosen_values === undefined) continue
      const chosen = field.user_chosen_values.map((x) => merchant.decryptText(operation, x))
      if (!validChoices(chosen)) throw new ResponseValidationError(operation)
      field.user_chosen_values = chosen
    }
  }
}
