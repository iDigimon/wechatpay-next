import { Merchant } from '../auth/merchant.js'
import { Executor, type ClientOptions } from '../core/execute.js'
import { Resources } from '../generated/api.js'
import { Frontend } from '../frontend/index.js'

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
  get frontend() {
    return (this.#frontend ??= new Frontend(this.#merchant))
  }
}
