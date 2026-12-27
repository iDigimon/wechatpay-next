import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { validAppId, validMerchant } from '../auth/shared.js'
import { ConfigurationError, SignatureError } from '../core/errors.js'
import type { Fields } from './xml.js'

export type V2SignType = 'MD5' | 'HMAC-SHA256'
export interface V2Credentials {
  appId: string
  mchId: string
  /** 32 字节的 APIv2 密钥。 */
  apiV2Key: string
  /** 可选签名接口及普通支付通知共用。省略时 H5 纯签约默认 HMAC-SHA256，其余默认 MD5。 */
  signType?: V2SignType
}

export function credentials(config: V2Credentials, operation = 'v2'): Required<V2Credentials> {
  const { appId, mchId, apiV2Key, signType = 'MD5' } = config ?? {}
  if (!validMerchant(mchId)) throw new ConfigurationError(operation, 'mchId')
  if (!validAppId(appId)) throw new ConfigurationError(operation, 'appId')
  if (
    typeof apiV2Key !== 'string' ||
    !apiV2Key.isWellFormed() ||
    Buffer.byteLength(apiV2Key) !== 32 ||
    !apiV2Key.trim()
  )
    throw new ConfigurationError(operation, 'apiV2Key', 'invalid_key')
  if (signType !== 'MD5' && signType !== 'HMAC-SHA256')
    throw new ConfigurationError(operation, 'signType')
  return { appId, mchId, apiV2Key, signType }
}

function pairs(fields: Fields, keys: string[]) {
  return keys
    .filter((k) => k !== 'sign' && fields[k] !== undefined && fields[k] !== '')
    .map((k) => k + '=' + fields[k])
    .join('&')
}

/** V2 规定对原始值排序签名，XML 转义在签名之后。 */
export function sign(fields: Fields, key: string, algorithm: V2SignType) {
  const message = pairs(fields, Object.keys(fields).sort()) + '&key=' + key
  const hash = algorithm === 'HMAC-SHA256' ? createHmac('sha256', key) : createHash('md5')
  return hash.update(message).digest('hex').toUpperCase()
}

export function workSign(fields: Fields, secret: string, payment: boolean) {
  const keys = payment
    ? [
        'amount',
        'appid',
        'desc',
        'mch_id',
        'nonce_str',
        'openid',
        'partner_trade_no',
        'ww_msg_type',
      ]
    : ['act_name', 'mch_billno', 'mch_id', 'nonce_str', 're_openid', 'total_amount', 'wxappid']
  return createHash('md5')
    .update(pairs(fields, keys) + '&secret=' + secret)
    .digest('hex')
    .toUpperCase()
}

export function verify(operation: string, fields: Fields, key: string, algorithm: V2SignType) {
  const expected = Buffer.from(sign(fields, key, algorithm))
  const actual = Buffer.from(fields.sign ?? '')
  if (
    (fields.sign_type !== undefined && fields.sign_type !== algorithm) ||
    expected.length !== actual.length ||
    !timingSafeEqual(expected, actual)
  )
    throw new SignatureError(operation)
}
