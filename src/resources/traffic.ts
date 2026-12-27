import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  MobilePlusContract,
  MobilePlusOrder,
  MobilePlusTrip,
  MobilePlusTripDetail,
  ParkingChargeInfo,
  ParkingInfo,
  ParkingOrder,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { isRecord } from './input.js'

type Fields = Record<string, unknown>
const code = /^[A-Za-z0-9_-]{1,64}$/
const currency = /^[A-Z]{3}$/
const parkingNumber = /^[A-Za-z0-9_*-]{1,32}$/

// 包含粤 Z 两地牌的港、澳后缀，不接受纯港澳台牌和车牌分隔符。
export function validTrafficPlate(plate: unknown): plate is string {
  return (
    typeof plate === 'string' &&
    plate.length <= 32 &&
    /^[京津冀晋蒙辽吉黑沪苏浙皖闽赣鲁豫鄂湘粤桂琼渝川贵云藏陕甘青宁新][A-Z][A-Z0-9]+[港澳警学挂领试超使]?$/.test(
      plate,
    )
  )
}

export function validTrafficToken(value: unknown): value is string {
  return typeof value === 'string' && /^[!-~]{1,64}$/.test(value)
}

function validId(value: unknown) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value !== '.' &&
    value !== '..' &&
    !/[\s/\\\p{Cc}\p{Cs}]/u.test(value)
  )
}

function validOrderNo(value: string) {
  return validId(value) && !/[<>"']/.test(value)
}

function orderedTimes(
  info: MobilePlusTrip | MobilePlusTripDetail | ParkingChargeInfo | ParkingInfo,
) {
  const { start_time: start, end_time: end } = info
  return start.length <= 32 && end.length <= 32 && Date.parse(start) <= Date.parse(end)
}

function validTrip(info: MobilePlusTrip | MobilePlusTripDetail) {
  if (!validTrafficPlate(info.plate_number) || !orderedTimes(info)) return false
  const range = info.carrying_range
  if (range === undefined) return true
  const pair = /^(\d+)-(\d+)$/.exec(range)
  return !!pair && BigInt(pair[1]!) <= BigInt(pair[2]!)
}

function validParking(info: ParkingChargeInfo | ParkingInfo) {
  return validId(info.parking_id) && validTrafficPlate(info.plate_number) && orderedTimes(info)
}

export function validateTraffic(operation: string, model: string, values: Fields) {
  const check = (key: string, valid: boolean) => {
    if (!valid) throw new RequestValidationError(operation, key)
  }
  for (const key of ['openid', 'sub_openid', 'out_parking_no', 'plan_id', 'contract_no']) {
    if (values[key] !== undefined) check(key, validId(values[key]))
  }
  if (values.out_trade_no !== undefined)
    check(
      'out_trade_no',
      model.includes('Parking')
        ? parkingNumber.test(values.out_trade_no as string)
        : validOrderNo(values.out_trade_no as string),
    )
  if (values.plate_number !== undefined)
    check('plate_number', validTrafficPlate(values.plate_number))
  if (values.start_time !== undefined)
    check('start_time', (values.start_time as string).length <= 32)
  if (model.endsWith('MobilePlusPresignParams')) {
    check('out_contract_code', code.test(values.out_contract_code as string))
    check('plate.plate_no', validTrafficPlate((values.plate as Fields).plate_no))
    if (values.sub_openid !== undefined && !values.sub_appid)
      throw new RequestValidationError(operation, 'sub_appid', 'invalid_combination')
  }
  if (model === 'MobilePlusContractGetByOutContractNoParams')
    check('out_contract_no', code.test(values.out_contract_no as string))
  if (model.endsWith('MobilePlusOrderCreateParams')) {
    const trip = (values.scene_info as { mobile_plus_info: MobilePlusTrip }).mobile_plus_info
    // 开发指引要求 25 至 32 位，即使 RFC 3339 允许更短的 UTC 表示。
    check(
      'scene_info.mobile_plus_info',
      validTrip(trip) && trip.start_time.length >= 25 && trip.end_time.length >= 25,
    )
    if (values.currency !== undefined) check('currency', currency.test(values.currency as string))
  }
  if (model.endsWith('ParkingOrderCreateParams'))
    check('parking_info', validParking(values.parking_info as ParkingChargeInfo))
}

function validContract(c: MobilePlusContract) {
  return (
    code.test(c.out_contract_no) &&
    validId(c.openid) &&
    validId(c.plan_id) &&
    (c.contract_no === undefined || validId(c.contract_no)) &&
    (c.plate === undefined || validTrafficPlate(c.plate.plate_no)) &&
    (c.contract_state !== 'SIGNED' || !!c.contract_no) &&
    (c.contract_state !== 'TERMINATED' || !!c.cancel_time) &&
    (!c.cancel_time || !c.create_time || Date.parse(c.create_time) <= Date.parse(c.cancel_time))
  )
}

function validParkingOrder(order: ParkingOrder) {
  const { total, payer_total = 0, discount_total = 0 } = order.amount
  return (
    parkingNumber.test(order.out_trade_no) &&
    !!order.parking_info &&
    validParking(order.parking_info) &&
    validId(order.payer.openid) &&
    (order.payer.sub_openid === undefined ||
      (validId(order.payer.sub_openid) && !!order.sub_appid)) &&
    payer_total <= total &&
    discount_total <= total - payer_total &&
    (order.promotion_detail ?? []).every(
      (p) =>
        p.amount <= total &&
        (p.merchant_contribute ?? 0) + (p.other_contribute ?? 0) + (p.wechatpay_contribute ?? 0) <=
          p.amount,
    )
  )
}

export function validTraffic(model: string, data: Fields) {
  // 所有已知日期已通过 RFC 3339 校验，除高速支付成功时间外的时间字段最长 32 位。
  for (const key of [
    'create_time',
    'cancel_time',
    'plate_bind_time',
    'service_open_time',
    'start_time',
    'success_time',
  ]) {
    const value = data[key]
    if (
      typeof value === 'string' &&
      value.length > 32 &&
      !(key === 'success_time' && model.includes('MobilePlus'))
    )
      return false
  }
  if (data.transaction_id !== undefined && !validId(data.transaction_id)) return false
  if ((data.trade_state === 'SUCCESS' || data.trade_state === 'REFUND') && !data.transaction_id)
    return false
  switch (model.replace(/^Partner/, '')) {
    case 'MobilePlusPresignToken':
      return validTrafficToken(data.pre_sign_token)
    case 'MobilePlusContract':
      return (
        validContract(data as MobilePlusContract) &&
        (data.sub_openid === undefined || (validId(data.sub_openid) && !!data.sub_appid))
      )
    case 'MobilePlusTermination':
    case 'MobilePlusOrderAcceptance':
      // 允许空对象，不接收伪装为受理结果的错误或订单详情。
      return (
        data.code === undefined &&
        data.trade_state === undefined &&
        data.transaction_id === undefined
      )
    case 'MobilePlusOrder': {
      const order = data as MobilePlusOrder
      return (
        validOrderNo(order.out_trade_no) &&
        validId(order.contract_no) &&
        validTrip(order.scene_info.mobile_plus_info) &&
        (!order.payer || validId(order.payer.openid)) &&
        (!order.amount.currency || currency.test(order.amount.currency))
      )
    }
    case 'ParkingEntry':
      return (
        validId(data.id) &&
        validTrafficPlate(data.plate_number) &&
        (data.state === 'BLOCKED') === (data.block_reason !== undefined)
      )
    case 'ParkingService':
      return validTrafficPlate(data.plate_number) && validId(data.openid)
    case 'ParkingOrder':
    case 'ParkingOrderAcceptance':
      return validParkingOrder(data as ParkingOrder)
    default:
      return false
  }
}

function sameParking(a: ParkingInfo, b: ParkingChargeInfo) {
  return (
    a.parking_id === b.parking_id &&
    a.plate_number === b.plate_number &&
    a.plate_color === b.plate_color &&
    a.device_id === b.device_id &&
    a.charging_duration === b.charging_duration &&
    a.parking_name === b.parking_name &&
    Date.parse(a.start_time) === Date.parse(b.start_time) &&
    Date.parse(a.end_time) === Date.parse(b.end_time)
  )
}

/** 停车两种模式均返回 sp_mchid，高速查单两种模式均返回 mchid。 */
export function matchesTraffic(
  model: string,
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  const { sp_mchid, sub_mchid, sub_appid, sub_openid, ...direct } = data
  const parking = model.includes('Parking')
  const partner = merchant.role === 'partner'
  if (
    !matchesIdentity('merchant', direct, merchant.mchId, undefined, merchant.appId) ||
    (parking && data.mchid !== undefined) ||
    (sp_mchid !== undefined && (!parking || sp_mchid !== merchant.mchId)) ||
    (!partner &&
      (sub_mchid !== undefined ||
        sub_appid !== undefined ||
        sub_openid !== undefined ||
        (isRecord(data.payer) && data.payer.sub_openid !== undefined))) ||
    (sub_mchid !== undefined &&
      (sub_mchid === merchant.mchId ||
        (params.sub_mchid !== undefined && sub_mchid !== params.sub_mchid))) ||
    (sub_appid !== undefined &&
      (params.sub_appid !== undefined || model.endsWith('OrderAcceptance')) &&
      sub_appid !== params.sub_appid)
  )
    return false
  for (const key of [
    'out_trade_no',
    'out_parking_no',
    'openid',
    'plate_number',
    'plate_color',
    'plan_id',
    'out_contract_no',
    'contract_no',
    'parking_name',
    'free_duration',
  ]) {
    if (data[key] !== undefined && params[key] !== undefined && data[key] !== params[key])
      return false
  }
  if (model === 'ParkingEntry')
    return Date.parse(data.start_time as string) === Date.parse(params.start_time as string)
  if (model.endsWith('ParkingOrderAcceptance')) {
    const order = data as ParkingOrder
    return (
      order.amount.total === (params.amount as Fields).total &&
      order.description === params.description &&
      sameParking(order.parking_info, params.parking_info as ParkingChargeInfo)
    )
  }
  return true
}
