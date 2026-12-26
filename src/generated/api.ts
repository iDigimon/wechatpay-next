// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { APIPromise } from '../core/api-promise.js'
import type { Executor } from '../core/execute.js'
import type {
  InvoiceDownloadOptions,
  InvoiceDownloadParams,
} from '../resources/invoice-download.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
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
export class TransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** APP 下单，获取预支付标识。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013070347.md
   */
  prepay(params: Types.AppPrepayParams, options?: RequestOptions) {
    return this.#executor.request('transactions.app.prepay', params, options)
  }
}
export interface TransactionsAppResource extends TransactionsApp {}
export class TransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** H5 下单，获取收银台跳转链接。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md
   */
  prepay(params: Types.H5PrepayParams, options?: RequestOptions) {
    return this.#executor.request('transactions.h5.prepay', params, options)
  }
}
export interface TransactionsH5Resource extends TransactionsH5 {}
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
  #app?: TransactionsApp
  get app(): TransactionsAppResource {
    return (this.#app ??= new TransactionsApp(this.#executor))
  }
  #h5?: TransactionsH5
  get h5(): TransactionsH5Resource {
    return (this.#h5 ??= new TransactionsH5(this.#executor))
  }
}
export interface TransactionsResource extends Transactions {}
export class Refunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.applyAbnormal = this.applyAbnormal.bind(this)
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
  /** 对异常退款单申请退至银行卡。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md
   */
  applyAbnormal(params: Types.AbnormalRefundParams, options?: RequestOptions) {
    return this.#executor.request('refunds.applyAbnormal', params, options)
  }
}
export interface RefundsResource extends Refunds {}
export class CombineTransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** JSAPI 或小程序合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556926.md
   */
  prepay(params: Types.CombineJsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.jsapi.prepay', params, options)
  }
}
export interface CombineTransactionsJsapiResource extends CombineTransactionsJsapi {}
export class CombineTransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** APP 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556944.md
   */
  prepay(params: Types.CombineAppPrepayParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.app.prepay', params, options)
  }
}
export interface CombineTransactionsAppResource extends CombineTransactionsApp {}
export class CombineTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** Native 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556982.md
   */
  prepay(params: Types.CombineNativePrepayParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.native.prepay', params, options)
  }
}
export interface CombineTransactionsNativeResource extends CombineTransactionsNative {}
export class CombineTransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** H5 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556961.md
   */
  prepay(params: Types.CombineH5PrepayParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.h5.prepay', params, options)
  }
}
export interface CombineTransactionsH5Resource extends CombineTransactionsH5 {}
export class CombineTransactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  #jsapi?: CombineTransactionsJsapi
  get jsapi(): CombineTransactionsJsapiResource {
    return (this.#jsapi ??= new CombineTransactionsJsapi(this.#executor))
  }
  #app?: CombineTransactionsApp
  get app(): CombineTransactionsAppResource {
    return (this.#app ??= new CombineTransactionsApp(this.#executor))
  }
  #native?: CombineTransactionsNative
  get native(): CombineTransactionsNativeResource {
    return (this.#native ??= new CombineTransactionsNative(this.#executor))
  }
  #h5?: CombineTransactionsH5
  get h5(): CombineTransactionsH5Resource {
    return (this.#h5 ??= new CombineTransactionsH5(this.#executor))
  }
  /** 按合单商户订单号查询合单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421222.md
   */
  get(params: Types.CombineTransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.get', params, options)
  }
  /** 关闭整笔未支付合单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421225.md
   */
  close(params: Types.CombineTransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('combineTransactions.close', params, options)
  }
}
export interface CombineTransactionsResource extends CombineTransactions {}
export class Bills {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.trade = this.trade.bind(this)
    this.fundFlow = this.fundFlow.bind(this)
    this.profitSharing = this.profitSharing.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请交易账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071227.md
   */
  trade(params: Types.TradeBillParams, options?: RequestOptions) {
    return this.#executor.request('bills.trade', params, options)
  }
  /** 申请资金账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071235.md
   */
  fundFlow(params: Types.FundFlowBillParams, options?: RequestOptions) {
    return this.#executor.request('bills.fundFlow', params, options)
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md
   */
  profitSharing(params: Types.ProfitSharingBillParams, options?: RequestOptions) {
    return this.#executor.request('bills.profitSharing', params, options)
  }
  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要后返回原文。 */
  download(bill: Types.Bill, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options)
  }
  /** 流式下载到本地，全部校验通过后创建目标文件并返回字节数。已有文件不会被覆盖。 */
  downloadToFile(
    bill: Types.Bill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options)
  }
}
export interface BillsResource extends Bills {}
export class Security {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.echo = this.echo.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions) {
    return this.#executor.request('security.echo', params, options)
  }
}
export interface SecurityResource extends Security {}
export class Certificates {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 下载已加密的平台证书列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md
   */
  list(params: Types.CertificateListParams, options?: RequestOptions) {
    return this.#executor.request('certificates.list', params, options)
  }
}
export interface CertificatesResource extends Certificates {}
export class ProfitSharingReceivers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 添加分账接收方。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012528995.md
   */
  add(params: Types.ProfitSharingReceiverAddParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.receivers.add', params, options)
  }
  /** 删除分账接收方。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012529590.md
   */
  delete(params: Types.ProfitSharingReceiverDeleteParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.receivers.delete', params, options)
  }
}
export interface ProfitSharingReceiversResource extends ProfitSharingReceivers {}
export class ProfitSharingReturns {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 向商户号接收方申请分账回退。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012525287.md
   */
  create(params: Types.ProfitSharingReturnCreateParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.returns.create', params, options)
  }
  /** 按商户回退单号和商户分账单号查询分账回退结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012526279.md
   */
  get(params: Types.ProfitSharingReturnGetParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.returns.get', params, options)
  }
}
export interface ProfitSharingReturnsResource extends ProfitSharingReturns {}
export class ProfitSharing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.remaining = this.remaining.bind(this)
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询订单剩余待分金额。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012457939.md
   */
  remaining(params: Types.ProfitSharingRemainingParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.remaining', params, options)
  }
  /** 查询分账或解冻结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012525210.md
   */
  get(params: Types.ProfitSharingGetParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.get', params, options)
  }
  /** 按接收方明细请求分账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012524936.md
   */
  create(params: Types.ProfitSharingCreateParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.create', params, options)
  }
  /** 解冻订单剩余待分资金。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012526374.md
   */
  unfreeze(params: Types.ProfitSharingUnfreezeParams, options?: RequestOptions) {
    return this.#executor.request('profitSharing.unfreeze', params, options)
  }
  #receivers?: ProfitSharingReceivers
  get receivers(): ProfitSharingReceiversResource {
    return (this.#receivers ??= new ProfitSharingReceivers(this.#executor))
  }
  #returns?: ProfitSharingReturns
  get returns(): ProfitSharingReturnsResource {
    return (this.#returns ??= new ProfitSharingReturns(this.#executor))
  }
}
export interface ProfitSharingResource extends ProfitSharing {}
export class TransfersAuthorizations {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  /** 单独发起免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015901167.md
   */
  create(params: Types.TransferAuthorizationCreateParams, options?: RequestOptions) {
    return this.#executor.request('transfers.authorizations.create', params, options)
  }
  /** 按商户侧授权单号查询免确认收款授权。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md
   */
  get(params: Types.TransferAuthorizationGetParams, options?: RequestOptions) {
    return this.#executor.request('transfers.authorizations.get', params, options)
  }
  /** 解除免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015653811.md
   */
  close(params: Types.TransferAuthorizationCloseParams, options?: RequestOptions) {
    return this.#executor.request('transfers.authorizations.close', params, options)
  }
}
export interface TransfersAuthorizationsResource extends TransfersAuthorizations {}
export class TransfersReceipts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.apply = this.apply.bind(this)
    this.get = this.get.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 按商户转账单号申请电子回单。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md
   */
  apply(
    params: Extract<Types.TransferReceiptParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  /** 按微信转账单号申请电子回单。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md
   */
  apply(
    params: Extract<Types.TransferReceiptParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  /** 按商户转账单号申请电子回单或按微信转账单号申请电子回单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md
   */
  apply(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  apply(params: Types.TransferReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transfers.receipts.apply', params, options)
  }
  /** 按商户转账单号查询电子回单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md
   */
  get(
    params: Extract<Types.TransferReceiptParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  /** 按微信转账单号查询电子回单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md
   */
  get(
    params: Extract<Types.TransferReceiptParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  /** 按商户转账单号查询电子回单或按微信转账单号查询电子回单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md
   */
  get(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  get(params: Types.TransferReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transfers.receipts.get', params, options)
  }
  /** 在十分钟内下载同一客户端查询到的电子回单，核对摘要后返回文件原文。 */
  download(receipt: Types.TransferReceipt, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadReceipt(receipt, options)
  }
  /** 下载电子回单到新文件，校验通过后返回字节数。 */
  downloadToFile(
    receipt: Types.TransferReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadReceiptToFile(receipt, path, options)
  }
}
export interface TransfersReceiptsResource extends TransfersReceipts {}
export class Transfers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.createWithAuthorization = this.createWithAuthorization.bind(this)
    this.createAuthorized = this.createAuthorized.bind(this)
  }
  /** 按商户单号查询转账。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md
   */
  get(
    params: Extract<Types.TransferGetParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transfer>
  /** 按微信转账单号查询转账。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md
   */
  get(
    params: Extract<Types.TransferGetParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transfer>
  /** 按商户单号查询转账或按微信转账单号查询转账。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md
   */
  get(params: Types.TransferGetParams, options?: RequestOptions): APIPromise<Types.Transfer>
  get(params: Types.TransferGetParams, options?: RequestOptions) {
    return this.#executor.request('transfers.get', params, options)
  }
  /** 发起用户确认收款的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md
   */
  create(params: Types.TransferCreateParams, options?: RequestOptions) {
    return this.#executor.request('transfers.create', params, options)
  }
  /** 撤销待用户确认的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716458.md
   */
  cancel(params: Types.TransferCancelParams, options?: RequestOptions) {
    return this.#executor.request('transfers.cancel', params, options)
  }
  /** 发起转账并引导用户授权免确认收款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399293.md
   */
  createWithAuthorization(
    params: Types.TransferCreateWithAuthorizationParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('transfers.createWithAuthorization', params, options)
  }
  #authorizations?: TransfersAuthorizations
  get authorizations(): TransfersAuthorizationsResource {
    return (this.#authorizations ??= new TransfersAuthorizations(this.#executor))
  }
  /** 向已生效的授权账户转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md
   */
  createAuthorized(params: Types.TransferCreateAuthorizedParams, options?: RequestOptions) {
    return this.#executor.request('transfers.createAuthorized', params, options)
  }
  #receipts?: TransfersReceipts
  get receipts(): TransfersReceiptsResource {
    return (this.#receipts ??= new TransfersReceipts(this.#executor))
  }
}
export interface TransfersResource extends Transfers {}
export class ComplaintsNotifications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 创建投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458679.md
   */
  create(params: Types.ComplaintNotificationAddressParams, options?: RequestOptions) {
    return this.#executor.request('complaints.notifications.create', params, options)
  }
  /** 查询投诉通知回调地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459014.md
   */
  get(params: Types.ComplaintNotificationEmptyParams, options?: RequestOptions) {
    return this.#executor.request('complaints.notifications.get', params, options)
  }
  /** 更新投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459282.md
   */
  update(params: Types.ComplaintNotificationAddressParams, options?: RequestOptions) {
    return this.#executor.request('complaints.notifications.update', params, options)
  }
  /** 删除投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460452.md
   */
  delete(params: Types.ComplaintNotificationEmptyParams, options?: RequestOptions) {
    return this.#executor.request('complaints.notifications.delete', params, options)
  }
}
export interface ComplaintsNotificationsResource extends ComplaintsNotifications {}
export class ComplaintsImages {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467250.md
   */
  upload(params: Types.ComplaintImageUploadParams, options?: RequestOptions) {
    return this.#executor.request('complaints.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通商户，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467251.md
   */
  download(params: Types.ComplaintImageDownloadParams, options?: RequestOptions) {
    return this.#executor.request('complaints.images.download', params, options)
  }
}
export interface ComplaintsImagesResource extends ComplaintsImages {}
export class Complaints {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.history = this.history.bind(this)
    this.respond = this.respond.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.respondImmediate = this.respondImmediate.bind(this)
  }
  /** 查询投诉单列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md
   */
  list(params: Types.ComplaintListParams, options?: RequestOptions) {
    return this.#executor.request('complaints.list', params, options)
  }
  /** 查询投诉单详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533436.md
   */
  get(params: Types.ComplaintGetParams, options?: RequestOptions) {
    return this.#executor.request('complaints.get', params, options)
  }
  /** 查询投诉单协商历史。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533439.md
   */
  history(params: Types.ComplaintHistoryParams, options?: RequestOptions) {
    return this.#executor.request('complaints.history', params, options)
  }
  #notifications?: ComplaintsNotifications
  get notifications(): ComplaintsNotificationsResource {
    return (this.#notifications ??= new ComplaintsNotifications(this.#executor))
  }
  /** 回复投诉用户。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467254.md
   */
  respond(params: Types.ComplaintRespondParams, options?: RequestOptions) {
    return this.#executor.request('complaints.respond', params, options)
  }
  /** 反馈投诉处理完成。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467255.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions) {
    return this.#executor.request('complaints.complete', params, options)
  }
  /** 更新退款审批结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('complaints.updateRefundProgress', params, options)
  }
  /** 回复需要即时服务的投诉单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md
   */
  respondImmediate(params: Types.ComplaintRespondImmediateParams, options?: RequestOptions) {
    return this.#executor.request('complaints.respondImmediate', params, options)
  }
  #images?: ComplaintsImages
  get images(): ComplaintsImagesResource {
    return (this.#images ??= new ComplaintsImages(this.#executor))
  }
}
export interface ComplaintsResource extends Complaints {}
export class Papay {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 向用户发送委托代扣预扣费通知，需单独开通权限。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md
   */
  notify(params: Types.PapayNotifyParams, options?: RequestOptions) {
    return this.#executor.request('papay.notify', params, options)
  }
}
export interface PapayResource extends Papay {}
export class MarketingFavorStocks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.merchants = this.merchants.bind(this)
    this.items = this.items.bind(this)
  }
  /** 创建代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md
   */
  create(params: Types.FavorStockCreateParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.create', params, options)
  }
  /** 激活代金券批次，预充值批次将锁定营销资金。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460137.md
   */
  start(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.start', params, options)
  }
  /** 暂停代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460305.md
   */
  pause(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.pause', params, options)
  }
  /** 重启代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460411.md
   */
  restart(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.restart', params, options)
  }
  /** 条件查询批次列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460489.md
   */
  list(params: Types.FavorStockListParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.list', params, options)
  }
  /** 查询批次详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460564.md
   */
  get(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463358.md
   */
  merchants(params: Types.FavorStockScopeParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463442.md
   */
  items(params: Types.FavorStockScopeParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.stocks.items', params, options)
  }
}
export interface MarketingFavorStocksResource extends MarketingFavorStocks {}
export class MarketingFavorCoupons {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按创建方或可核销商户查询用户券。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534690.md
   */
  list(params: Types.FavorCouponListParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.coupons.list', params, options)
  }
  /** 发放指定批次代金券，可由授权发券方跨商户发放。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463767.md
   */
  send(params: Types.FavorCouponSendParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.coupons.send', params, options)
  }
  /** 查询代金券详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012486942.md
   */
  get(params: Types.FavorCouponGetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.coupons.get', params, options)
  }
}
export interface MarketingFavorCouponsResource extends MarketingFavorCoupons {}
export class MarketingFavorCallbacks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012464070.md
   */
  get(params: Types.FavorCallbackGetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.callbacks.get', params, options)
  }
  /** 设置代金券核销通知地址和回传 OpenID 的应用。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012464198.md
   */
  set(params: Types.FavorCallbackSetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.callbacks.set', params, options)
  }
}
export interface MarketingFavorCallbacksResource extends MarketingFavorCallbacks {}
export class MarketingFavorFlows {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.use = this.use.bind(this)
    this.refund = this.refund.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md
   */
  use(params: Types.FavorFlowParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.flows.use', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463523.md
   */
  refund(params: Types.FavorFlowParams, options?: RequestOptions) {
    return this.#executor.request('marketing.favor.flows.refund', params, options)
  }
  /** 在 30 秒内下载本客户端申请的代金券明细，校验文件摘要后返回原文。 */
  download(flow: Types.FavorFlow, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadFlow(flow, options)
  }
  /** 流式校验明细后创建文件，返回字节数，拒绝覆盖已有文件。 */
  downloadToFile(
    flow: Types.FavorFlow,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadFlowToFile(flow, path, options)
  }
}
export interface MarketingFavorFlowsResource extends MarketingFavorFlows {}
export class MarketingFavor {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #stocks?: MarketingFavorStocks
  get stocks(): MarketingFavorStocksResource {
    return (this.#stocks ??= new MarketingFavorStocks(this.#executor))
  }
  #coupons?: MarketingFavorCoupons
  get coupons(): MarketingFavorCouponsResource {
    return (this.#coupons ??= new MarketingFavorCoupons(this.#executor))
  }
  #callbacks?: MarketingFavorCallbacks
  get callbacks(): MarketingFavorCallbacksResource {
    return (this.#callbacks ??= new MarketingFavorCallbacks(this.#executor))
  }
  #flows?: MarketingFavorFlows
  get flows(): MarketingFavorFlowsResource {
    return (this.#flows ??= new MarketingFavorFlows(this.#executor))
  }
}
export interface MarketingFavorResource extends MarketingFavor {}
export class MarketingMedia {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557248.md
   */
  upload(params: Types.MarketingImageParams, options?: RequestOptions) {
    return this.#executor.request('marketing.media.upload', params, options)
  }
}
export interface MarketingMediaResource extends MarketingMedia {}
export class MarketingPartnerships {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.build = this.build.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380498.md
   */
  build(params: Types.MarketingPartnershipBuildParams, options?: RequestOptions) {
    return this.#executor.request('marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380536.md
   */
  list(params: Types.MarketingPartnershipListParams, options?: RequestOptions) {
    return this.#executor.request('marketing.partnerships.list', params, options)
  }
}
export interface MarketingPartnershipsResource extends MarketingPartnerships {}
export class MarketingBusiFavorStocks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建商家券批次，保留商户请求单号。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534855.md
   */
  create(params: Types.BusiFavorStockCreateParams, options?: RequestOptions) {
    return this.#executor.request('marketing.busiFavor.stocks.create', params, options)
  }
}
export interface MarketingBusiFavorStocksResource extends MarketingBusiFavorStocks {}
export class MarketingBusiFavorCoupons {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按商户身份、批次及状态查询用户的商家券。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534963.md
   */
  list(params: Types.BusiFavorCouponListParams, options?: RequestOptions) {
    return this.#executor.request('marketing.busiFavor.coupons.list', params, options)
  }
  /** 按券码与用户身份查询商家券详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535011.md
   */
  get(params: Types.BusiFavorCouponGetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.busiFavor.coupons.get', params, options)
  }
}
export interface MarketingBusiFavorCouponsResource extends MarketingBusiFavorCoupons {}
export class MarketingBusiFavor {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #stocks?: MarketingBusiFavorStocks
  get stocks(): MarketingBusiFavorStocksResource {
    return (this.#stocks ??= new MarketingBusiFavorStocks(this.#executor))
  }
  #coupons?: MarketingBusiFavorCoupons
  get coupons(): MarketingBusiFavorCouponsResource {
    return (this.#coupons ??= new MarketingBusiFavorCoupons(this.#executor))
  }
}
export interface MarketingBusiFavorResource extends MarketingBusiFavor {}
export class MarketingMemberCards {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.setRights = this.setRights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551213.md
   */
  setRights(params: Types.MemberCardRightsParams, options?: RequestOptions) {
    return this.#executor.request('marketing.memberCards.setRights', params, options)
  }
}
export interface MarketingMemberCardsResource extends MarketingMemberCards {}
export class MarketingPayGiftsMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.add = this.add.bind(this)
    this.remove = this.remove.bind(this)
  }
  /** 查询存量支付有礼活动的发券商户。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466149.md
   */
  list(params: Types.PayGiftMembersParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.merchants.list', params, options)
  }
  /** 新增存量支付有礼活动的发券商户，须核对失败列表。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466671.md
   */
  add(params: Types.PayGiftAddParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.merchants.add', params, options)
  }
  /** 移除存量支付有礼活动的发券商户。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466787.md
   */
  remove(params: Types.PayGiftRemoveParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.merchants.remove', params, options)
  }
}
export interface MarketingPayGiftsMerchantsResource extends MarketingPayGiftsMerchants {}
export class MarketingPayGiftsGoods {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 查询存量支付有礼活动的指定商品。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466448.md
   */
  list(params: Types.PayGiftMembersParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.goods.list', params, options)
  }
}
export interface MarketingPayGiftsGoodsResource extends MarketingPayGiftsGoods {}
export class MarketingPayGifts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 创建支付有礼全场满额送，仅限仍有权限的存量接入。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012487898.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012064295.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012064366.md
   */
  create(params: Types.PayGiftCreateParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.create', params, options)
  }
  /** 查询存量支付有礼活动详情。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012487971.md
   */
  get(params: Types.PayGiftGetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.get', params, options)
  }
  /** 分页查询存量支付有礼活动，页码从零开始。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012489126.md
   */
  list(params: Types.PayGiftListParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.list', params, options)
  }
  /** 终止存量支付有礼活动，签名正文为空。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466523.md
   */
  terminate(params: Types.PayGiftGetParams, options?: RequestOptions) {
    return this.#executor.request('marketing.payGifts.terminate', params, options)
  }
  #merchants?: MarketingPayGiftsMerchants
  get merchants(): MarketingPayGiftsMerchantsResource {
    return (this.#merchants ??= new MarketingPayGiftsMerchants(this.#executor))
  }
  #goods?: MarketingPayGiftsGoods
  get goods(): MarketingPayGiftsGoodsResource {
    return (this.#goods ??= new MarketingPayGiftsGoods(this.#executor))
  }
}
export interface MarketingPayGiftsResource extends MarketingPayGifts {}
export class Marketing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #favor?: MarketingFavor
  get favor(): MarketingFavorResource {
    return (this.#favor ??= new MarketingFavor(this.#executor))
  }
  #media?: MarketingMedia
  get media(): MarketingMediaResource {
    return (this.#media ??= new MarketingMedia(this.#executor))
  }
  #partnerships?: MarketingPartnerships
  get partnerships(): MarketingPartnershipsResource {
    return (this.#partnerships ??= new MarketingPartnerships(this.#executor))
  }
  #busiFavor?: MarketingBusiFavor
  get busiFavor(): MarketingBusiFavorResource {
    return (this.#busiFavor ??= new MarketingBusiFavor(this.#executor))
  }
  #memberCards?: MarketingMemberCards
  get memberCards(): MarketingMemberCardsResource {
    return (this.#memberCards ??= new MarketingMemberCards(this.#executor))
  }
  #payGifts?: MarketingPayGifts
  get payGifts(): MarketingPayGiftsResource {
    return (this.#payGifts ??= new MarketingPayGifts(this.#executor))
  }
}
export interface MarketingResource extends Marketing {}
export class BusinessCircle {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.notifyPoints = this.notifyPoints.bind(this)
    this.getAuthorization = this.getAuthorization.bind(this)
    this.getPointsStatus = this.getPointsStatus.bind(this)
    this.syncParking = this.syncParking.bind(this)
  }
  /** 同步商圈会员积分结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534698.md
   */
  notifyPoints(params: Types.BusinessCircleNotifyPointsParams, options?: RequestOptions) {
    return this.#executor.request('businessCircle.notifyPoints', params, options)
  }
  /** 查询商圈会员积分服务授权状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534848.md
   */
  getAuthorization(params: Types.BusinessCircleGetAuthorizationParams, options?: RequestOptions) {
    return this.#executor.request('businessCircle.getAuthorization', params, options)
  }
  /** 查询商圈会员当日待积分状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534994.md
   */
  getPointsStatus(params: Types.BusinessCircleGetPointsStatusParams, options?: RequestOptions) {
    return this.#executor.request('businessCircle.getPointsStatus', params, options)
  }
  /** 同步商圈会员车辆进出场状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535502.md
   */
  syncParking(params: Types.BusinessCircleSyncParkingParams, options?: RequestOptions) {
    return this.#executor.request('businessCircle.syncParking', params, options)
  }
}
export interface BusinessCircleResource extends BusinessCircle {}
export class SmartGuideGuides {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.assign = this.assign.bind(this)
  }
  /** 查询门店服务人员并解密姓名、手机号码。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535123.md
   */
  list(params: Types.SmartGuideListParams, options?: RequestOptions) {
    return this.#executor.request('smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535138.md
   */
  create(params: Types.SmartGuideCreateParams, options?: RequestOptions) {
    return this.#executor.request('smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535160.md
   */
  update(params: Types.SmartGuideUpdateParams, options?: RequestOptions) {
    return this.#executor.request('smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535161.md
   */
  assign(params: Types.SmartGuideAssignParams, options?: RequestOptions) {
    return this.#executor.request('smartGuide.guides.assign', params, options)
  }
}
export interface SmartGuideGuidesResource extends SmartGuideGuides {}
export class SmartGuide {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #guides?: SmartGuideGuides
  get guides(): SmartGuideGuidesResource {
    return (this.#guides ??= new SmartGuideGuides(this.#executor))
  }
}
export interface SmartGuideResource extends SmartGuide {}
export class PayScoreOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.cancel = this.cancel.bind(this)
    this.complete = this.complete.bind(this)
    this.modify = this.modify.bind(this)
    this.sync = this.sync.bind(this)
  }
  /** 创建支付分订单并获取确认页凭证。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587900.md
   */
  create(params: Types.PayScoreOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.create', params, options)
  }
  /** 按商户服务订单号或确认页查单 ID 查询支付分订单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587902.md
   */
  get(params: Types.PayScoreOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.get', params, options)
  }
  /** 取消未完成的支付分订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587905.md
   */
  cancel(params: Types.PayScoreOrderCancelParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.cancel', params, options)
  }
  /** 完结支付分订单并按实际明细收款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587955.md
   */
  complete(params: Types.PayScoreOrderCompleteParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.complete', params, options)
  }
  /** 下调待支付的支付分订单金额。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587957.md
   */
  modify(params: Types.PayScoreOrderModifyParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.modify', params, options)
  }
  /** 同步已在其他渠道收款的支付分订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587962.md
   */
  sync(params: Types.PayScoreOrderSyncParams, options?: RequestOptions) {
    return this.#executor.request('payScore.orders.sync', params, options)
  }
}
export interface PayScoreOrdersResource extends PayScoreOrders {}
export class PayScoreRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分申请退款，使用收款明细中的扣款单号。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587971.md
   */
  create(params: Types.PayScoreRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('payScore.refunds.create', params, options)
  }
  /** 支付分按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587973.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions) {
    return this.#executor.request('payScore.refunds.get', params, options)
  }
}
export interface PayScoreRefundsResource extends PayScoreRefunds {}
export class PayScore {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #orders?: PayScoreOrders
  get orders(): PayScoreOrdersResource {
    return (this.#orders ??= new PayScoreOrders(this.#executor))
  }
  #refunds?: PayScoreRefunds
  get refunds(): PayScoreRefundsResource {
    return (this.#refunds ??= new PayScoreRefunds(this.#executor))
  }
}
export interface PayScoreResource extends PayScore {}
export class MobilePlusContracts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.presign = this.presign.bind(this)
    this.get = this.get.bind(this)
    this.getByOutContractNo = this.getByOutContractNo.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 申请高速手机+预签约，仅开放小程序签约。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039012.md
   */
  presign(params: Types.MobilePlusPresignParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.contracts.presign', params, options)
  }
  /** 按微信协议号查约，须核对本地签约记录。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039016.md
   */
  get(params: Types.MobilePlusContractGetParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.contracts.get', params, options)
  }
  /** 按方案和商户签约号查约，须传签约用户 OpenID。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039034.md
   */
  getByOutContractNo(
    params: Types.MobilePlusContractGetByOutContractNoParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('mobilePlus.contracts.getByOutContractNo', params, options)
  }
  /** 发起高速手机+解约，解约中须查证，禁止循环重试。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039052.md
   */
  terminate(params: Types.MobilePlusTerminateParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.contracts.terminate', params, options)
  }
}
export interface MobilePlusContractsResource extends MobilePlusContracts {}
export class MobilePlusOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交高速手机+异步代扣，受理后用原单号查证。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039068.md
   */
  create(params: Types.MobilePlusOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.orders.create', params, options)
  }
  /** 按商户订单号查询高速手机+代扣结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070042584.md
   */
  get(params: Types.MobilePlusOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.orders.get', params, options)
  }
}
export interface MobilePlusOrdersResource extends MobilePlusOrders {}
export class MobilePlusRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 高速手机免密申请退款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4071039135.md
   */
  create(params: Types.RefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.refunds.create', params, options)
  }
  /** 高速手机免密按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4071039243.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions) {
    return this.#executor.request('mobilePlus.refunds.get', params, options)
  }
}
export interface MobilePlusRefundsResource extends MobilePlusRefunds {}
export class MobilePlus {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #contracts?: MobilePlusContracts
  get contracts(): MobilePlusContractsResource {
    return (this.#contracts ??= new MobilePlusContracts(this.#executor))
  }
  #orders?: MobilePlusOrders
  get orders(): MobilePlusOrdersResource {
    return (this.#orders ??= new MobilePlusOrders(this.#executor))
  }
  #refunds?: MobilePlusRefunds
  get refunds(): MobilePlusRefundsResource {
    return (this.#refunds ??= new MobilePlusRefunds(this.#executor))
  }
}
export interface MobilePlusResource extends MobilePlus {}
export class ParkingEntries {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533937.md
   */
  create(params: Types.ParkingEntryCreateParams, options?: RequestOptions) {
    return this.#executor.request('parking.entries.create', params, options)
  }
}
export interface ParkingEntriesResource extends ParkingEntries {}
export class ParkingServices {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.find = this.find.bind(this)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534043.md
   */
  find(params: Types.ParkingServiceFindParams, options?: RequestOptions) {
    return this.#executor.request('parking.services.find', params, options)
  }
}
export interface ParkingServicesResource extends ParkingServices {}
export class ParkingOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534308.md
   */
  get(params: Types.ParkingOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('parking.orders.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534352.md
   */
  create(params: Types.ParkingOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('parking.orders.create', params, options)
  }
}
export interface ParkingOrdersResource extends ParkingOrders {}
export class ParkingRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分停车申请退款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557131.md
   */
  create(params: Types.RefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('parking.refunds.create', params, options)
  }
  /** 支付分停车按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557161.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions) {
    return this.#executor.request('parking.refunds.get', params, options)
  }
}
export interface ParkingRefundsResource extends ParkingRefunds {}
export class Parking {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #entries?: ParkingEntries
  get entries(): ParkingEntriesResource {
    return (this.#entries ??= new ParkingEntries(this.#executor))
  }
  #services?: ParkingServices
  get services(): ParkingServicesResource {
    return (this.#services ??= new ParkingServices(this.#executor))
  }
  #orders?: ParkingOrders
  get orders(): ParkingOrdersResource {
    return (this.#orders ??= new ParkingOrders(this.#executor))
  }
  #refunds?: ParkingRefunds
  get refunds(): ParkingRefundsResource {
    return (this.#refunds ??= new ParkingRefunds(this.#executor))
  }
}
export interface ParkingResource extends Parking {}
export class MedicalOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 创建医保自费混合订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md
   */
  create(params: Types.MedicalOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('medical.orders.create', params, options)
  }
  /** 按医保自费混合订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781479.md
   */
  get(
    params: Extract<Types.MedicalOrderGetParams, { mix_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder>
  /** 按下单方订单号查医保混合单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md
   */
  get(
    params: Extract<Types.MedicalOrderGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder>
  /** 按医保自费混合订单号查单或按下单方订单号查医保混合单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781479.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md
   */
  get(params: Types.MedicalOrderGetParams, options?: RequestOptions): APIPromise<Types.MedicalOrder>
  get(params: Types.MedicalOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('medical.orders.get', params, options)
  }
}
export interface MedicalOrdersResource extends MedicalOrders {}
export class MedicalRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 医保退款成功后主动同步结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781561.md
   */
  notify(params: Types.MedicalRefundNotifyParams, options?: RequestOptions) {
    return this.#executor.request('medical.refunds.notify', params, options)
  }
}
export interface MedicalRefundsResource extends MedicalRefunds {}
export class Medical {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #orders?: MedicalOrders
  get orders(): MedicalOrdersResource {
    return (this.#orders ??= new MedicalOrders(this.#executor))
  }
  #refunds?: MedicalRefunds
  get refunds(): MedicalRefundsResource {
    return (this.#refunds ??= new MedicalRefunds(this.#executor))
  }
}
export interface MedicalResource extends Medical {}
export class TransferBatchesReceipts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.apply = this.apply.bind(this)
    this.get = this.get.bind(this)
    this.applyDetail = this.applyDetail.bind(this)
    this.getDetail = this.getDetail.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请批次电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458946.md
   */
  apply(params: Types.LegacyBatchReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.receipts.apply', params, options)
  }
  /** 查询批次电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458950.md
   */
  get(params: Types.LegacyBatchReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.receipts.get', params, options)
  }
  /** 申请转账明细电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458967.md
   */
  applyDetail(params: Types.LegacyBatchDetailReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.receipts.applyDetail', params, options)
  }
  /** 查询转账明细电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458972.md
   */
  getDetail(params: Types.LegacyBatchDetailReceiptParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.receipts.getDetail', params, options)
  }
  /** 仅接收本客户端验签的已完成批次或明细回单，十分钟内校验原文摘要。 */
  download(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadBatchReceipt(receipt, options)
  }
  /** 下载旧版回单到新文件，校验后返回字节数。 */
  downloadToFile(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadBatchReceiptToFile(receipt, path, options)
  }
}
export interface TransferBatchesReceiptsResource extends TransferBatchesReceipts {}
export class TransferBatches {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.getDetail = this.getDetail.bind(this)
  }
  /** 发起存量商家批次转账。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md
   */
  create(params: Types.LegacyBatchCreateParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.create', params, options)
  }
  /** 按微信批次单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md
   */
  get(
    params: Extract<Types.LegacyBatchGetParams, { batch_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  /** 按商家批次单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md
   */
  get(
    params: Extract<Types.LegacyBatchGetParams, { out_batch_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  /** 按微信批次单号查询或按商家批次单号查询。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md
   */
  get(
    params: Types.LegacyBatchGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  get(params: Types.LegacyBatchGetParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.get', params, options)
  }
  /** 按微信批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   */
  getDetail(
    params: Extract<Types.LegacyBatchDetailParams, { batch_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按商家批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  getDetail(
    params: Extract<Types.LegacyBatchDetailParams, { out_batch_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按微信批次和明细单号查询或按商家批次和明细单号查询。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfers。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  getDetail(
    params: Types.LegacyBatchDetailParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  getDetail(params: Types.LegacyBatchDetailParams, options?: RequestOptions) {
    return this.#executor.request('transferBatches.getDetail', params, options)
  }
  #receipts?: TransferBatchesReceipts
  get receipts(): TransferBatchesReceiptsResource {
    return (this.#receipts ??= new TransferBatchesReceipts(this.#executor))
  }
}
export interface TransferBatchesResource extends TransferBatches {}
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
  #combineTransactions?: CombineTransactions
  get combineTransactions(): CombineTransactionsResource {
    return (this.#combineTransactions ??= new CombineTransactions(this.#executor))
  }
  #bills?: Bills
  get bills(): BillsResource {
    return (this.#bills ??= new Bills(this.#executor))
  }
  #security?: Security
  get security(): SecurityResource {
    return (this.#security ??= new Security(this.#executor))
  }
  #certificates?: Certificates
  get certificates(): CertificatesResource {
    return (this.#certificates ??= new Certificates(this.#executor))
  }
  #profitSharing?: ProfitSharing
  get profitSharing(): ProfitSharingResource {
    return (this.#profitSharing ??= new ProfitSharing(this.#executor))
  }
  #transfers?: Transfers
  get transfers(): TransfersResource {
    return (this.#transfers ??= new Transfers(this.#executor))
  }
  #complaints?: Complaints
  get complaints(): ComplaintsResource {
    return (this.#complaints ??= new Complaints(this.#executor))
  }
  #papay?: Papay
  get papay(): PapayResource {
    return (this.#papay ??= new Papay(this.#executor))
  }
  #marketing?: Marketing
  get marketing(): MarketingResource {
    return (this.#marketing ??= new Marketing(this.#executor))
  }
  #businessCircle?: BusinessCircle
  get businessCircle(): BusinessCircleResource {
    return (this.#businessCircle ??= new BusinessCircle(this.#executor))
  }
  #smartGuide?: SmartGuide
  get smartGuide(): SmartGuideResource {
    return (this.#smartGuide ??= new SmartGuide(this.#executor))
  }
  #payScore?: PayScore
  get payScore(): PayScoreResource {
    return (this.#payScore ??= new PayScore(this.#executor))
  }
  #mobilePlus?: MobilePlus
  get mobilePlus(): MobilePlusResource {
    return (this.#mobilePlus ??= new MobilePlus(this.#executor))
  }
  #parking?: Parking
  get parking(): ParkingResource {
    return (this.#parking ??= new Parking(this.#executor))
  }
  #medical?: Medical
  get medical(): MedicalResource {
    return (this.#medical ??= new Medical(this.#executor))
  }
  #transferBatches?: TransferBatches
  get transferBatches(): TransferBatchesResource {
    return (this.#transferBatches ??= new TransferBatches(this.#executor))
  }
}
export class PartnerTransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** APP 下单，获取预支付标识。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080231.md
   */
  prepay(params: Types.PartnerAppPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.app.prepay', params, options)
  }
}
export interface PartnerTransactionsAppResource extends PartnerTransactionsApp {}
export class PartnerTransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** H5 下单，获取收银台跳转链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012738604.md
   */
  prepay(params: Types.PartnerH5PrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.transactions.h5.prepay', params, options)
  }
}
export interface PartnerTransactionsH5Resource extends PartnerTransactionsH5 {}
export class PartnerTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** Native 下单，获取二维码链接。普通服务商，不自动重试。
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
  /** JSAPI 或小程序下单，获取预支付标识。普通服务商，不自动重试。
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
  #app?: PartnerTransactionsApp
  get app(): PartnerTransactionsAppResource {
    return (this.#app ??= new PartnerTransactionsApp(this.#executor))
  }
  #h5?: PartnerTransactionsH5
  get h5(): PartnerTransactionsH5Resource {
    return (this.#h5 ??= new PartnerTransactionsH5(this.#executor))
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
  /** 按商户订单号查单或按微信支付订单号查单。普通服务商、平台商户，可显式开启瞬时故障重试。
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
  /** 关闭未支付订单。普通服务商、平台商户，不自动重试。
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
    this.applyAbnormal = this.applyAbnormal.bind(this)
  }
  /** 申请境内退款，受理后需另行确认最终结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739034
   */
  create(params: Types.PartnerRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739043
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.refunds.get', params, options)
  }
  /** 对异常退款单申请退至银行卡。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013335389.md
   */
  applyAbnormal(params: Types.PartnerAbnormalRefundParams, options?: RequestOptions) {
    return this.#executor.request('partner.refunds.applyAbnormal', params, options)
  }
}
export interface PartnerRefundsResource extends PartnerRefunds {}
export class PartnerCombineTransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** JSAPI 或小程序合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012757938.md
   */
  prepay(params: Types.PartnerCombineJsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.jsapi.prepay', params, options)
  }
}
export interface PartnerCombineTransactionsJsapiResource extends PartnerCombineTransactionsJsapi {}
export class PartnerCombineTransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** APP 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758021.md
   */
  prepay(params: Types.PartnerCombineAppPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.app.prepay', params, options)
  }
}
export interface PartnerCombineTransactionsAppResource extends PartnerCombineTransactionsApp {}
export class PartnerCombineTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** Native 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758240.md
   */
  prepay(params: Types.PartnerCombineNativePrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.native.prepay', params, options)
  }
}
export interface PartnerCombineTransactionsNativeResource extends PartnerCombineTransactionsNative {}
export class PartnerCombineTransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** H5 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758208.md
   */
  prepay(params: Types.PartnerCombineH5PrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.h5.prepay', params, options)
  }
}
export interface PartnerCombineTransactionsH5Resource extends PartnerCombineTransactionsH5 {}
export class PartnerCombineTransactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  #jsapi?: PartnerCombineTransactionsJsapi
  get jsapi(): PartnerCombineTransactionsJsapiResource {
    return (this.#jsapi ??= new PartnerCombineTransactionsJsapi(this.#executor))
  }
  #app?: PartnerCombineTransactionsApp
  get app(): PartnerCombineTransactionsAppResource {
    return (this.#app ??= new PartnerCombineTransactionsApp(this.#executor))
  }
  #native?: PartnerCombineTransactionsNative
  get native(): PartnerCombineTransactionsNativeResource {
    return (this.#native ??= new PartnerCombineTransactionsNative(this.#executor))
  }
  #h5?: PartnerCombineTransactionsH5
  get h5(): PartnerCombineTransactionsH5Resource {
    return (this.#h5 ??= new PartnerCombineTransactionsH5(this.#executor))
  }
  /** 按合单商户订单号查询合单。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013462164.md
   */
  get(params: Types.CombineTransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.get', params, options)
  }
  /** 关闭整笔未支付合单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013462171.md
   */
  close(params: Types.PartnerCombineTransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('partner.combineTransactions.close', params, options)
  }
}
export interface PartnerCombineTransactionsResource extends PartnerCombineTransactions {}
export class PartnerBills {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.trade = this.trade.bind(this)
    this.fundFlow = this.fundFlow.bind(this)
    this.subMerchantFundFlow = this.subMerchantFundFlow.bind(this)
    this.profitSharing = this.profitSharing.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请全部或指定子商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080595.md
   */
  trade(params: Types.PartnerTradeBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.bills.trade', params, options)
  }
  /** 申请服务商自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080596.md
   */
  fundFlow(params: Types.FundFlowBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.bills.fundFlow', params, options)
  }
  /** 申请单个子商户的加密资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760249.md
   */
  subMerchantFundFlow(params: Types.SubMerchantFundFlowBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.bills.subMerchantFundFlow', params, options)
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761140.md
   */
  profitSharing(params: Types.PartnerProfitSharingBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.bills.profitSharing', params, options)
  }
  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要后返回原文。 */
  download(
    bill: Types.Bill | Types.SubMerchantBill,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options)
  }
  /** 流式下载到本地，全部校验通过后创建目标文件并返回字节数。已有文件不会被覆盖。 */
  downloadToFile(
    bill: Types.Bill | Types.SubMerchantBill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options)
  }
}
export interface PartnerBillsResource extends PartnerBills {}
export class PartnerSecurity {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.echo = this.echo.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通服务商、平台商户、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015139289.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions) {
    return this.#executor.request('partner.security.echo', params, options)
  }
}
export interface PartnerSecurityResource extends PartnerSecurity {}
export class PartnerCertificates {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 下载已加密的平台证书列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012715700.md
   */
  list(params: Types.CertificateListParams, options?: RequestOptions) {
    return this.#executor.request('partner.certificates.list', params, options)
  }
}
export interface PartnerCertificatesResource extends PartnerCertificates {}
export class PartnerProfitSharingReceivers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 为特约商户添加分账接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012690944.md
   */
  add(params: Types.PartnerProfitSharingReceiverAddParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.receivers.add', params, options)
  }
  /** 为特约商户删除分账接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466868.md
   */
  delete(params: Types.PartnerProfitSharingReceiverDeleteParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.receivers.delete', params, options)
  }
}
export interface PartnerProfitSharingReceiversResource extends PartnerProfitSharingReceivers {}
export class PartnerProfitSharingReturns {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 代特约商户向商户号接收方申请分账回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466854.md
   */
  create(params: Types.PartnerProfitSharingReturnCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.returns.create', params, options)
  }
  /** 按特约商户号及原商户单号查询分账回退结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466858.md
   */
  get(params: Types.PartnerProfitSharingReturnGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.returns.get', params, options)
  }
}
export interface PartnerProfitSharingReturnsResource extends PartnerProfitSharingReturns {}
export class PartnerProfitSharing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.remaining = this.remaining.bind(this)
    this.maxRatio = this.maxRatio.bind(this)
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询订单剩余待分金额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012457927.md
   */
  remaining(params: Types.ProfitSharingRemainingParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.remaining', params, options)
  }
  /** 查询特约商户最大分账比例。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466864.md
   */
  maxRatio(params: Types.ProfitSharingMaxRatioParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.maxRatio', params, options)
  }
  /** 查询分账或解冻结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466850.md
   */
  get(params: Types.PartnerProfitSharingGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.get', params, options)
  }
  /** 按接收方明细请求分账。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012690683.md
   */
  create(params: Types.PartnerProfitSharingCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.create', params, options)
  }
  /** 解冻订单剩余待分资金。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466860.md
   */
  unfreeze(params: Types.PartnerProfitSharingUnfreezeParams, options?: RequestOptions) {
    return this.#executor.request('partner.profitSharing.unfreeze', params, options)
  }
  #receivers?: PartnerProfitSharingReceivers
  get receivers(): PartnerProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerProfitSharingReceivers(this.#executor))
  }
  #returns?: PartnerProfitSharingReturns
  get returns(): PartnerProfitSharingReturnsResource {
    return (this.#returns ??= new PartnerProfitSharingReturns(this.#executor))
  }
}
export interface PartnerProfitSharingResource extends PartnerProfitSharing {}
export class PartnerMedia {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.uploadVideo = this.uploadVideo.bind(this)
  }
  /** 上传图片或 PDF。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760490.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016276333.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760509.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760432.md
   */
  upload(params: Types.PartnerMediaUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.media.upload', params, options)
  }
  /** 上传视频。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761084.md
   */
  uploadVideo(params: Types.PartnerMediaUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.media.uploadVideo', params, options)
  }
}
export interface PartnerMediaResource extends PartnerMedia {}
export class PartnerSubMerchantsVerifications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起不活跃商户身份核实。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471357.md
   */
  create(params: Types.InactiveVerificationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.verifications.create', params, options)
  }
  /** 查询不活跃商户身份核实结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471359.md
   */
  get(params: Types.InactiveVerificationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.verifications.get', params, options)
  }
}
export interface PartnerSubMerchantsVerificationsResource extends PartnerSubMerchantsVerifications {}
export class PartnerSubMerchantsApplications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交特约商户申请单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012719997.md
   */
  create(params: Types.SubApplicationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.applications.create', params, options)
  }
  /** 按申请单号查询特约商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697052.md
   */
  get(
    params: Extract<Types.SubApplicationGetParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  /** 按业务申请编号查询特约商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697168.md
   */
  get(
    params: Extract<Types.SubApplicationGetParams, { business_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  /** 按申请单号查询特约商户申请状态或按业务申请编号查询特约商户申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697052.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697168.md
   */
  get(
    params: Types.SubApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  get(params: Types.SubApplicationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.applications.get', params, options)
  }
}
export interface PartnerSubMerchantsApplicationsResource extends PartnerSubMerchantsApplications {}
export class PartnerSubMerchantsSettlement {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.modify = this.modify.bind(this)
    this.get = this.get.bind(this)
    this.getApplication = this.getApplication.bind(this)
  }
  /** 修改结算账户。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761102.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761138.md
   */
  modify(params: Types.SubSettlementModifyParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.settlement.modify', params, options)
  }
  /** 查询结算账户。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761113.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761142.md
   */
  get(params: Types.SubSettlementGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.settlement.get', params, options)
  }
  /** 查询结算账户修改申请状态。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761120.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761169.md
   */
  getApplication(params: Types.SubSettlementGetApplicationParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.settlement.getApplication', params, options)
  }
}
export interface PartnerSubMerchantsSettlementResource extends PartnerSubMerchantsSettlement {}
export class PartnerSubMerchantsLimitations {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询子商户管控情况。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012803072.md
   */
  get(params: Types.SubMerchantLimitationsParams, options?: RequestOptions) {
    return this.#executor.request('partner.subMerchants.limitations.get', params, options)
  }
}
export interface PartnerSubMerchantsLimitationsResource extends PartnerSubMerchantsLimitations {}
export class PartnerSubMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #verifications?: PartnerSubMerchantsVerifications
  get verifications(): PartnerSubMerchantsVerificationsResource {
    return (this.#verifications ??= new PartnerSubMerchantsVerifications(this.#executor))
  }
  #applications?: PartnerSubMerchantsApplications
  get applications(): PartnerSubMerchantsApplicationsResource {
    return (this.#applications ??= new PartnerSubMerchantsApplications(this.#executor))
  }
  #settlement?: PartnerSubMerchantsSettlement
  get settlement(): PartnerSubMerchantsSettlementResource {
    return (this.#settlement ??= new PartnerSubMerchantsSettlement(this.#executor))
  }
  #limitations?: PartnerSubMerchantsLimitations
  get limitations(): PartnerSubMerchantsLimitationsResource {
    return (this.#limitations ??= new PartnerSubMerchantsLimitations(this.#executor))
  }
}
export interface PartnerSubMerchantsResource extends PartnerSubMerchants {}
export class PartnerBanks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.personal = this.personal.bind(this)
    this.corporate = this.corporate.bind(this)
    this.branches = this.branches.bind(this)
  }
  /** 查询对私银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697583.md
   */
  personal(params: Types.BankListParams, options?: RequestOptions) {
    return this.#executor.request('partner.banks.personal', params, options)
  }
  /** 查询对公银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697626.md
   */
  corporate(params: Types.BankListParams, options?: RequestOptions) {
    return this.#executor.request('partner.banks.corporate', params, options)
  }
  /** 查询支行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697673.md
   */
  branches(params: Types.BankBranchListParams, options?: RequestOptions) {
    return this.#executor.request('partner.banks.branches', params, options)
  }
}
export interface PartnerBanksResource extends PartnerBanks {}
export class PartnerComplaintsNotifications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 创建投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012458106.md
   */
  create(params: Types.ComplaintNotificationAddressParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.notifications.create', params, options)
  }
  /** 查询投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459065.md
   */
  get(params: Types.ComplaintNotificationEmptyParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.notifications.get', params, options)
  }
  /** 更新投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459287.md
   */
  update(params: Types.ComplaintNotificationAddressParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.notifications.update', params, options)
  }
  /** 删除投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460474.md
   */
  delete(params: Types.ComplaintNotificationEmptyParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.notifications.delete', params, options)
  }
}
export interface PartnerComplaintsNotificationsResource extends PartnerComplaintsNotifications {}
export class PartnerComplaintsImages {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467222.md
   */
  upload(params: Types.ComplaintImageUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467223.md
   */
  download(params: Types.ComplaintImageDownloadParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.images.download', params, options)
  }
}
export interface PartnerComplaintsImagesResource extends PartnerComplaintsImages {}
export class PartnerComplaints {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.history = this.history.bind(this)
    this.respond = this.respond.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.respondImmediate = this.respondImmediate.bind(this)
  }
  /** 查询投诉单列表。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691285.md
   */
  list(params: Types.ComplaintListParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.list', params, options)
  }
  /** 查询投诉单详情。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691648.md
   */
  get(params: Types.ComplaintGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.get', params, options)
  }
  /** 查询投诉单协商历史。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691802.md
   */
  history(params: Types.ComplaintHistoryParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.history', params, options)
  }
  #notifications?: PartnerComplaintsNotifications
  get notifications(): PartnerComplaintsNotificationsResource {
    return (this.#notifications ??= new PartnerComplaintsNotifications(this.#executor))
  }
  /** 回复投诉用户。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467213.md
   */
  respond(params: Types.ComplaintRespondParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.respond', params, options)
  }
  /** 反馈投诉处理完成。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467217.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.complete', params, options)
  }
  /** 更新退款审批结果。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467218.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('partner.complaints.updateRefundProgress', params, options)
  }
  /** 回复需要即时服务的投诉单。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017151726.md
   */
  respondImmediate(params: Types.ComplaintRespondImmediateParams, options?: RequestOptions) {
    return this.#executor.request('partner.complaints.respondImmediate', params, options)
  }
  #images?: PartnerComplaintsImages
  get images(): PartnerComplaintsImagesResource {
    return (this.#images ??= new PartnerComplaintsImages(this.#executor))
  }
}
export interface PartnerComplaintsResource extends PartnerComplaints {}
export class PartnerEcommerceApplications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.revoke = this.revoke.bind(this)
  }
  /** 提交平台二级商户进件申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012713017.md
   */
  create(params: Types.EcommerceApplicationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.applications.create', params, options)
  }
  /** 按业务申请编号查询二级商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691376.md
   */
  get(
    params: Extract<Types.EcommerceApplicationGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  /** 按微信支付申请单号查询二级商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691469.md
   */
  get(
    params: Extract<Types.EcommerceApplicationGetParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  /** 按业务申请编号查询二级商户申请状态或按微信支付申请单号查询二级商户申请状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691376.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691469.md
   */
  get(
    params: Types.EcommerceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  get(params: Types.EcommerceApplicationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.applications.get', params, options)
  }
  /** 按业务申请编号撤销二级商户进件申请。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616721.md
   */
  revoke(
    params: Extract<Types.EcommerceApplicationRevokeParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  /** 按微信支付申请单号撤销二级商户进件申请。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616720.md
   */
  revoke(
    params: Extract<Types.EcommerceApplicationRevokeParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  /** 按业务申请编号撤销二级商户进件申请或按微信支付申请单号撤销二级商户进件申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616721.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616720.md
   */
  revoke(
    params: Types.EcommerceApplicationRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  revoke(params: Types.EcommerceApplicationRevokeParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.applications.revoke', params, options)
  }
}
export interface PartnerEcommerceApplicationsResource extends PartnerEcommerceApplications {}
export class PartnerEcommerceCancellations {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.validate = this.validate.bind(this)
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 校验二级商户注销资格并查询实时余额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016420099.md
   */
  validate(params: Types.EcommerceCancellationValidateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.cancellations.validate', params, options)
  }
  /** 提交二级商户注销或注销提现申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892756.md
   */
  create(params: Types.EcommerceCancellationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.cancellations.create', params, options)
  }
  /** 按商户申请单号查询注销提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892759.md
   */
  get(
    params: Extract<Types.EcommerceCancellationGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  /** 按微信支付申请单号查询注销提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892765.md
   */
  get(
    params: Extract<Types.EcommerceCancellationGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  /** 按商户申请单号查询注销提现状态或按微信支付申请单号查询注销提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892759.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892765.md
   */
  get(
    params: Types.EcommerceCancellationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  get(params: Types.EcommerceCancellationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.cancellations.get', params, options)
  }
}
export interface PartnerEcommerceCancellationsResource extends PartnerEcommerceCancellations {}
export class PartnerEcommerceSubjects {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.listSubMerchants = this.listSubMerchants.bind(this)
  }
  /** 按主体类型和证件号码分页查询子商户列表。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4033742105.md
   */
  listSubMerchants(params: Types.EcommerceSubjectListParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subjects.listSubMerchants', params, options)
  }
}
export interface PartnerEcommerceSubjectsResource extends PartnerEcommerceSubjects {}
export class PartnerEcommerceSubjectChanges {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.revoke = this.revoke.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交商户主体资料变更申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090649.md
   */
  create(params: Types.EcommerceSubjectChangeCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subjectChanges.create', params, options)
  }
  /** 撤销编辑中、审核中或已驳回的主体变更申请，检查 result 确认是否成功。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090672.md
   */
  revoke(params: Types.EcommerceSubjectChangeRevokeParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subjectChanges.revoke', params, options)
  }
  /** 按商户号和业务申请编号查询主体变更申请。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090667.md
   */
  get(
    params: Extract<Types.EcommerceSubjectChangeGetParams, { merchant_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  /** 按微信支付申请单号查询主体变更申请。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090655.md
   */
  get(
    params: Extract<Types.EcommerceSubjectChangeGetParams, { apply_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  /** 按商户号和业务申请编号查询主体变更申请或按微信支付申请单号查询主体变更申请。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090667.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090655.md
   */
  get(
    params: Types.EcommerceSubjectChangeGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  get(params: Types.EcommerceSubjectChangeGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subjectChanges.get', params, options)
  }
}
export interface PartnerEcommerceSubjectChangesResource extends PartnerEcommerceSubjectChanges {}
export class PartnerEcommerceProfitSharingReturns {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 对已完成且商户接收成功的明细发起电商分账回退。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477737.md
   */
  create(params: Types.EcommerceSharingReturnCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.returns.create', params, options)
  }
  /** 按原分账单与商户回退单号查询电商分账回退。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477740.md
   */
  get(params: Types.EcommerceSharingReturnGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.returns.get', params, options)
  }
}
export interface PartnerEcommerceProfitSharingReturnsResource extends PartnerEcommerceProfitSharingReturns {}
export class PartnerEcommerceProfitSharingReceivers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 为整个平台添加电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477758.md
   */
  add(params: Types.EcommerceSharingReceiverAddParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.receivers.add', params, options)
  }
  /** 从平台共享列表删除电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477759.md
   */
  delete(params: Types.EcommerceSharingReceiverDeleteParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.profitSharing.receivers.delete',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceProfitSharingReceiversResource extends PartnerEcommerceProfitSharingReceivers {}
export class PartnerEcommerceProfitSharing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
    this.remaining = this.remaining.bind(this)
  }
  /** 按平台二级商户和接收方明细请求电商分账。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691594.md
   */
  create(params: Types.EcommerceSharingCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.create', params, options)
  }
  /** 查询电商分账或解冻结果，逐笔核对接收方。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477734.md
   */
  get(params: Types.EcommerceSharingGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.get', params, options)
  }
  #returns?: PartnerEcommerceProfitSharingReturns
  get returns(): PartnerEcommerceProfitSharingReturnsResource {
    return (this.#returns ??= new PartnerEcommerceProfitSharingReturns(this.#executor))
  }
  /** 以新的分账单号解冻二级商户剩余待分资金。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477745.md
   */
  unfreeze(params: Types.EcommerceSharingUnfreezeParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.unfreeze', params, options)
  }
  /** 查询电商订单剩余待分金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477751.md
   */
  remaining(params: Types.EcommerceSharingRemainingParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.profitSharing.remaining', params, options)
  }
  #receivers?: PartnerEcommerceProfitSharingReceivers
  get receivers(): PartnerEcommerceProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerEcommerceProfitSharingReceivers(this.#executor))
  }
}
export interface PartnerEcommerceProfitSharingResource extends PartnerEcommerceProfitSharing {}
export class PartnerEcommerceSubsidies {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.return = this.return.bind(this)
    this.cancel = this.cancel.bind(this)
  }
  /** 在支付结算后、分账前请求补差。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477631.md
   */
  create(params: Types.EcommerceSubsidyCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subsidies.create', params, options)
  }
  /** 按原补差单请求补差回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477636.md
   */
  return(params: Types.EcommerceSubsidyReturnParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subsidies.return', params, options)
  }
  /** 订单发生退款且不再需要补差时取消补差。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477639.md
   */
  cancel(params: Types.EcommerceSubsidyCancelParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.subsidies.cancel', params, options)
  }
}
export interface PartnerEcommerceSubsidiesResource extends PartnerEcommerceSubsidies {}
export class PartnerEcommerceRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.getReturnAdvance = this.getReturnAdvance.bind(this)
    this.returnAdvance = this.returnAdvance.bind(this)
    this.applyAbnormal = this.applyAbnormal.bind(this)
  }
  /** 申请电商退款，实际出资方和最终状态需查单确认。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476892.md
   */
  create(params: Types.EcommerceRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.refunds.create', params, options)
  }
  /** 按微信支付退款单号查询电商退款。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476908.md
   */
  get(
    params: Extract<Types.EcommerceRefundGetParams, { refund_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  /** 按商户退款单号查询电商退款。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476911.md
   */
  get(
    params: Extract<Types.EcommerceRefundGetParams, { out_refund_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  /** 按微信支付退款单号查询电商退款或按商户退款单号查询电商退款。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476908.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476911.md
   */
  get(
    params: Types.EcommerceRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  get(params: Types.EcommerceRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.refunds.get', params, options)
  }
  /** 查询原垫付退款的回补结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476916.md
   */
  getReturnAdvance(params: Types.EcommerceRefundAdvanceParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.refunds.getReturnAdvance', params, options)
  }
  /** 从二级商户回补已垫付的退款至平台账户。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476927.md
   */
  returnAdvance(params: Types.EcommerceRefundAdvanceParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.refunds.returnAdvance', params, options)
  }
  /** 对已确认异常的电商退款申请退至用户或商户银行卡。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015181616.md
   */
  applyAbnormal(params: Types.EcommerceRefundAbnormalParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.refunds.applyAbnormal', params, options)
  }
}
export interface PartnerEcommerceRefundsResource extends PartnerEcommerceRefunds {}
export class PartnerEcommerceBalancesSubMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.dayEnd = this.dayEnd.bind(this)
  }
  /** 查询二级商户账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476690.md
   */
  get(params: Types.EcommerceBalanceSubMerchantGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.balances.subMerchants.get', params, options)
  }
  /** 查询二级商户账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476693.md
   */
  dayEnd(params: Types.EcommerceBalanceSubMerchantDayEndParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.balances.subMerchants.dayEnd', params, options)
  }
}
export interface PartnerEcommerceBalancesSubMerchantsResource extends PartnerEcommerceBalancesSubMerchants {}
export class PartnerEcommerceBalances {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.dayEnd = this.dayEnd.bind(this)
  }
  /** 查询平台账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476700.md
   */
  get(params: Types.EcommerceBalanceGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.balances.get', params, options)
  }
  /** 查询平台账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476702.md
   */
  dayEnd(params: Types.EcommerceBalanceDayEndParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.balances.dayEnd', params, options)
  }
  #subMerchants?: PartnerEcommerceBalancesSubMerchants
  get subMerchants(): PartnerEcommerceBalancesSubMerchantsResource {
    return (this.#subMerchants ??= new PartnerEcommerceBalancesSubMerchants(this.#executor))
  }
}
export interface PartnerEcommerceBalancesResource extends PartnerEcommerceBalances {}
export class PartnerEcommerceWithdrawalsSubMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起二级商户预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476652.md
   */
  create(params: Types.EcommerceWithdrawalSubMerchantCreateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.withdrawals.subMerchants.create',
      params,
      options,
    )
  }
  /** 按商户单号查询二级商户预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476656.md
   */
  get(
    params: Extract<Types.EcommerceWithdrawalSubMerchantGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  /** 按微信支付单号查询二级商户预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476665.md
   */
  get(
    params: Extract<Types.EcommerceWithdrawalSubMerchantGetParams, { withdraw_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  /** 按商户单号查询二级商户预约提现状态或按微信支付单号查询二级商户预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476656.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476665.md
   */
  get(
    params: Types.EcommerceWithdrawalSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  get(params: Types.EcommerceWithdrawalSubMerchantGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.withdrawals.subMerchants.get', params, options)
  }
}
export interface PartnerEcommerceWithdrawalsSubMerchantsResource extends PartnerEcommerceWithdrawalsSubMerchants {}
export class PartnerEcommerceWithdrawalsDayEnd {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起二级商户按日终余额预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013328143.md
   */
  create(params: Types.EcommerceWithdrawalDayEndCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.withdrawals.dayEnd.create', params, options)
  }
  /** 按商户单号查询二级商户按日终余额预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013328163.md
   */
  get(params: Types.EcommerceWithdrawalDayEndGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.withdrawals.dayEnd.get', params, options)
  }
}
export interface PartnerEcommerceWithdrawalsDayEndResource extends PartnerEcommerceWithdrawalsDayEnd {}
export class PartnerEcommerceWithdrawals {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  #subMerchants?: PartnerEcommerceWithdrawalsSubMerchants
  get subMerchants(): PartnerEcommerceWithdrawalsSubMerchantsResource {
    return (this.#subMerchants ??= new PartnerEcommerceWithdrawalsSubMerchants(this.#executor))
  }
  /** 发起平台预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476670.md
   */
  create(params: Types.EcommerceWithdrawalCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.withdrawals.create', params, options)
  }
  /** 按商户单号查询平台预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476672.md
   */
  get(
    params: Extract<Types.EcommerceWithdrawalGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  /** 按微信支付单号查询平台预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476674.md
   */
  get(
    params: Extract<Types.EcommerceWithdrawalGetParams, { withdraw_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  /** 按商户单号查询平台预约提现状态或按微信支付单号查询平台预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476672.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476674.md
   */
  get(
    params: Types.EcommerceWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  get(params: Types.EcommerceWithdrawalGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.withdrawals.get', params, options)
  }
  #dayEnd?: PartnerEcommerceWithdrawalsDayEnd
  get dayEnd(): PartnerEcommerceWithdrawalsDayEndResource {
    return (this.#dayEnd ??= new PartnerEcommerceWithdrawalsDayEnd(this.#executor))
  }
}
export interface PartnerEcommerceWithdrawalsResource extends PartnerEcommerceWithdrawals {}
export class PartnerEcommerceBills {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.withdrawalExceptions = this.withdrawalExceptions.bind(this)
    this.subMerchantFundFlow = this.subMerchantFundFlow.bind(this)
    this.overseas = this.overseas.bind(this)
    this.trade = this.trade.bind(this)
    this.fundFlow = this.fundFlow.bind(this)
    this.profitSharing = this.profitSharing.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请平台与二级商户提现异常文件。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476678.md
   */
  withdrawalExceptions(params: Types.EcommerceExceptionBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.withdrawalExceptions', params, options)
  }
  /** 申请全部二级商户加密资金账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760697.md
   */
  subMerchantFundFlow(params: Types.EcommerceFundFlowBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.subMerchantFundFlow', params, options)
  }
  /** 申请资金出境购付汇账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476132.md
   */
  overseas(params: Types.EcommerceExchangeBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.overseas', params, options)
  }
  /** 申请平台全部或指定二级商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760667.md
   */
  trade(params: Types.PartnerTradeBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.trade', params, options)
  }
  /** 申请平台自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760672.md
   */
  fundFlow(params: Types.FundFlowBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.fundFlow', params, options)
  }
  /** 申请分账账单，限普通服务商，链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761131.md
   */
  profitSharing(params: Types.PartnerProfitSharingBillParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.bills.profitSharing', params, options)
  }
  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要后返回原文。 */
  download(
    bill: Types.Bill | Types.SubMerchantBill,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options, 'ecommerceBill')
  }
  /** 流式下载到本地，全部校验通过后创建目标文件并返回字节数。已有文件不会被覆盖。 */
  downloadToFile(
    bill: Types.Bill | Types.SubMerchantBill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options, 'ecommerceBill')
  }
}
export interface PartnerEcommerceBillsResource extends PartnerEcommerceBills {}
export class PartnerEcommerceOverseas {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.remaining = this.remaining.bind(this)
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按二级商户和微信支付订单号查询剩余可出境金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476109.md
   */
  remaining(params: Types.EcommerceOverseasRemainingParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.overseas.remaining', params, options)
  }
  /** 申请资金出境，受理后用原商户出境单号查询结果。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476113.md
   */
  create(params: Types.EcommerceOverseasCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.overseas.create', params, options)
  }
  /** 按原商户出境单号、二级商户和微信支付订单号查询出境结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476127.md
   */
  get(params: Types.EcommerceOverseasGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.overseas.get', params, options)
  }
}
export interface PartnerEcommerceOverseasResource extends PartnerEcommerceOverseas {}
export class PartnerEcommerceLegacyCancellationsWithdrawals {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 旧流程为已注销二级商户提交余额提现申请，结果不明时先查原单。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 ecommerce.cancellations。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012488950.md
   */
  create(params: Types.LegacyCancellationWithdrawalCreateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.legacyCancellations.withdrawals.create',
      params,
      options,
    )
  }
  /** 按商户提现申请单号查询旧流程出款状态与银行退票。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476164.md
   */
  get(
    params: Extract<Types.LegacyCancellationWithdrawalGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  /** 按微信支付提现申请单号查询旧流程出款状态与银行退票。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012778400.md
   */
  get(
    params: Extract<Types.LegacyCancellationWithdrawalGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  /** 按商户提现申请单号查询旧流程出款状态与银行退票或按微信支付提现申请单号查询旧流程出款状态与银行退票。平台商户，可显式开启瞬时故障重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 ecommerce.cancellations。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476164.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012778400.md
   */
  get(
    params: Types.LegacyCancellationWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  get(params: Types.LegacyCancellationWithdrawalGetParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.legacyCancellations.withdrawals.get',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceLegacyCancellationsWithdrawalsResource extends PartnerEcommerceLegacyCancellationsWithdrawals {}
export class PartnerEcommerceLegacyCancellations {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.upload = this.upload.bind(this)
  }
  /** 旧流程提交二级商户注销申请，新增接入优先使用一体化注销提现。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 ecommerce.cancellations。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476217.md
   */
  create(params: Types.LegacyCancellationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.legacyCancellations.create', params, options)
  }
  /** 按原商户注销申请单号查旧流程进度，仅普通服务商。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 ecommerce.cancellations。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476223.md
   */
  get(params: Types.LegacyCancellationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.legacyCancellations.get', params, options)
  }
  /** 上传旧版注销申请书图片，签名仅覆盖 file_name 和 file_digest。普通服务商、平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 ecommerce.cancellations。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691710.md
   */
  upload(params: Types.LegacyCancellationUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.legacyCancellations.upload', params, options)
  }
  #withdrawals?: PartnerEcommerceLegacyCancellationsWithdrawals
  get withdrawals(): PartnerEcommerceLegacyCancellationsWithdrawalsResource {
    return (this.#withdrawals ??= new PartnerEcommerceLegacyCancellationsWithdrawals(
      this.#executor,
    ))
  }
}
export interface PartnerEcommerceLegacyCancellationsResource extends PartnerEcommerceLegacyCancellations {}
export class PartnerEcommerceTransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台普通支付JSAPI下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714678.md
   */
  prepay(params: Types.EcommerceJsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.jsapi.prepay', params, options)
  }
}
export interface PartnerEcommerceTransactionsJsapiResource extends PartnerEcommerceTransactionsJsapi {}
export class PartnerEcommerceTransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台普通支付APP下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714669.md
   */
  prepay(params: Types.EcommerceAppPrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.app.prepay', params, options)
  }
}
export interface PartnerEcommerceTransactionsAppResource extends PartnerEcommerceTransactionsApp {}
export class PartnerEcommerceTransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台普通支付H5下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714759.md
   */
  prepay(params: Types.EcommerceH5PrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.h5.prepay', params, options)
  }
}
export interface PartnerEcommerceTransactionsH5Resource extends PartnerEcommerceTransactionsH5 {}
export class PartnerEcommerceTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台普通支付NATIVE下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714902.md
   */
  prepay(params: Types.EcommerceNativePrepayParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.native.prepay', params, options)
  }
}
export interface PartnerEcommerceTransactionsNativeResource extends PartnerEcommerceTransactionsNative {}
export class PartnerEcommerceTransactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  #jsapi?: PartnerEcommerceTransactionsJsapi
  get jsapi(): PartnerEcommerceTransactionsJsapiResource {
    return (this.#jsapi ??= new PartnerEcommerceTransactionsJsapi(this.#executor))
  }
  #app?: PartnerEcommerceTransactionsApp
  get app(): PartnerEcommerceTransactionsAppResource {
    return (this.#app ??= new PartnerEcommerceTransactionsApp(this.#executor))
  }
  #h5?: PartnerEcommerceTransactionsH5
  get h5(): PartnerEcommerceTransactionsH5Resource {
    return (this.#h5 ??= new PartnerEcommerceTransactionsH5(this.#executor))
  }
  #native?: PartnerEcommerceTransactionsNative
  get native(): PartnerEcommerceTransactionsNativeResource {
    return (this.#native ??= new PartnerEcommerceTransactionsNative(this.#executor))
  }
  /** 平台普通支付按微信支付订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   */
  get(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 平台普通支付按商户订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  get(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 平台普通支付按微信支付订单号查询或平台普通支付按商户订单号查询。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  get(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById | Types.PartnerTransaction>
  get(params: Types.PartnerTransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.get', params, options)
  }
  /** 平台普通支付关闭订单。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760574.md
   */
  close(params: Types.PartnerTransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.transactions.close', params, options)
  }
}
export interface PartnerEcommerceTransactionsResource extends PartnerEcommerceTransactions {}
export class PartnerEcommerceCombineTransactionsJsapi {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台合单JSAPI下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760615.md
   */
  prepay(params: Types.EcommerceCombineJsapiPrepayParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.combineTransactions.jsapi.prepay',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceCombineTransactionsJsapiResource extends PartnerEcommerceCombineTransactionsJsapi {}
export class PartnerEcommerceCombineTransactionsApp {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台合单APP下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760622.md
   */
  prepay(params: Types.EcommerceCombineAppPrepayParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.combineTransactions.app.prepay',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceCombineTransactionsAppResource extends PartnerEcommerceCombineTransactionsApp {}
export class PartnerEcommerceCombineTransactionsH5 {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台合单H5下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760626.md
   */
  prepay(params: Types.EcommerceCombineH5PrepayParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.combineTransactions.h5.prepay',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceCombineTransactionsH5Resource extends PartnerEcommerceCombineTransactionsH5 {}
export class PartnerEcommerceCombineTransactionsNative {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.prepay = this.prepay.bind(this)
  }
  /** 平台合单NATIVE下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760629.md
   */
  prepay(params: Types.EcommerceCombineNativePrepayParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.ecommerce.combineTransactions.native.prepay',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceCombineTransactionsNativeResource extends PartnerEcommerceCombineTransactionsNative {}
export class PartnerEcommerceCombineTransactions {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  #jsapi?: PartnerEcommerceCombineTransactionsJsapi
  get jsapi(): PartnerEcommerceCombineTransactionsJsapiResource {
    return (this.#jsapi ??= new PartnerEcommerceCombineTransactionsJsapi(this.#executor))
  }
  #app?: PartnerEcommerceCombineTransactionsApp
  get app(): PartnerEcommerceCombineTransactionsAppResource {
    return (this.#app ??= new PartnerEcommerceCombineTransactionsApp(this.#executor))
  }
  #h5?: PartnerEcommerceCombineTransactionsH5
  get h5(): PartnerEcommerceCombineTransactionsH5Resource {
    return (this.#h5 ??= new PartnerEcommerceCombineTransactionsH5(this.#executor))
  }
  #native?: PartnerEcommerceCombineTransactionsNative
  get native(): PartnerEcommerceCombineTransactionsNativeResource {
    return (this.#native ??= new PartnerEcommerceCombineTransactionsNative(this.#executor))
  }
  /** 平台合单查询整单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761049.md
   */
  get(params: Types.CombineTransactionGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.combineTransactions.get', params, options)
  }
  /** 平台合单关闭订单。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761093.md
   */
  close(params: Types.PartnerCombineTransactionCloseParams, options?: RequestOptions) {
    return this.#executor.request('partner.ecommerce.combineTransactions.close', params, options)
  }
}
export interface PartnerEcommerceCombineTransactionsResource extends PartnerEcommerceCombineTransactions {}
export class PartnerEcommerce {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #applications?: PartnerEcommerceApplications
  get applications(): PartnerEcommerceApplicationsResource {
    return (this.#applications ??= new PartnerEcommerceApplications(this.#executor))
  }
  #cancellations?: PartnerEcommerceCancellations
  get cancellations(): PartnerEcommerceCancellationsResource {
    return (this.#cancellations ??= new PartnerEcommerceCancellations(this.#executor))
  }
  #subjects?: PartnerEcommerceSubjects
  get subjects(): PartnerEcommerceSubjectsResource {
    return (this.#subjects ??= new PartnerEcommerceSubjects(this.#executor))
  }
  #subjectChanges?: PartnerEcommerceSubjectChanges
  get subjectChanges(): PartnerEcommerceSubjectChangesResource {
    return (this.#subjectChanges ??= new PartnerEcommerceSubjectChanges(this.#executor))
  }
  #profitSharing?: PartnerEcommerceProfitSharing
  get profitSharing(): PartnerEcommerceProfitSharingResource {
    return (this.#profitSharing ??= new PartnerEcommerceProfitSharing(this.#executor))
  }
  #subsidies?: PartnerEcommerceSubsidies
  get subsidies(): PartnerEcommerceSubsidiesResource {
    return (this.#subsidies ??= new PartnerEcommerceSubsidies(this.#executor))
  }
  #refunds?: PartnerEcommerceRefunds
  get refunds(): PartnerEcommerceRefundsResource {
    return (this.#refunds ??= new PartnerEcommerceRefunds(this.#executor))
  }
  #balances?: PartnerEcommerceBalances
  get balances(): PartnerEcommerceBalancesResource {
    return (this.#balances ??= new PartnerEcommerceBalances(this.#executor))
  }
  #withdrawals?: PartnerEcommerceWithdrawals
  get withdrawals(): PartnerEcommerceWithdrawalsResource {
    return (this.#withdrawals ??= new PartnerEcommerceWithdrawals(this.#executor))
  }
  #bills?: PartnerEcommerceBills
  get bills(): PartnerEcommerceBillsResource {
    return (this.#bills ??= new PartnerEcommerceBills(this.#executor))
  }
  #overseas?: PartnerEcommerceOverseas
  get overseas(): PartnerEcommerceOverseasResource {
    return (this.#overseas ??= new PartnerEcommerceOverseas(this.#executor))
  }
  #legacyCancellations?: PartnerEcommerceLegacyCancellations
  get legacyCancellations(): PartnerEcommerceLegacyCancellationsResource {
    return (this.#legacyCancellations ??= new PartnerEcommerceLegacyCancellations(this.#executor))
  }
  #transactions?: PartnerEcommerceTransactions
  get transactions(): PartnerEcommerceTransactionsResource {
    return (this.#transactions ??= new PartnerEcommerceTransactions(this.#executor))
  }
  #combineTransactions?: PartnerEcommerceCombineTransactions
  get combineTransactions(): PartnerEcommerceCombineTransactionsResource {
    return (this.#combineTransactions ??= new PartnerEcommerceCombineTransactions(this.#executor))
  }
}
export interface PartnerEcommerceResource extends PartnerEcommerce {}
export class PartnerMarketingFavorStocks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.merchants = this.merchants.bind(this)
    this.items = this.items.bind(this)
  }
  /** 创建代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534537.md
   */
  create(params: Types.FavorStockCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.create', params, options)
  }
  /** 激活代金券批次，预充值批次将锁定营销资金。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460237.md
   */
  start(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.start', params, options)
  }
  /** 暂停代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460340.md
   */
  pause(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.pause', params, options)
  }
  /** 重启代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460448.md
   */
  restart(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.restart', params, options)
  }
  /** 条件查询批次列表。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460518.md
   */
  list(params: Types.FavorStockListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.list', params, options)
  }
  /** 查询批次详情。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460606.md
   */
  get(params: Types.FavorStockParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463409.md
   */
  merchants(params: Types.FavorStockScopeParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463475.md
   */
  items(params: Types.FavorStockScopeParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.stocks.items', params, options)
  }
}
export interface PartnerMarketingFavorStocksResource extends PartnerMarketingFavorStocks {}
export class PartnerMarketingFavorCoupons {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按创建方或可核销商户查询用户券。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012494237.md
   */
  list(params: Types.FavorCouponListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.coupons.list', params, options)
  }
  /** 发放指定批次代金券，可由授权发券方跨商户发放。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463807.md
   */
  send(params: Types.FavorCouponSendParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.coupons.send', params, options)
  }
  /** 查询代金券详情。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492796.md
   */
  get(params: Types.FavorCouponGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.coupons.get', params, options)
  }
}
export interface PartnerMarketingFavorCouponsResource extends PartnerMarketingFavorCoupons {}
export class PartnerMarketingFavorCallbacks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012464155.md
   */
  get(params: Types.FavorCallbackGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.callbacks.get', params, options)
  }
  /** 设置代金券核销通知地址和回传 OpenID 的应用。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012464176.md
   */
  set(params: Types.FavorCallbackSetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.callbacks.set', params, options)
  }
}
export interface PartnerMarketingFavorCallbacksResource extends PartnerMarketingFavorCallbacks {}
export class PartnerMarketingFavorFlows {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.use = this.use.bind(this)
    this.refund = this.refund.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463698.md
   */
  use(params: Types.FavorFlowParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.flows.use', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463548.md
   */
  refund(params: Types.FavorFlowParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.favor.flows.refund', params, options)
  }
  /** 在 30 秒内下载本客户端申请的代金券明细，校验文件摘要后返回原文。 */
  download(flow: Types.FavorFlow, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadFlow(flow, options)
  }
  /** 流式校验明细后创建文件，返回字节数，拒绝覆盖已有文件。 */
  downloadToFile(
    flow: Types.FavorFlow,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadFlowToFile(flow, path, options)
  }
}
export interface PartnerMarketingFavorFlowsResource extends PartnerMarketingFavorFlows {}
export class PartnerMarketingFavor {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #stocks?: PartnerMarketingFavorStocks
  get stocks(): PartnerMarketingFavorStocksResource {
    return (this.#stocks ??= new PartnerMarketingFavorStocks(this.#executor))
  }
  #coupons?: PartnerMarketingFavorCoupons
  get coupons(): PartnerMarketingFavorCouponsResource {
    return (this.#coupons ??= new PartnerMarketingFavorCoupons(this.#executor))
  }
  #callbacks?: PartnerMarketingFavorCallbacks
  get callbacks(): PartnerMarketingFavorCallbacksResource {
    return (this.#callbacks ??= new PartnerMarketingFavorCallbacks(this.#executor))
  }
  #flows?: PartnerMarketingFavorFlows
  get flows(): PartnerMarketingFavorFlowsResource {
    return (this.#flows ??= new PartnerMarketingFavorFlows(this.#executor))
  }
}
export interface PartnerMarketingFavorResource extends PartnerMarketingFavor {}
export class PartnerMarketingMedia {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012759802.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760270.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015900513.md
   */
  upload(params: Types.MarketingImageParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.media.upload', params, options)
  }
}
export interface PartnerMarketingMediaResource extends PartnerMarketingMedia {}
export class PartnerMarketingPartnerships {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.build = this.build.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381469.md
   */
  build(params: Types.MarketingPartnershipBuildParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381479.md
   */
  list(params: Types.MarketingPartnershipListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.partnerships.list', params, options)
  }
}
export interface PartnerMarketingPartnershipsResource extends PartnerMarketingPartnerships {}
export class PartnerMarketingBusiFavorStocks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建商家券批次，保留商户请求单号。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012692931.md
   */
  create(params: Types.PartnerBusiFavorStockCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.busiFavor.stocks.create', params, options)
  }
}
export interface PartnerMarketingBusiFavorStocksResource extends PartnerMarketingBusiFavorStocks {}
export class PartnerMarketingBusiFavorCoupons {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按商户身份、批次及状态查询用户的商家券。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012693087.md
   */
  list(params: Types.BusiFavorCouponListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.busiFavor.coupons.list', params, options)
  }
  /** 按券码与用户身份查询商家券详情。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012693103.md
   */
  get(params: Types.BusiFavorCouponGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.busiFavor.coupons.get', params, options)
  }
}
export interface PartnerMarketingBusiFavorCouponsResource extends PartnerMarketingBusiFavorCoupons {}
export class PartnerMarketingBusiFavor {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #stocks?: PartnerMarketingBusiFavorStocks
  get stocks(): PartnerMarketingBusiFavorStocksResource {
    return (this.#stocks ??= new PartnerMarketingBusiFavorStocks(this.#executor))
  }
  #coupons?: PartnerMarketingBusiFavorCoupons
  get coupons(): PartnerMarketingBusiFavorCouponsResource {
    return (this.#coupons ??= new PartnerMarketingBusiFavorCoupons(this.#executor))
  }
}
export interface PartnerMarketingBusiFavorResource extends PartnerMarketingBusiFavor {}
export class PartnerMarketingMemberCards {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.setRights = this.setRights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012729622.md
   */
  setRights(params: Types.PartnerMemberCardRightsParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.memberCards.setRights', params, options)
  }
}
export interface PartnerMarketingMemberCardsResource extends PartnerMarketingMemberCards {}
export class PartnerMarketingGoldPlan {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.change = this.change.bind(this)
    this.changeReceipt = this.changeReceipt.bind(this)
    this.setIndustryFilters = this.setIndustryFilters.bind(this)
    this.openAds = this.openAds.bind(this)
    this.closeAds = this.closeAds.bind(this)
  }
  /** 按支付场景开通或关闭点金计划，默认 JSAPI。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473796.md
   */
  change(params: Types.GoldPlanChangeParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.goldPlan.change', params, options)
  }
  /** 开通或关闭商家自定义小票。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473788.md
   */
  changeReceipt(params: Types.GoldPlanReceiptParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.goldPlan.changeReceipt', params, options)
  }
  /** 覆盖特约商户的同业过滤标签，最多三项。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473784.md
   */
  setIndustryFilters(params: Types.GoldPlanFilterParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.goldPlan.setIndustryFilters', params, options)
  }
  /** 开通广告展示，可同时覆盖同业过滤标签。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473794.md
   */
  openAds(params: Types.GoldPlanOpenAdsParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.goldPlan.openAds', params, options)
  }
  /** 关闭点金计划广告展示。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473781.md
   */
  closeAds(params: Types.GoldPlanCloseAdsParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.goldPlan.closeAds', params, options)
  }
}
export interface PartnerMarketingGoldPlanResource extends PartnerMarketingGoldPlan {}
export class PartnerMarketingDeliveryPlansCallbacks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.set = this.set.bind(this)
  }
  /** 配置投放计划通知地址，路径中的服务商号取自签名配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184598.md
   */
  set(params: Types.DeliveryPlanCallbackParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.deliveryPlans.callbacks.set', params, options)
  }
}
export interface PartnerMarketingDeliveryPlansCallbacksResource extends PartnerMarketingDeliveryPlansCallbacks {}
export class PartnerMarketingDeliveryPlans {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.update = this.update.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 按品牌创建单券或多次优惠投放计划。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184554.md
   */
  create(params: Types.DeliveryPlanCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.deliveryPlans.create', params, options)
  }
  /** 按品牌、计划和审核状态分页查询投放计划。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184563.md
   */
  list(params: Types.DeliveryPlanListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.deliveryPlans.list', params, options)
  }
  /** 部分更新投放计划，修改名称需重新审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184594.md
   */
  update(params: Types.DeliveryPlanUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.deliveryPlans.update', params, options)
  }
  /** 终止投放计划，仅对路径签名，无请求正文。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184572.md
   */
  terminate(params: Types.DeliveryPlanTerminateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.deliveryPlans.terminate', params, options)
  }
  #callbacks?: PartnerMarketingDeliveryPlansCallbacks
  get callbacks(): PartnerMarketingDeliveryPlansCallbacksResource {
    return (this.#callbacks ??= new PartnerMarketingDeliveryPlansCallbacks(this.#executor))
  }
}
export interface PartnerMarketingDeliveryPlansResource extends PartnerMarketingDeliveryPlans {}
export class PartnerMarketingProductCouponsMedia {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
  }
  /** 上传商品券专用图片，签名仅覆盖元信息，返回 image_url。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781275.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435731.md
   */
  upload(params: Types.ProductCouponUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.media.upload', params, options)
  }
}
export interface PartnerMarketingProductCouponsMediaResource extends PartnerMarketingProductCouponsMedia {}
export class PartnerMarketingProductCouponsCallbacks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询服务商级商品券事件通知地址。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781284.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435718.md
   */
  get(params: Types.ProductCouponCallbackGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.callbacks.get', params, options)
  }
  /** 设置服务商级领券与图片生成通知地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781286.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435719.md
   */
  set(params: Types.ProductCouponCallbackSetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.callbacks.set', params, options)
  }
}
export interface PartnerMarketingProductCouponsCallbacksResource extends PartnerMarketingProductCouponsCallbacks {}
export class PartnerMarketingProductCouponsImageTasks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交商品券拼图或抠图任务，任务号在服务商内唯一。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327735.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327752.md
   */
  create(params: Types.ProductCouponImageCreateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.imageTasks.create',
      params,
      options,
    )
  }
  /** 按品牌、任务号和类型查询商品券头图生成结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327739.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327753.md
   */
  get(params: Types.ProductCouponImageTaskParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.imageTasks.get',
      params,
      options,
    )
  }
}
export interface PartnerMarketingProductCouponsImageTasksResource extends PartnerMarketingProductCouponsImageTasks {}
export class PartnerMarketingProductCouponsStocks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.update = this.update.bind(this)
    this.updateBudget = this.updateBudget.bind(this)
    this.deactivate = this.deactivate.bind(this)
    this.associateStores = this.associateStores.bind(this)
    this.listStores = this.listStores.bind(this)
    this.disassociateStores = this.disassociateStores.bind(this)
    this.uploadCodes = this.uploadCodes.bind(this)
  }
  /** 为已生效的单券添加一个批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781304.md
   */
  create(params: Types.ProductStockCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.stocks.create', params, options)
  }
  /** 分页查询商品券批次，支持按状态及批次组过滤。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781553.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434641.md
   */
  list(params: Types.ProductStockListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.stocks.list', params, options)
  }
  /** 查询单券批次或多次优惠的指定轮次。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781542.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434649.md
   */
  get(params: Types.ProductStockGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.stocks.get', params, options)
  }
  /** 修改单券批次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781556.md
   */
  update(params: Types.ProductStockUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.stocks.update', params, options)
  }
  /** 修改单券批次总预算或每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781561.md
   */
  updateBudget(params: Types.ProductStockBudgetParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.updateBudget',
      params,
      options,
    )
  }
  /** 失效商品券批次，历史发券仍有效。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781532.md
   */
  deactivate(params: Types.ProductStockDeactivateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.deactivate',
      params,
      options,
    )
  }
  /** 将品牌门店关联到指定单券批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781302.md
   */
  associateStores(params: Types.ProductStockStoresParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.associateStores',
      params,
      options,
    )
  }
  /** 按批次分页查询已关联门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781546.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434665.md
   */
  listStores(params: Types.ProductStockStoreListParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.listStores',
      params,
      options,
    )
  }
  /** 解除指定单券批次与品牌门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781537.md
   */
  disassociateStores(params: Types.ProductStockStoresParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.disassociateStores',
      params,
      options,
    )
  }
  /** 按批次预上传自定义券 Code。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781572.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434668.md
   */
  uploadCodes(params: Types.ProductStockUploadCodesParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stocks.uploadCodes',
      params,
      options,
    )
  }
}
export interface PartnerMarketingProductCouponsStocksResource extends PartnerMarketingProductCouponsStocks {}
export class PartnerMarketingProductCouponsStockBundles {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.updateBudget = this.updateBudget.bind(this)
    this.associateStores = this.associateStores.bind(this)
    this.disassociateStores = this.disassociateStores.bind(this)
  }
  /** 添加多次优惠批次组，按优惠顺序批量建批。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280622.md
   */
  create(params: Types.ProductStockBundleCreateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stockBundles.create',
      params,
      options,
    )
  }
  /** 批量修改同组所有轮次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280633.md
   */
  update(params: Types.ProductStockBundleUpdateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stockBundles.update',
      params,
      options,
    )
  }
  /** 修改批次组总预算或首轮每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280642.md
   */
  updateBudget(params: Types.ProductStockBundleBudgetParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stockBundles.updateBudget',
      params,
      options,
    )
  }
  /** 批量关联门店到批次组内所有批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280620.md
   */
  associateStores(params: Types.ProductStockBundleStoresParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stockBundles.associateStores',
      params,
      options,
    )
  }
  /** 解除批次组内所有批次与门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280629.md
   */
  disassociateStores(params: Types.ProductStockBundleStoresParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.stockBundles.disassociateStores',
      params,
      options,
    )
  }
}
export interface PartnerMarketingProductCouponsStockBundlesResource extends PartnerMarketingProductCouponsStockBundles {}
export class PartnerMarketingProductCouponsUsers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.send = this.send.bind(this)
    this.confirm = this.confirm.bind(this)
    this.preSend = this.preSend.bind(this)
    this.use = this.use.bind(this)
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.deactivate = this.deactivate.bind(this)
    this.return = this.return.bind(this)
  }
  /** 向用户发放单券，API_ASSIGN 需自定券码。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781605.md
   */
  send(params: Types.ProductUserSendParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.send', params, options)
  }
  /** 按发券事件逐张确认商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781575.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435562.md
   */
  confirm(params: Types.ProductUserConfirmParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.confirm', params, options)
  }
  /** 为单券领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434365.md
   */
  preSend(params: Types.ProductUserPreSendParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.preSend', params, options)
  }
  /** 按微信支付单或支付分服务单核销用户商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781608.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435636.md
   */
  use(params: Types.ProductUserUseParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.use', params, options)
  }
  /** 查询用户的单券或多次优惠券详情。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781582.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435702.md
   */
  get(params: Types.ProductUserGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.get', params, options)
  }
  /** 按品牌、状态或用户券组翻页查询用户商品券。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781590.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435703.md
   */
  list(params: Types.ProductUserListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.list', params, options)
  }
  /** 失效用户持有的单券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781578.md
   */
  deactivate(params: Types.ProductUserDeactivateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.users.deactivate',
      params,
      options,
    )
  }
  /** 退回用户已核销的商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781599.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435674.md
   */
  return(params: Types.ProductUserReturnParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.users.return', params, options)
  }
}
export interface PartnerMarketingProductCouponsUsersResource extends PartnerMarketingProductCouponsUsers {}
export class PartnerMarketingProductCouponsUserBundles {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.send = this.send.bind(this)
    this.preSend = this.preSend.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  /** 向用户发放多次优惠券组，首次只发第一张。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280664.md
   */
  send(params: Types.ProductUserBundleSendParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.userBundles.send',
      params,
      options,
    )
  }
  /** 为多次优惠领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280670.md
   */
  preSend(params: Types.ProductUserBundlePreSendParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.userBundles.preSend',
      params,
      options,
    )
  }
  /** 按用户券组 ID 失效整组商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280658.md
   */
  deactivate(params: Types.ProductUserBundleDeactivateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.marketing.productCoupons.userBundles.deactivate',
      params,
      options,
    )
  }
}
export interface PartnerMarketingProductCouponsUserBundlesResource extends PartnerMarketingProductCouponsUserBundles {}
export class PartnerMarketingProductCoupons {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.get = this.get.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  #media?: PartnerMarketingProductCouponsMedia
  get media(): PartnerMarketingProductCouponsMediaResource {
    return (this.#media ??= new PartnerMarketingProductCouponsMedia(this.#executor))
  }
  /** 创建商品券及首个批次或批次组，须先设置回调地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781289.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434630.md
   */
  create(params: Types.ProductCouponCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.create', params, options)
  }
  /** 修改商品券展示或商品编码，仅影响新发券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781296.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434633.md
   */
  update(params: Types.ProductCouponUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.update', params, options)
  }
  /** 查询商品券范围、使用模式和生效状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781292.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434632.md
   */
  get(params: Types.ProductCouponGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.get', params, options)
  }
  /** 失效商品券，核对品牌和原请求单号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781290.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434631.md
   */
  deactivate(params: Types.ProductCouponDeactivateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.productCoupons.deactivate', params, options)
  }
  #callbacks?: PartnerMarketingProductCouponsCallbacks
  get callbacks(): PartnerMarketingProductCouponsCallbacksResource {
    return (this.#callbacks ??= new PartnerMarketingProductCouponsCallbacks(this.#executor))
  }
  #imageTasks?: PartnerMarketingProductCouponsImageTasks
  get imageTasks(): PartnerMarketingProductCouponsImageTasksResource {
    return (this.#imageTasks ??= new PartnerMarketingProductCouponsImageTasks(this.#executor))
  }
  #stocks?: PartnerMarketingProductCouponsStocks
  get stocks(): PartnerMarketingProductCouponsStocksResource {
    return (this.#stocks ??= new PartnerMarketingProductCouponsStocks(this.#executor))
  }
  #stockBundles?: PartnerMarketingProductCouponsStockBundles
  get stockBundles(): PartnerMarketingProductCouponsStockBundlesResource {
    return (this.#stockBundles ??= new PartnerMarketingProductCouponsStockBundles(this.#executor))
  }
  #users?: PartnerMarketingProductCouponsUsers
  get users(): PartnerMarketingProductCouponsUsersResource {
    return (this.#users ??= new PartnerMarketingProductCouponsUsers(this.#executor))
  }
  #userBundles?: PartnerMarketingProductCouponsUserBundles
  get userBundles(): PartnerMarketingProductCouponsUserBundlesResource {
    return (this.#userBundles ??= new PartnerMarketingProductCouponsUserBundles(this.#executor))
  }
}
export interface PartnerMarketingProductCouponsResource extends PartnerMarketingProductCoupons {}
export class PartnerMarketingPayGiftsMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.add = this.add.bind(this)
    this.remove = this.remove.bind(this)
  }
  /** 查询存量支付有礼活动的发券商户。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466191.md
   */
  list(params: Types.PayGiftMembersParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.merchants.list', params, options)
  }
  /** 新增存量支付有礼活动的发券商户，须核对失败列表。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466735.md
   */
  add(params: Types.PayGiftAddParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.merchants.add', params, options)
  }
  /** 移除存量支付有礼活动的发券商户。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466827.md
   */
  remove(params: Types.PayGiftRemoveParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.merchants.remove', params, options)
  }
}
export interface PartnerMarketingPayGiftsMerchantsResource extends PartnerMarketingPayGiftsMerchants {}
export class PartnerMarketingPayGiftsGoods {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 查询存量支付有礼活动的指定商品。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466492.md
   */
  list(params: Types.PayGiftMembersParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.goods.list', params, options)
  }
}
export interface PartnerMarketingPayGiftsGoodsResource extends PartnerMarketingPayGiftsGoods {}
export class PartnerMarketingPayGifts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 创建支付有礼全场满额送，仅限仍有权限的存量接入。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492900.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012072117.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012072119.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4055251397.md
   */
  create(params: Types.PayGiftCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.create', params, options)
  }
  /** 查询存量支付有礼活动详情。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492967.md
   */
  get(params: Types.PayGiftGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.get', params, options)
  }
  /** 分页查询存量支付有礼活动，页码从零开始。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012493214.md
   */
  list(params: Types.PayGiftListParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.list', params, options)
  }
  /** 终止存量支付有礼活动，签名正文为空。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466633.md
   */
  terminate(params: Types.PayGiftGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.marketing.payGifts.terminate', params, options)
  }
  #merchants?: PartnerMarketingPayGiftsMerchants
  get merchants(): PartnerMarketingPayGiftsMerchantsResource {
    return (this.#merchants ??= new PartnerMarketingPayGiftsMerchants(this.#executor))
  }
  #goods?: PartnerMarketingPayGiftsGoods
  get goods(): PartnerMarketingPayGiftsGoodsResource {
    return (this.#goods ??= new PartnerMarketingPayGiftsGoods(this.#executor))
  }
}
export interface PartnerMarketingPayGiftsResource extends PartnerMarketingPayGifts {}
export class PartnerMarketing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #favor?: PartnerMarketingFavor
  get favor(): PartnerMarketingFavorResource {
    return (this.#favor ??= new PartnerMarketingFavor(this.#executor))
  }
  #media?: PartnerMarketingMedia
  get media(): PartnerMarketingMediaResource {
    return (this.#media ??= new PartnerMarketingMedia(this.#executor))
  }
  #partnerships?: PartnerMarketingPartnerships
  get partnerships(): PartnerMarketingPartnershipsResource {
    return (this.#partnerships ??= new PartnerMarketingPartnerships(this.#executor))
  }
  #busiFavor?: PartnerMarketingBusiFavor
  get busiFavor(): PartnerMarketingBusiFavorResource {
    return (this.#busiFavor ??= new PartnerMarketingBusiFavor(this.#executor))
  }
  #memberCards?: PartnerMarketingMemberCards
  get memberCards(): PartnerMarketingMemberCardsResource {
    return (this.#memberCards ??= new PartnerMarketingMemberCards(this.#executor))
  }
  #goldPlan?: PartnerMarketingGoldPlan
  get goldPlan(): PartnerMarketingGoldPlanResource {
    return (this.#goldPlan ??= new PartnerMarketingGoldPlan(this.#executor))
  }
  #deliveryPlans?: PartnerMarketingDeliveryPlans
  get deliveryPlans(): PartnerMarketingDeliveryPlansResource {
    return (this.#deliveryPlans ??= new PartnerMarketingDeliveryPlans(this.#executor))
  }
  #productCoupons?: PartnerMarketingProductCoupons
  get productCoupons(): PartnerMarketingProductCouponsResource {
    return (this.#productCoupons ??= new PartnerMarketingProductCoupons(this.#executor))
  }
  #payGifts?: PartnerMarketingPayGifts
  get payGifts(): PartnerMarketingPayGiftsResource {
    return (this.#payGifts ??= new PartnerMarketingPayGifts(this.#executor))
  }
}
export interface PartnerMarketingResource extends PartnerMarketing {}
export class PartnerBusinessCircle {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.notifyPoints = this.notifyPoints.bind(this)
    this.getAuthorization = this.getAuthorization.bind(this)
    this.getPointsStatus = this.getPointsStatus.bind(this)
    this.syncParking = this.syncParking.bind(this)
  }
  /** 同步商圈会员积分结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474133.md
   */
  notifyPoints(params: Types.PartnerBusinessCircleNotifyPointsParams, options?: RequestOptions) {
    return this.#executor.request('partner.businessCircle.notifyPoints', params, options)
  }
  /** 查询商圈会员积分服务授权状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474135.md
   */
  getAuthorization(
    params: Types.PartnerBusinessCircleGetAuthorizationParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('partner.businessCircle.getAuthorization', params, options)
  }
  /** 查询商圈会员当日待积分状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474129.md
   */
  getPointsStatus(
    params: Types.PartnerBusinessCircleGetPointsStatusParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request('partner.businessCircle.getPointsStatus', params, options)
  }
  /** 同步商圈会员车辆进出场状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474127.md
   */
  syncParking(params: Types.PartnerBusinessCircleSyncParkingParams, options?: RequestOptions) {
    return this.#executor.request('partner.businessCircle.syncParking', params, options)
  }
}
export interface PartnerBusinessCircleResource extends PartnerBusinessCircle {}
export class PartnerSmartGuideGuides {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.assign = this.assign.bind(this)
  }
  /** 查询门店服务人员并解密姓名、手机号码。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688558.md
   */
  list(params: Types.PartnerSmartGuideListParams, options?: RequestOptions) {
    return this.#executor.request('partner.smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688564.md
   */
  create(params: Types.PartnerSmartGuideCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688570.md
   */
  update(params: Types.PartnerSmartGuideUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474145.md
   */
  assign(params: Types.PartnerSmartGuideAssignParams, options?: RequestOptions) {
    return this.#executor.request('partner.smartGuide.guides.assign', params, options)
  }
}
export interface PartnerSmartGuideGuidesResource extends PartnerSmartGuideGuides {}
export class PartnerSmartGuide {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #guides?: PartnerSmartGuideGuides
  get guides(): PartnerSmartGuideGuidesResource {
    return (this.#guides ??= new PartnerSmartGuideGuides(this.#executor))
  }
}
export interface PartnerSmartGuideResource extends PartnerSmartGuide {}
export class PartnerBrandApplications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.cancel = this.cancel.bind(this)
  }
  /** 提交品牌入驻资料，管理员姓名和证件号由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016249989.md
   */
  create(params: Types.BrandApplicationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.applications.create', params, options)
  }
  /** 按业务申请编号查询品牌入驻状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257694.md
   */
  get(
    params: Extract<Types.BrandApplicationGetParams, { business_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  /** 按微信支付申请单号查询品牌入驻状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257685.md
   */
  get(
    params: Extract<Types.BrandApplicationGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  /** 按业务申请编号查询品牌入驻状态或按微信支付申请单号查询品牌入驻状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257694.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257685.md
   */
  get(
    params: Types.BrandApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  get(params: Types.BrandApplicationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.applications.get', params, options)
  }
  /** 撤销品牌入驻申请，提交前先核实状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257700.md
   */
  cancel(params: Types.BrandApplicationCancelParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.applications.cancel', params, options)
  }
}
export interface PartnerBrandApplicationsResource extends PartnerBrandApplications {}
export class PartnerBrandCardsLinks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.unbind = this.unbind.bind(this)
    this.cancel = this.cancel.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请按交易场景连接商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016333302.md
   */
  create(params: Types.BrandCardLinkCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.links.create', params, options)
  }
  /** 解除已生效的交易连接名片规则。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366804.md
   */
  unbind(params: Types.BrandCardLinkUnbindParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.links.unbind', params, options)
  }
  /** 撤销交易连接名片规则申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366797.md
   */
  cancel(params: Types.BrandCardLinkGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.links.cancel', params, options)
  }
  /** 分页查询已生效的交易连接名片规则。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366785.md
   */
  list(params: Types.BrandCardLinkListParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.links.list', params, options)
  }
  /** 按业务编号查询交易连接名片规则申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366816.md
   */
  get(params: Types.BrandCardLinkGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.links.get', params, options)
  }
}
export interface PartnerBrandCardsLinksResource extends PartnerBrandCardsLinks {}
export class PartnerBrandCards {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.publish = this.publish.bind(this)
    this.cancel = this.cancel.bind(this)
    this.get = this.get.bind(this)
    this.preview = this.preview.bind(this)
  }
  /** 提交商家名片全量配置并获取预览链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016468440.md
   */
  create(params: Types.BrandCardCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.create', params, options)
  }
  /** 申请立即或定时发布商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475176.md
   */
  publish(params: Types.BrandCardPublishParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.publish', params, options)
  }
  /** 撤销尚未发布的商家名片配置申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475172.md
   */
  cancel(params: Types.BrandCardLookupParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.cancel', params, options)
  }
  /** 查询商家名片配置申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475174.md
   */
  get(params: Types.BrandCardLookupParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.get', params, options)
  }
  /** 发布前重新获取商家名片预览二维码链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016641998.md
   */
  preview(params: Types.BrandCardLookupParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.cards.preview', params, options)
  }
  #links?: PartnerBrandCardsLinks
  get links(): PartnerBrandCardsLinksResource {
    return (this.#links ??= new PartnerBrandCardsLinks(this.#executor))
  }
}
export interface PartnerBrandCardsResource extends PartnerBrandCards {}
export class PartnerBrandStores {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
    this.close = this.close.bind(this)
    this.resume = this.resume.bind(this)
  }
  /** 创建品牌门店并提交资料审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783183.md
   */
  create(params: Types.BrandStoreCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.create', params, options)
  }
  /** 查询品牌门店及审核结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783153.md
   */
  get(params: Types.BrandStoreParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.get', params, options)
  }
  /** 按品牌及营业状态分页查询门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756674.md
   */
  list(params: Types.BrandStoreListParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.list', params, options)
  }
  /** 部分更新品牌门店资料，修改资料可能触发审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783158.md
   */
  update(params: Types.BrandStoreUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.update', params, options)
  }
  /** 永久删除品牌门店，删除后无法恢复。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783113.md
   */
  delete(params: Types.BrandStoreParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.delete', params, options)
  }
  /** 暂停品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756671.md
   */
  close(params: Types.BrandStoreParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.close', params, options)
  }
  /** 恢复品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756672.md
   */
  resume(params: Types.BrandStoreParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.stores.resume', params, options)
  }
}
export interface PartnerBrandStoresResource extends PartnerBrandStores {}
export class PartnerBrandAuthorities {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询品牌当前生效的产品权限。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017410365.md
   */
  get(params: Types.BrandAuthorityParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.authorities.get', params, options)
  }
}
export interface PartnerBrandAuthoritiesResource extends PartnerBrandAuthorities {}
export class PartnerBrandProfitSharingReturns {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 向商户号接收方申请品牌分账回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467097.md
   */
  create(params: Types.BrandSharingReturnCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.returns.create', params, options)
  }
  /** 按原分账单号与商户回退单号查询品牌回退。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467011.md
   */
  get(params: Types.BrandSharingReturnGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.returns.get', params, options)
  }
}
export interface PartnerBrandProfitSharingReturnsResource extends PartnerBrandProfitSharingReturns {}
export class PartnerBrandProfitSharingReceivers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 按品牌添加接收方，名称由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467100.md
   */
  add(params: Types.BrandSharingReceiverAddParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.receivers.add', params, options)
  }
  /** 从品牌主接收方列表移除接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467103.md
   */
  delete(params: Types.BrandSharingReceiverDeleteParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.receivers.delete', params, options)
  }
}
export interface PartnerBrandProfitSharingReceiversResource extends PartnerBrandProfitSharingReceivers {}
export class PartnerBrandProfitSharing {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
    this.remaining = this.remaining.bind(this)
    this.maxRatio = this.maxRatio.bind(this)
  }
  /** 申请品牌连锁分账，接收方姓名由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012692975.md
   */
  create(params: Types.BrandSharingCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.create', params, options)
  }
  /** 按收款商户、微信订单号与商户分账单号查询品牌分账或解冻。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467002.md
   */
  get(params: Types.BrandSharingGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.get', params, options)
  }
  #returns?: PartnerBrandProfitSharingReturns
  get returns(): PartnerBrandProfitSharingReturnsResource {
    return (this.#returns ??= new PartnerBrandProfitSharingReturns(this.#executor))
  }
  /** 按新的商户分账单号解冻剩余资金。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467016.md
   */
  unfreeze(params: Types.BrandSharingUnfreezeParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.unfreeze', params, options)
  }
  /** 查询品牌订单剩余可分金额，单位分。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467021.md
   */
  remaining(params: Types.BrandSharingRemainingParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.remaining', params, options)
  }
  /** 查询品牌最大分账比例，单位万分之一。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467022.md
   */
  maxRatio(params: Types.BrandSharingRatioParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.profitSharing.maxRatio', params, options)
  }
  #receivers?: PartnerBrandProfitSharingReceivers
  get receivers(): PartnerBrandProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerBrandProfitSharingReceivers(this.#executor))
  }
}
export interface PartnerBrandProfitSharingResource extends PartnerBrandProfitSharing {}
export class PartnerBrandMembersCards {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.update = this.update.bind(this)
    this.invalidate = this.invalidate.bind(this)
  }
  /** 创建普通会员卡模板，主动入会须提供权益、通知地址与协议。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336970.md
   */
  create(params: Types.BrandMemberCardCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.cards.create', params, options)
  }
  /** 按品牌查询会员卡模板列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336976.md
   */
  list(params: Types.BrandMemberCardListParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.cards.list', params, options)
  }
  /** 查询会员卡模板信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336974.md
   */
  get(params: Types.BrandMemberCardParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.cards.get', params, options)
  }
  /** 修改会员卡模板信息，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336977.md
   */
  update(params: Types.BrandMemberCardUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.cards.update', params, options)
  }
  /** 作废会员卡模板，停止投放。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336972.md
   */
  invalidate(params: Types.BrandMemberCardParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.cards.invalidate', params, options)
  }
}
export interface PartnerBrandMembersCardsResource extends PartnerBrandMembersCards {}
export class PartnerBrandMembersUserCards {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.update = this.update.bind(this)
    this.invalidate = this.invalidate.bind(this)
    this.importByOpenid = this.importByOpenid.bind(this)
    this.confirm = this.confirm.bind(this)
  }
  /** 查询用户会员卡，自动解密开卡信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336980.md
   */
  get(params: Types.BrandMemberUserCardParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.get', params, options)
  }
  /** 查询用户在品牌下的会员卡。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336984.md
   */
  list(params: Types.BrandMemberUserCardListParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.list', params, options)
  }
  /** 修改已激活的用户会员卡，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336985.md
   */
  update(params: Types.BrandMemberUserCardUpdateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.update', params, options)
  }
  /** 取得用户同意后作废用户会员卡，操作不可逆。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336983.md
   */
  invalidate(params: Types.BrandMemberUserCardInvalidateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.invalidate', params, options)
  }
  /** 按 OpenID 导入存量会员卡，需提供唯一会员卡号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336981.md
   */
  importByOpenid(params: Types.BrandMemberUserCardImportParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.importByOpenid', params, options)
  }
  /** 同步入会组件或商家名片的开卡结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336979.md
   */
  confirm(params: Types.BrandMemberUserCardConfirmParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.userCards.confirm', params, options)
  }
}
export interface PartnerBrandMembersUserCardsResource extends PartnerBrandMembersUserCards {}
export class PartnerBrandMembersPreAuthTokens {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建一小时有效的入会组件预授权凭证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336986.md
   */
  create(params: Types.BrandMemberPreAuthTokenParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.preAuthTokens.create', params, options)
  }
}
export interface PartnerBrandMembersPreAuthTokensResource extends PartnerBrandMembersPreAuthTokens {}
export class PartnerBrandMembersFeeds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 同步非微信支付渠道的会员动态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336987.md
   */
  create(params: Types.BrandMemberFeedCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.feeds.create', params, options)
  }
}
export interface PartnerBrandMembersFeedsResource extends PartnerBrandMembersFeeds {}
export class PartnerBrandMembersDiscountActivities {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建会员优惠活动，须继续核对活动状态和审核状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4046372594.md
   */
  create(params: Types.BrandMemberDiscountActivityCreateParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.brand.members.discountActivities.create',
      params,
      options,
    )
  }
}
export interface PartnerBrandMembersDiscountActivitiesResource extends PartnerBrandMembersDiscountActivities {}
export class PartnerBrandMembersPoints {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.confirmExchange = this.confirmExchange.bind(this)
    this.sync = this.sync.bind(this)
  }
  /** 同步积分兑券决策，按平台返回的最终结果处理积分。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897268.md
   */
  confirmExchange(params: Types.BrandMemberExchangeConfirmParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.points.confirmExchange', params, options)
  }
  /** 同步会员积分余额。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897280.md
   */
  sync(params: Types.BrandMemberPointsSyncParams, options?: RequestOptions) {
    return this.#executor.request('partner.brand.members.points.sync', params, options)
  }
}
export interface PartnerBrandMembersPointsResource extends PartnerBrandMembersPoints {}
export class PartnerBrandMembers {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #cards?: PartnerBrandMembersCards
  get cards(): PartnerBrandMembersCardsResource {
    return (this.#cards ??= new PartnerBrandMembersCards(this.#executor))
  }
  #userCards?: PartnerBrandMembersUserCards
  get userCards(): PartnerBrandMembersUserCardsResource {
    return (this.#userCards ??= new PartnerBrandMembersUserCards(this.#executor))
  }
  #preAuthTokens?: PartnerBrandMembersPreAuthTokens
  get preAuthTokens(): PartnerBrandMembersPreAuthTokensResource {
    return (this.#preAuthTokens ??= new PartnerBrandMembersPreAuthTokens(this.#executor))
  }
  #feeds?: PartnerBrandMembersFeeds
  get feeds(): PartnerBrandMembersFeedsResource {
    return (this.#feeds ??= new PartnerBrandMembersFeeds(this.#executor))
  }
  #discountActivities?: PartnerBrandMembersDiscountActivities
  get discountActivities(): PartnerBrandMembersDiscountActivitiesResource {
    return (this.#discountActivities ??= new PartnerBrandMembersDiscountActivities(this.#executor))
  }
  #points?: PartnerBrandMembersPoints
  get points(): PartnerBrandMembersPointsResource {
    return (this.#points ??= new PartnerBrandMembersPoints(this.#executor))
  }
}
export interface PartnerBrandMembersResource extends PartnerBrandMembers {}
export class PartnerBrand {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #applications?: PartnerBrandApplications
  get applications(): PartnerBrandApplicationsResource {
    return (this.#applications ??= new PartnerBrandApplications(this.#executor))
  }
  #cards?: PartnerBrandCards
  get cards(): PartnerBrandCardsResource {
    return (this.#cards ??= new PartnerBrandCards(this.#executor))
  }
  #stores?: PartnerBrandStores
  get stores(): PartnerBrandStoresResource {
    return (this.#stores ??= new PartnerBrandStores(this.#executor))
  }
  #authorities?: PartnerBrandAuthorities
  get authorities(): PartnerBrandAuthoritiesResource {
    return (this.#authorities ??= new PartnerBrandAuthorities(this.#executor))
  }
  #profitSharing?: PartnerBrandProfitSharing
  get profitSharing(): PartnerBrandProfitSharingResource {
    return (this.#profitSharing ??= new PartnerBrandProfitSharing(this.#executor))
  }
  #members?: PartnerBrandMembers
  get members(): PartnerBrandMembersResource {
    return (this.#members ??= new PartnerBrandMembers(this.#executor))
  }
}
export interface PartnerBrandResource extends PartnerBrand {}
export class PartnerPayScoreOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.cancel = this.cancel.bind(this)
    this.complete = this.complete.bind(this)
    this.modify = this.modify.bind(this)
    this.sync = this.sync.bind(this)
  }
  /** 创建支付分订单并获取确认页凭证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138534.md
   */
  create(params: Types.PartnerPayScoreOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.create', params, options)
  }
  /** 按商户服务订单号或确认页查单 ID 查询支付分订单。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138559.md
   */
  get(params: Types.PartnerPayScoreOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.get', params, options)
  }
  /** 取消未完成的支付分订单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138589.md
   */
  cancel(params: Types.PartnerPayScoreOrderCancelParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.cancel', params, options)
  }
  /** 完结支付分订单并按实际明细收款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138598.md
   */
  complete(params: Types.PartnerPayScoreOrderCompleteParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.complete', params, options)
  }
  /** 下调待支付的支付分订单金额。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138819.md
   */
  modify(params: Types.PartnerPayScoreOrderModifyParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.modify', params, options)
  }
  /** 同步已在其他渠道收款的支付分订单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138975.md
   */
  sync(params: Types.PartnerPayScoreOrderSyncParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.orders.sync', params, options)
  }
}
export interface PartnerPayScoreOrdersResource extends PartnerPayScoreOrders {}
export class PartnerPayScoreRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分申请退款，使用收款明细中的扣款单号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138987.md
   */
  create(params: Types.PartnerPayScoreRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.refunds.create', params, options)
  }
  /** 支付分按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013139077.md
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.payScore.refunds.get', params, options)
  }
}
export interface PartnerPayScoreRefundsResource extends PartnerPayScoreRefunds {}
export class PartnerPayScore {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #orders?: PartnerPayScoreOrders
  get orders(): PartnerPayScoreOrdersResource {
    return (this.#orders ??= new PartnerPayScoreOrders(this.#executor))
  }
  #refunds?: PartnerPayScoreRefunds
  get refunds(): PartnerPayScoreRefundsResource {
    return (this.#refunds ??= new PartnerPayScoreRefunds(this.#executor))
  }
}
export interface PartnerPayScoreResource extends PartnerPayScore {}
export class PartnerMobilePlusContracts {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.presign = this.presign.bind(this)
    this.get = this.get.bind(this)
    this.getByOutContractNo = this.getByOutContractNo.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 申请高速手机+预签约，仅开放小程序签约。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039293.md
   */
  presign(params: Types.PartnerMobilePlusPresignParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.contracts.presign', params, options)
  }
  /** 按微信协议号查约，须核对本地签约记录。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039350.md
   */
  get(params: Types.MobilePlusContractGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.contracts.get', params, options)
  }
  /** 按方案和商户签约号查约，须传签约用户 OpenID。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039402.md
   */
  getByOutContractNo(
    params: Types.MobilePlusContractGetByOutContractNoParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request(
      'partner.mobilePlus.contracts.getByOutContractNo',
      params,
      options,
    )
  }
  /** 发起高速手机+解约，解约中须查证，禁止循环重试。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039492.md
   */
  terminate(params: Types.PartnerMobilePlusTerminateParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.contracts.terminate', params, options)
  }
}
export interface PartnerMobilePlusContractsResource extends PartnerMobilePlusContracts {}
export class PartnerMobilePlusOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交高速手机+异步代扣，受理后用原单号查证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039553.md
   */
  create(params: Types.PartnerMobilePlusOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.orders.create', params, options)
  }
  /** 按商户订单号查询高速手机+代扣结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070042620.md
   */
  get(params: Types.PartnerMobilePlusOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.orders.get', params, options)
  }
}
export interface PartnerMobilePlusOrdersResource extends PartnerMobilePlusOrders {}
export class PartnerMobilePlusRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 高速手机免密申请退款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4071039590.md
   */
  create(params: Types.PartnerRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.refunds.create', params, options)
  }
  /** 高速手机免密按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4071039633.md
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.mobilePlus.refunds.get', params, options)
  }
}
export interface PartnerMobilePlusRefundsResource extends PartnerMobilePlusRefunds {}
export class PartnerMobilePlus {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #contracts?: PartnerMobilePlusContracts
  get contracts(): PartnerMobilePlusContractsResource {
    return (this.#contracts ??= new PartnerMobilePlusContracts(this.#executor))
  }
  #orders?: PartnerMobilePlusOrders
  get orders(): PartnerMobilePlusOrdersResource {
    return (this.#orders ??= new PartnerMobilePlusOrders(this.#executor))
  }
  #refunds?: PartnerMobilePlusRefunds
  get refunds(): PartnerMobilePlusRefundsResource {
    return (this.#refunds ??= new PartnerMobilePlusRefunds(this.#executor))
  }
}
export interface PartnerMobilePlusResource extends PartnerMobilePlus {}
export class PartnerParkingEntries {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012533994.md
   */
  create(params: Types.PartnerParkingEntryCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.entries.create', params, options)
  }
}
export interface PartnerParkingEntriesResource extends PartnerParkingEntries {}
export class PartnerParkingServices {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.find = this.find.bind(this)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534183.md
   */
  find(params: Types.PartnerParkingServiceFindParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.services.find', params, options)
  }
}
export interface PartnerParkingServicesResource extends PartnerParkingServices {}
export class PartnerParkingOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534441.md
   */
  get(params: Types.PartnerParkingOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.orders.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534427.md
   */
  create(params: Types.PartnerParkingOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.orders.create', params, options)
  }
}
export interface PartnerParkingOrdersResource extends PartnerParkingOrders {}
export class PartnerParkingRemindersApplications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.withdraw = this.withdraw.bind(this)
  }
  /** 提交停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557780.md
   */
  create(params: Types.ParkingReminderCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.applications.create', params, options)
  }
  /** 按审核单号和商户停车场编号查询申请。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557794.md
   */
  get(params: Types.ParkingReminderGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.applications.get', params, options)
  }
  /** 按商户停车场编号查询进件记录。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557811.md
   */
  list(params: Types.ParkingReminderListParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.applications.list', params, options)
  }
  /** 撤回停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557799.md
   */
  withdraw(params: Types.ParkingReminderWithdrawParams, options?: RequestOptions) {
    return this.#executor.request(
      'partner.parking.reminders.applications.withdraw',
      params,
      options,
    )
  }
}
export interface PartnerParkingRemindersApplicationsResource extends PartnerParkingRemindersApplications {}
export class PartnerParkingReminders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.entry = this.entry.bind(this)
    this.exit = this.exit.bind(this)
    this.payment = this.payment.bind(this)
    this.extPayment = this.extPayment.bind(this)
    this.getLot = this.getLot.bind(this)
    this.queryFee = this.queryFee.bind(this)
  }
  #applications?: PartnerParkingRemindersApplications
  get applications(): PartnerParkingRemindersApplicationsResource {
    return (this.#applications ??= new PartnerParkingRemindersApplications(this.#executor))
  }
  /** 同步车辆入场并获取微信停车单号。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557757.md
   */
  entry(params: Types.ParkingReminderEntryParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.entry', params, options)
  }
  /** 同步车辆离场，可一并同步微信支付结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557725.md
   */
  exit(params: Types.ParkingReminderExitParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.exit', params, options)
  }
  /** 同步微信支付缴费结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557765.md
   */
  payment(params: Types.ParkingReminderPaymentParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.payment', params, options)
  }
  /** 同步月卡等非临停费用。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4020338487.md
   */
  extPayment(params: Types.ParkingReminderExtPaymentParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.extPayment', params, options)
  }
  /** 按商户或微信停车场编号查询启用情况。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4023070758.md
   */
  getLot(params: Types.ParkingReminderLotGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.getLot', params, options)
  }
  /** 主动查询停车费用和当前状态。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557825.md
   */
  queryFee(params: Types.ParkingReminderFeeParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.reminders.queryFee', params, options)
  }
}
export interface PartnerParkingRemindersResource extends PartnerParkingReminders {}
export class PartnerParkingRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分停车申请退款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760545.md
   */
  create(params: Types.PartnerRefundCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.refunds.create', params, options)
  }
  /** 支付分停车按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760554.md
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.parking.refunds.get', params, options)
  }
}
export interface PartnerParkingRefundsResource extends PartnerParkingRefunds {}
export class PartnerParking {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #entries?: PartnerParkingEntries
  get entries(): PartnerParkingEntriesResource {
    return (this.#entries ??= new PartnerParkingEntries(this.#executor))
  }
  #services?: PartnerParkingServices
  get services(): PartnerParkingServicesResource {
    return (this.#services ??= new PartnerParkingServices(this.#executor))
  }
  #orders?: PartnerParkingOrders
  get orders(): PartnerParkingOrdersResource {
    return (this.#orders ??= new PartnerParkingOrders(this.#executor))
  }
  #reminders?: PartnerParkingReminders
  get reminders(): PartnerParkingRemindersResource {
    return (this.#reminders ??= new PartnerParkingReminders(this.#executor))
  }
  #refunds?: PartnerParkingRefunds
  get refunds(): PartnerParkingRefundsResource {
    return (this.#refunds ??= new PartnerParkingRefunds(this.#executor))
  }
}
export interface PartnerParkingResource extends PartnerParking {}
export class PartnerMedicalOrders {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 创建医保自费混合订单。普通服务商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503131.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300080.md
   */
  create(params: Types.PartnerMedicalOrderCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.medical.orders.create', params, options)
  }
  /** 按医保自费混合订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503155.md
   */
  get(
    params: Extract<Types.PartnerMedicalOrderGetParams, { mix_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder>
  /** 按下单方订单号查医保混合单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503286.md
   */
  get(
    params: Extract<Types.PartnerMedicalOrderGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder>
  /** 按医保自费混合订单号查单或按下单方订单号查医保混合单。普通服务商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503155.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300081.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503286.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300082.md
   */
  get(
    params: Types.PartnerMedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder>
  get(params: Types.PartnerMedicalOrderGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.medical.orders.get', params, options)
  }
}
export interface PartnerMedicalOrdersResource extends PartnerMedicalOrders {}
export class PartnerMedicalRefunds {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 医保退款成功后主动同步结果。普通服务商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012166534.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300085.md
   */
  notify(params: Types.PartnerMedicalRefundNotifyParams, options?: RequestOptions) {
    return this.#executor.request('partner.medical.refunds.notify', params, options)
  }
}
export interface PartnerMedicalRefundsResource extends PartnerMedicalRefunds {}
export class PartnerMedical {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #orders?: PartnerMedicalOrders
  get orders(): PartnerMedicalOrdersResource {
    return (this.#orders ??= new PartnerMedicalOrders(this.#executor))
  }
  #refunds?: PartnerMedicalRefunds
  get refunds(): PartnerMedicalRefundsResource {
    return (this.#refunds ??= new PartnerMedicalRefunds(this.#executor))
  }
}
export interface PartnerMedicalResource extends PartnerMedical {}
export class PartnerInvoiceMerchants {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.getInviteUrl = this.getInviteUrl.bind(this)
    this.listInvited = this.listInvited.bind(this)
    this.checkStatus = this.checkStatus.bind(this)
    this.configure = this.configure.bind(this)
  }
  /** 获取电子发票开通邀请链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941495.md
   */
  getInviteUrl(params: Types.InvoiceInviteUrlParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.merchants.getInviteUrl', params, options)
  }
  /** 分页查询邀请开通结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941524.md
   */
  listInvited(params: Types.InvoiceInvitedListParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.merchants.listInvited', params, options)
  }
  /** 检查子商户开票功能状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792561.md
   */
  checkStatus(params: Types.InvoiceMerchantStatusParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.merchants.checkStatus', params, options)
  }
  /** 配置电子发票回调和账单入口。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792563.md
   */
  configure(params: Types.InvoiceConfigureParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.merchants.configure', params, options)
  }
}
export interface PartnerInvoiceMerchantsResource extends PartnerInvoiceMerchants {}
export class PartnerInvoiceTemplates {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建电子发票卡券模板。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792562.md
   */
  create(params: Types.InvoiceTemplateCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.templates.create', params, options)
  }
}
export interface PartnerInvoiceTemplatesResource extends PartnerInvoiceTemplates {}
export class PartnerInvoiceTitles {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.getUrl = this.getUrl.bind(this)
    this.get = this.get.bind(this)
  }
  /** 获取用户抬头填写链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015770776.md
   */
  getUrl(params: Types.InvoiceTitleUrlParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.titles.getUrl', params, options)
  }
  /** 查询用户填写的抬头。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015784260.md
   */
  get(params: Types.InvoiceTitleGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.titles.get', params, options)
  }
}
export interface PartnerInvoiceTitlesResource extends PartnerInvoiceTitles {}
export class PartnerInvoiceApplications {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.issueGeneral = this.issueGeneral.bind(this)
    this.issueRealEstateLeasing = this.issueRealEstateLeasing.bind(this)
    this.issueRefinedOil = this.issueRefinedOil.bind(this)
    this.issuePassengerTransport = this.issuePassengerTransport.bind(this)
    this.reverse = this.reverse.bind(this)
    this.get = this.get.bind(this)
    this.insert = this.insert.bind(this)
  }
  /** 开具通用行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792574.md
   */
  issueGeneral(params: Types.InvoiceIssueGeneralParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.applications.issueGeneral', params, options)
  }
  /** 开具不动产租赁行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941740.md
   */
  issueRealEstateLeasing(
    params: Types.InvoiceIssueRealEstateLeasingParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request(
      'partner.invoice.applications.issueRealEstateLeasing',
      params,
      options,
    )
  }
  /** 开具成品油行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016760559.md
   */
  issueRefinedOil(params: Types.InvoiceIssueRefinedOilParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.applications.issueRefinedOil', params, options)
  }
  /** 开具旅客运输行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4025863376.md
   */
  issuePassengerTransport(
    params: Types.InvoiceIssuePassengerTransportParams,
    options?: RequestOptions,
  ) {
    return this.#executor.request(
      'partner.invoice.applications.issuePassengerTransport',
      params,
      options,
    )
  }
  /** 申请冲红电子发票，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792575.md
   */
  reverse(params: Types.InvoiceReverseParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.applications.reverse', params, options)
  }
  /** 按申请单查询开票、冲红和插卡结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792567.md
   */
  get(params: Types.InvoiceApplicationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.applications.get', params, options)
  }
  /** 将自行开具的发票插入卡包，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知或使用 applications.get 按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792579.md
   */
  insert(params: Types.InvoiceInsertParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.applications.insert', params, options)
  }
}
export interface PartnerInvoiceApplicationsResource extends PartnerInvoiceApplications {}
export class PartnerInvoiceFiles {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 获取电子发票文件下载信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792576.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792569.md
   */
  get(params: Types.InvoiceFilesGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.files.get', params, options)
  }
  /** 上传自行开具的 PDF 电子发票。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792580.md
   */
  upload(params: Types.InvoiceFileUploadParams, options?: RequestOptions) {
    return this.#executor.request('partner.invoice.files.upload', params, options)
  }
  /** 仅接受同一客户端最近验签的查询结果。下载时不使用普通 API 请求头，返回已核对 SM3 的文件。 */
  download(
    files: Types.InvoiceFiles,
    params: InvoiceDownloadParams,
    options?: InvoiceDownloadOptions,
  ): Promise<Buffer> {
    return this.#executor.invoiceDownloader.download(files, params, options)
  }
}
export interface PartnerInvoiceFilesResource extends PartnerInvoiceFiles {}
export class PartnerInvoice {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
  }
  #merchants?: PartnerInvoiceMerchants
  get merchants(): PartnerInvoiceMerchantsResource {
    return (this.#merchants ??= new PartnerInvoiceMerchants(this.#executor))
  }
  #templates?: PartnerInvoiceTemplates
  get templates(): PartnerInvoiceTemplatesResource {
    return (this.#templates ??= new PartnerInvoiceTemplates(this.#executor))
  }
  #titles?: PartnerInvoiceTitles
  get titles(): PartnerInvoiceTitlesResource {
    return (this.#titles ??= new PartnerInvoiceTitles(this.#executor))
  }
  #applications?: PartnerInvoiceApplications
  get applications(): PartnerInvoiceApplicationsResource {
    return (this.#applications ??= new PartnerInvoiceApplications(this.#executor))
  }
  #files?: PartnerInvoiceFiles
  get files(): PartnerInvoiceFilesResource {
    return (this.#files ??= new PartnerInvoiceFiles(this.#executor))
  }
}
export interface PartnerInvoiceResource extends PartnerInvoice {}
export class PartnerLegacyViolationCallbacks {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.remove = this.remove.bind(this)
  }
  /** 查询存量商户违规通知地址。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471327.md
   */
  get(params: Types.LegacyViolationCallbackParams, options?: RequestOptions) {
    return this.#executor.request('partner.legacyViolationCallbacks.get', params, options)
  }
  /** 删除存量商户违规通知地址，删除后无法通过旧接口恢复。普通服务商、渠道商、银行、支付机构，不自动重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471334.md
   */
  remove(params: Types.LegacyViolationCallbackParams, options?: RequestOptions) {
    return this.#executor.request('partner.legacyViolationCallbacks.remove', params, options)
  }
}
export interface PartnerLegacyViolationCallbacksResource extends PartnerLegacyViolationCallbacks {}
export class PartnerOpeningConfirmations {
  readonly #executor: Executor
  constructor(executor: Executor) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.get = this.get.bind(this)
    this.getState = this.getState.bind(this)
  }
  /** 提交商户开户意愿确认申请，机构调用须指定渠道商户号。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012722388.md
   */
  create(params: Types.OpeningApplicationCreateParams, options?: RequestOptions) {
    return this.#executor.request('partner.openingConfirmations.create', params, options)
  }
  /** 按业务申请编号或微信支付申请单号撤销开户意愿申请，结果不明时先查单。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697627.md
   */
  cancel(params: Types.OpeningApplicationCancelParams, options?: RequestOptions) {
    return this.#executor.request('partner.openingConfirmations.cancel', params, options)
  }
  /** 查询开户意愿申请单审核结果，审核通过后仍须核实授权。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697715.md
   */
  get(params: Types.OpeningApplicationGetParams, options?: RequestOptions) {
    return this.#executor.request('partner.openingConfirmations.get', params, options)
  }
  /** 获取特约商户开户意愿确认授权状态。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467549.md
   */
  getState(params: Types.OpeningConfirmationStateParams, options?: RequestOptions) {
    return this.#executor.request('partner.openingConfirmations.getState', params, options)
  }
}
export interface PartnerOpeningConfirmationsResource extends PartnerOpeningConfirmations {}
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
  #combineTransactions?: PartnerCombineTransactions
  get combineTransactions(): PartnerCombineTransactionsResource {
    return (this.#combineTransactions ??= new PartnerCombineTransactions(this.#executor))
  }
  #bills?: PartnerBills
  get bills(): PartnerBillsResource {
    return (this.#bills ??= new PartnerBills(this.#executor))
  }
  #security?: PartnerSecurity
  get security(): PartnerSecurityResource {
    return (this.#security ??= new PartnerSecurity(this.#executor))
  }
  #certificates?: PartnerCertificates
  get certificates(): PartnerCertificatesResource {
    return (this.#certificates ??= new PartnerCertificates(this.#executor))
  }
  #profitSharing?: PartnerProfitSharing
  get profitSharing(): PartnerProfitSharingResource {
    return (this.#profitSharing ??= new PartnerProfitSharing(this.#executor))
  }
  #media?: PartnerMedia
  get media(): PartnerMediaResource {
    return (this.#media ??= new PartnerMedia(this.#executor))
  }
  #subMerchants?: PartnerSubMerchants
  get subMerchants(): PartnerSubMerchantsResource {
    return (this.#subMerchants ??= new PartnerSubMerchants(this.#executor))
  }
  #banks?: PartnerBanks
  get banks(): PartnerBanksResource {
    return (this.#banks ??= new PartnerBanks(this.#executor))
  }
  #complaints?: PartnerComplaints
  get complaints(): PartnerComplaintsResource {
    return (this.#complaints ??= new PartnerComplaints(this.#executor))
  }
  #ecommerce?: PartnerEcommerce
  get ecommerce(): PartnerEcommerceResource {
    return (this.#ecommerce ??= new PartnerEcommerce(this.#executor))
  }
  #marketing?: PartnerMarketing
  get marketing(): PartnerMarketingResource {
    return (this.#marketing ??= new PartnerMarketing(this.#executor))
  }
  #businessCircle?: PartnerBusinessCircle
  get businessCircle(): PartnerBusinessCircleResource {
    return (this.#businessCircle ??= new PartnerBusinessCircle(this.#executor))
  }
  #smartGuide?: PartnerSmartGuide
  get smartGuide(): PartnerSmartGuideResource {
    return (this.#smartGuide ??= new PartnerSmartGuide(this.#executor))
  }
  #brand?: PartnerBrand
  get brand(): PartnerBrandResource {
    return (this.#brand ??= new PartnerBrand(this.#executor))
  }
  #payScore?: PartnerPayScore
  get payScore(): PartnerPayScoreResource {
    return (this.#payScore ??= new PartnerPayScore(this.#executor))
  }
  #mobilePlus?: PartnerMobilePlus
  get mobilePlus(): PartnerMobilePlusResource {
    return (this.#mobilePlus ??= new PartnerMobilePlus(this.#executor))
  }
  #parking?: PartnerParking
  get parking(): PartnerParkingResource {
    return (this.#parking ??= new PartnerParking(this.#executor))
  }
  #medical?: PartnerMedical
  get medical(): PartnerMedicalResource {
    return (this.#medical ??= new PartnerMedical(this.#executor))
  }
  #invoice?: PartnerInvoice
  get invoice(): PartnerInvoiceResource {
    return (this.#invoice ??= new PartnerInvoice(this.#executor))
  }
  #legacyViolationCallbacks?: PartnerLegacyViolationCallbacks
  get legacyViolationCallbacks(): PartnerLegacyViolationCallbacksResource {
    return (this.#legacyViolationCallbacks ??= new PartnerLegacyViolationCallbacks(this.#executor))
  }
  #openingConfirmations?: PartnerOpeningConfirmations
  get openingConfirmations(): PartnerOpeningConfirmationsResource {
    return (this.#openingConfirmations ??= new PartnerOpeningConfirmations(this.#executor))
  }
}
