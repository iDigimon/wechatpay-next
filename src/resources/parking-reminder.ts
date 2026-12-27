import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type { ParkingReminderApplication, ParkingReminderInfoLot } from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validTrafficPlate } from './traffic.js'

type Fields = Record<string, unknown>
const lotId = /^[a-zA-Z0-9_-]{1,64}$/
const validId = (id: unknown) => typeof id === 'string' && !/[\s\p{Cc}]/u.test(id)
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/
function coordinate(value: string, limit: number) {
  return /^-?\d{1,3}(?:\.\d{1,8})?$/.test(value) && Math.abs(Number(value)) <= limit
}
const chargingModes = {
  CHARGING_RULE_UNKNOWN: undefined,
  CHARGING_RULE_PER_ENTRY: 'pre_entry_rule',
  CHARGING_RULE_FIXED_INTERVAL: 'fixed_interval_rule',
  CHARGING_RULE_SEGMENT: 'duration_segment_rule',
} as const
function validLot(lot: ParkingReminderInfoLot) {
  const { charging_rule: rule } = lot
  if (
    !lotId.test(lot.out_parking_lot_id) ||
    !coordinate(lot.latitude, 90) ||
    !coordinate(lot.longitude, 180) ||
    (lot.notification_text_list?.length ?? 0) > 6
  )
    return false
  if (!rule) return true
  const expected = chargingModes[rule.rule_type]
  for (const name of Object.values(chargingModes)) {
    if (!name) continue
    const items = rule[name]
    if (name !== expected) {
      if (items !== undefined) return false
      continue
    }
    if (!items?.length) return false
    for (const { start_time, end_time } of items) {
      if (
        (start_time !== undefined && !clock.test(start_time)) ||
        (end_time !== undefined && end_time !== '24:00' && !clock.test(end_time))
      )
        return false
    }
  }
  return (rule.duration_segment_rule ?? []).every(
    (r) =>
      (r.duration_to === undefined ||
        r.duration_to === 0 ||
        r.duration_from === undefined ||
        r.duration_from < r.duration_to) &&
      (r.fixed_amount === undefined || r.charge_mode === 'ONE_TIME') &&
      (r.interval_amount === undefined || r.charge_mode === 'INTERVAL'),
  )
}

function plate(value: unknown) {
  return (
    validTrafficPlate(value) &&
    (/^[\u4e00-\u9fa5][A-Z0-9]{6,7}$/.test(value) || /^粤Z[A-Z0-9]{4}[港澳]$/.test(value))
  )
}
export function validParkingFeeQuery(data: Fields) {
  return (
    validId(data.out_serial_number) &&
    (data.plate_number === undefined || plate(data.plate_number)) &&
    (data.out_parking_id === undefined || lotId.test(data.out_parking_id as string))
  )
}
export function validateParkingReminder(operation: string, model: string, p: Fields) {
  function requireField(field: string, ok: boolean) {
    if (!ok) throw new RequestValidationError(operation, field, 'invalid_combination')
  }
  if (p.parking_lot) requireField('parking_lot', validLot(p.parking_lot as ParkingReminderInfoLot))
  for (const key of ['out_parking_lot_id', 'out_parking_id'])
    if (p[key] !== undefined) requireField(key, lotId.test(p[key] as string))
  for (const key of [
    'out_serial_number',
    'parking_id',
    'wx_parking_lot_id',
    'parking_lot_audit_no',
    'out_trade_no',
    'wx_trade_no',
    'openid',
  ])
    if (p[key] !== undefined) requireField(key, validId(p[key]))
  if (model === 'ParkingReminderLotGetParams')
    requireField('wx_parking_lot_id', Boolean(p.wx_parking_lot_id || p.out_parking_lot_id))
  if (p.plate_number !== undefined) requireField('plate_number', plate(p.plate_number))
  if (model === 'ParkingReminderEntryParams') {
    if (p.entrance_number)
      requireField('entrance_number', /^[A-Za-z0-9]+$/.test(p.entrance_number as string))
    if (Array.isArray(p.discount_template_id))
      requireField('discount_template_id', p.discount_template_id.length <= 3)
  }
  if (model === 'ParkingReminderPaymentParams' || p.pay_state === 'PAY_STATUS_PAID') {
    for (const key of ['pay_type', 'total_amount', 'paid_amount', 'openid'])
      requireField(key, p[key] !== undefined)
    requireField('paid_amount', (p.paid_amount as number) > 0)
    requireField('out_trade_no', Boolean(p.out_trade_no || p.wx_trade_no))
  } else if (model === 'ParkingReminderExitParams') {
    for (const key of [
      'pay_type',
      'paid_amount',
      'openid',
      'pay_channel',
      'pay_time',
      'token',
      'out_trade_no',
      'wx_trade_no',
    ])
      requireField(key, p[key] === undefined)
  }
}

function applications(model: string, data: Fields): ParkingReminderApplication[] {
  if (model === 'ParkingReminderDetail') return [data.application as ParkingReminderApplication]
  if (model === 'ParkingReminderPage')
    return (data.application_list as ParkingReminderApplication[] | undefined) ?? []
  return []
}
export function validParkingReminder(model: string, data: Fields) {
  // 成功样例中混有 PARAM_ERROR。按字段说明，不能把带失败码的 HTTP 200 当作成功。
  if (data.code !== undefined || data.message !== undefined) return false
  if (data.out_parking_lot_id !== undefined && !lotId.test(data.out_parking_lot_id as string))
    return false
  if (model === 'ParkingReminderFee') {
    if (data.pay_state === 'PAY_STATUS_PAID' && Number(data.payable_amount) > 0) return false
    if (
      Number(data.payable_amount) > 0 &&
      Number(data.payable_amount) > Number(data.total_amount) - Number(data.paid_amount ?? 0)
    )
      return false
    if (
      data.pay_state === 'PAY_STATUS_UNPAID' &&
      data.paid_amount !== undefined &&
      Number(data.paid_amount) >= Number(data.total_amount)
    )
      return false
  }
  return applications(model, data).every(
    (a) =>
      Boolean(a.parking_lot_audit_no && a.audit_status) &&
      (!a.parking_lot || validLot(a.parking_lot)),
  )
}
export function matchesParkingReminder(
  model: string,
  data: Fields,
  p: Fields,
  merchant: MerchantIdentity,
) {
  if (
    !matchesIdentity(
      'partner',
      data,
      merchant.mchId,
      p.sub_mchid as string | undefined,
      merchant.appId,
    ) ||
    (p.sub_mchid === undefined && data.sub_mchid !== undefined)
  )
    return false
  if (model === 'ParkingReminderLotDetail') {
    // 同时指定两个编号时，以微信停车场编号为准。
    return p.wx_parking_lot_id !== undefined
      ? data.wx_parking_lot_id === p.wx_parking_lot_id
      : data.out_parking_lot_id === p.out_parking_lot_id
  }
  for (const key of [
    'out_serial_number',
    'plate_number',
    'parking_id',
    'out_parking_id',
    'wx_trade_no',
    'out_trade_no',
  ])
    if (data[key] !== undefined && p[key] !== undefined && data[key] !== p[key]) return false
  const list = applications(model, data)
  return (
    list.length <= Number(p.limit ?? 10) &&
    list.every(
      (a) =>
        (!p.parking_lot_audit_no || a.parking_lot_audit_no === p.parking_lot_audit_no) &&
        (!a.parking_lot || a.parking_lot.out_parking_lot_id === p.out_parking_lot_id),
    )
  )
}
