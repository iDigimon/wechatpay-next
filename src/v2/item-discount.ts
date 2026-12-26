import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import { parseJSON } from '../core/json.js'
import { checkInput, hasOnlyDataFields, isRecord } from '../resources/input.js'
import type { V2PaymentNotification } from './notifications.js'
import type { V2Result } from './response.js'
import type { Fields } from './xml.js'

/** 单品优惠专用商品明细。单价与小票原价以分为单位。 */
export type V2ItemDetail = {
  cost_price?: number
  receipt_id?: string
  goods_detail: readonly {
    goods_id: string
    wxpay_goods_id?: string
    goods_name?: string
    quantity: number
    price: number
  }[]
}

export interface V2Promotion {
  promotion_id: string
  activity_id: string
  amount: number
  name?: string
  scope?: 'GLOBAL' | 'SINGLE'
  type?: 'COUPON' | 'DISCOUNT'
  wxpay_contribute?: string | number
  merchant_contribute?: string | number
  other_contribute?: string | number
  goods_detail?: {
    goods_id: string
    goods_remark?: string
    discount_amount: number
    quantity: number
    price: number
  }[]
}

function text(value: unknown, max: number, empty = false) {
  return (
    typeof value === 'string' &&
    value.isWellFormed() &&
    (empty || !!value.trim()) &&
    Array.from(value).length <= max
  )
}

function amount(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 2147483647
  )
}

function product(value: unknown): value is Record<string, unknown> {
  return (
    isRecord(value) &&
    typeof value.goods_id === 'string' &&
    /^[A-Za-z0-9_-]{1,32}$/.test(value.goods_id) &&
    amount(value.quantity) &&
    value.quantity > 0 &&
    amount(value.price)
  )
}

/** 只有显式指定 version 的单品优惠订单采用此约束，普通订单仍允许其他 JSON 明细。 */
export function validateItemDetail(operation: string, raw: string | undefined) {
  const invalid = () => new RequestValidationError(operation, 'detail')
  if (!raw || Buffer.byteLength(raw) > 6000) throw invalid()
  // 先由公共 JSON 层执行解析、深度和数据字段检查，再核对整数词元。
  let data
  try {
    data = parseJSON(raw).value
  } catch {
    throw invalid()
  }
  if (
    !isRecord(data) ||
    !hasOnlyDataFields(data, ['cost_price', 'receipt_id', 'goods_detail']) ||
    (data.cost_price !== undefined && !amount(data.cost_price)) ||
    (data.receipt_id !== undefined && !text(data.receipt_id, 32)) ||
    !Array.isArray(data.goods_detail) ||
    !data.goods_detail.length
  )
    throw invalid()
  for (const item of data.goods_detail) {
    if (
      !product(item) ||
      !hasOnlyDataFields(item, ['goods_id', 'wxpay_goods_id', 'goods_name', 'quantity', 'price']) ||
      (item.wxpay_goods_id !== undefined && !text(item.wxpay_goods_id, 32)) ||
      (item.goods_name !== undefined && !text(item.goods_name, 256, true))
    )
      throw new RequestValidationError(operation, 'detail.goods_detail')
  }
}

function validPromotion(item: unknown): item is V2Promotion {
  if (
    !isRecord(item) ||
    !text(item.promotion_id, 32) ||
    !text(item.activity_id, 32) ||
    !amount(item.amount) ||
    (item.name !== undefined && !text(item.name, 64, true)) ||
    (item.scope !== undefined && item.scope !== 'GLOBAL' && item.scope !== 'SINGLE') ||
    (item.type !== undefined && item.type !== 'COUPON' && item.type !== 'DISCOUNT')
  )
    return false
  for (const key of ['wxpay_contribute', 'merchant_contribute', 'other_contribute']) {
    const value = item[key]
    // 专页字段表是 String(32)，同页示例是 JSON 整数，两种形式均保留。
    if (
      value !== undefined &&
      !amount(value) &&
      !(typeof value === 'string' && /^\d{1,32}$/.test(value))
    )
      return false
  }
  if (item.goods_detail !== undefined) {
    if (!Array.isArray(item.goods_detail)) return false
    for (const goods of item.goods_detail) {
      if (
        !product(goods) ||
        !amount(goods.discount_amount) ||
        goods.discount_amount > item.amount ||
        (goods.goods_remark !== undefined && !text(goods.goods_remark, 128, true))
      )
        return false
    }
  }
  return true
}

function promotions(raw: string) {
  if (Buffer.byteLength(raw) > 6000) throw new Error()
  const { value: data, restoreExtensions } = parseJSON(raw)
  checkInput(data)
  const rows = isRecord(data) ? data.promotion_detail : data
  if (!Array.isArray(rows) || !rows.every(validPromotion)) throw new Error()
  restoreExtensions()
  return rows
}

/**
 * 解析已验签的付款码、查单结果或普通支付通知中的单品营销明细。未使用优惠返回空数组。
 * @see https://pay.weixin.qq.com/doc/v2/partner/4011983208.md
 */
export function parseV2Promotions(
  result: V2Result<'transactions.micropay' | 'transactions.get'> | V2PaymentNotification,
): V2Promotion[] {
  try {
    return result.promotion_detail === undefined ? [] : promotions(result.promotion_detail)
  } catch {
    throw new ResponseValidationError('v2.parseV2Promotions')
  }
}

export function validPaymentDiscounts(data: Fields, expected: number) {
  if (data.promotion_detail !== undefined) {
    try {
      if (promotions(data.promotion_detail).reduce((sum, row) => sum + row.amount, 0) !== expected)
        return false
    } catch {
      return false
    }
  }
  const count = data.coupon_count
  if (count !== undefined && (!/^\d+$/.test(count) || !Number.isSafeInteger(Number(count))))
    return false
  // 各列均可选，付款码的仿真样例还允许不返回 count。只有明确给出数量和所有明细时才要求金额相等。
  let sum = 0,
    fees = 0
  for (const [field, value] of Object.entries(data)) {
    const match = /^coupon_(fee|id|type)_(\d+)$/.exec(field)
    if (!match) continue
    const index = Number(match[2])
    if (
      !Number.isSafeInteger(index) ||
      String(index) !== match[2] ||
      (count !== undefined && index >= Number(count))
    )
      return false
    if (match[1] === 'id' && !text(value, 20)) return false
    if (match[1] === 'type' && value !== 'CASH' && value !== 'NO_CASH') return false
    if (match[1] === 'fee') {
      sum += Number(value)
      fees++
    }
  }
  return fees === Number(count) ? sum === expected : sum <= expected
}
