import { matchesIdentity } from './identity.js'
import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type { LegacyBatchItem, LegacyBatchQuery } from '../generated/models.js'
import { validBatchReceipt } from './transfer-receipt.js'

export function validateLegacyBatch(
  operation: string,
  model: string,
  values: Record<string, unknown>,
) {
  function reject(field: string) {
    throw new RequestValidationError(operation, field, 'invalid_combination')
  }
  if (model === 'LegacyBatchGetParams') {
    if (values.need_query_detail !== (values.detail_status !== undefined)) reject('detail_status')
    if (!values.need_query_detail && values.offset !== undefined) reject('offset')
    if (
      values.limit !== undefined &&
      (!values.need_query_detail || Number(values.limit) < 20 || Number(values.limit) > 100)
    )
      reject('limit')
  }
  if (model !== 'LegacyBatchCreateParams') return
  const items = values.transfer_detail_list as LegacyBatchItem[]
  if (items.length !== values.total_num || items.length > 1000) reject('total_num')
  if (!/^[a-zA-Z0-9]+$/.test(String(values.out_batch_no))) reject('out_batch_no')
  const numbers = new Set<string>()
  let amount = 0
  for (const item of items) {
    if (numbers.has(item.out_detail_no) || !/^[a-zA-Z0-9]+$/.test(item.out_detail_no))
      reject('transfer_detail_list.out_detail_no')
    numbers.add(item.out_detail_no)
    // 4012064660 的全局范围，账户最低额、场景额度和当日剩余额度由平台核实。
    if (item.transfer_amount < 10 || item.transfer_amount > 2_000_000)
      reject('transfer_detail_list.transfer_amount')
    amount += item.transfer_amount
    const named = item.user_name !== undefined
    if (
      named !== (items[0]?.user_name !== undefined) ||
      (named ? item.transfer_amount < 30 : item.transfer_amount >= 200_000)
    )
      reject('transfer_detail_list.user_name')
  }
  if (!Number.isSafeInteger(amount) || amount !== values.total_amount) reject('total_amount')
}

// 处理中统计会变化，只有批次完成且两项统计都已返回，才要求成功数与失败数之和等于总数。
function validSummary(query: LegacyBatchQuery) {
  const { transfer_batch: batch, transfer_detail_list: items = [] } = query
  if (batch.total_num > 3000) return false
  const finished = batch.batch_status === 'FINISHED'
  if ((batch.close_reason !== undefined) !== (batch.batch_status === 'CLOSED')) return false
  for (const key of ['amount', 'num'] as const) {
    const success = batch[`success_${key}`]
    const failed = batch[`fail_${key}`]
    const total = batch[`total_${key}`]
    if (
      (success ?? 0) + (failed ?? 0) > total ||
      (finished && success !== undefined && failed !== undefined && success + failed !== total)
    )
      return false
  }
  for (const part of ['success', 'fail'] as const) {
    const number = batch[`${part}_num`]
    const amount = batch[`${part}_amount`]
    if (number === undefined) continue
    if (amount !== undefined && (number === 0) !== (amount === 0)) return false
    if (items.filter((item) => item.detail_status === part.toUpperCase()).length > number)
      return false
  }
  if (!items.length) return true
  return (
    finished &&
    items.length <= Math.min(batch.total_num, 100) &&
    new Set(items.map((i) => i.detail_id)).size === items.length &&
    new Set(items.map((i) => i.out_detail_no)).size === items.length
  )
}

export function validLegacyBatch(model: string, data: Record<string, unknown>) {
  switch (model) {
    case 'LegacyBatchCreated':
      return true
    case 'LegacyBatchQuery':
      return validSummary(data as unknown as LegacyBatchQuery)
    case 'LegacyBatchDetail':
      return (data.fail_reason !== undefined) === (data.detail_status === 'FAIL')
    case 'LegacyDetailReceipt':
      if ((data.accept_type === 'BATCH_TRANSFER') !== (data.out_batch_no !== undefined))
        return false
      return validBatchReceipt(data)
    case 'LegacyBatchReceipt':
      return validBatchReceipt(data)
    default:
      return false
  }
}

export function matchesLegacyBatch(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const summary = model === 'LegacyBatchQuery'
  const identity = summary ? (data.transfer_batch as Record<string, unknown>) : data
  const owned = (record: Record<string, unknown>) =>
    record.mch_id === undefined &&
    matchesIdentity(merchant.role, record, merchant.mchId, undefined, merchant.appId)
  if (!owned(data) || (summary && !owned(identity))) return false
  for (const key of ['batch_id', 'detail_id', 'out_batch_no', 'out_detail_no', 'accept_type']) {
    if (params[key] !== undefined && params[key] !== identity[key]) return false
  }
  if (!summary) return true
  const { transfer_batch: batch, transfer_detail_list: items } = data as unknown as LegacyBatchQuery
  if (!items?.length) return true
  const count =
    params.detail_status === 'SUCCESS'
      ? batch.success_num
      : params.detail_status === 'FAIL'
        ? batch.fail_num
        : undefined
  if (Number(params.offset ?? 0) + items.length > (count ?? batch.total_num)) return false
  return (
    items.every(owned) &&
    params.need_query_detail === true &&
    items.length <= Number(params.limit ?? 20) &&
    (params.detail_status === 'ALL' ||
      items.every((item) => item.detail_status === params.detail_status))
  )
}
