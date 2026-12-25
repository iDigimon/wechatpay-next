import { create } from '@tiyee/requests'
import { ConfigurationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'

const origin = 'https://api.mch.weixin.qq.com'
export interface TransportRequest {
  readonly method: Operation['method']
  /** 已编码的相对路径与原始查询串。传输层不得重新编码。 */
  readonly target: string
  /** 含签名信息，禁止记录。 */
  readonly headers: Readonly<Record<string, string>>
  readonly body?: Buffer
  readonly signal: AbortSignal
}
export interface Transport {
  /** 仅发送一次，禁止重定向，返回正文未读取的响应。 */
  send(request: TransportRequest): Promise<Response>
}
export class RequestsTransport implements Transport {
  readonly #http
  constructor(prefix = origin) {
    if (prefix !== origin && !/^http:\/\/127\.0\.0\.1:\d+$/.test(prefix))
      throw new ConfigurationError('transport')
    this.#http = create({
      prefix,
      redirect: 'manual',
      throwHttpErrors: false,
      responseType: 'response',
      timeout: 0,
    })
  }
  send({ method, target, headers, body, signal }: TransportRequest): Promise<Response> {
    const url = new URL(target, origin)
    if (
      !target.startsWith('/v3/') ||
      url.origin !== origin ||
      url.pathname + url.search !== target ||
      /[%]2f|[%]5c/i.test(url.pathname)
    )
      throw new ConfigurationError('transport')
    return this.#http.request(method, target, {
      headers,
      signal,
      ...(body ? { data: new Uint8Array(body) } : {}),
    })
  }
}
