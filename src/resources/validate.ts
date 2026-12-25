import { isIP } from 'node:net'
import { z } from 'zod'
import { validAppId, validMerchant } from '../auth/shared.js'
import type { FieldRule } from '../core/operation.js'
import { paymentDateTime, validPrepayId } from './formats.js'
import { rules } from '../generated/rules.js'
import type { RefundRequestAmount } from '../generated/models.js'
import { RequestValidationError } from '../core/errors.js'
import { checkInput, isRecord, notificationURL } from './input.js'

function fieldType(rule: FieldRule, open: boolean): z.ZodType {
  switch (rule.kind) {
    case 'enum':
      return z.custom<string>((x) => typeof x === 'string' && rule.values.includes(x))
    case 'array':
      return z.array(fieldType(rule.item, open)).min(open ? 0 : 1)
    case 'model':
      return schema(rule.name)
    case 'prepayId':
      return z.string().refine(validPrepayId)
    case 'mchId':
      return z.string().refine(validMerchant)
    case 'appId':
      return z.string().refine(validAppId)
    case 'boolean':
      return z.boolean()
    case 'positive':
    case 'uint':
      return z
        .number()
        .int()
        .safe()
        .min(rule.kind === 'positive' ? 1 : 0)
    case 'orderNo':
      return z.string().regex(/^[A-Za-z0-9_|*-]{6,32}$/)
    case 'tradeNo':
      return z.string().regex(/^[A-Za-z0-9_|*-]{1,32}$/)
    case 'refundNo':
      return z.string().regex(/^[A-Za-z0-9_|*@-]{1,64}$/)
    case 'goodsId':
      return z.string().regex(/^[A-Za-z0-9_-]{1,32}$/)
    case 'ip':
      return z.string().refine((v) => isIP(v) !== 0)
    case 'dateTime':
      return z.string().max(64).refine(paymentDateTime)
    case 'url':
      return z.string().max(rule.limit).refine(notificationURL)
    case 'bytes':
      return z.string().refine((v) => Buffer.byteLength(v) <= rule.limit)
    case 'text':
    case 'string':
      return z
        .string()
        .refine(
          (v) =>
            (rule.kind === 'string' || v.trim().length > 0) &&
            (rule.limit === undefined || Array.from(v).length <= rule.limit),
        )
  }
}
const cache = new Map<string, z.ZodType>()
function schema(name: string): z.ZodType {
  const cached = cache.get(name)
  if (cached) return cached
  const def = rules[name]!
  const shape: Record<string, z.ZodType> = {}
  for (const [k, v] of Object.entries(def.fields)) {
    const field = fieldType(v, def.open)
    if (k.endsWith('?')) shape[k.slice(0, -1)] = field.optional()
    else shape[k] = field
  }
  const object = z.object(shape)
  // 响应只校验已知字段，交付原对象以保留未知字段和原始数值。
  let result: z.ZodType = def.open ? object : object.strict()
  // 互斥约束也适用于嵌套模型，例如服务商下单的 payer。
  const { oneOf, requires } = def
  if (oneOf)
    result = result.refine(
      (v) => isRecord(v) && oneOf.filter((k) => v[k] !== undefined).length === 1,
      { message: 'invalid_combination', path: [oneOf.join('|')] },
    )
  if (requires) {
    const { parent, key, required } = requires
    result = result.refine(
      (v) =>
        isRecord(v) &&
        (!isRecord(v[parent]) || v[parent][key] === undefined || v[required] !== undefined),
      { message: 'invalid_combination', path: [required] },
    )
  }
  cache.set(name, result)
  return result
}
export function validOutput(name: string, value: unknown): value is Record<string, unknown> {
  return isRecord(value) && schema(name).safeParse(value).success
}

export function validate(operation: string, model: string, input: unknown) {
  try {
    checkInput(input)
    const result = schema(model).safeParse(input)
    if (!result.success) {
      const issue = result.error.issues[0]
      const path = issue?.path.join('.') || 'params'
      throw new RequestValidationError(
        operation,
        path,
        issue?.code === 'unrecognized_keys'
          ? 'unknown_field'
          : issue?.code === 'custom' && issue.message === 'invalid_combination'
            ? 'invalid_combination'
            : 'invalid_value',
      )
    }
    const values = result.data as Record<string, unknown>
    if (values.detail && Buffer.byteLength(JSON.stringify(values.detail)) > 6144)
      throw new RequestValidationError(operation, 'detail')
    if (model === 'RefundCreateParams' || model === 'PartnerRefundCreateParams') {
      const { refund, total, from } = values.amount as RefundRequestAmount
      if (refund > total) throw new RequestValidationError(operation, 'amount.refund')
      if (
        from &&
        (new Set(from.map((x) => x.account)).size !== from.length ||
          from.reduce((n, x) => n + x.amount, 0) !== refund)
      )
        throw new RequestValidationError(operation, 'amount.from', 'invalid_combination')
    }
    return values
  } catch (error) {
    if (error instanceof RequestValidationError) throw error
    throw new RequestValidationError(operation, 'params')
  }
}
