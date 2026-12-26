import { RequestValidationError } from '../core/errors.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'
import type { Fields } from './xml.js'

// 支付中签约的调起和支付回调跟随该下单接口的固定算法。
export const contractOrderAlgorithm = v2Routes['pay.contractOrder'].algorithm

// 支付中签约和申请扣款位于 /pay，仍使用委托代扣的参数与响应约束。
export type PapayOperation = Extract<
  V2Operation,
  `papay.${string}` | 'pay.contractOrder' | 'pay.papPayApply'
>
export function isPapayOperation(name: V2Operation): name is PapayOperation {
  return name.startsWith('papay.') || name === 'pay.contractOrder' || name === 'pay.papPayApply'
}

export const entrustFields = {
  plan_id: 'planId',
  contract_code: 'contractCode',
  request_serial: 'serial',
  contract_display_account: 'displayAccount',
  notify_url: 'url',
} as const

/** 用原值签名后，公众号和 H5 在传输时各编码一次，保留回调地址自身的转义。 */
export function entrustQuery(fields: Fields) {
  return Object.keys(fields)
    .sort()
    .map((key) => key + '=' + encodeURIComponent(fields[key]!))
    .join('&')
}

/** 委托代扣仅允许 UTF-8 一至三字节字符，含回调地址与展示字段。 */
export function validatePapayText(operation: string, fields: Fields) {
  for (const [field, value] of Object.entries(fields)) {
    if (/[\u{10000}-\u{10ffff}]/u.test(value)) throw new RequestValidationError(operation, field)
  }
}
