import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import { isRecord } from '../resources/input.js'
import { indexedRows, type ResponseFields } from './indexed.js'
import { validPapayTime } from './papay-formats.js'
import type { V2Result } from './response.js'
import type { Fields } from './xml.js'

type RefundSelector =
  { refund_id: string; out_refund_no?: never } | { out_refund_no: string; refund_id?: never }

export interface V2RefundRow {
  /** 当前页内的下标，从 0 开始。金额均为以分为单位的原始字符串。 */
  index: number
  refund_id: string
  out_refund_no: string
  refund_status: string
  refund_fee: string
  settlement_refund_fee?: string
  cash_refund_fee?: string
  coupon_refund_fee?: string
  coupon_refund_count?: string
  refund_channel?: string
  refund_account?: string
  refund_recv_accout?: string
  refund_success_time?: string
  /** 单张优惠券仍以当前退款行内的券下标区分。 */
  [key: `coupon_refund_fee_${number}` | `coupon_refund_id_${number}` | `coupon_type_${number}`]:
    string | undefined
}

const refundColumns = [
  'refund_id',
  'out_refund_no',
  'refund_status',
  'refund_fee',
  'settlement_refund_fee',
  'cash_refund_fee',
  'coupon_refund_fee',
  'coupon_refund_count',
  'refund_channel',
  'refund_account',
  'refund_recv_accout',
  'refund_success_time',
] satisfies (keyof V2RefundRow)[]
const couponColumns = ['coupon_type', 'coupon_refund_id', 'coupon_refund_fee']

function exceeds(value: string | number | undefined, limit: string | undefined) {
  return value !== undefined && limit !== undefined && Number(value) > Number(limit)
}

/** 申请、通知中的单笔金额，以及查询中去掉首层下标后的单笔金额。 */
export function validRefundAmounts(row: Fields, order: ResponseFields) {
  return !(
    exceeds(row.refund_fee, order.refund_fee) ||
    exceeds(row.cash_refund_fee, order.cash_fee) ||
    exceeds(row.settlement_refund_fee, order.settlement_total_fee) ||
    exceeds(row.coupon_refund_fee, order.coupon_refund_fee) ||
    exceeds(row.cash_refund_fee, row.refund_fee) ||
    exceeds(row.coupon_refund_fee, row.refund_fee) ||
    exceeds(row.settlement_refund_fee, row.refund_fee)
  )
}

/** 申请的券下标是 m，查询的券下标是 n_m，须先拆出第 n 笔退款。 */
function refundCouponAmount(row: Fields, order: ResponseFields) {
  const count = row.coupon_refund_count
  if (count !== undefined && (!/^\d+$/.test(count) || !Number.isSafeInteger(Number(count)))) return
  let amount = 0
  for (const [field, value] of Object.entries(row)) {
    const match = /^coupon_(type|refund_id|refund_fee)_(\d+)$/.exec(field)
    if (!match) continue
    const index = Number(match[2])
    if (
      !Number.isSafeInteger(index) ||
      String(index) !== match[2] ||
      (count !== undefined && index >= Number(count))
    )
      return
    if (match[1] === 'refund_fee') amount += Number(value)
  }
  // 同一笔现金和退券小计齐全时应与退款额相等。缺少小计时只能按可见明细校验上界。
  const coupons = Number(row.coupon_refund_fee ?? amount)
  const cash = Number(row.cash_refund_fee ?? 0)
  const refund = Number(row.refund_fee)
  if (
    amount > coupons ||
    exceeds(coupons, order.coupon_refund_fee) ||
    coupons + cash > refund ||
    (row.coupon_refund_fee !== undefined &&
      row.cash_refund_fee !== undefined &&
      coupons + cash !== refund)
  )
    return
  return coupons
}

export function validRefundCoupons(row: Fields) {
  return refundCouponAmount(row, row) !== undefined
}

function refundRows(data: ResponseFields) {
  const rows = indexedRows(data, data.refund_count, refundColumns, couponColumns)
  if (!rows || rows.size > 50 || exceeds(data.refund_count, data.total_refund_count)) return
  const ids = new Set<string>()
  const numbers = new Set<string>()
  const result: V2RefundRow[] = []
  const successful = { refund: 0, cash: 0, coupons: 0, settlement: 0 }
  for (const [index, row] of rows) {
    const { refund_id, out_refund_no, refund_fee, refund_status } = row
    const coupons = refundCouponAmount(row, data)
    if (
      !refund_id?.trim() ||
      !out_refund_no?.trim() ||
      !refund_status?.trim() ||
      !refund_fee ||
      !Number(refund_fee) ||
      ids.has(refund_id) ||
      numbers.has(out_refund_no) ||
      (row.refund_success_time !== undefined &&
        (refund_status !== 'SUCCESS' || !validPapayTime(row.refund_success_time))) ||
      !validRefundAmounts(row, data) ||
      coupons === undefined
    )
      return
    if (refund_status === 'SUCCESS') {
      successful.refund += Number(refund_fee)
      successful.cash += Number(row.cash_refund_fee ?? 0)
      successful.coupons += coupons
      successful.settlement += Number(row.settlement_refund_fee ?? 0)
    }
    ids.add(refund_id)
    numbers.add(out_refund_no)
    result.push({ ...row, index, refund_id, out_refund_no, refund_fee, refund_status })
  }
  // 只在本页覆盖全部退款且每一笔都已成功时核对合计。分页或仍在处理时只校验上界。
  if (
    exceeds(successful.refund, data.total_fee) ||
    exceeds(successful.refund, data.refund_fee) ||
    (data.refund_fee !== undefined &&
      rows.size === Number(data.total_refund_count) &&
      result.every((row) => row.refund_status === 'SUCCESS') &&
      successful.refund !== Number(data.refund_fee)) ||
    exceeds(successful.cash, data.cash_fee) ||
    exceeds(successful.coupons, data.coupon_refund_fee) ||
    exceeds(successful.settlement, data.settlement_total_fee)
  )
    return
  return result
}

export function validRefundQuery(data: Fields, sent: Fields) {
  const rows = refundRows(data)
  if (!rows) return false
  if (!sent.refund_id && !sent.out_refund_no) return true
  return rows.some(
    (row) =>
      (!sent.refund_id || sent.refund_id === row.refund_id) &&
      (!sent.out_refund_no || sent.out_refund_no === row.out_refund_no),
  )
}

/** 从已验签的退款查询结果按单号取当前页的一行，未命中返回 undefined。 */
export function findV2Refund(
  result: V2Result<'pay.refundQuery'>,
  selector: RefundSelector,
): V2RefundRow | undefined {
  const fields = isRecord(selector) ? Reflect.ownKeys(selector) : []
  const field = fields[0]
  if (fields.length !== 1 || (field !== 'refund_id' && field !== 'out_refund_no'))
    throw new RequestValidationError('v2.pay.refundQuery', 'selector')
  const id: unknown = Object.getOwnPropertyDescriptor(selector, field)?.value
  if (typeof id !== 'string' || !id.trim())
    throw new RequestValidationError('v2.pay.refundQuery', 'selector.' + field)
  const rows = isRecord(result) && refundRows(result)
  if (!rows) throw new ResponseValidationError('v2.pay.refundQuery')
  return rows.find((row) => row[field] === id)
}
