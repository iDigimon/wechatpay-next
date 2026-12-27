import { validAppId } from '../auth/shared.js'
import { WeChatPayError, ResponseValidationError } from '../core/errors.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'
import { compactDate } from './fields.js'
import type { EntityOperation } from './operations.js'
import { validPaymentDiscounts } from './item-discount.js'
import { validNativeCodeUrl, validPrepayId } from '../resources/formats.js'
import { bankTransferResponses, type BankTransferResult } from './bank-transfers.js'
import { validMiniRedPacket } from './mini-red-packet.js'
import { decodeBill } from './bills.js'
import { validCustomsQuery } from './indexed.js'
import { isPapayOperation } from './papay-fields.js'
import {
  validPreEntrust,
  validPapayRedirect,
  validContractOrder,
  validContract,
  matchesContract,
  type PapayResult,
} from './papay-result.js'
import { validRefundAmounts, validRefundCoupons, validRefundQuery } from './refunds.js'
import {
  validSharingAmounts,
  validSharingOrder,
  validSharingReceipt,
  validSharingReceiver,
  validSharingReturn,
  type SharingResult,
} from './sharing-result.js'
import { validH5Url, validShortUrl } from './short-url.js'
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
type TradeResult<N> = N extends 'pay.unifiedOrder' | 'pay.contractOrder'
  ? | { trade_type: 'JSAPI' }
    | { trade_type: 'APP' }
    | { trade_type: 'NATIVE'; code_url: string }
    | { trade_type: 'MWEB'; mweb_url: string }
  : N extends 'pay.microPay'
    ? { trade_type: 'MICROPAY' }
    : unknown
type Success<N extends V2Operation> = { return_code: 'SUCCESS' } & Record<
  Routes[N]['required'][number],
  string
> &
  (Routes[N]['profile'] extends 'face'
    ? unknown
    : Routes[N] extends { singleCode: true }
      ? { result_code?: 'SUCCESS' }
      : { result_code: 'SUCCESS' }) &
  (Routes[N]['response'] extends 'signed' ? { sign: string } : unknown) &
  BankTransferResult<N> &
  PapayResult<N> &
  SharingResult<N> &
  TradeResult<N>
type ResultMap = {
  [N in V2Operation]: Routes[N]['response'] extends 'bill'
    ? Buffer
    : N extends 'mmpaymkttransfers.getHbInfo'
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
export function consistentPaymentAmounts(data: Fields) {
  const { total_fee, cash_fee, coupon_fee } = data
  return (
    total_fee !== undefined &&
    cash_fee !== undefined &&
    (coupon_fee === undefined || Number(total_fee) - Number(coupon_fee) === Number(cash_fee)) &&
    validPaymentDiscounts(data, Number(total_fee) - Number(cash_fee))
  )
}

function fail(operation: string, stage: 'return_code' | 'result_code', data: Fields): never {
  const code =
    data.err_code ??
    data.error_code ??
    (operation === 'v2.papay.h5EntrustWeb' ? data.result_msg : undefined) ??
    'FAIL'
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
  ...bankTransferResponses,
  'mmpaymkttransfers.sendMiniProgramHb': validMiniRedPacket,
  'pay.unifiedOrder': (data, sent) =>
    validPrepayId(data.prepay_id) &&
    (sent.trade_type !== 'NATIVE' || validNativeCodeUrl(data.code_url)) &&
    (sent.trade_type !== 'MWEB' || validH5Url(data.mweb_url)),
  'pay.microPay': (data) => data.trade_type === 'MICROPAY' && consistentPaymentAmounts(data),
  'pay.orderQuery': (data, sent) =>
    (!sent.transaction_id || data.transaction_id === sent.transaction_id) &&
    (data.trade_state !== 'SUCCESS' ||
      (!!data.transaction_id?.trim() && consistentPaymentAmounts(data))),
  'cgiBin.mch.customs.customDeclareQuery': validCustomsQuery,
  'secapi.pay.refund': (data) => validRefundCoupons(data),
  'pay.refundQuery': validRefundQuery,
  'tools.shortUrl': validShortUrl,
  'papay.preEntrustWeb': validPreEntrust,
  'papay.h5EntrustWeb': validPapayRedirect,
  'pay.contractOrder': validContractOrder,
  'papay.queryContract': validContract,
  'papay.deleteContract': matchesContract,
  'secapi.pay.profitSharing': validSharingOrder,
  'secapi.pay.multiProfitSharing': validSharingOrder,
  'pay.profitSharingQuery': validSharingOrder,
  'pay.profitSharingAddReceiver': validSharingReceiver,
  'pay.profitSharingRemoveReceiver': validSharingReceiver,
  'secapi.pay.profitSharingFinish': validSharingReceipt,
  'pay.profitSharingOrderAmountQuery': validSharingAmounts,
  'secapi.pay.profitSharingReturn': validSharingReturn,
  'pay.profitSharingReturnQuery': validSharingReturn,
}

export function decodeV2<N extends V2Operation>(
  name: N,
  raw: Buffer,
  sent: Fields,
  key: string,
  algorithm: V2SignType,
  digest?: string | null,
  operation?: string,
  entity?: EntityOperation,
): Promise<V2Result<N>>
export async function decodeV2(
  name: V2Operation,
  raw: Buffer,
  sent: Fields,
  key: string,
  algorithm: V2SignType,
  digest: string | null = null,
  operation = 'v2.' + name,
  entity?: EntityOperation,
) {
  const route = v2Routes[name]
  const invalid = () => new ResponseValidationError(operation)
  if (name === 'pay.downloadBill' || name === 'pay.downloadFundFlow') {
    const prefix = raw.subarray(0, 1024).toString('utf8').trimStart()
    if (!prefix.startsWith('<'))
      return decodeBill(
        name === 'pay.downloadBill' ? 'trade' : 'fundFlow',
        raw,
        sent.tar_type === 'GZIP',
        digest,
      )
  }
  let xml
  try {
    xml = parseXml(raw, 'xml', name === 'mmpaymkttransfers.getHbInfo')
  } catch {
    throw invalid()
  }
  const { fields: data, hblist } = xml
  // 查约失败和 H5 等允许无签名回包，但声称使用签名算法时必须同时提供有效签名。
  const unsignedFailure = name === 'papay.queryContract' && data.result_code === 'FAIL'
  if (
    data.sign !== undefined ||
    data.sign_type !== undefined ||
    (data.return_code === 'SUCCESS' && route.response === 'signed' && !unsignedFailure)
  )
    verify(operation, data, key, algorithm)
  if (data.return_code === 'FAIL') fail(operation, 'return_code', data)
  if (data.return_code !== 'SUCCESS') throw invalid()
  for (const field of ['appid', 'wxappid', 'mch_id', 'sub_mch_id', 'brand_mch_id', 'msgappid']) {
    if (data[field] !== undefined && data[field] !== sent[field]) throw invalid()
  }
  // 查单和查退款时可以只指定子商户号，返回的应用属于原订单。
  if (data.sub_appid !== undefined) {
    const lookup = name === 'pay.orderQuery' || name === 'pay.refundQuery'
    if (
      !data.sub_mch_id ||
      !validAppId(data.sub_appid) ||
      ((!lookup || sent.sub_appid !== undefined) && data.sub_appid !== sent.sub_appid)
    )
      throw invalid()
  }
  if (
    entity &&
    data.sub_openid !== undefined &&
    (!data.sub_appid || !data.sub_openid.trim() || data.sub_openid.length > 128)
  )
    throw invalid()
  if (data.result_code === 'FAIL') fail(operation, 'result_code', data)
  // 待分账金额与回退接口仅用 return_code 表达请求结果。回退资金状态另看 result。
  const singleCode = 'singleCode' in route && route.singleCode
  if (
    route.response === 'bill' ||
    (singleCode && data.error_code) ||
    (data.result_code !== 'SUCCESS' &&
      !((singleCode || route.profile === 'face') && data.result_code === undefined))
  )
    throw invalid()
  const missing = route.required.some((field) => {
    // 取钥响应中 return_msg 必须存在，成功时可为空。其余必填字段均应有值。
    if (name === 'risk.getPublicKey' && field === 'return_msg') return !Object.hasOwn(data, field)
    return !data[field]?.trim()
  })
  if (missing || !validAmounts(data)) throw invalid()
  // 企业红包发放和查询使用各自的身份必填列，查询时不返回 appid 与 nonce_str。
  const workPacket =
    route.profile === 'workRedPacket' || name === 'mmpaymkttransfers.queryWorkWxRedPack'
  if (route.response === 'signed' && !workPacket) {
    if (
      (!data.appid && route.profile !== 'merchantOnly') ||
      (!data.mch_id && route.profile !== 'face') ||
      data.sub_mch_id !== sent.sub_mch_id
    )
      throw invalid()
    if (route.profile !== 'customs' && route.profile !== 'papayContract' && !data.nonce_str?.trim())
      throw invalid()
  }
  if (
    (isPapayOperation(name) || entity?.name.startsWith('papay.')) &&
    data.nonce_str !== undefined &&
    data.nonce_str.length > 32
  )
    throw invalid()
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
    'contract_id',
    'contract_mchid',
    'contract_appid',
    'plan_id',
    'contract_code',
    'request_serial',
    'contract_display_account',
  ]) {
    if (sent[field] !== undefined && data[field] !== undefined && sent[field] !== data[field])
      throw invalid()
  }
  if (entity?.policy?.subMerchant === 'choice' && sent.brand_mch_id !== data.brand_mch_id)
    throw invalid()
  if (
    entity?.name === 'papay.orderQuery' &&
    data.trade_state === 'SUCCESS' &&
    (!['JSAPI', 'APP', 'NATIVE', 'MWEB', 'PAP'].includes(data.trade_type ?? '') ||
      !data.bank_type?.trim() ||
      !data.trade_state_desc?.trim() ||
      !compactDate(data.time_end ?? '', true) ||
      (entity.role === 'partner' && !data.openid?.trim()))
  )
    throw invalid()
  if ((entity?.name === 'papay.refund' || entity?.name === 'papay.refundQuery') && !data.cash_fee)
    throw invalid()
  const validate = responseRules[name]
  if (validate && !validate(data, sent)) throw invalid()
  if (hblist) {
    if (hblist.some((item) => !item.openid || !item.amount || !validAmounts(item))) throw invalid()
    return { ...data, hblist }
  }
  return data
}
