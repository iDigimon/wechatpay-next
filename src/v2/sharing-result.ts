import { validMerchant } from '../auth/shared.js'
import { ResponseValidationError } from '../core/errors.js'
import { parseJSON } from '../core/json.js'
import { paymentDateTime } from '../resources/formats.js'
import { isRecord } from '../resources/input.js'
import { compactDate } from './fields.js'
import type { V2Result } from './response.js'
import type { V2SharingAllocation, V2SharingAccount } from './sharing-input.js'
import type { Fields } from './xml.js'

type SharingOrder =
  'secapi.pay.profitSharing' | 'secapi.pay.multiProfitSharing' | 'pay.profitSharingQuery'
type ReturnState =
  | { result: 'PROCESSING'; finish_time?: string; fail_reason?: never }
  | { result: 'SUCCESS'; finish_time: string; fail_reason?: never }
  | { result: 'FAILED'; finish_time: string; fail_reason?: string }

export type SharingResult<N> = N extends
  | `pay.profitSharing${string}`
  | `secapi.pay.profitSharing${string}`
  | 'secapi.pay.multiProfitSharing'
  ? { mch_id: string; nonce_str: string } & (N extends
      'pay.profitSharingQuery' | 'pay.profitSharingOrderAmountQuery'
      ? { appid?: never }
      : { appid: string }) &
      (N extends SharingOrder
        ? { status: 'PROCESSING' | 'FINISHED' }
        : N extends 'secapi.pay.profitSharingReturn' | 'pay.profitSharingReturnQuery'
          ? { return_account_type: 'MERCHANT_ID' } & ReturnState
          : unknown)
  : unknown

/** 分账申请和查询中的一行明细。整单 FINISHED 仍可能包含 CLOSED 明细。 */
export interface V2SharingDetail {
  type: 'MERCHANT_ID' | 'PERSONAL_OPENID'
  /** 创建响应的 receiver_account 与查询响应的 account 统一为此字段。 */
  account: string
  detail_id: string
  result: 'SUCCESS' | 'CLOSED' | 'PENDING'
  /** 分账金额，单位为分。查询时可能与描述一同省略。 */
  amount?: number
  description?: string
  /** 直连申请返回 RFC3339，服务商申请和查询返回 yyyyMMddHHmmss，保留原格式。 */
  finish_time?: string
  fail_reason?: string
}

export type V2PartnerSharingDetail = Omit<V2SharingDetail, 'type'> & {
  type: V2SharingDetail['type'] | 'PERSONAL_SUB_OPENID'
}

function text(value: unknown, max: number): value is string {
  return (
    typeof value === 'string' &&
    !!value.trim() &&
    value.isWellFormed() &&
    Array.from(value).length <= max
  )
}

function json(raw: unknown, limit: number) {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > limit) return
  try {
    return parseJSON(raw).value
  } catch {
    return
  }
}

// 只解析已验签的 JSON，不能先序列化再验签。查询与申请的接收方字段和时间格式各异。
function detail(
  row: unknown,
  query: boolean,
  partner: boolean,
): V2PartnerSharingDetail | undefined {
  if (!isRecord(row)) return
  const { type, detail_id, amount, description, result, finish_time, fail_reason } = row
  const account = query || partner ? row.account : row.receiver_account
  if (
    (type !== 'MERCHANT_ID' &&
      type !== 'PERSONAL_OPENID' &&
      !(partner && type === 'PERSONAL_SUB_OPENID')) ||
    !text(account, 64) ||
    !text(detail_id, 64) ||
    (type === 'MERCHANT_ID' && !validMerchant(account)) ||
    (row.account !== undefined && row.account !== account) ||
    (row.receiver_account !== undefined && row.receiver_account !== account) ||
    (type === 'MERCHANT_ID'
      ? (!query || row.receiver_mchid !== undefined) && row.receiver_mchid !== account
      : row.receiver_mchid !== undefined) ||
    (result !== 'SUCCESS' && result !== 'CLOSED' && result !== 'PENDING')
  )
    return
  const item: V2PartnerSharingDetail = { type, account, detail_id, result }
  if (!query || amount !== undefined || description !== undefined) {
    if (
      typeof amount !== 'number' ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !text(description, 80)
    )
      return
    item.amount = amount
    item.description = description
  }
  if (result !== 'PENDING' || finish_time !== undefined) {
    if (
      !text(finish_time, 64) ||
      !(query || partner ? compactDate(finish_time, true) : paymentDateTime(finish_time))
    )
      return
    item.finish_time = finish_time
  }
  if (fail_reason !== undefined) {
    if (result !== 'CLOSED' || !text(fail_reason, 32)) return
    item.fail_reason = fail_reason
  }
  return item
}

function key(item: Pick<V2PartnerSharingDetail, 'type' | 'account'>) {
  return item.type + ':' + item.account
}

function details(status: unknown, raw: unknown, query: boolean, partner: boolean) {
  if (status !== 'PROCESSING' && status !== 'FINISHED') return
  const rows = json(raw, 10240)
  if (!Array.isArray(rows) || rows.length > 50 || (!rows.length && status === 'FINISHED')) return
  const accounts = new Set<string>()
  const ids = new Set<string>()
  const result: V2PartnerSharingDetail[] = []
  let total = 0
  for (const row of rows) {
    const item = detail(row, query, partner)
    if (!item || (status === 'FINISHED' && item.result === 'PENDING')) return
    total += item.amount ?? 0
    const account = key(item)
    if (!Number.isSafeInteger(total) || accounts.has(account) || ids.has(item.detail_id)) return
    accounts.add(account)
    ids.add(item.detail_id)
    result.push(item)
  }
  return result
}

/** 解析已验签的分账申请或查询结果。不会更改 XML 字段，也不替代申请记录核对。 */
export function parseV2SharingReceivers(
  result: V2Result<SharingOrder> & { sub_mch_id: string },
): V2PartnerSharingDetail[]
export function parseV2SharingReceivers(result: V2Result<SharingOrder>): V2SharingDetail[]
export function parseV2SharingReceivers(result: V2Result<SharingOrder>): V2PartnerSharingDetail[] {
  const rows =
    isRecord(result) &&
    details(result.status, result.receivers, result.appid === undefined, !!result.sub_mch_id)
  if (!rows) throw new ResponseValidationError('v2.profitSharing')
  return rows
}

export function validSharingReceipt(data: Fields, sent: Fields) {
  return data.out_order_no === sent.out_order_no && text(data.order_id, 64)
}

export function validSharingOrder(data: Fields, sent: Fields) {
  if (!validSharingReceipt(data, sent)) return false
  const rows = details(data.status, data.receivers, sent.receivers === undefined, !!sent.sub_mch_id)
  if (!rows) return false
  if (sent.receivers === undefined) return true
  // 请求在签名前已经校验并序列化，按发送的快照匹配，忽略回包顺序。
  const requested = JSON.parse(sent.receivers) as V2SharingAllocation[]
  const expected = new Map(requested.map((item) => [key(item), item]))
  for (const item of rows) {
    const request = expected.get(key(item))
    if (!request || request.amount !== item.amount || request.description !== item.description)
      return false
  }
  return data.status === 'PROCESSING' || expected.size === rows.length
}

export function validSharingReceiver(data: Fields, sent: Fields) {
  const row = json(data.receiver, 2048)
  const receiver = JSON.parse(sent.receiver!) as V2SharingAccount
  return isRecord(row) && row.type === receiver.type && row.account === receiver.account
}

function validCents(amount: string | undefined) {
  return amount !== undefined && /^\d+$/.test(amount) && Number.isSafeInteger(Number(amount))
}

export function validSharingAmounts(data: Fields) {
  return validCents(data.unsplit_amount)
}

export function validSharingReturn(data: Fields, sent: Fields) {
  const { result, finish_time, fail_reason } = data
  if (
    !text(data.order_id, 64) ||
    !/^[A-Za-z0-9_|*@-]{1,64}$/.test(data.out_order_no!) ||
    !text(data.return_no, 64) ||
    data.return_account_type !== 'MERCHANT_ID' ||
    !validMerchant(data.return_account) ||
    data.return_account === sent.mch_id ||
    !validCents(data.return_amount) ||
    Number(data.return_amount) === 0 ||
    !text(data.description, 80) ||
    (result !== 'SUCCESS' && result !== 'FAILED' && result !== 'PROCESSING') ||
    ((result !== 'PROCESSING' || finish_time !== undefined) &&
      !compactDate(finish_time ?? '', true)) ||
    (fail_reason !== undefined && (result !== 'FAILED' || !text(fail_reason, 32)))
  )
    return false
  return [
    'order_id',
    'out_order_no',
    'out_return_no',
    'return_account',
    'return_amount',
    'description',
  ].every((field) => sent[field] === undefined || sent[field] === data[field])
}
