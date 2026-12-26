import { constants, createPrivateKey, KeyObject, sign } from 'node:crypto'
import { ConfigurationError, SigningError } from '../core/errors.js'
import { x402Route } from '../generated/x402.js'

/** 开通 SkillPay 并绑定商户号后，由 SkillHub 分配的服务开发者凭据。 */
export interface X402Credentials {
  /** 密钥提供方，当前仅支持 SKILLHUB。 */
  developerPlatform: 'SKILLHUB'
  /** SkillHub 开发者 ID。 */
  developerId: string
  /** 与开发者私钥配对的公钥 ID，无需商户 API 证书序列号。 */
  pubKeyId: string
  /** SkillHub 开发者专用的 RSA 2048 位签名私钥，传入 PEM 内容或私钥对象。 */
  developerPrivateKey: string | Buffer | KeyObject
}

// 签名指引要求直接拼接带双引号的原值。拒绝分隔符、转义符和控制字符。
function headerValue(value: unknown): value is string {
  return typeof value === 'string' && /^[!-~]+$/.test(value) && !/[",\\]/.test(value)
}

function privateKey(input: unknown): KeyObject {
  try {
    if (!(input instanceof KeyObject) && typeof input !== 'string' && !Buffer.isBuffer(input))
      throw new Error()
    const key = input instanceof KeyObject ? input : createPrivateKey(input)
    if (
      key.type !== 'private' ||
      key.asymmetricKeyType !== 'rsa' ||
      key.asymmetricKeyDetails?.modulusLength !== 2048
    )
      throw new Error()
    return key
  } catch {
    throw new ConfigurationError('x402', 'developerPrivateKey', 'invalid_key')
  }
}

/** 仅可为固定的预下单路由生成认证头。 */
export class DeveloperSigner {
  readonly #developerId: string
  readonly #pubKeyId: string
  readonly #key: KeyObject

  constructor(config: X402Credentials) {
    const field = (name: keyof X402Credentials): unknown =>
      config && Object.getOwnPropertyDescriptor(config, name)?.value
    if (field('developerPlatform') !== x402Route.developerPlatform)
      throw new ConfigurationError('x402', 'developerPlatform')
    const developerId = field('developerId')
    const pubKeyId = field('pubKeyId')
    if (!headerValue(developerId)) throw new ConfigurationError('x402', 'developerId')
    if (!headerValue(pubKeyId)) throw new ConfigurationError('x402', 'pubKeyId')
    this.#developerId = developerId
    this.#pubKeyId = pubKeyId
    this.#key = privateKey(field('developerPrivateKey'))
  }

  authorization(timestamp: number, nonce: string, body: Buffer): string {
    const { method, path, auth, developerPlatform } = x402Route
    try {
      if (
        !Number.isSafeInteger(timestamp) ||
        timestamp <= 0 ||
        timestamp > 999_999_999_999 ||
        !headerValue(nonce) ||
        nonce.length < 16 ||
        nonce.length > 32
      )
        throw new Error()
      const bytes = Buffer.concat([
        Buffer.from(`${method}\n${path}\n${timestamp}\n${nonce}\n`),
        body,
        Buffer.from('\n'),
      ])
      const signature = sign('RSA-SHA256', bytes, {
        key: this.#key,
        padding: constants.RSA_PKCS1_PADDING,
      }).toString('base64')
      return `${auth} developer_platform="${developerPlatform}",developer_id="${this.#developerId}",pub_key_id="${this.#pubKeyId}",nonce_str="${nonce}",timestamp="${timestamp}",signature="${signature}"`
    } catch {
      throw new SigningError(x402Route.id)
    }
  }
}
