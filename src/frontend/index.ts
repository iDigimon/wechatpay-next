import { systemSources, type Merchant, type Sources } from '../auth/merchant.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import { validPrepayId } from '../resources/formats.js'
import { isRecord } from '../resources/validate.js'

export type PaymentChannel = 'jsapi' | 'miniapp'
export interface PaymentParams<C extends PaymentChannel = PaymentChannel> {
  channel: C
  /** 下单响应中的预支付标识。 */
  prepay_id: string
}
export interface MiniappPayment {
  timeStamp: string
  nonceStr: string
  package: string
  signType: 'RSA'
  paySign: string
}
export interface JsapiPayment extends MiniappPayment {
  appId: string
}
export type PaymentResult<C extends PaymentChannel> = C extends 'jsapi'
  ? JsapiPayment
  : MiniappPayment

export class Frontend {
  readonly #merchant
  readonly #sources
  constructor(merchant: Merchant, sources: Sources = systemSources) {
    this.#merchant = merchant
    this.#sources = sources
  }
  /** 在服务端生成调起参数，不发送网络请求。支付结果以验签后的查单或通知为准。 */
  async payment<C extends PaymentChannel>(params: PaymentParams<C>): Promise<PaymentResult<C>> {
    const operation = 'frontend.payment'
    const appId = this.#merchant.appId
    if (!appId) throw new ConfigurationError(operation, 'appId', 'missing_app_id')
    if (!isRecord(params)) throw new RequestValidationError(operation, 'params')
    if (Object.keys(params).some((k) => !['channel', 'prepay_id'].includes(k)))
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    const { channel, prepay_id } = params
    if (channel !== 'jsapi' && channel !== 'miniapp')
      throw new RequestValidationError(operation, 'channel')
    if (!validPrepayId(prepay_id)) throw new RequestValidationError(operation, 'prepay_id')
    const timeStamp = String(this.#sources.now()),
      nonceStr = this.#sources.nonce(),
      pkg = 'prepay_id=' + prepay_id
    const paySign = this.#merchant.sign(
      operation,
      Buffer.from(`${appId}\n${timeStamp}\n${nonceStr}\n${pkg}\n`),
    )
    const common: MiniappPayment = { timeStamp, nonceStr, package: pkg, signType: 'RSA', paySign }
    return (channel === 'jsapi' ? { appId, ...common } : common) as PaymentResult<C>
  }
}
