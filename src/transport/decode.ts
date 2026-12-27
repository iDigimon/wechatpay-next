import { APIError, HTTPError, ResponseValidationError, SignatureError } from '../core/errors.js'
import { discard, readBody } from './body.js'
import { parseJSON } from '../core/json.js'
import { rules } from '../generated/rules.js'
import { complaintImageResponse } from '../resources/complaint-images.js'
import { acceptSecurity } from '../resources/security.js'
import { matchesRequest } from '../resources/response.js'
import { isRecord } from '../resources/input.js'
import type { Operation } from '../core/operation.js'
import type { Merchant } from '../auth/merchant.js'
import { hasWechatpayHeaders, type TrustStore } from '../auth/platform.js'
import { origin } from './requests.js'
import type { Deadline } from '../core/deadline.js'

// 开户意愿申请使用 uint64，普通进件继续按 int64 解析。
const openingIds = new Set(['applyment_id'])
const errorCode = /^[A-Z][A-Z0-9_]{0,63}$/

// 全部字段可选的成功模型也允许平台扩展字段。仅有错误信息、没有业务字段时不能按成功返回。
function errorOnly(model: string, data: unknown) {
  if (
    !isRecord(data) ||
    typeof data.code !== 'string' ||
    !errorCode.test(data.code) ||
    typeof data.message !== 'string'
  )
    return false
  const fields = rules[model]?.fields
  return fields && Object.keys(fields).every((key) => !Object.hasOwn(data, key.replace(/\?$/, '')))
}

export { discard } from './body.js'
export async function decode(
  op: Operation,
  response: Response,
  d: Deadline,
  trust: TrustStore,
  now: () => number,
  merchant: Merchant,
  params: Record<string, unknown>,
  target: string,
) {
  const { headers, status } = response
  const rawId = headers.get('request-id')
  const requestId = rawId && /^[\w.-]{1,128}$/.test(rawId) ? rawId : undefined
  if (response.redirected || (status >= 300 && status < 400)) {
    discard(response)
    throw new HTTPError(op.id, status, requestId)
  }
  if (
    (response.url && response.url !== origin + target) ||
    response.bodyUsed ||
    response.body?.locked
  ) {
    discard(response)
    throw new ResponseValidationError(op.id)
  }
  const hasSignature = hasWechatpayHeaders(headers)
  // 官方文件/图片下载通常不携带验签头。仅此路由的 200 二进制正文例外，有任一签名头仍校验原始字节。
  if (op.verify === 'imageStream' && status === 200) {
    const bytes = await readBody(op.id, response, d, 10 * 1024 * 1024)
    d.check()
    if (hasSignature) trust.verify(op.id, headers, bytes, now())
    return complaintImageResponse(op.id, bytes, headers, requestId)
  }
  // 代金券流水链接的 200 响应按协议可能没有签名。部分签名头仍须完整验签。
  if (!hasSignature && !(op.verify === 'favorFlow' && status === 200)) {
    discard(response)
    if (!response.ok) throw new HTTPError(op.id, status, requestId)
    throw new SignatureError(op.id)
  }
  const raw = await readBody(op.id, response, d)
  d.check()
  if (hasSignature) trust.verify(op.id, headers, raw, now())
  let parsed: ReturnType<typeof parseJSON> | undefined
  if (raw.length) {
    try {
      parsed = parseJSON(
        new TextDecoder('utf-8', { fatal: true }).decode(raw),
        op.result.startsWith('OpeningApplication')
          ? openingIds
          : op.result === 'SubApplicationCreated' ||
              op.result === 'SubApplication' ||
              op.result.startsWith('EcommerceApplication')
            ? 'applyment_id'
            : undefined,
      )
    } catch {
      if (response.ok) throw new ResponseValidationError(op.id)
    }
  }
  const data = parsed?.value
  if (!response.ok) {
    if (isRecord(data) && typeof data.code === 'string' && errorCode.test(data.code))
      throw new APIError(op.id, status, data.code, requestId)
    throw new HTTPError(op.id, status, requestId)
  }
  if (status !== op.status) throw new HTTPError(op.id, status, requestId)
  if (
    op.result === 'void'
      ? raw.length !== 0
      : errorOnly(op.result, data) || !matchesRequest(op.result, data, merchant.identity, params)
  )
    throw new ResponseValidationError(op.id)
  acceptSecurity(op, data, params, merchant)
  parsed?.restoreExtensions()
  const safe = new Headers()
  if (requestId) safe.set('request-id', requestId)
  if (/^application\/json(?:; *charset=utf-8)?$/i.test(headers.get('content-type') ?? ''))
    safe.set('content-type', 'application/json')
  return { data, response: { status, headers: safe } }
}
