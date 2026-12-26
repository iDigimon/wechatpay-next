import { RequestValidationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'

/** 查费成功时以分表示金额。已付金额包含本停车单在各渠道的全部付款。 */
export interface ParkingFeeSuccess {
  code: 'SUCCESS'
  message: string
  total_amount: number
  /** 已停时长，单位为秒。 */
  parking_timestamp: number
  parking_state: 'PARKING_STATUS_PARKING' | 'PARKING_STATUS_NOT_PARKING'
  pay_state: 'PAY_STATUS_UNPAID' | 'PAY_STATUS_PAID'
  allowed_exit_timestamp?: number
  next_raise_price?: number
  next_raise_timestamp?: number
  payable_amount: number
  paid_amount: number
}
/** 已核实的实时费用或可对外公开的失败信息。 */
export type ParkingFeeResult = ParkingFeeSuccess | { code: 'FAIL'; message: string }
/** 必须发送 body 原文，不要经中间件重新序列化。成功和业务失败均有商户签名。 */
export interface ParkingFeeReply {
  status: 200
  headers: { 'Content-Type': 'application/json'; Authorization: string }
  body: string
}

const required = ['total_amount', 'parking_timestamp', 'payable_amount', 'paid_amount'] as const
const optional = ['allowed_exit_timestamp', 'next_raise_price', 'next_raise_timestamp'] as const
const fields = ['code', 'message', 'parking_state', 'pay_state', ...required, ...optional]
function nonnegative(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}
function valid(value: ParkingFeeResult) {
  if (
    !hasOnlyDataFields(value, fields) ||
    typeof value.message !== 'string' ||
    Array.from(value.message).length > 254 ||
    /[\uD800-\uDFFF]/u.test(value.message)
  )
    return false
  if (value.code === 'FAIL')
    return Boolean(value.message.trim()) && hasOnlyDataFields(value, ['code', 'message'])
  if (
    value.code !== 'SUCCESS' ||
    (value.parking_state !== 'PARKING_STATUS_PARKING' &&
      value.parking_state !== 'PARKING_STATUS_NOT_PARKING') ||
    (value.pay_state !== 'PAY_STATUS_PAID' && value.pay_state !== 'PAY_STATUS_UNPAID')
  )
    return false
  if (
    !required.every((k) => nonnegative(value[k])) ||
    !optional.every((k) => value[k] === undefined || nonnegative(value[k]))
  )
    return false
  const { paid_amount: paid, total_amount: total, payable_amount: due } = value
  // 触达封顶或获全免时，商户可按已结清返回零应付。未结清不能多收。
  return value.pay_state === 'PAY_STATUS_PAID' ? due === 0 : due > 0 && due <= total - paid
}
export function parkingFeeBody(result: ParkingFeeResult) {
  if (!valid(result) || Object.getOwnPropertyNames(result).length !== Object.keys(result).length)
    throw new RequestValidationError('parkingFee.respond', 'result')
  return JSON.stringify(result)
}
