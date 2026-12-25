import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
} from '../core/errors.js'
import { parseJSON } from '../core/json.js'
import { isRecord, validOutput } from '../resources/validate.js'
import type { Operation } from '../core/operation.js'
import type { Merchant } from '../auth/merchant.js'
import type { TrustStore } from '../auth/platform.js'
import type { Deadline } from '../core/deadline.js'

const limit = 2 * 1024 * 1024
export function discard(response: Response) {
  void response.body?.cancel().catch(() => {})
}
async function readBody(id: string, response: Response, d: Deadline) {
  const length = response.headers.get('content-length')
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > limit)) {
    discard(response)
    throw new ResponseValidationError(id)
  }
  const reader = response.body?.getReader()
  if (!reader) return Buffer.alloc(0)
  const parts: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const part = await d.wait(reader.read())
      if (part.done) break
      size += part.value.byteLength
      if (size > limit) throw new ResponseValidationError(id)
      parts.push(part.value)
    }
    return Buffer.concat(parts, size)
  } catch (error) {
    void reader.cancel().catch(() => {})
    d.check()
    if (error instanceof ResponseValidationError) throw error
    throw new ConnectionError(id)
  } finally {
    reader.releaseLock()
  }
}
function matches(
  op: Operation,
  value: Record<string, unknown>,
  merchant: Merchant,
  params: Record<string, unknown>,
) {
  if (value.mchid !== undefined && value.mchid !== merchant.mchId) return false
  if (value.appid !== undefined && merchant.appId && value.appid !== merchant.appId) return false
  for (const k of ['transaction_id', 'out_trade_no', 'out_refund_no']) {
    // 下单成功只返回支付凭据，查单与退款模型另行要求对应单号存在。
    if (params[k] !== undefined && value[k] !== undefined && value[k] !== params[k]) return false
  }
  if (op.result === 'Refund' && isRecord(value.amount)) {
    const amount = value.amount
    if (Number(amount.refund) > Number(amount.total)) return false
    if (
      isRecord(params.amount) &&
      ['total', 'refund', 'currency'].some(
        (k) => amount[k] !== (params.amount as Record<string, unknown>)[k],
      )
    )
      return false
  }
  return true
}
export async function decode(
  op: Operation,
  response: Response,
  d: Deadline,
  trust: TrustStore,
  now: () => number,
  merchant: Merchant,
  params: Record<string, unknown>,
) {
  const { headers, status } = response
  const rawId = headers.get('request-id')
  const requestId = rawId && /^[\w.-]{1,128}$/.test(rawId) ? rawId : undefined
  if (response.redirected || (status >= 300 && status < 400)) {
    discard(response)
    throw new HTTPError(op.id, status, requestId)
  }
  if (
    !['serial', 'nonce', 'timestamp', 'signature', 'signature-type'].some((k) =>
      headers.has('wechatpay-' + k),
    )
  ) {
    discard(response)
    if (!response.ok) throw new HTTPError(op.id, status, requestId)
    throw new SignatureError(op.id)
  }
  const raw = await readBody(op.id, response, d)
  d.check()
  trust.verify(op.id, headers, raw, now())
  let data: unknown
  if (raw.length) {
    try {
      data = parseJSON(new TextDecoder('utf-8', { fatal: true }).decode(raw))
    } catch {
      if (response.ok) throw new ResponseValidationError(op.id)
    }
  }
  if (!response.ok) {
    if (isRecord(data) && typeof data.code === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/.test(data.code))
      throw new APIError(op.id, status, data.code, requestId)
    throw new HTTPError(op.id, status, requestId)
  }
  if (status !== op.status) throw new HTTPError(op.id, status, requestId)
  if (
    op.result === 'void'
      ? raw.length !== 0
      : !validOutput(op.result, data) || !matches(op, data, merchant, params)
  )
    throw new ResponseValidationError(op.id)
  const safe = new Headers()
  if (requestId) safe.set('request-id', requestId)
  if (/^application\/json(?:; *charset=utf-8)?$/i.test(headers.get('content-type') ?? ''))
    safe.set('content-type', 'application/json')
  return { data, response: { status, headers: safe } }
}
