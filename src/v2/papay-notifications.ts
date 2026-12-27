import { validAppId } from '../auth/shared.js'
import { CallbackError } from '../core/errors.js'
import { compactDate } from './fields.js'
import { indexedRows } from './indexed.js'
import { validPapaySerial, validPapayTime, validTerminationMode } from './papay-formats.js'
import { consistentPaymentAmounts, validAmounts } from './response.js'
import type { Fields } from './xml.js'

type PapayEvent = Record<string, string | undefined> & {
  return_code: 'SUCCESS'
  mch_id: string
  contract_id: string
  sign: string
}

/** 签约、解约通知。以验签后的 openid 和协议号核对签约主体。 */
export type V2PapayContractNotification = PapayEvent & {
  result_code: 'SUCCESS'
  contract_code: string
  plan_id: string
  /** int64 的十进制原文，禁止转为 JavaScript 浮点数。 */
  request_serial: string
  openid: string
  operate_time: string
} & (
    | { change_type: 'ADD'; contract_expired_time?: string; contract_termination_mode?: never }
    | {
        change_type: 'DELETE'
        contract_expired_time?: never
        contract_termination_mode?: '1' | '2' | '3' | '4' | '5' | '7'
      }
  )

/** 扣款结果。先判断 result_code，失败通知不能作为扣款成功凭证。 */
export type V2PapayPaymentNotification = PapayEvent & {
  change_type?: never
  appid: string
  nonce_str: string
  out_trade_no: string
} & (
    | {
        result_code: 'SUCCESS'
        trade_state: 'SUCCESS'
        openid: string
        bank_type: string
        /** 原始订单金额，单位为分。 */
        total_fee: string
        cash_fee: string
        time_end: string
        transaction_id: string
      }
    | {
        result_code: 'FAIL'
        /** SYSTEMERROR 时先按原商户订单号查单。 */
        err_code?: string
        err_code_des?: string
        transaction_id?: never
        total_fee?: never
        cash_fee?: never
        trade_state?: never
      }
  )

function text(value: string | undefined, max: number) {
  return !!value?.trim() && Array.from(value).length <= max
}

function validChange(data: Fields) {
  const { change_type, contract_expired_time, contract_termination_mode } = data
  if (
    data.result_code !== 'SUCCESS' ||
    !/^[a-zA-Z0-9]{1,128}$/.test(data.contract_code ?? '') ||
    !/^[1-9]\d{0,27}$/.test(data.plan_id ?? '') ||
    !validPapaySerial(data.request_serial) ||
    !text(data.openid, 32) ||
    !validPapayTime(data.operate_time) ||
    data.out_trade_no !== undefined ||
    data.transaction_id !== undefined ||
    data.trade_state !== undefined ||
    data.trade_type !== undefined ||
    data.total_fee !== undefined
  )
    return false
  if (change_type === 'ADD')
    return (
      contract_termination_mode === undefined &&
      (contract_expired_time === undefined || validPapayTime(contract_expired_time))
    )
  return (
    change_type === 'DELETE' &&
    contract_expired_time === undefined &&
    (contract_termination_mode === undefined || validTerminationMode(contract_termination_mode))
  )
}

function validCoupons(data: Fields) {
  if (data.coupon_count === undefined)
    return !Object.keys(data).some((k) => /^coupon_(?:id|fee)_\d+$/.test(k))
  const rows = indexedRows(data, data.coupon_count, ['coupon_id', 'coupon_fee'])
  if (!rows) return false
  let total = 0
  for (const row of rows.values()) {
    if (!text(row.coupon_id, 20) || !row.coupon_fee) return false
    total += Number(row.coupon_fee)
  }
  return total === Number(data.coupon_fee ?? 0)
}

function validCharge(data: Fields) {
  if (
    !text(data.nonce_str, 32) ||
    !/^[A-Za-z0-9_|*@-]{1,32}$/.test(data.out_trade_no ?? '') ||
    (data.trade_type !== undefined && data.trade_type !== 'PAP') ||
    data.change_type !== undefined ||
    data.contract_code !== undefined ||
    data.request_serial !== undefined
  )
    return false
  if (data.result_code === 'FAIL') {
    // 失败通知没有入账凭据。错误码按接口字段表可省略。
    return (
      data.trade_state === undefined &&
      data.transaction_id === undefined &&
      data.total_fee === undefined &&
      data.cash_fee === undefined &&
      data.time_end === undefined &&
      (data.err_code === undefined || /^[A-Z0-9_]{1,32}$/.test(data.err_code)) &&
      (data.err_code_des === undefined || text(data.err_code_des, 128))
    )
  }
  return (
    data.result_code === 'SUCCESS' &&
    data.trade_state === 'SUCCESS' &&
    !data.err_code &&
    text(data.openid, 128) &&
    text(data.bank_type, 32) &&
    text(data.transaction_id, 32) &&
    compactDate(data.time_end ?? '', true) &&
    validAmounts(data) &&
    consistentPaymentAmounts(data) &&
    validCoupons(data)
  )
}

export function parsePapayNotification(
  scenario: 'papay_contract' | 'papay_payment',
  data: Fields,
  appId: string,
  mchId: string,
  subMchId?: string,
  subAppId?: string,
) {
  // 签约通知本身不要求 appid 和 nonce_str。出现 appid 时仍须核对。
  if (
    data.return_code !== 'SUCCESS' ||
    data.mch_id !== mchId ||
    !text(data.contract_id, 32) ||
    data.req_info !== undefined ||
    data.sub_mch_id !== subMchId ||
    (data.sub_appid !== undefined && (!subMchId || !validAppId(data.sub_appid))) ||
    (subAppId !== undefined && data.sub_appid !== subAppId) ||
    ((scenario === 'papay_payment' || data.appid !== undefined) && data.appid !== appId) ||
    !(scenario === 'papay_contract' ? validChange(data) : validCharge(data))
  )
    throw new CallbackError('RESOURCE', 'v2.notifications.parse')
  return data as V2PapayContractNotification | V2PapayPaymentNotification
}
