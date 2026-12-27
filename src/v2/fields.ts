import { isIP } from 'node:net'
import { validAppId, validMerchant } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { parseJSON } from '../core/json.js'
import { paymentDateTime, validPrepayId } from '../resources/formats.js'
import { checkInput, isRecord, notificationURL } from '../resources/input.js'
import { validateItemDetail } from './item-discount.js'
import { validPapaySerial } from './papay-formats.js'
import type { Fields } from './xml.js'

export function compactDate(value: string, time: boolean) {
  if (!(time ? /^\d{14}$/ : /^\d{8}$/).test(value)) return false
  const day = value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6, 8)
  const clock = time
    ? value.slice(8, 10) + ':' + value.slice(10, 12) + ':' + value.slice(12)
    : '00:00:00'
  return paymentDateTime(day + 'T' + clock + 'Z')
}

// Node 的 isIP 接受带本地网卡名的 IPv6 地址，微信支付只接受独立的 IP。
function ip(value: string) {
  return !value.includes('%') && isIP(value) !== 0
}

function endpoint(value: string) {
  return notificationURL(value) && new URL(value).port !== '0'
}

const textRules = {
  contractPlan: (value) => /^[0-9]{1,128}$/.test(value),
  planId: (value) => /^[0-9]{1,28}$/.test(value),
  contractCode: (value) => /^[a-zA-Z0-9]{1,128}$/.test(value),
  displayAccount: (value) => value.length <= 128 && !/[\u{10000}-\u{10ffff}]/u.test(value),
  papayOrder: (value) => /^[A-Za-z0-9_|*-]{1,32}$/.test(value),
  clientIp: (value) => value.length <= 32 && ip(value),
  merchant: validMerchant,
  app: validAppId,
  date: (value) => compactDate(value, false),
  time: (value) => compactDate(value, true),
  ip,
  reportIp: (value) => value.length <= 16 && ip(value),
  papayIp: (value) => value.length <= 16 && ip(value),
  packetIp: (value) => value.length <= 15 && ip(value),
  reportUrl: (value) => value.length <= 127 && endpoint(value),
  url: (value) => value.length <= 256 && endpoint(value),
  order: (value) => /^[A-Za-z0-9_|*@-]{1,32}$/.test(value),
  purchaseOrder: (value) => /^[A-Za-z0-9_|*-]{6,32}$/.test(value),
  refund: (value) => /^[A-Za-z0-9_|*@-]{1,64}$/.test(value),
  auth: (value) => /^1[0-5]\d{16}$/.test(value),
  bill: (value) => /^[A-Za-z0-9]{1,28}$/.test(value),
  prepay: validPrepayId,
  scoreService: (value) => /^\d{32}$/.test(value),
  scoreOrder: (value) => /^[A-Za-z0-9_|*-]{1,32}$/.test(value),
  pluginRequest: (value) => /^[A-Za-z0-9_|*-]{1,64}$/.test(value),
  urlRequest: (value) => /^[A-Za-z0-9]{1,128}$/.test(value),
  sendTime: (value) => value.length <= 32 && paymentDateTime(value),
  wapUrl: (value) => /^https?:\/\/[^/?#\s]+/i.test(value) && URL.canParse(value),
} satisfies Record<string, (value: string) => boolean>

// 除下列规则外，数字表示文本长度上限，数组表示枚举值。字段名末尾的问号表示可选。
type Values = {
  serial: number | string
  positiveInt32: number
  amount: number
  uint: number
  one: 1
  json: string | Record<string, unknown>
  scene: string | V2PaymentScene
  orderDetail: string | Record<string, unknown>
  micropayDetail: string | Record<string, unknown>
  h5: string | V2H5Scene
  trades: readonly V2ReportTrade[]
}
/** 结构化输入按实际序列化的 JSON 验证，类型与业务校验由同一条规则给出。 */
export interface JsonField<T = unknown> {
  maxBytes: number
  validate(operation: string, field: string, value: unknown, mchId?: string): asserts value is T
}
type Rule =
  number | readonly string[] | keyof Values | keyof typeof textRules | 'errMsg' | JsonField
export type Shape = Record<string, Rule>
type Value<R> = R extends readonly string[]
  ? R[number]
  : R extends keyof Values
    ? Values[R]
    : R extends JsonField<infer T>
      ? T
      : string
export type Input<S extends Shape> = {
  [K in keyof S as K extends `${string}?` ? never : K]: Value<S[K]>
} & {
  [K in keyof S as K extends `${infer Key}?` ? Key : never]?: Value<S[K]>
}

const reportTrade = {
  out_trade_no: 'order',
  begin_time: 'time',
  end_time: 'time',
  // 微信交易保障协议中的取消状态拼写为 CANCLE。
  state: ['OK', 'FAIL', 'CANCLE'],
  'err_msg?': 'errMsg',
} as const
export type V2ReportTrade = Input<typeof reportTrade>

const h5Info = {
  Wap: { type: ['Wap'], wap_url: 'wapUrl', wap_name: 256 },
  IOS: { type: ['IOS'], app_name: 256, bundle_id: 256 },
  Android: { type: ['Android'], app_name: 256, package_name: 256 },
} as const
const storeInfo = { id: 32, 'name?': 64, 'area_code?': 6, 'address?': 128 } as const
/** 线下门店信息。传入 store_info 时必须提供门店 ID。 */
export type V2StoreInfo = Input<typeof storeInfo>
/** 商户可上报自定义场景，标准 store_info 按文档校验。 */
export type V2PaymentScene = { store_info?: V2StoreInfo; [key: string]: unknown }
export type V2H5Scene = {
  h5_info: { [K in keyof typeof h5Info]: Input<(typeof h5Info)[K]> }[keyof typeof h5Info]
  store_info?: V2StoreInfo
}

function validateTrades(operation: string, field: string, value: unknown) {
  if (!Array.isArray(value) || !value.length) throw new RequestValidationError(operation, field)
  for (const [index, item] of value.entries()) {
    const path = field + '.' + index
    const trade = validateFields(operation, reportTrade, item, path)
    if (trade.end_time! < trade.begin_time!)
      throw new RequestValidationError(operation, path + '.end_time', 'invalid_combination')
  }
}

function validateH5(operation: string, field: string, scene: Record<string, unknown>) {
  const path = field + '.h5_info'
  const info = scene.h5_info
  if (!isRecord(info)) throw new RequestValidationError(operation, path)
  const type = info.type
  if (type !== 'Wap' && type !== 'IOS' && type !== 'Android')
    throw new RequestValidationError(operation, path + '.type')
  validateFields(operation, h5Info[type], info, path)
}

const jsonLimits = {
  json: 6144,
  orderDetail: 6144,
  micropayDetail: 6000,
  scene: 256,
  h5: 256,
  trades: 1024,
}

// 按实际发送的 UTF-8 文本计长并校验内容，保留调用方 JSON 文本的空白与键顺序。
function jsonText(
  operation: string,
  field: string,
  rule: keyof typeof jsonLimits | JsonField,
  value: unknown,
  versioned: boolean,
  mchId?: string,
) {
  if (typeof rule === 'object' && typeof value === 'string')
    throw new RequestValidationError(operation, field)
  if (rule === 'trades' && !Array.isArray(value)) throw new RequestValidationError(operation, field)
  const text =
    typeof value === 'string'
      ? value
      : JSON.stringify(value, (_, item) => {
          if (typeof item === 'symbol' || (typeof item === 'number' && !Number.isFinite(item)))
            throw new RequestValidationError(operation, field)
          return item
        })
  const goods = rule === 'orderDetail' || rule === 'micropayDetail'
  const limit =
    typeof rule === 'object' ? rule.maxBytes : goods && versioned ? 6000 : jsonLimits[rule]
  if (!text || !text.isWellFormed() || Buffer.byteLength(text) > limit)
    throw new RequestValidationError(operation, field)
  const parsed: unknown = goods ? parseJSON(text).value : JSON.parse(text)
  checkInput(parsed)
  if (typeof rule === 'object') {
    const validator: JsonField = rule
    validator.validate(operation, field, parsed, mchId)
  } else if (goods) validateItemDetail(operation, parsed, versioned)
  else if (rule === 'trades') validateTrades(operation, field, parsed)
  else {
    if (!isRecord(parsed)) throw new RequestValidationError(operation, field)
    if (rule === 'h5') validateH5(operation, field, parsed)
    if ((rule === 'scene' || rule === 'h5') && parsed.store_info !== undefined)
      validateFields(operation, storeInfo, parsed.store_info, field + '.store_info')
  }
  return text
}

function validScalar(value: unknown, rule: Exclude<Rule, keyof typeof jsonLimits | JsonField>) {
  if (rule === 'serial')
    return typeof value === 'number'
      ? Number.isSafeInteger(value) && value > 0
      : typeof value === 'string' && validPapaySerial(value)
  if (rule === 'positiveInt32')
    return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647
  if (rule === 'one') return value === 1
  if (rule === 'uint' || rule === 'amount')
    return (
      typeof value === 'number' && Number.isSafeInteger(value) && value >= (rule === 'uint' ? 0 : 1)
    )
  if (typeof value !== 'string' || !value.isWellFormed()) return false
  if (rule === 'errMsg') return true
  if (!value.trim()) return false
  if (typeof rule === 'number') return Array.from(value).length <= rule
  return typeof rule === 'string' ? textRules[rule](value) : rule.includes(value)
}

export function validateFields(
  operation: string,
  rules: Shape | ((input: Record<string, unknown>) => Shape),
  input: unknown,
  parent = '',
  mchId?: string,
): Fields {
  let field = parent || 'params'
  try {
    checkInput(input)
    if (!isRecord(input)) throw new RequestValidationError(operation, field)
    const shape = typeof rules === 'function' ? rules(input) : rules
    for (const key of Object.keys(input))
      if (key.endsWith('?') || (!Object.hasOwn(shape, key) && !Object.hasOwn(shape, key + '?')))
        throw new RequestValidationError(operation, field, 'unknown_field')
    const fields: Fields = {}
    for (const [label, rule] of Object.entries(shape)) {
      const key = label.replace(/\?$/, '')
      const value = Object.hasOwn(input, key) ? input[key] : undefined
      if (value === undefined && label !== key) continue
      field = parent ? parent + '.' + key : key
      if (
        rule === 'json' ||
        rule === 'orderDetail' ||
        rule === 'micropayDetail' ||
        rule === 'scene' ||
        rule === 'h5' ||
        rule === 'trades' ||
        (typeof rule === 'object' && 'validate' in rule)
      ) {
        fields[key] = jsonText(operation, field, rule, value, input.version !== undefined, mchId)
      } else {
        if (!validScalar(value, rule)) throw new RequestValidationError(operation, field)
        fields[key] = String(value)
      }
    }
    return fields
  } catch (error) {
    if (error instanceof RequestValidationError) throw error
    throw new RequestValidationError(operation, field)
  }
}
