import { compactDate } from './fields.js'
import type { Fields } from './xml.js'

export type ResponseFields = Readonly<Record<string, string | undefined>>

/** 只按实际收到的字段建行，不能用响应中的 count 分配空间。 */
export function indexedRows(
  data: ResponseFields,
  count: string | undefined,
  columns: readonly string[],
  nested: readonly string[] = [],
) {
  if (!count || !/^\d+$/.test(count) || !Number.isSafeInteger(Number(count))) return
  const rows = new Map<number, Fields>()
  for (const [field, value] of Object.entries(data)) {
    const match = /^([a-z_]+)_(\d+)(_\d+)?$/.exec(field)
    if (!match || value === undefined) continue
    const [, column, position, suffix = ''] = match
    if (!column || !(suffix ? nested : columns).includes(column)) continue
    const index = Number(position)
    if (String(index) !== position || index >= Number(count)) return
    const row = rows.get(index) ?? {}
    row[column + suffix] = value
    rows.set(index, row)
  }
  // 下标唯一且全部位于 [0, count)，行数相等即可排除缺行。
  return rows.size === Number(count) ? rows : undefined
}

const customsColumns = [
  'sub_order_no',
  'sub_order_id',
  'mch_customs_no',
  'customs',
  'fee_type',
  'order_fee',
  'duty',
  'transport_fee',
  'product_fee',
  'state',
  'explanation',
  'modify_time',
  'cert_check_result',
]

export function validCustomsQuery(data: Fields, sent: Fields) {
  const rows = indexedRows(data, data.count, customsColumns)
  if (!rows) return false
  if (!rows.size) return !sent.sub_order_no && !sent.sub_order_id
  let found = false
  for (const row of rows.values()) {
    if (
      !row.customs?.trim() ||
      !row.state?.trim() ||
      !compactDate(row.modify_time ?? '', true) ||
      !row.cert_check_result?.trim()
    )
      return false
    if (
      row.customs === sent.customs &&
      (!sent.sub_order_no || sent.sub_order_no === row.sub_order_no) &&
      (!sent.sub_order_id || sent.sub_order_id === row.sub_order_id)
    )
      found = true
  }
  return found
}
