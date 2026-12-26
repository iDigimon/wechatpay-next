import {
  constants,
  createPublicKey,
  KeyObject,
  publicEncrypt,
  verify,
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
          const cert =
            material.certificate instanceof X509Certificate
              ? material.certificate
              : new X509Certificate(material.certificate)
          id = cert.serialNumber
          entry = { key: cert.publicKey, certificate: cert }
        } else throw new Error()
        if (
          this.#keys.has(id) ||
          !effective(entry, now) ||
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
  verify(operation: string, input: SignatureHeaders, raw: Uint8Array, now: number) {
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
        !effective(entry, now) ||
        !/^[0-9]{1,12}$/.test(timestamp) ||
        Math.abs(now - Number(timestamp)) > 300 ||
        !/^[!-~]{1,128}$/.test(nonce) ||
        nonce.includes(',') ||
        (algorithm !== null && algorithm !== 'WECHATPAY2-SHA256-RSA2048') ||
        signature.length > 2048
      )
        throw new Error()
      const bytes = Buffer.concat([
        Buffer.from(timestamp + '\n' + nonce + '\n'),
        raw,
        Buffer.from('\n'),
      ])
      if (!verify('RSA-SHA256', bytes, entry.key, decodeBase64(signature))) throw new Error()
    } catch {
      throw new SignatureError(operation)
    }
  }
}
