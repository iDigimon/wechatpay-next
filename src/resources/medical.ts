import { validMedicalLocation, validMedicalId } from './medical-fields.js'
import { createHash } from 'node:crypto'
import type { MerchantIdentity } from '../auth/merchant.js'
import type { MedicalCashAdd, MedicalCashReduce, MedicalIdentity } from '../generated/models.js'
import { rules } from '../generated/rules.js'
import { RequestValidationError } from '../core/errors.js'
import { matchesIdentity } from './identity.js'
import { isRecord } from './input.js'

type Fields = Record<string, unknown>
type Fees = {
  total_fee?: number
  med_ins_gov_fee?: number
  med_ins_self_fee?: number
  med_ins_other_fee?: number
  med_ins_cash_fee?: number
  wechat_pay_cash_fee?: number
  cash_add_detail?: MedicalCashAdd[]
  cash_reduce_detail?: MedicalCashReduce[]
}

/**
 * 根据医保下单规则生成证件摘要。仅用于 payer.id_digest 和 relative.id_digest。
 * 旧版 15 位居民身份证先转换为 18 位，字母转大写后按协议计算 MD5。
 * 摘要和原证件号都属于敏感信息。调用下单时 SDK 对摘要再次做平台公钥加密。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md
 */
export function medicalIdDigest(
  cardType: MedicalIdentity['card_type'],
  cardNumber: string,
): string {
  const operation = 'medicalIdDigest'
  const cards = rules.MedicalIdentity!.fields.card_type!
  if (cards.kind !== 'enum' || !cards.values.includes(cardType))
    throw new RequestValidationError(operation, 'card_type')
  if (typeof cardNumber !== 'string' || !cardNumber || /[\s\p{Cc}]/u.test(cardNumber))
    throw new RequestValidationError(operation, 'number')
  let normalized = cardNumber.toUpperCase()
  if (cardType === 'ID_CARD') {
    if (/^\d{15}$/.test(normalized)) {
      // GB 11643，原六位出生日期码补上世纪，再计算末位校验码。
      const body = normalized.slice(0, 6) + '19' + normalized.slice(6)
      const sum = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2].reduce(
        (s, w, i) => s + w * Number(body[i]),
        0,
      )
      normalized = body + '10X98765432'[sum % 11]
    }
    if (!/^\d{17}[\dX]$/.test(normalized)) throw new RequestValidationError(operation, 'number')
  }
  return createHash('md5').update(normalized).digest('hex')
}

const insuranceKeys = [
  'pay_order_id',
  'pay_auth_no',
  'geo_location',
  'med_ins_order_create_time',
  'med_ins_gov_fee',
  'med_ins_self_fee',
  'med_ins_other_fee',
  'med_ins_cash_fee',
]

// 已先按模型校验每项都是非负安全整数。分两侧求和，防止自费部分重复计入。
function amountError(data: Fields & Fees, request: boolean) {
  const insurance = data.mix_pay_type !== 'CASH_ONLY'
  const cash = data.mix_pay_type !== 'INSURANCE_ONLY'
  for (const key of insuranceKeys) if (insurance !== (data[key] !== undefined)) return key
  if (insurance && !validMedicalLocation(data.geo_location)) return 'geo_location'
  if (cash !== (data.wechat_pay_cash_fee !== undefined)) return 'wechat_pay_cash_fee'
  if ((request || !cash) && cash !== (data.prepay_id !== undefined)) return 'prepay_id'
  const covered =
    (data.med_ins_gov_fee ?? 0) + (data.med_ins_self_fee ?? 0) + (data.med_ins_other_fee ?? 0)
  const copay = data.med_ins_cash_fee ?? 0
  const actual = data.wechat_pay_cash_fee ?? 0
  const added = data.cash_add_detail?.reduce((n, item) => n + item.cash_add_fee, 0) ?? 0
  const reduced = data.cash_reduce_detail?.reduce((n, item) => n + item.cash_reduce_fee, 0) ?? 0
  if (insurance && covered + copay === 0) return 'med_ins_cash_fee'
  if (covered + actual + reduced !== data.total_fee || added > data.total_fee) return 'total_fee'
  if (insurance && covered + copay + added !== data.total_fee) return 'med_ins_cash_fee'
  return undefined
}

function containsStandardFields(value: unknown) {
  if (typeof value !== 'string' || !value.trimStart().startsWith('{')) return false
  // 仅识别明确的 JSON 对象。地方医保可能使用其他透传格式。
  try {
    const obj: unknown = JSON.parse(value)
    return (
      isRecord(obj) &&
      Object.keys(obj).some((key) =>
        ['payauthno', 'payorderid', 'payordid', 'geolocation', 'setllatlnt'].includes(
          key.replaceAll('_', '').toLowerCase(),
        ),
      )
    )
  } catch {
    return false
  }
}

export function validateMedical(operation: string, model: string, data: Fields) {
  for (const key of ['mix_trade_no', 'out_trade_no', 'out_refund_no', 'openid', 'sub_openid']) {
    if (data[key] !== undefined && !validMedicalId(data[key]))
      throw new RequestValidationError(operation, key)
  }
  if (model.endsWith('OrderGetParams')) return
  if (model.endsWith('RefundNotifyParams')) {
    if (
      (data.med_refund_gov_fee as number) +
        (data.med_refund_self_fee as number) +
        (data.med_refund_other_fee as number) !==
      data.med_refund_total_fee
    )
      throw new RequestValidationError(operation, 'med_refund_total_fee', 'invalid_combination')
    return
  }
  if ((data.pay_for_relatives === true) !== (data.relative !== undefined))
    throw new RequestValidationError(operation, 'relative', 'invalid_combination')
  for (const key of ['payer', 'relative']) {
    const user = data[key] as MedicalIdentity | undefined
    if (user && !/^[a-f0-9]{32}$/.test(user.id_digest))
      throw new RequestValidationError(operation, key + '.id_digest')
  }
  if (containsStandardFields(data.passthrough_request_content))
    throw new RequestValidationError(
      operation,
      'passthrough_request_content',
      'invalid_combination',
    )
  const field = amountError(data, true)
  if (field) throw new RequestValidationError(operation, field, 'invalid_combination')
}

export function validMedical(model: string, data: Fields) {
  const partner = model === 'PartnerMedicalOrder'
  if (
    !partner &&
    (data.sub_mchid !== undefined || data.sub_appid !== undefined || data.sub_openid !== undefined)
  )
    return false
  if ((data.openid === undefined) === (data.sub_openid === undefined)) return false
  if (
    !validMedicalId(data.mix_trade_no) ||
    !validMedicalId(data.out_trade_no) ||
    !validMedicalId(data.openid ?? data.sub_openid)
  )
    return false
  if (amountError(data, false)) return false
  const insured = data.mix_pay_type !== 'CASH_ONLY'
  const cash = data.mix_pay_type !== 'INSURANCE_ONLY'
  if (
    insured === (data.med_ins_pay_status === 'NO_MED_INS_PAY') ||
    cash === (data.self_pay_status === 'NO_SELF_PAY')
  )
    return false
  if (data.med_ins_fail_reason !== undefined && data.med_ins_pay_status !== 'MED_INS_PAY_FAIL')
    return false
  const fullyRefunded =
    (!insured || data.med_ins_pay_status === 'MED_INS_PAY_REFUND') &&
    (!cash || data.self_pay_status === 'SELF_PAY_REFUND')
  if (data.mix_pay_status === 'MIX_PAY_REFUND') return fullyRefunded
  if (fullyRefunded) return false
  // 自费成功后医保仍可失败。两侧独立退款时，整单尚未全部退回。
  if (data.mix_pay_status === 'MIX_PAY_SUCCESS')
    return (
      (!insured ||
        data.med_ins_pay_status === 'MED_INS_PAY_SUCCESS' ||
        data.med_ins_pay_status === 'MED_INS_PAY_REFUND') &&
      (!cash ||
        data.self_pay_status === 'SELF_PAY_SUCCESS' ||
        data.self_pay_status === 'SELF_PAY_REFUND')
    )
  return true
}

export function matchesMedical(value: Fields, params: Fields, merchant: MerchantIdentity) {
  const { sub_mchid, sub_appid, ...account } = value
  // 伙伴响应的 appid 也是签名方应用，机构号按请求核对，不接受 sp_* 混入。
  if (
    value.mch_id !== undefined ||
    !matchesIdentity('merchant', account, merchant.mchId, undefined, merchant.appId) ||
    sub_mchid !== params.sub_mchid
  )
    return false
  if (params.mix_trade_no !== undefined && value.mix_trade_no !== params.mix_trade_no) return false
  if (params.out_trade_no !== undefined && value.out_trade_no !== params.out_trade_no) return false
  if (params.mix_pay_type === undefined) return true
  if (
    params.sub_appid !== sub_appid ||
    Boolean(params.pay_for_relatives) !== Boolean(value.pay_for_relatives)
  )
    return false
  for (const key of [
    'mix_pay_type',
    'order_type',
    'serial_no',
    'openid',
    'sub_openid',
    'city_id',
    'med_inst_no',
    'med_inst_name',
    'total_fee',
    'med_ins_gov_fee',
    'med_ins_self_fee',
    'med_ins_other_fee',
    'med_ins_cash_fee',
    'wechat_pay_cash_fee',
    'pay_order_id',
    'pay_auth_no',
    'callback_url',
  ]) {
    if (params[key] !== value[key]) return false
  }
  if (Boolean(params.med_ins_test_env) !== Boolean(value.med_ins_test_env)) return false
  for (const key of ['cash_add_detail', 'cash_reduce_detail']) {
    const sent = params[key] as Fields[] | undefined
    const received = value[key] as Fields[] | undefined
    if ((sent?.length ?? 0) !== (received?.length ?? 0)) return false
    if (
      sent?.some((item, i) =>
        Object.keys(item).some((field) => item[field] !== received?.[i]?.[field]),
      )
    )
      return false
  }
  for (const key of ['prepay_id', 'attach', 'channel_no']) {
    if (value[key] !== undefined && value[key] !== params[key]) return false
  }
  return true
}
