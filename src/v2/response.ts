import { validAppId } from '../auth/shared.js'
import { WeChatPayError, ResponseValidationError } from '../core/errors.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'
import { validPrepayId } from '../resources/formats.js'
import { decodeBill } from './bills.js'
import { validCustomsQuery } from './indexed.js'
import { validRefundAmounts, validRefundCoupons, validRefundQuery } from './refunds.js'
import { verify, type V2SignType } from './sign.js'
import { parseXml, type Fields } from './xml.js'

/** 区分通信失败和业务失败。signed 为 false 时仅有 HTTPS 传输保护。 */
export class V2APIError extends WeChatPayError {
  constructor(
    operation: string,
    readonly stage: 'return_code' | 'result_code',
    readonly code: string,
    readonly signed: boolean,
    readonly recall?: 'Y' | 'N',
  ) {
    super(operation, stage === 'return_code' ? '微信支付 V2 通信失败' : '微信支付 V2 业务失败')
  }
}
type Routes = typeof v2Routes
type TradeResult<N> = N extends 'transactions.prepay'
  ? | { trade_type: 'JSAPI' }
    | { trade_type: 'APP' }
    | { trade_type: 'NATIVE'; code_url: string }
    | { trade_type: 'MWEB'; mweb_url: string }
  : N extends 'transactions.micropay'
    ? { trade_type: 'MICROPAY' }
    : unknown
type Success<N extends V2Operation> = { return_code: 'SUCCESS' } & Record<
  Routes[N]['required'][number],
  string
> &
  (Routes[N]['profile'] extends 'face' ? unknown : { result_code: 'SUCCESS' }) &
  (Routes[N]['response'] extends 'signed' ? { sign: string } : unknown) &
  TradeResult<N>
type ResultMap = {
  [N in V2Operation]: Routes[N]['response'] extends 'bill'
    ? Buffer
    : N extends 'redPackets.get'
      ? Success<N> & { hblist?: Fields[]; [key: string]: string | Fields[] | undefined }
      : Success<N> & Record<string, string | undefined>
}
export type V2Result<N extends V2Operation> = ResultMap[N]

export function validAmounts(data: Fields) {
  for (const [key, value] of Object.entries(data)) {
    if (
      !/^(?:(?:total|cash|settlement_total|refund|settlement_refund|cash_refund|coupon|coupon_refund)_fee(?:_\d+){0,2}|total_amount|refund_count|total_refund_count|amount)$/.test(
        key,
      )
    )
      continue
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) return false
    if (
      (key === 'total_fee' || key === 'refund_fee' || key === 'total_amount') &&
      Number(value) === 0
    )
      return false
    if (data.total_fee && key.includes('fee') && Number(value) > Number(data.total_fee))
      return false
  }
  return (
    validRefundAmounts(data, data) &&
    (!data.fee_type || data.fee_type === 'CNY') &&
    (!data.cash_fee_type || data.cash_fee_type === 'CNY')
  )
}

/** 仅用于已支付订单。券额可省略，全额抵扣时现金为零。 */
export function consistentPaymentAmounts({ total_fee, cash_fee, coupon_fee }: Fields) {
  return (
    total_fee !== undefined &&
    cash_fee !== undefined &&
    (coupon_fee === undefined || Number(total_fee) - Number(coupon_fee) === Number(cash_fee))
  )
}

function fail(operation: string, stage: 'return_code' | 'result_code', data: Fields): never {
  const code = data.err_code ?? data.error_code ?? 'FAIL'
  const recall = data.sign && (data.recall === 'Y' || data.recall === 'N') ? data.recall : undefined
  throw new V2APIError(
    operation,
    stage,
    /^[A-Z0-9_]{1,64}$/.test(code) ? code : 'FAIL',
    !!data.sign,
    recall,
  )
}

type ResponseRule = (data: Fields, sent: Fields) => boolean
const responseRules: Partial<Record<V2Operation, ResponseRule>> = {
  'transactions.prepay': (data, sent) =>
    validPrepayId(data.prepay_id) &&
    (sent.trade_type !== 'NATIVE' || !!data.code_url?.trim()) &&
    (sent.trade_type !== 'MWEB' || !!data.mweb_url?.trim()),
  'transactions.micropay': (data) =>
    data.trade_type === 'MICROPAY' && consistentPaymentAmounts(data),
  'transactions.get': (data, sent) =>
    (!sent.transaction_id || data.transaction_id === sent.transaction_id) &&
    (data.trade_state !== 'SUCCESS' ||
      (!!data.transaction_id?.trim() && consistentPaymentAmounts(data))),
  'customs.get': validCustomsQuery,
  'refunds.create': (data) => validRefundCoupons(data),
  'refunds.get': validRefundQuery,
}

export function decodeV2<N extends V2Operation>(
  name: N,
  raw: Buffer,
  sent: Fields,
  key: string,
  algorithm: V2SignType,
  digest?: string | null,
): Promise<V2Result<N>>
export async function decodeV2(
  name: V2Operation,
  raw: Buffer,
  sent: Fields,
  key: string,
  algorithm: V2SignType,
  digest: string | null = null,
) {
  const operation = 'v2.' + name
  const route = v2Routes[name]
  const invalid = () => new ResponseValidationError(operation)
  if (name === 'bills.trade' || name === 'bills.fundFlow') {
    const prefix = raw.subarray(0, 1024).toString('utf8').trimStart()
    if (!prefix.startsWith('<'))
      return decodeBill(
        name === 'bills.trade' ? 'trade' : 'fundFlow',
        raw,
        sent.tar_type === 'GZIP',
        digest,
      )
  }
  let xml
  try {
    xml = parseXml(raw, 'xml', name === 'redPackets.get')
  } catch {
    throw invalid()
  }
  const { fields: data, hblist } = xml
  if (data.sign !== undefined || (data.return_code === 'SUCCESS' && route.response === 'signed'))
    verify(operation, data, key, algorithm)
  if (data.return_code === 'FAIL') fail(operation, 'return_code', data)
  if (data.return_code !== 'SUCCESS') throw invalid()
  for (const field of ['appid', 'wxappid', 'mch_id', 'sub_mch_id']) {
    if (data[field] !== undefined && data[field] !== sent[field]) throw invalid()
  }
  // 查单和查退款时可以只指定子商户号，返回的应用属于原订单。
  if (data.sub_appid !== undefined) {
    const lookup = name === 'transactions.get' || name === 'refunds.get'
    if (
      !data.sub_mch_id ||
      !validAppId(data.sub_appid) ||
      ((!lookup || sent.sub_appid !== undefined) && data.sub_appid !== sent.sub_appid)
    )
      throw invalid()
  }
  if (data.result_code === 'FAIL') fail(operation, 'result_code', data)
  if (
    route.response === 'bill' ||
    (data.result_code !== 'SUCCESS' &&
      !(route.profile === 'face' && data.result_code === undefined))
  )
    throw invalid()
  if (route.required.some((field) => !data[field]?.trim()) || !validAmounts(data)) throw invalid()
  // 企业红包发放和查询使用各自的身份必填列，查询时不返回 appid 与 nonce_str。
  const workPacket = route.profile === 'workRedPacket' || name === 'work.redPackets.get'
  if (route.response === 'signed' && !workPacket) {
    if (
      !data.appid ||
      (!data.mch_id && route.profile !== 'face') ||
      data.sub_mch_id !== sent.sub_mch_id
    )
      throw invalid()
    if (route.profile !== 'customs' && !data.nonce_str?.trim()) throw invalid()
  }
  for (const field of [
    'transaction_id',
    'out_trade_no',
    'out_refund_no',
    'refund_id',
    'total_fee',
    'refund_fee',
    'trade_type',
    'mch_billno',
    're_openid',
    'total_amount',
    'partner_trade_no',
    'openid',
    'sub_openid',
    'amount',
    'sub_order_no',
    'sub_order_id',
  ]) {
    if (sent[field] !== undefined && data[field] !== undefined && sent[field] !== data[field])
      throw invalid()
  }
  const validate = responseRules[name]
  if (validate && !validate(data, sent)) throw invalid()
  if (hblist) {
    if (hblist.some((item) => !item.openid || !item.amount || !validAmounts(item))) throw invalid()
    return { ...data, hblist }
  }
  return data
}
