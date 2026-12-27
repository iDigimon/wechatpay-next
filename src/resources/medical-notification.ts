import type {
  MedicalPaymentNotificationData,
  PartnerMedicalPaymentNotificationData,
} from '../generated/models.js'
import { paymentDateTime } from './formats.js'
import { matchesIdentity } from './identity.js'
import { validMedicalId, validMedicalLocation } from './medical-fields.js'

type Notice = MedicalPaymentNotificationData | PartnerMedicalPaymentNotificationData

const insurance = ['med_ins_gov_fee', 'med_ins_self_fee', 'med_ins_other_fee'] as const
export const medicalFeeKeys: ReadonlySet<string> = new Set([
  ...insurance,
  'total_fee',
  'med_ins_cash_fee',
  'wechat_pay_cash_fee',
  'cash_add_fee',
  'cash_reduce_fee',
])

// 三份通知正文的字段表指定 RFC3339，示例使用 14 位年月日时分秒。只在通知创建时间兼容。
export function validMedicalTime(time: string) {
  if (time.length > 64) return false
  if (!/^\d{14}$/.test(time)) return paymentDateTime(time)
  return paymentDateTime(
    time.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1-$2-$3T$4:$5:$6+08:00'),
  )
}

function validAmounts(notice: Notice) {
  const total = BigInt(notice.total_fee)
  const add = BigInt(notice.cash_add_detail?.cash_add_fee ?? 0)
  const reduce = BigInt(notice.cash_reduce_detail?.cash_reduce_fee ?? 0)
  const wechat = notice.wechat_pay_cash_fee
  const cash = notice.med_ins_cash_fee
  const paid = insurance.reduce((sum, key) => sum + BigInt(notice[key] ?? 0), 0n)
  const complete = insurance.every((key) => notice[key] !== undefined)
  if (total === 0n || (wechat !== undefined && BigInt(wechat) === 0n)) return false

  // 解密后的分项均可省略。先检查已知金额是否超过总额，分项齐全时按下单公式核算。
  const after = paid + BigInt(wechat ?? 0) + reduce
  if (after > total || paid + BigInt(cash ?? 0) + add > total) return false
  if (notice.mix_pay_type === 'CASH_ONLY') return wechat === undefined || after === total
  const noCash = notice.mix_pay_type === 'INSURANCE_ONLY'
  if (
    cash !== undefined &&
    (noCash || wechat !== undefined) &&
    BigInt(cash) + add !== BigInt(wechat ?? 0) + reduce
  )
    return false
  if (!complete) return true
  if (cash !== undefined && (paid + BigInt(cash) + add !== total || paid + BigInt(cash) === 0n))
    return false
  return (!noCash && wechat === undefined) || after === total
}

function validPaymentType(data: Notice) {
  const insured = data.mix_pay_type !== 'CASH_ONLY'
  const hasCash = data.mix_pay_type !== 'INSURANCE_ONLY'
  if (
    data.self_pay_status !== undefined &&
    data.self_pay_status !== (hasCash ? 'SELF_PAY_SUCCESS' : 'NO_SELF_PAY')
  )
    return false
  if (
    data.med_ins_pay_status !== undefined &&
    data.med_ins_pay_status !== (insured ? 'MED_INS_PAY_SUCCESS' : 'NO_MED_INS_PAY')
  )
    return false
  if (!hasCash && (data.wechat_pay_cash_fee !== undefined || data.prepay_id !== undefined))
    return false
  if (
    !insured &&
    [
      ...insurance,
      'med_ins_cash_fee',
      'pay_order_id',
      'pay_auth_no',
      'geo_location',
      'med_ins_order_create_time',
    ].some((key) => data[key] !== undefined)
  )
    return false
  return validAmounts(data)
}

export function validMedicalNotification(model: string, data: Record<string, unknown>) {
  if ((data.openid === undefined) === (data.sub_openid === undefined)) return false
  if (
    !model.startsWith('Partner') &&
    (data.sub_openid !== undefined || data.sub_appid !== undefined || data.sub_mchid !== undefined)
  )
    return false
  if (![data.openid ?? data.sub_openid, data.out_trade_no, data.mix_trade_no].every(validMedicalId))
    return false
  if (data.geo_location !== undefined && !validMedicalLocation(data.geo_location)) return false
  return validPaymentType(data as Notice)
}

// 医保明文没有接收方商户号。按可信入口选择密钥，appid 属于接收方，sub_mchid 属于医疗机构。
export function matchesMedicalNotification(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  const { sub_mchid, sub_appid, ...identity } = data
  return (
    (sub_mchid === undefined) === (sub_appid === undefined) &&
    sub_mchid !== mchId &&
    (subMchId === undefined || subMchId === sub_mchid) &&
    data.mchid === undefined &&
    data.mch_id === undefined &&
    matchesIdentity('merchant', identity, mchId, undefined, appId)
  )
}
