import { RequestValidationError } from '../core/errors.js'
import type { Fields } from './xml.js'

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
