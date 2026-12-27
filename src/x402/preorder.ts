import { RequestValidationError } from '../core/errors.js'
import { x402Route as route } from '../generated/x402.js'
import { validNativeCodeUrl, validPrepayId } from '../resources/formats.js'
import { hasOnlyDataFields } from '../resources/input.js'

/** 已通过普通微信支付下单的商品。支付信息须来自商户后台保存的原单。 */
export interface X402PayItem {
  /** SkillHub 产品标识。 */
  product_id: string
  pay_data: {
    /** JSAPI、小程序与 APP 用 prepay_id，Native 用 code_url，H5 用 h5_url。 */
    type: (typeof route.payDataTypes)[number]
    /** 填入原下单应答原值，最长 64 个字符，不截断、不二次编码。 */
    value: string
  }
}

/** AI 支付 x402 预下单请求。 */
export interface X402PreorderParams {
  payment_required: {
    /** Skill 定义中的 name 和版本。 */
    skill_info: { skill_id: string; skill_version: string }
    pay_type: typeof route.payType
    pay_mode: typeof route.payMode
    /** 用户授权及支付凭证的截止时间，Unix 秒级字符串，须在未来 15 分钟内。 */
    expires_at: string
    /** 至少一项。 */
    pay_items: readonly X402PayItem[]
  }
}

function fields(input: unknown, path: string, names: string[]) {
  if (!input || typeof input !== 'object') throw new RequestValidationError(route.id, path)
  if (!hasOnlyDataFields(input, names))
    throw new RequestValidationError(route.id, path, 'unknown_field')
  for (const name of names)
    if (!Object.hasOwn(input, name)) throw new RequestValidationError(route.id, path + '.' + name)
}

function text(value: string, path: string) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    [...value].length > route.maxLength ||
    !value.isWellFormed() ||
    /[\p{Cc}]/u.test(value)
  )
    throw new RequestValidationError(route.id, path)
  return value
}

function originalValue({ type, value }: X402PayItem['pay_data']) {
  if (!validPrepayId(value) || /[\\#]/.test(value)) return false
  if (type === 'prepay_id') return !value.includes('://')
  if (type === 'code_url') return validNativeCodeUrl(value)
  if (!/^https:\/\/[^/?#@]+\//.test(value) || !URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password && url.port !== '0'
}

function payItems(items: readonly X402PayItem[]) {
  const path = 'payment_required.pay_items'
  if (!Array.isArray(items) || !items.length || Reflect.ownKeys(items).length !== items.length + 1)
    throw new RequestValidationError(route.id, path)
  const result: X402PayItem[] = []
  for (let i = 0; i < items.length; i++) {
    const item: X402PayItem = Object.getOwnPropertyDescriptor(items, i)?.value
    const key = `${path}[${i}]`
    fields(item, key, ['product_id', 'pay_data'])
    const product_id = text(item.product_id, key + '.product_id')
    fields(item.pay_data, key + '.pay_data', ['type', 'value'])
    const { type, value } = item.pay_data
    if (!route.payDataTypes.includes(type))
      throw new RequestValidationError(route.id, key + '.pay_data.type')
    if (!originalValue({ type, value }))
      throw new RequestValidationError(route.id, key + '.pay_data.value')
    result.push({ product_id, pay_data: { type, value } })
  }
  return result
}

// 重建白名单字段，避免读取访问器或在签名后再次序列化调用方对象。
export function preorderBody(input: X402PreorderParams, now: number) {
  const path = 'payment_required'
  fields(input, 'params', [path])
  const required = input.payment_required
  fields(required, path, ['skill_info', 'pay_type', 'pay_mode', 'expires_at', 'pay_items'])
  const { skill_info, pay_type, pay_mode, expires_at } = required
  fields(skill_info, path + '.skill_info', ['skill_id', 'skill_version'])
  const skill_id = text(skill_info.skill_id, path + '.skill_info.skill_id')
  const skill_version = text(skill_info.skill_version, path + '.skill_info.skill_version')
  if (pay_type !== route.payType) throw new RequestValidationError(route.id, path + '.pay_type')
  if (pay_mode !== route.payMode) throw new RequestValidationError(route.id, path + '.pay_mode')
  if (
    typeof expires_at !== 'string' ||
    !/^[1-9]\d*$/.test(expires_at) ||
    Number(expires_at) <= now ||
    Number(expires_at) > now + route.ttlSeconds
  )
    throw new RequestValidationError(route.id, path + '.expires_at')
  const pay_items = payItems(required.pay_items)
  const payment_required = {
    skill_info: { skill_id, skill_version },
    pay_type,
    pay_mode,
    expires_at,
    pay_items,
  }
  return { body: Buffer.from(JSON.stringify({ payment_required })), expires: Number(expires_at) }
}
