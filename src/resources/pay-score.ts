import type { Merchant } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  PayScoreOrderCollectionInfo,
  PayScoreOrderPaymentDetailInfo,
  PayScoreOrderRiskInfo,
  PayScoreOrderTimeRangeInfo,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { validScorePackage } from './pay-score-frontend.js'

type Fields = Record<string, unknown>
type Item = { name?: string; amount?: number; count?: number; description?: string }
type Charges = { post_payments?: Item[]; post_discounts?: Item[]; total_amount?: number }

function validItem(item: Item) {
  return (
    (item.count === undefined || item.count <= 100) &&
    (item.name !== undefined ||
      item.description !== undefined ||
      item.amount !== undefined ||
      item.count !== undefined)
  )
}

function validCharges(
  { post_payments: payments = [], post_discounts: discounts = [], total_amount: total }: Charges,
  request: boolean,
) {
  if (total !== undefined && !Number.isSafeInteger(total)) return false
  if (payments.length > 100 || discounts.length > 30) return false
  if (request && (!payments.every(validItem) || !discounts.every(validItem))) return false
  const names = discounts.flatMap((d) => (d.name === undefined ? [] : [d.name]))
  if (new Set(names).size !== names.length) return false
  // 充电桩等行业只传收费标准和时长，不传金额。明细齐全时按各项合计计算，count 只用于展示。
  if (
    total === undefined ||
    !payments.length ||
    payments.some((p) => p.amount === undefined) ||
    discounts.some((d) => d.amount === undefined)
  )
    return true
  const sum = (items: Item[]) => items.reduce((n, item) => n + BigInt(item.amount!), 0n)
  return sum(payments) - sum(discounts) === BigInt(total)
}

// 支付分服务时间使用北京时间。先校验日历，避免 Date.parse 把 2 月 30 日进位到 3 月。
function scoreTime(value: string) {
  if (!/^\d{8}(?:\d{6})?$/.test(value)) return NaN
  const digits = value.padEnd(14, '0')
  const iso = digits.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1-$2-$3T$4:$5:$6')
  const day = Date.parse(iso + 'Z')
  return Number.isFinite(day) && new Date(day).toISOString().startsWith(iso)
    ? day - 8 * 3600000
    : NaN
}

function validRange(
  range: PayScoreOrderTimeRangeInfo,
  allowAccept: boolean,
  action: 'create' | 'complete' | 'response',
) {
  const { start_time: start, end_time: end } = range
  const accept = start === 'OnAccept'
  if ((!start && range.start_time_remark) || (!end && range.end_time_remark)) return false
  if (accept && !allowAccept) return false
  if (start && !accept && !Number.isFinite(scoreTime(start))) return false
  if (end && !Number.isFinite(scoreTime(end))) return false
  if (start && end) {
    if (
      accept
        ? end.length !== 14
        : start.length !== end.length || (end.length === 8 ? end < start : end <= start)
    )
      return false
  }
  if (action === 'response') return true
  if (!start && !end) return false
  const now = Date.now()
  if (action === 'create') {
    if (accept) return !end || scoreTime(end) > now
    if (!start)
      return scoreTime(end!) >= now || (end!.length === 8 && scoreTime(end!) + 86400000 > now)
    const begins = scoreTime(start)
    return start.length === 8 ? begins + 86400000 > now : begins > now
  }
  if (start && !accept && scoreTime(start) > now) return false
  return (
    !end ||
    (end.length === 8 ? scoreTime(end) <= now : scoreTime(end) < Math.floor(now / 1000) * 1000)
  )
}

const serviceId = /^\d{32}$/
export function validatePayScore(operation: string, model: string, values: Fields) {
  const partner = model.startsWith('Partner')
  const create = model.endsWith('CreateParams')
  function check(path: string, ok: boolean) {
    if (!ok) throw new RequestValidationError(operation, path, 'invalid_combination')
  }
  if (typeof values.service_id === 'string') check('service_id', serviceId.test(values.service_id))
  if (typeof values.out_order_no === 'string' && !partner)
    check('out_order_no', !values.out_order_no.includes('*'))
  if (typeof values.query_id === 'string') check('query_id', !/[\s\p{Cc}]/u.test(values.query_id))
  if (typeof values.attach === 'string')
    check('attach', /^(?:[\w.!~*'()+-]|%[0-9a-fA-F]{2})*$/.test(values.attach))
  const range = values.time_range as PayScoreOrderTimeRangeInfo | undefined
  if (range)
    check('time_range', validRange(range, create || partner, create ? 'create' : 'complete'))
  if (typeof values.complete_time === 'string') {
    const completed = Date.parse(values.complete_time)
    check(
      'complete_time',
      completed <= Date.now() && (!range?.end_time || completed >= scoreTime(range.end_time)),
    )
  }
  if (model.endsWith('SyncParams')) {
    const paid = scoreTime((values.detail as { paid_time: string }).paid_time)
    check('detail.paid_time', paid <= Date.now() + 60000)
  }
  check(
    values.total_amount === undefined ? 'post_payments' : 'total_amount',
    validCharges(values, true),
  )
}

function validPromotions(row: PayScoreOrderPaymentDetailInfo) {
  let discounts = 0
  for (const promo of row.promotion_detail ?? []) {
    discounts += promo.amount
    if (row.amount !== undefined && discounts > row.amount) return false
    const contributors = [
      promo.wechatpay_contribute,
      promo.merchant_contribute,
      promo.other_contribute,
    ].filter((x) => x !== undefined && x > 0)
    if (contributors.length > 1 || (contributors[0] ?? 0) > promo.amount) return false
    if (
      (promo.goods_detail ?? []).reduce((n, item) => n + (item.discount_amount ?? 0), 0) >
      promo.amount
    )
      return false
  }
  return true
}

function validCollection(
  model: string,
  state: unknown,
  description: unknown,
  total: number | undefined,
  collection: PayScoreOrderCollectionInfo,
) {
  const paid = collection.state === 'USER_PAID'
  if (paid ? state !== 'DONE' : state !== 'DOING' || description === 'USER_CONFIRM') return false
  const {
    total_amount: amount,
    paying_amount: pending,
    paid_amount: received,
    details = [],
  } = collection
  if (
    total === 0 ||
    amount === 0 ||
    (total !== undefined && amount !== undefined && total !== amount)
  )
    return false
  const expected = total ?? amount
  const remaining = paid ? pending : received
  const active = paid ? received : pending
  if (
    (remaining !== undefined && remaining !== 0) ||
    (expected !== undefined && active !== undefined && active !== expected)
  )
    return false
  let sum = 0
  let complete = details.length > 0
  const seen = new Set<number>()
  for (const row of details) {
    if (
      row.paid_time !== undefined &&
      (row.paid_time.length !== 14 || !Number.isFinite(scoreTime(row.paid_time)))
    )
      return false
    if (
      row.transaction_id !== undefined &&
      (!paid || row.paid_type === 'MCH' || /[\s/\\\p{Cc}]/u.test(row.transaction_id))
    )
      return false
    if (row.amount === undefined) complete = false
    else sum += row.amount
    // 同步回包不定义优惠明细或序号，保留未来的扩展属性。
    if (model === 'PayScoreOrderSynced') continue
    if (row.seq !== undefined) {
      if (row.seq === 0 || seen.has(row.seq)) return false
      seen.add(row.seq)
    }
    if (!validPromotions(row)) return false
  }
  return expected === undefined || (complete ? sum === expected : sum <= expected)
}

export function validPayScore(model: string, data: Fields) {
  if (!serviceId.test(data.service_id as string)) return false
  if (!model.startsWith('Partner') && (data.out_order_no as string).includes('*')) return false
  if (model === 'PayScoreOrderCanceled') return true
  if (model.endsWith('Created') && data.package !== undefined && !validScorePackage(data.package))
    return false
  if (data.state_description !== undefined && data.state !== 'DOING') return false
  if (!validCharges(data, false)) return false
  const range = data.time_range as PayScoreOrderTimeRangeInfo | undefined
  if (range && !validRange(range, true, 'response')) return false
  const total = data.total_amount as number | undefined
  const risk = data.risk_fund as PayScoreOrderRiskInfo | undefined
  if (risk && risk.name !== 'ESTIMATE_ORDER_COST' && total !== undefined && total > risk.amount)
    return false
  const collection = data.collection as PayScoreOrderCollectionInfo | undefined
  if (collection && (model.endsWith('Created') || model.endsWith('Completed'))) return false
  if (collection && !validCollection(model, data.state, data.state_description, total, collection))
    return false
  if (data.sub_openid !== undefined && !data.sub_appid) return false
  if (data.openid !== undefined && data.sub_appid !== undefined) return false
  return true
}

export function matchesPayScore(model: string, value: Fields, params: Fields, merchant: Merchant) {
  // 支付分服务商的回包使用 mchid、appid 表示服务商主体，不使用 sp_mchid、sp_appid。
  const { sub_mchid, sub_appid, ...account } = value
  if (!matchesIdentity('merchant', account, merchant.mchId, undefined, merchant.appId)) return false
  if (merchant.role === 'merchant') {
    if (sub_mchid !== undefined || sub_appid !== undefined || value.sub_openid !== undefined)
      return false
  } else {
    if (sub_mchid !== undefined && sub_mchid !== params.sub_mchid) return false
    if (model.endsWith('Created') && sub_appid !== undefined && sub_appid !== params.sub_appid)
      return false
  }
  if (params.out_order_no !== undefined && params.out_order_no !== value.out_order_no) return false
  if (params.service_id !== undefined && params.service_id !== value.service_id) return false
  if (
    params.total_amount !== undefined &&
    value.total_amount !== undefined &&
    value.total_amount !== params.total_amount
  )
    return false
  if (model.endsWith('Created')) {
    const expected = params.risk_fund as PayScoreOrderRiskInfo
    const actual = value.risk_fund as PayScoreOrderRiskInfo | undefined
    if (actual && (actual.amount !== expected.amount || actual.name !== expected.name)) return false
    if (value.service_introduction !== params.service_introduction) return false
    if (value.notify_url !== undefined && value.notify_url !== params.notify_url) return false
    if (value.attach !== undefined && value.attach !== params.attach) return false
  }
  return true
}
