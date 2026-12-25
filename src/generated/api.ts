// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { APIPromise } from '../core/api-promise.js'
import type { Executor } from '../core/execute.js'
import type { RequestOptions } from '../core/operation.js'
export class TransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  /** Native 下单，获取二维码链接。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791877
   */
  prepay(params: Types.NativePrepayParams, options?: RequestOptions) {
    return this.#executor.request<Types.NativePrepayResponse>(
      'transactions.native.prepay',
      params,
      options,
    )
  }
}
export class TransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  /** JSAPI 或小程序下单，获取预支付标识。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791856
   */
  prepay(params: Types.JsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request<Types.JsapiPrepayResponse>(
      'transactions.jsapi.prepay',
      params,
      options,
    )
  }
}
export class Transactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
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
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  get(
    params: Types.TransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction | Types.TransactionById>
  get(params: Types.TransactionGetParams, options?: RequestOptions) {
    return this.#executor.request<Types.Transaction | Types.TransactionById>(
      'transactions.get',
      params,
      options,
    )
  }
  /** 关闭未支付订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791860
   */
  close(params: Types.TransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request<void>('transactions.close', params, options)
  }
  #native?: TransactionsNative
  get native() {
    return (this.#native ??= new TransactionsNative(this.#executor))
  }
  #jsapi?: TransactionsJsapi
  get jsapi() {
    return (this.#jsapi ??= new TransactionsJsapi(this.#executor))
  }
}
export class Refunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  /** 申请境内退款，受理后需另行确认最终结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791862
   */
  create(params: Types.RefundCreateParams, options?: RequestOptions) {
    return this.#executor.request<Types.Refund>('refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791863
   */
  get(params: Types.RefundGetParams, options?: RequestOptions) {
    return this.#executor.request<Types.Refund>('refunds.get', params, options)
  }
}
export class Resources {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #transactions?: Transactions
  get transactions() {
    return (this.#transactions ??= new Transactions(this.#executor))
  }
  #refunds?: Refunds
  get refunds() {
    return (this.#refunds ??= new Refunds(this.#executor))
  }
}
