import { Merchant } from '../auth/merchant.js'
import { Executor, type ClientOptions } from '../core/execute.js'
import { PartnerResources, Resources } from '../generated/api.js'
import { Frontend, type PartnerPaymentParams, type PaymentParams } from '../frontend/index.js'

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 声明生成需具名接口保留私有成员的身份。
export interface FrontendResource<P extends PaymentParams = PaymentParams> extends Frontend<P> {}

/** 普通商户 V3 客户端。构造时绑定商户，导入时不读取凭据。 */
export class WeChatPay {
  readonly #resources
  readonly #merchant
  #frontend?: Frontend
  constructor(options: ClientOptions) {
    this.#merchant = new Merchant(options)
    this.#resources = new Resources(new Executor(options, this.#merchant))
  }
  /** 查单、关单、Native 和 JSAPI 预支付。 */
  get transactions() {
    return this.#resources.transactions
  }
  /** 境内退款申请及单笔查询。 */
  get refunds() {
    return this.#resources.refunds
  }
  /** 生成 JSAPI 或小程序调起支付的签名参数。 */
  get frontend(): FrontendResource {
    return (this.#frontend ??= new Frontend(this.#merchant))
  }
}

/** 服务商 V3 客户端。绑定服务商签名凭据，每次请求单独指定子商户。 */
export class PartnerClient {
  readonly #resources
  readonly #merchant
  #frontend?: Frontend<PartnerPaymentParams>
  constructor(options: ClientOptions) {
    this.#merchant = new Merchant(options, 'partner')
    this.#resources = new PartnerResources(new Executor(options, this.#merchant))
  }
  /** 代子商户查单、关单、Native 和 JSAPI 预支付。 */
  get transactions() {
    return this.#resources.transactions
  }
  /** 代子商户申请和查询境内退款。 */
  get refunds() {
    return this.#resources.refunds
  }
  /** 使用服务商私钥为实际调起支付的应用生成签名参数。 */
  get frontend(): FrontendResource<PartnerPaymentParams> {
    return (this.#frontend ??= new Frontend<PartnerPaymentParams>(this.#merchant))
  }
}
