import https from 'node:https'
import { createSecureContext, type SecureContextOptions } from 'node:tls'
import { ConfigurationError } from '../core/errors.js'
import { toResponse } from '../transport/requests.js'
import type { EntityOperation } from './operations.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'

const merchantOrigin = 'https://api.mch.weixin.qq.com'
const faceOrigin = 'https://payapp.weixin.qq.com'

export type V2Certificate =
  { cert: string | Buffer; key: string | Buffer } | { pfx: Buffer; passphrase: string }
export interface V2TransportRequest {
  /** 风控域名仅用于双向 TLS 获取银行卡付款公钥，其余接口不得借用该域名。 */
  readonly origin: typeof merchantOrigin | typeof faceOrigin | 'https://fraud.mch.weixin.qq.com'
  readonly target: string
  /** 仅 H5 签约使用 GET。其 target 已含签名查询串，body 是空 Buffer。 */
  readonly method: 'POST' | 'GET'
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

function certificateOptions(input: V2Certificate, operation: string): SecureContextOptions {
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
    throw new ConfigurationError(operation, 'certificate', 'invalid_key')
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
            // 仿真取钥不依赖响应签名，必须校验证书且不复用生产连接。
            ...(target.startsWith('/xdc/') ? { rejectUnauthorized: true, agent: false } : {}),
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
        req.end(method === 'GET' ? undefined : body)
      })
    },
  }
}

export function v2Transports(options: V2TransportOptions, operation = 'v2') {
  for (const field of ['transport', 'certificateTransport'] as const) {
    if (options[field] !== undefined && typeof options[field]?.send !== 'function')
      throw new ConfigurationError(operation, field, 'invalid_transport')
  }
  if (options.certificate !== undefined && options.certificateTransport !== undefined)
    throw new ConfigurationError(operation, 'certificateTransport')
  const ordinary = options.transport ?? native()
  const certified =
    options.certificate !== undefined
      ? native(certificateOptions(options.certificate, operation))
      : options.certificateTransport
  return { ordinary, certified }
}

export class V2Sender {
  readonly #ordinary: V2Transport
  readonly #certified: V2Transport | undefined
  constructor(options: V2TransportOptions) {
    const { ordinary, certified } = v2Transports(options)
    this.#ordinary = ordinary
    this.#certified = certified
  }
  select(name: V2Operation, entity?: EntityOperation) {
    const route = v2Routes[name]
    const path = entity?.policy?.path ?? route.path
    const transport = route.cert ? this.#certified : this.#ordinary
    if (!transport) throw new ConfigurationError('v2.' + (entity?.name ?? name), 'certificate')
    const method = 'method' in route ? route.method : 'POST'
    const origin =
      name === 'risk.getPublicKey'
        ? v2Routes['risk.getPublicKey'].origin
        : route.profile === 'face'
          ? faceOrigin
          : merchantOrigin
    return (body: Buffer, signal: AbortSignal, query?: string) => {
      const target = query === undefined ? path : path + '?' + query
      const response = transport.send({
        origin,
        target,
        method,
        signal,
        body,
        headers: {
          ...(method === 'GET'
            ? { Accept: 'text/xml' }
            : { 'Content-Type': 'text/xml; charset=utf-8' }),
          'Accept-Encoding': 'identity',
        },
      })
      return { url: origin + target, response }
    }
  }
}
