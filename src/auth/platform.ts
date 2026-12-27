import {
  constants,
  createPublicKey,
  createVerify,
  KeyObject,
  publicEncrypt,
  X509Certificate,
} from 'node:crypto'
import { decodeBase64 } from './shared.js'
import { ConfigurationError, RequestValidationError, SignatureError } from '../core/errors.js'

export type PlatformKey =
  | { kind: 'publicKey'; id: string; publicKey: string | Buffer | KeyObject }
  | { kind: 'certificate'; certificate: string | Buffer | X509Certificate }

export interface TrustConfig {
  /** 可信微信支付公钥和平台证书，可并存用于轮换。 */
  platformKeys: readonly PlatformKey[]
}
export interface OutboundTrustConfig extends TrustConfig {
  /** 同时配置多把公钥或证书时显式指定出站材料。 */
  activePlatformId?: string
}
interface Entry {
  key: KeyObject
  certificate?: X509Certificate
}
function effective(entry: Entry, now: number) {
  const cert = entry.certificate
  return (
    !cert || (Date.parse(cert.validFrom) <= now * 1000 && now * 1000 <= Date.parse(cert.validTo))
  )
}

export type SignatureHeaders =
  Headers | Readonly<Record<string, string | readonly string[] | undefined>>

/** 可免签的响应只要携带任一 Wechatpay-* 字段，就必须完成验签。 */
export function hasWechatpayHeaders(headers: Headers) {
  for (const name of headers.keys()) if (name.startsWith('wechatpay-')) return true
  return false
}

export function signatureHeaders(input: SignatureHeaders): Headers {
  if (input instanceof Headers) return input
  const out = new Headers()
  for (const [name, value] of Object.entries(input)) {
    if (!name.toLowerCase().startsWith('wechatpay-')) continue
    if (out.has(name) || typeof value !== 'string') throw new Error('签名头必须唯一')
    out.set(name, value)
  }
  return out
}
export class TrustStore {
  readonly #keys = new Map<string, Entry>()
  constructor(config: TrustConfig, now: number) {
    try {
      if (!Array.isArray(config.platformKeys) || !config.platformKeys.length) throw new Error()
      for (const material of config.platformKeys as readonly PlatformKey[]) {
        let id: string, entry: Entry
        if (material.kind === 'publicKey') {
          id = material.id
          if (typeof id !== 'string' || !/^PUB_KEY_ID_[0-9]{1,64}$/.test(id)) throw new Error()
          const raw = material.publicKey
          if (!(raw instanceof KeyObject) && !String(raw).includes('-----BEGIN PUBLIC KEY-----'))
            throw new Error()
          entry = { key: raw instanceof KeyObject ? raw : createPublicKey(raw) }
        } else if (material.kind === 'certificate') {
          // 不保留调用方的证书对象，后续有效期检查使用构造时解析的快照。
          const raw = material.certificate
          const cert = new X509Certificate(raw instanceof X509Certificate ? raw.raw : raw)
          id = cert.serialNumber
          entry = { key: cert.publicKey, certificate: cert }
        } else throw new Error()
        if (
          this.#keys.has(id) ||
          entry.key.type !== 'public' ||
          entry.key.asymmetricKeyType !== 'rsa' ||
          (entry.key.asymmetricKeyDetails?.modulusLength ?? 0) < 2048
        )
          throw new Error()
        this.#keys.set(id, entry)
      }
    } catch {
      throw new ConfigurationError('platformKeys', 'platformKeys', 'invalid_key')
    }
    this.validateCertificates(now)
  }
  /** 绑定新会话时，轮换中的备用证书与出站证书都必须有效。 */
  validateCertificates(now: number) {
    for (const entry of this.#keys.values())
      if (!effective(entry, now))
        throw new ConfigurationError('platformKeys', 'platformKeys', 'invalid_key')
  }
  active(id: string | undefined, now: number) {
    const selected = id === undefined && this.#keys.size === 1 ? this.#keys.keys().next().value : id
    const entry = selected && this.#keys.get(selected)
    if (!selected || !entry || !effective(entry, now))
      throw new ConfigurationError('activePlatformId')
    return selected
  }
  /** 敏感字段始终用本次 Wechatpay-Serial 指定的密钥加密。 */
  encrypt(operation: string, id: string, now: number, field: string, value: string) {
    const { key } = this.#keys.get(this.active(id, now))!
    try {
      return publicEncrypt(
        { key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
        Buffer.from(value),
      ).toString('base64')
    } catch {
      throw new RequestValidationError(operation, field)
    }
  }
  /** 大文件按传输原文增量验签，读取完毕后再检查证书和签名时间。 */
  verification(operation: string, input: SignatureHeaders) {
    try {
      const headers = signatureHeaders(input)
      const serial = headers.get('wechatpay-serial') ?? ''
      const timestamp = headers.get('wechatpay-timestamp') ?? ''
      const nonce = headers.get('wechatpay-nonce') ?? ''
      const signature = headers.get('wechatpay-signature') ?? ''
      const algorithm = headers.get('wechatpay-signature-type')
      const entry = this.#keys.get(serial)
      if (
        !entry ||
        !/^[0-9]{1,12}$/.test(timestamp) ||
        !/^[!-~]{1,128}$/.test(nonce) ||
        nonce.includes(',') ||
        (algorithm !== null && algorithm !== 'WECHATPAY2-SHA256-RSA2048') ||
        signature.length > 2048
      )
        throw new Error()
      const bytes = decodeBase64(signature)
      const verifier = createVerify('RSA-SHA256')
      verifier.update(timestamp + '\n' + nonce + '\n')
      return {
        update(raw: Uint8Array) {
          verifier.update(raw)
        },
        finish(now: number) {
          try {
            if (
              !effective(entry, now) ||
              Math.abs(now - Number(timestamp)) > 300 ||
              !verifier.update('\n').verify(entry.key, bytes)
            )
              throw new Error()
          } catch {
            throw new SignatureError(operation)
          }
        },
      }
    } catch {
      throw new SignatureError(operation)
    }
  }
  verify(operation: string, input: SignatureHeaders, raw: Uint8Array, now: number) {
    const verifier = this.verification(operation, input)
    verifier.update(raw)
    verifier.finish(now)
  }
}
