import { validH5Url, validShortUrl } from './short-url.js'
import { validNativeCodeUrl, validPrepayId } from '../resources/formats.js'
import { validPapaySerial, validPapayTime, validTerminationMode } from './papay-formats.js'
import type { Fields } from './xml.js'
import type { PapayOperation } from './papay-fields.js'

type ContractState =
  | {
      contract_state: '0' | '9'
      contract_terminated_time?: never
      contract_termination_mode?: never
      contract_termination_remark?: never
    }
  | {
      contract_state: '1'
      contract_terminated_time?: string
      contract_termination_mode?: '1' | '2' | '3' | '4' | '5' | '7'
      contract_termination_remark?: string
    }

// 防止直接把签约订单的 prepay_id 交给按普通统一下单算法签名的 payment。
declare const contractOrderId: unique symbol
export type OrdinaryPrepayId = string & { readonly [contractOrderId]?: never }
type ContractPrepayId = string & { readonly [contractOrderId]: true }

export type PapayResult<N> = N extends PapayOperation
  ? N extends 'papay.h5EntrustWeb'
    ? unknown
    : { appid: string; mch_id: string } & (N extends 'papay.queryContract'
        ? ContractState
        : N extends 'papay.deleteContract'
          ? unknown
          : { nonce_str: string }) &
        (N extends 'pay.contractOrder'
          ? { contract_result_code: 'SUCCESS' | 'FAIL'; prepay_id: ContractPrepayId }
          : unknown)
  : unknown

export function validPreEntrust(data: Fields) {
  const { miniprogram_username: user, miniprogram_path: path } = data
  return (
    data.pre_entrustweb_id!.length <= 128 &&
    ((user === undefined && path === undefined) ||
      (!!user?.trim() && user.length <= 32 && path !== undefined && path.length <= 256))
  )
}

// H5 响应示例没有签名。只交付微信支付的 HTTPS 链接，不允许转向任意站点。
export function validPapayRedirect({ redirect_url: url }: Fields) {
  return (
    !!url &&
    url.length <= 256 &&
    /^https:\/\/payapp\.weixin\.qq\.com(?:[/?]|$)/.test(url) &&
    !/[\\\s#]/.test(url) &&
    URL.canParse(url)
  )
}

export function validContractOrder(data: Fields, sent: Fields) {
  if (
    !validPrepayId(data.prepay_id) ||
    (data.contract_result_code !== 'SUCCESS' && data.contract_result_code !== 'FAIL') ||
    (data.trade_type === 'NATIVE' &&
      !validNativeCodeUrl(data.code_url) &&
      !validShortUrl({ short_url: data.code_url ?? '' })) ||
    (data.trade_type === 'MWEB' && !validH5Url(data.mweb_url))
  )
    return false
  return [
    'contract_mchid',
    'contract_appid',
    'plan_id',
    'contract_code',
    'request_serial',
    'contract_display_account',
  ].every((key) => data[key] === undefined || data[key] === sent[key])
}

export function matchesContract(data: Fields, sent: Fields) {
  return (
    data.contract_id!.length <= 32 &&
    /^[0-9]{1,128}$/.test(data.plan_id!) &&
    /^[A-Za-z0-9]{1,128}$/.test(data.contract_code!) &&
    ['contract_id', 'plan_id', 'contract_code'].every(
      (key) => sent[key] === undefined || sent[key] === data[key],
    )
  )
}

export function validContract(data: Fields, sent: Fields) {
  if (
    !matchesContract(data, sent) ||
    !validPapaySerial(data.request_serial) ||
    data.openid!.length > 128 ||
    data.contract_display_account!.length > 128 ||
    !validPapayTime(data.contract_signed_time) ||
    !validPapayTime(data.contract_expired_time)
  )
    return false
  const {
    contract_state: state,
    contract_terminated_time: time,
    contract_termination_mode: mode,
    contract_termination_remark: remark,
  } = data
  if (state === '1')
    return (
      (time === undefined || validPapayTime(time)) &&
      (mode === undefined || validTerminationMode(mode)) &&
      (remark === undefined || remark.length <= 512)
    )
  return (
    (state === '0' || state === '9') &&
    time === undefined &&
    mode === undefined &&
    remark === undefined
  )
}
