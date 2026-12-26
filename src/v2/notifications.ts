import { createDecipheriv, createHash } from 'node:crypto'
import { decodeBase64, validAppId, validMerchant } from '../auth/shared.js'
import { CallbackError, ConfigurationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { contractOrderAlgorithm } from './papay-fields.js'
import {
  parsePapayNotification,
  type V2PapayContractNotification,
  type V2PapayPaymentNotification,
} from './papay-notifications.js'
import { consistentPaymentAmounts, validAmounts } from './response.js'
import { credentials, verify, type V2Credentials } from './sign.js'
import { parseXml, xmlLimit, type Fields } from './xml.js'

export type {
  V2PapayContractNotification,
  V2PapayPaymentNotification,
} from './papay-notifications.js'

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
type NotificationMap = {
  payment: V2PaymentNotification
  /** 支付中签约订单的 notify_url，按该接口的固定算法核验普通支付通知。 */
  contract_payment: V2PaymentNotification
  refund: V2RefundNotification
  papay_contract: V2PapayContractNotification
  papay_payment: V2PapayPaymentNotification
}
export type V2NotificationRequest = {
  rawBody: Uint8Array
} & (
  | { scenario: keyof NotificationMap; subMchId?: never; subAppId?: never }
  | {
      scenario: 'payment' | 'refund'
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

  /** 按服务端入口区分普通支付、支付中签约的支付结果、退款、签解约和扣款结果。 */
  async parse<S extends V2NotificationRequest['scenario']>(
    request: V2NotificationRequest & { scenario: S },
  ): Promise<NotificationMap[S]>
  async parse(request: V2NotificationRequest): Promise<NotificationMap[keyof NotificationMap]> {
    if (
      !hasOnlyDataFields(request, ['scenario', 'rawBody', 'subMchId', 'subAppId']) ||
      (Object.hasOwn(request, 'subMchId') && !validMerchant(request.subMchId)) ||
      (Object.hasOwn(request, 'subAppId') &&
        (!request.subMchId || !validAppId(request.subAppId))) ||
      !(request.rawBody instanceof Uint8Array) ||
      !request.rawBody.length ||
      request.rawBody.length > xmlLimit ||
      !['payment', 'contract_payment', 'refund', 'papay_contract', 'papay_payment'].includes(
        request.scenario,
      )
    )
      throw callbackError('INPUT')
    const { scenario } = request
    const papay = scenario === 'papay_contract' || scenario === 'papay_payment'
    const contractPayment = scenario === 'contract_payment'
    if ((papay || contractPayment) && request.subMchId !== undefined) throw callbackError('INPUT')
    let data: Fields
    try {
      data = parseXml(request.rawBody).fields
    } catch {
      throw callbackError('ENVELOPE')
    }
    const { appId, mchId, apiV2Key, signType } = this.#config
    if (scenario !== 'refund' || data.sign !== undefined) {
      try {
        // 每条服务端路由只认一种算法，不能从未验签的消息选择算法。
        const algorithm = contractPayment ? contractOrderAlgorithm : papay ? 'MD5' : signType
        verify('v2.notifications', data, apiV2Key, algorithm)
      } catch {
        throw callbackError('SIGNATURE')
      }
    }
    if (papay) return parsePapayNotification(scenario, data, appId, mchId)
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
    if (scenario === 'payment' || contractPayment) {
      if (
        data.result_code !== 'SUCCESS' ||
        (contractPayment && !['JSAPI', 'APP', 'NATIVE', 'MWEB'].includes(data.trade_type ?? '')) ||
        data.trade_type === 'PAP' ||
        data.contract_id !== undefined ||
        data.change_type !== undefined ||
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
