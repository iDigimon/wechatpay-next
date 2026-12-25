import https from 'node:https'
import { createSecureContext, type SecureContextOptions } from 'node:tls'
import { ConfigurationError } from '../core/errors.js'
import { toResponse } from '../transport/requests.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'

const merchantOrigin = 'https://api.mch.weixin.qq.com'
const faceOrigin = 'https://payapp.weixin.qq.com'

export type V2Certificate =
  { cert: string | Buffer; key: string | Buffer } | { pfx: Buffer; passphrase: string }
export interface V2TransportRequest {
  readonly origin: typeof merchantOrigin | typeof faceOrigin
  readonly target: string
  readonly method: 'POST'
  readonly headers: Readonly<Record<string, string>>
  readonly body: Buffer
  readonly signal: AbortSignal
}
export interface V2Transport {
  /** 只向指定源发送一次，不跟随重定向。签名和报文不得写日志。 */
  send(request: V2TransportRequest): Promise<Response>
}
export type V2TransportOptions = {
  /** 可信的普通请求传输。 */
  transport?: V2Transport
} & (
  | {
      /** 双向 TLS 凭据，仅用于声明需要商户证书的接口。 */
      certificate?: V2Certificate
      certificateTransport?: never
    }
  | {
      certificate?: never
      /** 已配置商户双向 TLS 的专用传输，与 certificate 二选一。 */
      certificateTransport: V2Transport
    }
)

function certificateOptions(input: V2Certificate): SecureContextOptions {
  try {
    if ('pfx' in input) {
      if (!Buffer.isBuffer(input.pfx) || !input.pfx.length || typeof input.passphrase !== 'string')
        throw new Error()
      const value = { pfx: Buffer.from(input.pfx), passphrase: input.passphrase }
      createSecureContext(value)
      return value
    }
    const cert = Buffer.from(input.cert),
      key = Buffer.from(input.key)
    if (!cert.length || !key.length) throw new Error()
    createSecureContext({ cert, key })
    return { cert, key }
  } catch {
    throw new ConfigurationError('v2', 'certificate', 'invalid_key')
  }
}

function native(certificate?: SecureContextOptions): V2Transport {
  return {
    send({ origin, target, method, headers, body, signal }) {
      return new Promise((resolve, reject) => {
        const req = https.request(
          origin,
          {
            method,
            path: target,
            headers,
            signal,
            // 每次证书请求独立建立连接，避免跨商户复用 TLS 会话。
            ...(certificate ? { agent: false, ...certificate } : {}),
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
        req.on('error', reject)
        req.end(body)
      })
    },
  }
}

export class V2Sender {
  readonly #ordinary: V2Transport
  readonly #certified: V2Transport | undefined
  constructor(options: V2TransportOptions) {
    for (const field of ['transport', 'certificateTransport'] as const) {
      if (options[field] !== undefined && typeof options[field]?.send !== 'function')
        throw new ConfigurationError('v2', field, 'invalid_transport')
    }
    if (options.certificate !== undefined && options.certificateTransport !== undefined)
      throw new ConfigurationError('v2', 'certificateTransport')
    this.#ordinary = options.transport ?? native()
    this.#certified =
      options.certificate !== undefined
        ? native(certificateOptions(options.certificate))
        : options.certificateTransport
  }
  select(name: V2Operation) {
    const route = v2Routes[name]
    const transport = route.cert ? this.#certified : this.#ordinary
    if (!transport) throw new ConfigurationError('v2.' + name, 'certificate')
    return (body: Buffer, signal: AbortSignal) =>
      transport.send({
        origin: route.profile === 'face' ? faceOrigin : merchantOrigin,
        target: route.path,
        method: 'POST',
        signal,
        body,
        headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Accept-Encoding': 'identity' },
      })
  }
}
