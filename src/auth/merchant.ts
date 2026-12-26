import { constants, createPrivateKey, KeyObject, privateDecrypt, sign } from 'node:crypto'
import { ConfigurationError, ResponseValidationError, SigningError } from '../core/errors.js'
import { decodeBase64, validAppId, validMerchant, type Sources } from './shared.js'
import { partnerTypes, type PartnerType, type Operation } from '../core/operation.js'

export interface MerchantConfig {
  /** 签名商户号。PartnerClient 使用已开通相应权限的合作伙伴商户号。 */
  mchId: string
  /** 下单、调起支付、申请电商退款、发送预扣费通知、发起商家转账与授权、普通分账接收方管理和向 PERSONAL_OPENID 分账时必需。电商退款的 sp_appid 使用平台 AppID。 */
  appId?: string
  /** 商户 API 证书序列号。 */
  merchantSerialNo: string
  /** 对应的 RSA 私钥，传入 PEM 内容或私钥对象。 */
  merchantPrivateKey: string | Buffer | KeyObject
}

function privateKey(input: MerchantConfig['merchantPrivateKey']) {
  try {
    const key = input instanceof KeyObject ? input : createPrivateKey(input)
    if (
      key.type !== 'private' ||
      key.asymmetricKeyType !== 'rsa' ||
      key.asymmetricKeyDetails?.modulusLength !== 2048
    )
      throw new Error()
    return key
  } catch {
    throw new ConfigurationError('merchant', 'merchantPrivateKey', 'invalid_key')
  }
}

/** 协议规定 RSAES-OAEP 使用 SHA-1 与 MGF1。仅对已验签的响应或通知调用。 */
function decryptField(
  operation: string,
  ciphertext: string,
  input: MerchantConfig['merchantPrivateKey'],
): Buffer {
  const key = privateKey(input)
  try {
    if (typeof ciphertext !== 'string' || ciphertext.length !== 344) throw new Error()
    const bytes = decodeBase64(ciphertext)
    if (bytes.length !== 256) throw new Error()
    return privateDecrypt(
      { key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
      bytes,
    )
  } catch {
    throw new ResponseValidationError(operation)
  }
}

export function decryptText(
  operation: string,
  ciphertext: string,
  input: MerchantConfig['merchantPrivateKey'],
) {
  const bytes = decryptField(operation, ciphertext, input)
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new ResponseValidationError(operation)
  } finally {
    bytes.fill(0)
  }
}

export class Merchant {
  readonly mchId: string
  readonly appId: string | undefined
  readonly #serial: string
  readonly #key: KeyObject
  constructor(
    config: MerchantConfig,
    readonly role: Operation['role'] = 'merchant',
    readonly partnerType: PartnerType = 'service_provider',
  ) {
    if (!partnerTypes.includes(partnerType)) throw new ConfigurationError('merchant', 'partnerType')
    if (!validMerchant(config?.mchId)) throw new ConfigurationError('merchant', 'mchId')
    const { mchId, appId, merchantSerialNo } = config
    if (typeof merchantSerialNo !== 'string' || !/^[A-F0-9]{1,64}$/.test(merchantSerialNo))
      throw new ConfigurationError('merchant', 'merchantSerialNo')
    if (appId !== undefined && !validAppId(appId)) throw new ConfigurationError('merchant', 'appId')
    this.mchId = mchId
    this.appId = appId
    this.#serial = merchantSerialNo
    this.#key = privateKey(config.merchantPrivateKey)
  }
  decrypt(operation: string, ciphertext: string): Buffer {
    return decryptField(operation, ciphertext, this.#key)
  }
  decryptText(operation: string, ciphertext: string): string {
    return decryptText(operation, ciphertext, this.#key)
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
