import https from 'node:https'
import { ConfigurationError } from '../core/errors.js'
import { x402Route } from '../generated/x402.js'
import { toResponse } from '../transport/requests.js'

export interface X402TransportRequest {
  readonly origin: typeof x402Route.origin
  readonly target: typeof x402Route.path
  readonly method: typeof x402Route.method
  /** 包含开发者签名，不得记录或转发到其他源。 */
  readonly headers: Readonly<Record<string, string>>
  /** 已参与签名的 UTF-8 JSON 字节，含原支付订单凭据。 */
  readonly body: Buffer
  readonly signal: AbortSignal
}

export interface X402Transport {
  /** 仅向指定 HTTPS 源发送一次，校验证书、禁止重定向和重试，返回正文未读的响应。 */
  send(request: X402TransportRequest): Promise<Response>
}

export class X402RequestsTransport implements X402Transport {
  send({ origin, method, target, headers, body, signal }: X402TransportRequest): Promise<Response> {
    const { Authorization, Accept, 'Content-Type': contentType } = headers
    if (
      origin !== x402Route.origin ||
      target !== x402Route.path ||
      method !== x402Route.method ||
      !Buffer.isBuffer(body) ||
      Object.keys(headers).length !== 3 ||
      typeof Authorization !== 'string' ||
      !Authorization.startsWith(x402Route.auth + ' ') ||
      Accept !== 'application/json' ||
      contentType !== 'application/json'
    )
      throw new ConfigurationError(x402Route.id, 'transport')

    // 预下单没有独立的响应签名。强制校验 TLS，不复用商户连接或跟随 3xx / 重放 421。
    return new Promise((resolve, reject) => {
      const request = https.request(
        origin,
        {
          agent: false,
          rejectUnauthorized: true,
          method,
          path: target,
          headers: {
            Authorization,
            Accept,
            'Content-Type': contentType,
            'Accept-Encoding': 'identity',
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
