// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { APIPromise } from '../core/api-promise.js'
import type { Executor } from '../core/execute.js'
import type { RequestOptions } from '../core/operation.js'
export class TransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** Native 下单，获取二维码链接。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791877
   */
  prepay(params: Types.NativePrepayParams, options?: RequestOptions) {
    return this.#executor.request('transactions.native.prepay', params, options)
  }
}
export interface TransactionsNativeResource extends TransactionsNative {}
export class TransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** JSAPI 或小程序下单，获取预支付标识。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791856
   */
  prepay(params: Types.JsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request('transactions.jsapi.prepay', params, options)
  }
}
export interface TransactionsJsapiResource extends TransactionsJsapi {}
export class Transactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   */
  get(
    params: Extract<Types.TransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  get(
    params: Extract<Types.TransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  get(
    params: Types.TransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction | Types.TransactionById>
  get(params: Types.TransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('transactions.get', params, options)
  }
  /** 关闭未支付订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791860
   */
  close(params: Types.TransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('transactions.close', params, options)
  }
  #native?: TransactionsNative
  get native(): TransactionsNativeResource {
    return (this.#native ??= new TransactionsNative(this.#executor))
  }
  #jsapi?: TransactionsJsapi
  get jsapi(): TransactionsJsapiResource {
    return (this.#jsapi ??= new TransactionsJsapi(this.#executor))
  }
}
export interface TransactionsResource extends Transactions {}
export class Refunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请境内退款，受理后需另行确认最终结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791862
   */
  create(params: Types.RefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791863
   */
  get(params: Types.RefundGetParams, options?: RequestOptions) {
    return this.#executor.request('refunds.get', params, options)
  }
}
export interface RefundsResource extends Refunds {}
export class Resources {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #transactions?: Transactions
  get transactions(): TransactionsResource {
    return (this.#transactions ??= new Transactions(this.#executor))
  }
  #refunds?: Refunds
  get refunds(): RefundsResource {
    return (this.#refunds ??= new Refunds(this.#executor))
  }
}
export class PartnerTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** Native 下单，获取二维码链接。服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738659
   */
  prepay(params: Types.PartnerNativePrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.native.prepay', params, options)
  }
}
export interface PartnerTransactionsNativeResource extends PartnerTransactionsNative {}
export class PartnerTransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** JSAPI 或小程序下单，获取预支付标识。服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738519
   */
  prepay(params: Types.PartnerJsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.jsapi.prepay', params, options)
  }
}
export interface PartnerTransactionsJsapiResource extends PartnerTransactionsJsapi {}
export class PartnerTransactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   */
  get(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  get(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  get(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction | Types.PartnerTransactionById>
  get(params: Types.PartnerTransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.get', params, options)
  }
  /** 关闭未支付订单。服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739019
   */
  close(params: Types.PartnerTransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.close', params, options)
  }
  #native?: PartnerTransactionsNative
  get native(): PartnerTransactionsNativeResource {
    return (this.#native ??= new PartnerTransactionsNative(this.#executor))
  }
  #jsapi?: PartnerTransactionsJsapi
  get jsapi(): PartnerTransactionsJsapiResource {
    return (this.#jsapi ??= new PartnerTransactionsJsapi(this.#executor))
  }
}
export interface PartnerTransactionsResource extends PartnerTransactions {}
export class PartnerRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请境内退款，受理后需另行确认最终结果。服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739034
   */
  create(params: Types.PartnerRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739043
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.refunds.get', params, options)
  }
}
export interface PartnerRefundsResource extends PartnerRefunds {}
export class PartnerResources {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #transactions?: PartnerTransactions
  get transactions(): PartnerTransactionsResource {
    return (this.#transactions ??= new PartnerTransactions(this.#executor))
  }
  #refunds?: PartnerRefunds
  get refunds(): PartnerRefundsResource {
    return (this.#refunds ??= new PartnerRefunds(this.#executor))
  }
}
