import { createDecipheriv, createHash } from 'node:crypto'
import { decodeBase64, validAppId, validMerchant } from '../auth/shared.js'
import { CallbackError, ConfigurationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { consistentPaymentAmounts, validAmounts } from './response.js'
import { credentials, verify, type V2Credentials } from './sign.js'
import { parseXml, xmlLimit, type Fields } from './xml.js'

type Order = Record<string, string | undefined> & {
  appid: string
  mch_id: string
  out_trade_no: string
  transaction_id: string
  total_fee: string
}
export type V2PaymentNotification = Order & {
  result_code: 'SUCCESS'
  openid: string
  trade_type: string
  cash_fee: string
}
export type V2RefundNotification = Order & {
  refund_id: string
  out_refund_no: string
  refund_fee: string
  refund_status: 'SUCCESS' | 'CHANGE' | 'REFUNDCLOSE'
}
export type V2NotificationRequest = {
  scenario: 'payment' | 'refund'
  rawBody: Uint8Array
} & (
  | { subMchId?: never; subAppId?: never }
  | {
      /** 服务商回调必传预期子商户号，来自可信配置。 */
      subMchId: string
      /** 仅当设置了预期子商户号时可指定。 */
      subAppId?: string
    }
)

function callbackError(code: CallbackError['code']) {
  return new CallbackError(code, 'v2.notifications.parse')
}
function decrypt(info: string, key: string) {
  try {
    const bytes = decodeBase64(info)
    const aesKey = Buffer.from(createHash('md5').update(key).digest('hex'), 'ascii')
    const cipher = createDecipheriv('aes-256-ecb', aesKey, null)
    const plain = Buffer.concat([cipher.update(bytes), cipher.final()])
    return parseXml(plain, 'root').fields
  } catch {
    throw callbackError('DECRYPTION')
  }
}
function validOrder(data: Fields) {
  return !!(
    data.out_trade_no?.trim() &&
    data.transaction_id?.trim() &&
    data.total_fee &&
    validAmounts(data)
  )
}

/** 独立的 V2 XML 通知入口。只有核对本地订单并可靠持久化后才应答成功。 */
export class V2Notifications {
  readonly #config
  constructor(config: V2Credentials) {
    this.#config = credentials(config)
    this.parse = this.parse.bind(this)
    if (Object.keys(config).some((k) => !['appId', 'mchId', 'apiV2Key', 'signType'].includes(k)))
      throw new ConfigurationError('v2.notifications', 'options', 'unknown_field')
  }

  async parse<S extends V2NotificationRequest['scenario']>(
    request: V2NotificationRequest & { scenario: S },
  ): Promise<S extends 'payment' ? V2PaymentNotification : V2RefundNotification>
  async parse(
    request: V2NotificationRequest,
  ): Promise<V2PaymentNotification | V2RefundNotification> {
    if (
      !hasOnlyDataFields(request, ['scenario', 'rawBody', 'subMchId', 'subAppId']) ||
      (Object.hasOwn(request, 'subMchId') && !validMerchant(request.subMchId)) ||
      (Object.hasOwn(request, 'subAppId') &&
        (!request.subMchId || !validAppId(request.subAppId))) ||
      !(request.rawBody instanceof Uint8Array) ||
      !request.rawBody.length ||
      request.rawBody.length > xmlLimit ||
      !['payment', 'refund'].includes(request.scenario)
    )
      throw callbackError('INPUT')
    let data: Fields
    try {
      data = parseXml(request.rawBody).fields
    } catch {
      throw callbackError('ENVELOPE')
    }
    const { appId, mchId, apiV2Key, signType } = this.#config
    if (request.scenario === 'payment' || data.sign !== undefined) {
      try {
        verify('v2.notifications', data, apiV2Key, signType)
      } catch {
        throw callbackError('SIGNATURE')
      }
    }
    if (
      data.return_code !== 'SUCCESS' ||
      data.appid !== appId ||
      data.mch_id !== mchId ||
      !data.nonce_str?.trim() ||
      data.sub_mch_id !== request.subMchId ||
      (data.sub_mch_id !== undefined && !validMerchant(data.sub_mch_id)) ||
      (data.sub_appid !== undefined && (!data.sub_mch_id || !validAppId(data.sub_appid))) ||
      (request.subAppId !== undefined && data.sub_appid !== request.subAppId)
    )
      throw callbackError('RESOURCE')
    if (request.scenario === 'payment') {
      if (
        data.result_code !== 'SUCCESS' ||
        data.req_info !== undefined ||
        !validOrder(data) ||
        !consistentPaymentAmounts(data) ||
        !data.openid?.trim() ||
        !data.trade_type
      )
        throw callbackError('RESOURCE')
      return data as V2PaymentNotification
    }
    if (!data.req_info || data.result_code !== undefined) throw callbackError('RESOURCE')
    const refund = decrypt(data.req_info, apiV2Key)
    if (
      !validOrder(refund) ||
      !refund.refund_id?.trim() ||
      !refund.out_refund_no?.trim() ||
      !refund.refund_fee ||
      !['SUCCESS', 'CHANGE', 'REFUNDCLOSE'].includes(refund.refund_status ?? '') ||
      ['appid', 'mch_id', 'sub_appid', 'sub_mch_id'].some(
        (k) => refund[k] !== undefined && refund[k] !== data[k],
      )
    )
      throw callbackError('RESOURCE')
    return {
      ...refund,
      appid: appId,
      mch_id: mchId,
      ...(data.sub_mch_id ? { sub_mch_id: data.sub_mch_id } : {}),
      ...(data.sub_appid ? { sub_appid: data.sub_appid } : {}),
    } as V2RefundNotification
  }

  acknowledge() {
    return {
      status: 200,
      headers: { 'Content-Type': 'text/xml; charset=utf-8' },
      body: '<xml><return_code>SUCCESS</return_code><return_msg>OK</return_msg></xml>',
    } as const
  }
  reject() {
    return {
      status: 200,
      headers: { 'Content-Type': 'text/xml; charset=utf-8' },
      body: '<xml><return_code>FAIL</return_code><return_msg>FAIL</return_msg></xml>',
    } as const
  }
}
