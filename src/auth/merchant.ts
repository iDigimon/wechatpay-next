import { createPrivateKey, KeyObject, sign } from 'node:crypto'
import { ConfigurationError, SigningError } from '../core/errors.js'
import { validAppId, validMerchant, type Sources } from './shared.js'
import type { Operation } from '../core/operation.js'

export interface MerchantConfig {
  /** 签名商户号。PartnerClient 使用服务商商户号。 */
  mchId: string
  /** 下单和调起支付时必需。PartnerClient 使用服务商 AppID。 */
  appId?: string
  /** 商户 API 证书序列号。 */
  merchantSerialNo: string
  /** 对应的 RSA 私钥，传入 PEM 内容或私钥对象。 */
  merchantPrivateKey: string | Buffer | KeyObject
}
export class Merchant {
  readonly mchId: string
  readonly appId: string | undefined
  readonly #serial: string
  readonly #key: KeyObject
  constructor(
    config: MerchantConfig,
    readonly role: Operation['role'] = 'merchant',
  ) {
    if (!validMerchant(config?.mchId)) throw new ConfigurationError('merchant', 'mchId')
    const { mchId, appId, merchantSerialNo } = config
    if (typeof merchantSerialNo !== 'string' || !/^[A-F0-9]{1,64}$/.test(merchantSerialNo))
      throw new ConfigurationError('merchant', 'merchantSerialNo')
    if (appId !== undefined && !validAppId(appId)) throw new ConfigurationError('merchant', 'appId')
    this.mchId = mchId
    this.appId = appId
    this.#serial = merchantSerialNo
    try {
      const key = config.merchantPrivateKey
      this.#key = key instanceof KeyObject ? key : createPrivateKey(key)
      if (
        this.#key.type !== 'private' ||
        this.#key.asymmetricKeyType !== 'rsa' ||
        this.#key.asymmetricKeyDetails?.modulusLength !== 2048
      )
        throw new Error()
    } catch {
      throw new ConfigurationError('merchant', 'merchantPrivateKey', 'invalid_key')
    }
  }
  sign(operation: string, bytes: Buffer) {
    try {
      return sign('RSA-SHA256', bytes, this.#key).toString('base64')
    } catch {
      throw new SigningError(operation)
    }
  }
  authorize(
    operation: string,
    method: string,
    target: string,
    body: Buffer | undefined,
    sources: Sources,
  ) {
    const timestamp = sources.now(),
      nonce = sources.nonce()
    const bytes = Buffer.concat([
      Buffer.from(`${method}\n${target}\n${timestamp}\n${nonce}\n`),
      body ?? Buffer.alloc(0),
      Buffer.from('\n'),
    ])
    const signature = this.sign(operation, bytes)
    return `WECHATPAY2-SHA256-RSA2048 mchid="${this.mchId}",nonce_str="${nonce}",timestamp="${timestamp}",serial_no="${this.#serial}",signature="${signature}"`
  }
}
