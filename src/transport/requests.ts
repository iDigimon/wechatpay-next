import http, { type IncomingMessage } from 'node:http'
import https from 'node:https'
import { ConfigurationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'

export const origin = 'https://api.mch.weixin.qq.com'
export interface TransportRequest {
  /** 仅发票文件下载使用独立域名，禁止附加普通 API 凭据。 */
  readonly origin?: 'https://pay.wechatpay.cn'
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
// 保留重复响应头，让验签层可以拒绝重复的签名字段。正文交给解码层限流读取。
export function toResponse(message: IncomingMessage) {
  const headers = new Headers()
  for (let i = 0; i < message.rawHeaders.length; i += 2) {
    headers.append(message.rawHeaders[i]!, message.rawHeaders[i + 1]!)
  }
  const status = message.statusCode!
  if (status === 204 || status === 205 || status === 304) {
    message.resume()
    return new Response(null, { status, headers })
  }
  // Node 22.0 的 Readable.toWeb 在取消未读响应时可能重复 close。
  // 按需读取，每次只取一块，取消时即使还未读到首块也要关闭连接。
  const chunks = message[Symbol.asyncIterator]()
  let cancelled = false
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const part = await chunks.next()
      if (cancelled) return
      if (part.done) controller.close()
      else controller.enqueue(part.value)
    },
    cancel() {
      cancelled = true
      message.destroy()
    },
  })
  return new Response(body, { status, headers })
}

export class RequestsTransport implements Transport {
  readonly #prefix: string
  constructor(prefix = origin) {
    if (prefix !== origin && !/^http:\/\/127\.0\.0\.1:\d+$/.test(prefix))
      throw new ConfigurationError('transport')
    this.#prefix = prefix
  }
  send({
    origin: destination,
    method,
    target,
    headers,
    body,
    signal,
  }: TransportRequest): Promise<Response> {
    if (
      destination !== undefined &&
      (destination !== 'https://pay.wechatpay.cn' ||
        method !== 'GET' ||
        body !== undefined ||
        !target.startsWith('/invoicing/fapiao/fapiao-file?token=') ||
        Object.keys(headers).some((k) => !['accept', 'user-agent'].includes(k.toLowerCase())))
    )
      throw new ConfigurationError('transport')
    const host = destination ?? origin
    const url = new URL(target, host)
    if (
      (!destination && !target.startsWith('/v3/')) ||
      url.origin !== host ||
      url.pathname + url.search !== target ||
      /[%]2f|[%]5c/i.test(url.pathname)
    )
      throw new ConfigurationError('transport')
    // Fetch 遇到 421 可以重放带正文的请求。这里每次调用只创建一个 ClientRequest。
    const client = this.#prefix === origin ? https : http
    return new Promise((resolve, reject) => {
      const request = client.request(
        this.#prefix === origin ? host : this.#prefix,
        {
          method,
          path: target,
          // Node 对 DELETE 不默认使用分块传输，门店删除必须发送完整的签名正文。
          headers: {
            ...headers,
            'Accept-Encoding': 'identity',
            ...(method === 'DELETE' && body ? { 'Content-Length': String(body.length) } : {}),
          },
          signal,
        },
        (message) => {
          try {
            resolve(toResponse(message))
          } catch (error) {
            message.destroy()
            reject(error)
          }
        },
      )
      request.on('error', reject)
      request.end(body)
    })
  }
}
