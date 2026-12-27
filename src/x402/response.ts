import { systemSources } from '../auth/shared.js'
import { parseJSON } from '../core/json.js'
import {
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPayError,
} from '../core/errors.js'
import { x402Route as route } from '../generated/x402.js'
import { hasOnlyDataFields, isRecord } from '../resources/input.js'

/** 经 HTTPS 返回的 x402 错误，不附加未脱敏的 message 或响应正文。 */
export class X402APIError extends WeChatPayError {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(route.id, 'AI 支付预下单失败')
  }
}

/** 一次性支付凭证，不代表支付成功。不要记录或持久化。 */
export interface X402PreorderResult {
  /** 仅在原客户端交付前且未过期时可读。为避免误记日志，序列化时忽略此属性。 */
  readonly payment_code: string
}

export interface X402DeliveryOptions {
  /** 默认 402，网关不能透传 402 时可用 200。 */
  status?: 402 | 200
  /** 仅在工具链只读正文时开启，同步写入 JSON 同名字段。 */
  includeBody?: boolean
}

export function paymentCode(bytes: Buffer, status: number) {
  let data: unknown
  try {
    data = parseJSON(new TextDecoder('utf-8', { fatal: true }).decode(bytes)).value
  } catch {
    if (status !== route.status) throw new HTTPError(route.id, status)
    throw new ResponseValidationError(route.id)
  }
  if (status !== route.status) {
    if (
      isRecord(data) &&
      typeof data.code === 'string' &&
      (status < 500 ? /^[A-Z][A-Z0-9_]{0,31}$/.test(data.code) : data.code === 'SYSTEM_ERROR') &&
      typeof data.message === 'string' &&
      data.message.length > 0 &&
      [...data.message].length <= 256
    )
      throw new X402APIError(status, data.code)
    throw new HTTPError(route.id, status)
  }
  // 文档未定义商户验签、商户号或到期时间回显，只接受该接口的成功结构。
  if (
    !isRecord(data) ||
    !hasOnlyDataFields(data, ['payment_code']) ||
    !Object.hasOwn(data, 'payment_code') ||
    typeof data.payment_code !== 'string' ||
    !/^[!-~]+$/.test(data.payment_code) ||
    data.payment_code.length > route.maxLength
  )
    throw new ResponseValidationError(route.id)
  return data.payment_code
}

const delivery = 'x402.paymentRequired'

/** 每个客户端独立保存交付资格，不按支付码做全局缓存。 */
export class Deliveries {
  readonly #pending = new WeakSet<X402PreorderResult>()

  issue(code: string, expires: number): X402PreorderResult {
    const pending = this.#pending
    if (systemSources.now() >= expires) throw new ResponseValidationError(route.id)
    const result: X402PreorderResult = {
      get payment_code() {
        if (systemSources.now() >= expires || !pending.has(result)) {
          pending.delete(result)
          throw new RequestValidationError(delivery, 'payment_code')
        }
        return code
      },
    }
    Object.defineProperty(result, 'payment_code', { enumerable: false })
    pending.add(result)
    return Object.freeze(result)
  }

  deliver(result: X402PreorderResult, options: X402DeliveryOptions): Response {
    if (!this.#pending.has(result)) throw new RequestValidationError(delivery, 'payment_code')
    if (!hasOnlyDataFields(options, ['status', 'includeBody']))
      throw new RequestValidationError(delivery, 'options')
    const { status = 402, includeBody = false } = options
    if ((status !== 402 && status !== 200) || typeof includeBody !== 'boolean')
      throw new RequestValidationError(delivery, 'options')
    const credential = { [route.header]: result.payment_code }
    const init = { status, headers: { ...credential, 'Cache-Control': 'no-store' } }
    const response = includeBody ? Response.json(credential, init) : new Response(null, init)
    this.#pending.delete(result)
    return response
  }
}
