// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type {
  InvoiceDownloadOptions,
  InvoiceDownloadParams,
} from '../resources/invoice-download.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import type { ClientPort } from '../v3/client.js'
export class PayTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.close = this.close.bind(this)
    this.native = this.native.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
  }
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   */
  invoke(
    params: Extract<Types.TransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  invoke(
    params: Extract<Types.TransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  invoke(
    params: Types.TransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction | Types.TransactionById>
  invoke(
    params: Types.TransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction | Types.TransactionById> {
    return this.#executor.request('pay.transactions', params, options)
  }
  /** 关闭未支付订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791860
   */
  close(params: Types.TransactionCloseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('pay.transactions.close', params, options)
  }
  /** Native 下单，获取二维码链接。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791877
   */
  native(
    params: Types.NativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request('pay.transactions.native', params, options)
  }
  /** JSAPI 或小程序下单，获取预支付标识。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791856
   */
  jsapi(
    params: Types.JsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request('pay.transactions.jsapi', params, options)
  }
  /** APP 下单，获取预支付标识。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013070347.md
   */
  app(
    params: Types.AppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('pay.transactions.app', params, options)
  }
  /** H5 下单，获取收银台跳转链接。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md
   */
  h5(params: Types.H5PrepayParams, options?: RequestOptions): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('pay.transactions.h5', params, options)
  }
}
export type PayTransactionsResource = PayTransactions['invoke'] &
  Pick<PayTransactions, 'close' | 'native' | 'jsapi' | 'app' | 'h5'>
export class Pay {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #transactions?: PayTransactionsResource
  /** 按商户订单号查单或按微信支付订单号查单。 */
  get transactions(): PayTransactionsResource {
    if (this.#transactions) return this.#transactions
    const resource = new PayTransactions(this.#executor)
    return (this.#transactions = Object.assign(resource.invoke, {
      close: resource.close,
      native: resource.native,
      jsapi: resource.jsapi,
      app: resource.app,
      h5: resource.h5,
    }))
  }
}
export interface PayResource extends Pay {}
export class RefundDomesticRefundsPayScore {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分申请退款，使用收款明细中的扣款单号。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587971.md
   */
  create(
    params: Types.PayScoreRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreRefund> {
    return this.#executor.request('refund.domestic.refunds.payScore.create', params, options)
  }
  /** 支付分按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587973.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.PayScoreRefund> {
    return this.#executor.request('refund.domestic.refunds.payScore.get', params, options)
  }
}
export interface RefundDomesticRefundsPayScoreResource extends RefundDomesticRefundsPayScore {}
export class RefundDomesticRefundsMobilePlus {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 高速手机免密申请退款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4071039135.md
   */
  create(
    params: Types.RefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.mobilePlus.create', params, options)
  }
  /** 高速手机免密按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4071039243.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.mobilePlus.get', params, options)
  }
}
export interface RefundDomesticRefundsMobilePlusResource extends RefundDomesticRefundsMobilePlus {}
export class RefundDomesticRefundsParking {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分停车申请退款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557131.md
   */
  create(
    params: Types.RefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.parking.create', params, options)
  }
  /** 支付分停车按商户退款单号查退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557161.md
   */
  get(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.parking.get', params, options)
  }
}
export interface RefundDomesticRefundsParkingResource extends RefundDomesticRefundsParking {}
export class RefundDomesticRefunds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.applyAbnormalRefund = this.applyAbnormalRefund.bind(this)
  }
  /** 申请境内退款，受理后需另行确认最终结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791862
   */
  create(params: Types.RefundCreateParams, options?: RequestOptions): APIPromise<Types.Refund> {
    return this.#executor.request('refund.domestic.refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791863
   */
  get(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.Refund> {
    return this.#executor.request('refund.domestic.refunds.get', params, options)
  }
  /** 对异常退款单申请退至银行卡。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md
   */
  applyAbnormalRefund(
    params: Types.AbnormalRefundParams,
    options?: RequestOptions,
  ): APIPromise<Types.Refund> {
    return this.#executor.request('refund.domestic.refunds.applyAbnormalRefund', params, options)
  }
  #payScore?: RefundDomesticRefundsPayScore
  get payScore(): RefundDomesticRefundsPayScoreResource {
    return (this.#payScore ??= new RefundDomesticRefundsPayScore(this.#executor))
  }
  #mobilePlus?: RefundDomesticRefundsMobilePlus
  get mobilePlus(): RefundDomesticRefundsMobilePlusResource {
    return (this.#mobilePlus ??= new RefundDomesticRefundsMobilePlus(this.#executor))
  }
  #parking?: RefundDomesticRefundsParking
  get parking(): RefundDomesticRefundsParkingResource {
    return (this.#parking ??= new RefundDomesticRefundsParking(this.#executor))
  }
}
export interface RefundDomesticRefundsResource extends RefundDomesticRefunds {}
export class RefundDomestic {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #refunds?: RefundDomesticRefunds
  get refunds(): RefundDomesticRefundsResource {
    return (this.#refunds ??= new RefundDomesticRefunds(this.#executor))
  }
}
export interface RefundDomesticResource extends RefundDomestic {}
export class Refund {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #domestic?: RefundDomestic
  get domestic(): RefundDomesticResource {
    return (this.#domestic ??= new RefundDomestic(this.#executor))
  }
}
export interface RefundResource extends Refund {}
export class CombineTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.native = this.native.bind(this)
    this.h5 = this.h5.bind(this)
    this.close = this.close.bind(this)
  }
  /** 按合单商户订单号查询合单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421222.md
   */
  invoke(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.CombineTransaction> {
    return this.#executor.request('combineTransactions', params, options)
  }
  /** JSAPI 或小程序合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556926.md
   */
  jsapi(
    params: Types.CombineJsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request('combineTransactions.jsapi', params, options)
  }
  /** APP 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556944.md
   */
  app(
    params: Types.CombineAppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('combineTransactions.app', params, options)
  }
  /** Native 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556982.md
   */
  native(
    params: Types.CombineNativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request('combineTransactions.native', params, options)
  }
  /** H5 合单下单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012556961.md
   */
  h5(
    params: Types.CombineH5PrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('combineTransactions.h5', params, options)
  }
  /** 关闭整笔未支付合单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421225.md
   */
  close(params: Types.CombineTransactionCloseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('combineTransactions.close', params, options)
  }
}
export type CombineTransactionsResource = CombineTransactions['invoke'] &
  Pick<CombineTransactions, 'jsapi' | 'app' | 'native' | 'h5' | 'close'>
export class Bill {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.tradeBill = this.tradeBill.bind(this)
    this.fundFlowBill = this.fundFlowBill.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请交易账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071227.md
   */
  tradeBill(params: Types.TradeBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('bill.tradeBill', params, options)
  }
  /** 申请资金账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071235.md
   */
  fundFlowBill(params: Types.FundFlowBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('bill.fundFlowBill', params, options)
  }

  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要。返回文件原文。 */
  download(bill: Types.Bill, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options)
  }
  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    bill: Types.Bill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options)
  }
}
export interface BillResource extends Bill {}
export class Security {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.echo = this.echo.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions): APIPromise<Types.SecurityEcho> {
    return this.#executor.request('security.echo', params, options)
  }
}
export interface SecurityResource extends Security {}
export class Certificates {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 下载已加密的平台证书列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md
   */
  list(
    params: Types.CertificateListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PlatformCertificates> {
    return this.#executor.request('certificates.list', params, options)
  }
}
export interface CertificatesResource extends Certificates {}
export class ProfitSharingTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.amounts = this.amounts.bind(this)
  }
  /** 查询订单剩余待分金额。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012457939.md
   */
  amounts(
    params: Types.ProfitSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingRemaining> {
    return this.#executor.request('profitSharing.transactions.amounts', params, options)
  }
}
export interface ProfitSharingTransactionsResource extends ProfitSharingTransactions {}
export class ProfitSharingOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询分账或解冻结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012525210.md
   */
  get(
    params: Types.ProfitSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingOrder> {
    return this.#executor.request('profitSharing.orders.get', params, options)
  }
  /** 按接收方明细请求分账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012524936.md
   */
  create(
    params: Types.ProfitSharingCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingOrder> {
    return this.#executor.request('profitSharing.orders.create', params, options)
  }
  /** 解冻订单剩余待分资金。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012526374.md
   */
  unfreeze(
    params: Types.ProfitSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingOrder> {
    return this.#executor.request('profitSharing.orders.unfreeze', params, options)
  }
}
export interface ProfitSharingOrdersResource extends ProfitSharingOrders {}
export class ProfitSharingReceivers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 添加分账接收方。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012528995.md
   */
  add(
    params: Types.ProfitSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingReceiverAddResponse> {
    return this.#executor.request('profitSharing.receivers.add', params, options)
  }
  /** 删除分账接收方。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012529590.md
   */
  delete(
    params: Types.ProfitSharingReceiverDeleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingReceiverDeleteResponse> {
    return this.#executor.request('profitSharing.receivers.delete', params, options)
  }
}
export interface ProfitSharingReceiversResource extends ProfitSharingReceivers {}
export class ProfitSharingReturnOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 向商户号接收方申请分账回退。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012525287.md
   */
  create(
    params: Types.ProfitSharingReturnCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingReturn> {
    return this.#executor.request('profitSharing.returnOrders.create', params, options)
  }
  /** 按商户回退单号和商户分账单号查询分账回退结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012526279.md
   */
  get(
    params: Types.ProfitSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingReturn> {
    return this.#executor.request('profitSharing.returnOrders.get', params, options)
  }
}
export interface ProfitSharingReturnOrdersResource extends ProfitSharingReturnOrders {}
export class ProfitSharing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.bills = this.bills.bind(this)
  }
  #transactions?: ProfitSharingTransactions
  get transactions(): ProfitSharingTransactionsResource {
    return (this.#transactions ??= new ProfitSharingTransactions(this.#executor))
  }
  #orders?: ProfitSharingOrders
  get orders(): ProfitSharingOrdersResource {
    return (this.#orders ??= new ProfitSharingOrders(this.#executor))
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md
   */
  bills(
    params: Types.ProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('profitSharing.bills', params, options)
  }
  #receivers?: ProfitSharingReceivers
  get receivers(): ProfitSharingReceiversResource {
    return (this.#receivers ??= new ProfitSharingReceivers(this.#executor))
  }
  #returnOrders?: ProfitSharingReturnOrders
  get returnOrders(): ProfitSharingReturnOrdersResource {
    return (this.#returnOrders ??= new ProfitSharingReturnOrders(this.#executor))
  }
}
export interface ProfitSharingResource extends ProfitSharing {}
export class FundAppMchTransferTransferBills {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.preTransferWithAuthorization = this.preTransferWithAuthorization.bind(this)
    this.transfer = this.transfer.bind(this)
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
  get(params: Types.TransferGetParams, options?: RequestOptions): APIPromise<Types.Transfer> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.get', params, options)
  }
  /** 发起用户确认收款的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md
   */
  create(
    params: Types.TransferCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCreateResponse> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.create', params, options)
  }
  /** 撤销待用户确认的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716458.md
   */
  cancel(
    params: Types.TransferCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCancelResponse> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.cancel', params, options)
  }
  /** 发起转账并引导用户授权免确认收款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399293.md
   */
  preTransferWithAuthorization(
    params: Types.TransferCreateWithAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCreateWithAuthorizationResponse> {
    return this.#executor.request(
      'fundApp.mchTransfer.transferBills.preTransferWithAuthorization',
      params,
      options,
    )
  }
  /** 向已生效的授权账户转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md
   */
  transfer(
    params: Types.TransferCreateAuthorizedParams,
    options?: RequestOptions,
  ): APIPromise<Types.AuthorizedTransfer> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.transfer', params, options)
  }
}
export interface FundAppMchTransferTransferBillsResource extends FundAppMchTransferTransferBills {}
export class FundAppMchTransferUserConfirmAuthorization {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.close = this.close.bind(this)
  }
  /** 单独发起免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015901167.md
   */
  create(
    params: Types.TransferAuthorizationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferAuthorizationCreateResponse> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.create',
      params,
      options,
    )
  }
  /** 按商户侧授权单号查询免确认收款授权。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md
   */
  get(
    params: Types.TransferAuthorizationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferAuthorization> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.get',
      params,
      options,
    )
  }
  /** 解除免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015653811.md
   */
  close(
    params: Types.TransferAuthorizationCloseParams,
    options?: RequestOptions,
  ): APIPromise<Types.ClosedTransferAuthorization> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.close',
      params,
      options,
    )
  }
}
export interface FundAppMchTransferUserConfirmAuthorizationResource extends FundAppMchTransferUserConfirmAuthorization {}
export class FundAppMchTransferElecSign {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  apply(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication> {
    return this.#executor.request('fundApp.mchTransfer.elecSign.apply', params, options)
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
  get(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt> {
    return this.#executor.request('fundApp.mchTransfer.elecSign.get', params, options)
  }

  /** 在十分钟内下载同一客户端查询到的电子回单并核对摘要。返回文件原文。 */
  download(receipt: Types.TransferReceipt, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadReceipt(receipt, options)
  }
  /** 在十分钟内下载同一客户端查询到的电子回单并核对摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    receipt: Types.TransferReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadReceiptToFile(receipt, path, options)
  }
}
export interface FundAppMchTransferElecSignResource extends FundAppMchTransferElecSign {}
export class FundAppMchTransfer {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #transferBills?: FundAppMchTransferTransferBills
  get transferBills(): FundAppMchTransferTransferBillsResource {
    return (this.#transferBills ??= new FundAppMchTransferTransferBills(this.#executor))
  }
  #userConfirmAuthorization?: FundAppMchTransferUserConfirmAuthorization
  get userConfirmAuthorization(): FundAppMchTransferUserConfirmAuthorizationResource {
    return (this.#userConfirmAuthorization ??= new FundAppMchTransferUserConfirmAuthorization(
      this.#executor,
    ))
  }
  #elecSign?: FundAppMchTransferElecSign
  get elecSign(): FundAppMchTransferElecSignResource {
    return (this.#elecSign ??= new FundAppMchTransferElecSign(this.#executor))
  }
}
export interface FundAppMchTransferResource extends FundAppMchTransfer {}
export class FundApp {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #mchTransfer?: FundAppMchTransfer
  get mchTransfer(): FundAppMchTransferResource {
    return (this.#mchTransfer ??= new FundAppMchTransfer(this.#executor))
  }
}
export interface FundAppResource extends FundApp {}
export class MerchantServiceComplaintsV2 {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.negotiationHistorys = this.negotiationHistorys.bind(this)
    this.response = this.response.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.responseImmediateService = this.responseImmediateService.bind(this)
  }
  /** 查询投诉单列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md
   */
  list(
    params: Types.ComplaintListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintList> {
    return this.#executor.request('merchantService.complaintsV2.list', params, options)
  }
  /** 查询投诉单详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533436.md
   */
  get(params: Types.ComplaintGetParams, options?: RequestOptions): APIPromise<Types.Complaint> {
    return this.#executor.request('merchantService.complaintsV2.get', params, options)
  }
  /** 查询投诉单协商历史。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533439.md
   */
  negotiationHistorys(
    params: Types.ComplaintHistoryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintHistory> {
    return this.#executor.request(
      'merchantService.complaintsV2.negotiationHistorys',
      params,
      options,
    )
  }
  /** 回复投诉用户。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467254.md
   */
  response(params: Types.ComplaintRespondParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('merchantService.complaintsV2.response', params, options)
  }
  /** 反馈投诉处理完成。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467255.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('merchantService.complaintsV2.complete', params, options)
  }
  /** 更新退款审批结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'merchantService.complaintsV2.updateRefundProgress',
      params,
      options,
    )
  }
  /** 回复需要即时服务的投诉单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md
   */
  responseImmediateService(
    params: Types.ComplaintRespondImmediateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImmediateResponse> {
    return this.#executor.request(
      'merchantService.complaintsV2.responseImmediateService',
      params,
      options,
    )
  }
}
export interface MerchantServiceComplaintsV2Resource extends MerchantServiceComplaintsV2 {}
export class MerchantServiceComplaintNotifications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.create', params, options)
  }
  /** 查询投诉通知回调地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459014.md
   */
  get(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.get', params, options)
  }
  /** 更新投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459282.md
   */
  update(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.update', params, options)
  }
  /** 删除投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460452.md
   */
  delete(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('merchantService.complaintNotifications.delete', params, options)
  }
}
export interface MerchantServiceComplaintNotificationsResource extends MerchantServiceComplaintNotifications {}
export class MerchantServiceImages {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467250.md
   */
  upload(
    params: Types.ComplaintImageUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImageUploaded> {
    return this.#executor.request('merchantService.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通商户，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467251.md
   */
  download(
    params: Types.ComplaintImageDownloadParams,
    options?: RequestOptions,
  ): APIPromise<Buffer> {
    return this.#executor.request('merchantService.images.download', params, options)
  }
}
export interface MerchantServiceImagesResource extends MerchantServiceImages {}
export class MerchantService {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #complaintsV2?: MerchantServiceComplaintsV2
  get complaintsV2(): MerchantServiceComplaintsV2Resource {
    return (this.#complaintsV2 ??= new MerchantServiceComplaintsV2(this.#executor))
  }
  #complaintNotifications?: MerchantServiceComplaintNotifications
  get complaintNotifications(): MerchantServiceComplaintNotificationsResource {
    return (this.#complaintNotifications ??= new MerchantServiceComplaintNotifications(
      this.#executor,
    ))
  }
  #images?: MerchantServiceImages
  get images(): MerchantServiceImagesResource {
    return (this.#images ??= new MerchantServiceImages(this.#executor))
  }
}
export interface MerchantServiceResource extends MerchantService {}
export class PapayContracts {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 向用户发送委托代扣预扣费通知，需单独开通权限。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md
   */
  notify(params: Types.PapayNotifyParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('papay.contracts.notify', params, options)
  }
}
export interface PapayContractsResource extends PapayContracts {}
export class Papay {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #contracts?: PapayContracts
  get contracts(): PapayContractsResource {
    return (this.#contracts ??= new PapayContracts(this.#executor))
  }
}
export interface PapayResource extends Papay {}
export class MarketingFavorStocks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.merchants = this.merchants.bind(this)
    this.items = this.items.bind(this)
    this.useFlow = this.useFlow.bind(this)
    this.refundFlow = this.refundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 激活代金券批次，预充值批次将锁定营销资金。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460137.md
   */
  start(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockStarted> {
    return this.#executor.request('marketing.favor.stocks.start', params, options)
  }
  /** 暂停代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460305.md
   */
  pause(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockPaused> {
    return this.#executor.request('marketing.favor.stocks.pause', params, options)
  }
  /** 重启代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460411.md
   */
  restart(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockRestarted> {
    return this.#executor.request('marketing.favor.stocks.restart', params, options)
  }
  /** 条件查询批次列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460489.md
   */
  list(
    params: Types.FavorStockListParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockPage> {
    return this.#executor.request('marketing.favor.stocks.list', params, options)
  }
  /** 查询批次详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460564.md
   */
  get(params: Types.FavorStockParams, options?: RequestOptions): APIPromise<Types.FavorStock> {
    return this.#executor.request('marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463358.md
   */
  merchants(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockMerchants> {
    return this.#executor.request('marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463442.md
   */
  items(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockItems> {
    return this.#executor.request('marketing.favor.stocks.items', params, options)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md
   */
  useFlow(params: Types.FavorFlowParams, options?: RequestOptions): APIPromise<Types.FavorFlow> {
    return this.#executor.request('marketing.favor.stocks.useFlow', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463523.md
   */
  refundFlow(params: Types.FavorFlowParams, options?: RequestOptions): APIPromise<Types.FavorFlow> {
    return this.#executor.request('marketing.favor.stocks.refundFlow', params, options)
  }

  /** 在 30 秒内下载本客户端申请的代金券明细并校验文件摘要。返回文件原文。 */
  download(flow: Types.FavorFlow, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadFlow(flow, options)
  }
  /** 在 30 秒内下载本客户端申请的代金券明细并校验文件摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    flow: Types.FavorFlow,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadFlowToFile(flow, path, options)
  }
}
export interface MarketingFavorStocksResource extends MarketingFavorStocks {}
export class MarketingFavorUsersCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按创建方或可核销商户查询用户券。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534690.md
   */
  list(
    params: Types.FavorCouponListParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCouponPage> {
    return this.#executor.request('marketing.favor.users.coupons.list', params, options)
  }
  /** 发放指定批次代金券，可由授权发券方跨商户发放。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463767.md
   */
  send(
    params: Types.FavorCouponSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCouponSent> {
    return this.#executor.request('marketing.favor.users.coupons.send', params, options)
  }
  /** 查询代金券详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012486942.md
   */
  get(params: Types.FavorCouponGetParams, options?: RequestOptions): APIPromise<Types.FavorCoupon> {
    return this.#executor.request('marketing.favor.users.coupons.get', params, options)
  }
}
export interface MarketingFavorUsersCouponsResource extends MarketingFavorUsersCoupons {}
export class MarketingFavorUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #coupons?: MarketingFavorUsersCoupons
  get coupons(): MarketingFavorUsersCouponsResource {
    return (this.#coupons ??= new MarketingFavorUsersCoupons(this.#executor))
  }
}
export interface MarketingFavorUsersResource extends MarketingFavorUsers {}
export class MarketingFavorCallbacks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012464070.md
   */
  get(
    params: Types.FavorCallbackGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCallback> {
    return this.#executor.request('marketing.favor.callbacks.get', params, options)
  }
  /** 设置代金券核销通知地址和回传 OpenID 的应用。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012464198.md
   */
  set(
    params: Types.FavorCallbackSetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCallbackUpdated> {
    return this.#executor.request('marketing.favor.callbacks.set', params, options)
  }
}
export interface MarketingFavorCallbacksResource extends MarketingFavorCallbacks {}
export class MarketingFavorMedia {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.imageUpload = this.imageUpload.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557248.md
   */
  imageUpload(
    params: Types.MarketingImageParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingImage> {
    return this.#executor.request('marketing.favor.media.imageUpload', params, options)
  }
}
export interface MarketingFavorMediaResource extends MarketingFavorMedia {}
export class MarketingFavor {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.couponStocks = this.couponStocks.bind(this)
  }
  /** 创建代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md
   */
  couponStocks(
    params: Types.FavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockCreated> {
    return this.#executor.request('marketing.favor.couponStocks', params, options)
  }
  #stocks?: MarketingFavorStocks
  get stocks(): MarketingFavorStocksResource {
    return (this.#stocks ??= new MarketingFavorStocks(this.#executor))
  }
  #users?: MarketingFavorUsers
  get users(): MarketingFavorUsersResource {
    return (this.#users ??= new MarketingFavorUsers(this.#executor))
  }
  #callbacks?: MarketingFavorCallbacks
  get callbacks(): MarketingFavorCallbacksResource {
    return (this.#callbacks ??= new MarketingFavorCallbacks(this.#executor))
  }
  #media?: MarketingFavorMedia
  get media(): MarketingFavorMediaResource {
    return (this.#media ??= new MarketingFavorMedia(this.#executor))
  }
}
export interface MarketingFavorResource extends MarketingFavor {}
export class MarketingPartnerships {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.build = this.build.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380498.md
   */
  build(
    params: Types.MarketingPartnershipBuildParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnership> {
    return this.#executor.request('marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380536.md
   */
  list(
    params: Types.MarketingPartnershipListParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnershipPage> {
    return this.#executor.request('marketing.partnerships.list', params, options)
  }
}
export interface MarketingPartnershipsResource extends MarketingPartnerships {}
export class MarketingBusiFavorStocks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建商家券批次，保留商户请求单号。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534855.md
   */
  create(
    params: Types.BusiFavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorStockCreated> {
    return this.#executor.request('marketing.busiFavor.stocks.create', params, options)
  }
}
export interface MarketingBusiFavorStocksResource extends MarketingBusiFavorStocks {}
export class MarketingBusiFavorUsersCouponsAppids {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 按券码与用户身份查询商家券详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535011.md
   */
  get(
    params: Types.BusiFavorCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorCoupon> {
    return this.#executor.request('marketing.busiFavor.users.coupons.appids.get', params, options)
  }
}
export interface MarketingBusiFavorUsersCouponsAppidsResource extends MarketingBusiFavorUsersCouponsAppids {}
export class MarketingBusiFavorUsersCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 按商户身份、批次及状态查询用户的商家券。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534963.md
   */
  list(
    params: Types.BusiFavorCouponListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorCouponPage> {
    return this.#executor.request('marketing.busiFavor.users.coupons.list', params, options)
  }
  #appids?: MarketingBusiFavorUsersCouponsAppids
  get appids(): MarketingBusiFavorUsersCouponsAppidsResource {
    return (this.#appids ??= new MarketingBusiFavorUsersCouponsAppids(this.#executor))
  }
}
export interface MarketingBusiFavorUsersCouponsResource extends MarketingBusiFavorUsersCoupons {}
export class MarketingBusiFavorUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #coupons?: MarketingBusiFavorUsersCoupons
  get coupons(): MarketingBusiFavorUsersCouponsResource {
    return (this.#coupons ??= new MarketingBusiFavorUsersCoupons(this.#executor))
  }
}
export interface MarketingBusiFavorUsersResource extends MarketingBusiFavorUsers {}
export class MarketingBusiFavor {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #stocks?: MarketingBusiFavorStocks
  get stocks(): MarketingBusiFavorStocksResource {
    return (this.#stocks ??= new MarketingBusiFavorStocks(this.#executor))
  }
  #users?: MarketingBusiFavorUsers
  get users(): MarketingBusiFavorUsersResource {
    return (this.#users ??= new MarketingBusiFavorUsers(this.#executor))
  }
}
export interface MarketingBusiFavorResource extends MarketingBusiFavor {}
export class MarketingMemberCardOpenCardsCodes {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.rights = this.rights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551213.md
   */
  rights(params: Types.MemberCardRightsParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('marketing.memberCardOpen.cards.codes.rights', params, options)
  }
}
export interface MarketingMemberCardOpenCardsCodesResource extends MarketingMemberCardOpenCardsCodes {}
export class MarketingMemberCardOpenCards {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #codes?: MarketingMemberCardOpenCardsCodes
  get codes(): MarketingMemberCardOpenCardsCodesResource {
    return (this.#codes ??= new MarketingMemberCardOpenCardsCodes(this.#executor))
  }
}
export interface MarketingMemberCardOpenCardsResource extends MarketingMemberCardOpenCards {}
export class MarketingMemberCardOpen {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #cards?: MarketingMemberCardOpenCards
  get cards(): MarketingMemberCardOpenCardsResource {
    return (this.#cards ??= new MarketingMemberCardOpenCards(this.#executor))
  }
}
export interface MarketingMemberCardOpenResource extends MarketingMemberCardOpen {}
export class MarketingPayGiftActivityActivitiesMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 查询存量支付有礼活动的发券商户。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466149.md
   */
  list(
    params: Types.PayGiftMembersParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantPage> {
    return this.#executor.request(
      'marketing.payGiftActivity.activities.merchants.list',
      params,
      options,
    )
  }
  /** 新增存量支付有礼活动的发券商户，须核对失败列表。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466671.md
   */
  add(
    params: Types.PayGiftAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantsAdded> {
    return this.#executor.request(
      'marketing.payGiftActivity.activities.merchants.add',
      params,
      options,
    )
  }
  /** 移除存量支付有礼活动的发券商户。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466787.md
   */
  delete(
    params: Types.PayGiftRemoveParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantsRemoved> {
    return this.#executor.request(
      'marketing.payGiftActivity.activities.merchants.delete',
      params,
      options,
    )
  }
}
export interface MarketingPayGiftActivityActivitiesMerchantsResource extends MarketingPayGiftActivityActivitiesMerchants {}
export class MarketingPayGiftActivityActivitiesGoods {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 查询存量支付有礼活动的指定商品。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466448.md
   */
  list(
    params: Types.PayGiftMembersParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftGoodsPage> {
    return this.#executor.request(
      'marketing.payGiftActivity.activities.goods.list',
      params,
      options,
    )
  }
}
export interface MarketingPayGiftActivityActivitiesGoodsResource extends MarketingPayGiftActivityActivitiesGoods {}
export class MarketingPayGiftActivityActivities {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 查询存量支付有礼活动详情。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012487971.md
   */
  get(params: Types.PayGiftGetParams, options?: RequestOptions): APIPromise<Types.PayGiftActivity> {
    return this.#executor.request('marketing.payGiftActivity.activities.get', params, options)
  }
  /** 分页查询存量支付有礼活动，页码从零开始。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012489126.md
   */
  list(params: Types.PayGiftListParams, options?: RequestOptions): APIPromise<Types.PayGiftPage> {
    return this.#executor.request('marketing.payGiftActivity.activities.list', params, options)
  }
  /** 终止存量支付有礼活动，签名正文为空。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012466523.md
   */
  terminate(
    params: Types.PayGiftGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftTerminated> {
    return this.#executor.request('marketing.payGiftActivity.activities.terminate', params, options)
  }
  #merchants?: MarketingPayGiftActivityActivitiesMerchants
  get merchants(): MarketingPayGiftActivityActivitiesMerchantsResource {
    return (this.#merchants ??= new MarketingPayGiftActivityActivitiesMerchants(this.#executor))
  }
  #goods?: MarketingPayGiftActivityActivitiesGoods
  get goods(): MarketingPayGiftActivityActivitiesGoodsResource {
    return (this.#goods ??= new MarketingPayGiftActivityActivitiesGoods(this.#executor))
  }
}
export interface MarketingPayGiftActivityActivitiesResource extends MarketingPayGiftActivityActivities {}
export class MarketingPayGiftActivity {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.uniqueThresholdActivity = this.uniqueThresholdActivity.bind(this)
  }
  /** 创建支付有礼全场满额送，仅限仍有权限的存量接入。普通商户，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012487898.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012064295.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012064366.md
   */
  uniqueThresholdActivity(
    params: Types.PayGiftCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftCreated> {
    return this.#executor.request(
      'marketing.payGiftActivity.uniqueThresholdActivity',
      params,
      options,
    )
  }
  #activities?: MarketingPayGiftActivityActivities
  get activities(): MarketingPayGiftActivityActivitiesResource {
    return (this.#activities ??= new MarketingPayGiftActivityActivities(this.#executor))
  }
}
export interface MarketingPayGiftActivityResource extends MarketingPayGiftActivity {}
export class Marketing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #favor?: MarketingFavor
  get favor(): MarketingFavorResource {
    return (this.#favor ??= new MarketingFavor(this.#executor))
  }
  #partnerships?: MarketingPartnerships
  get partnerships(): MarketingPartnershipsResource {
    return (this.#partnerships ??= new MarketingPartnerships(this.#executor))
  }
  #busiFavor?: MarketingBusiFavor
  get busiFavor(): MarketingBusiFavorResource {
    return (this.#busiFavor ??= new MarketingBusiFavor(this.#executor))
  }
  #memberCardOpen?: MarketingMemberCardOpen
  get memberCardOpen(): MarketingMemberCardOpenResource {
    return (this.#memberCardOpen ??= new MarketingMemberCardOpen(this.#executor))
  }
  #payGiftActivity?: MarketingPayGiftActivity
  get payGiftActivity(): MarketingPayGiftActivityResource {
    return (this.#payGiftActivity ??= new MarketingPayGiftActivity(this.#executor))
  }
}
export interface MarketingResource extends Marketing {}
export class BusinessCirclePoints {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 同步商圈会员积分结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534698.md
   */
  notify(
    params: Types.BusinessCircleNotifyPointsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('businessCircle.points.notify', params, options)
  }
}
export interface BusinessCirclePointsResource extends BusinessCirclePoints {}
export class BusinessCircleUsersPoints {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.commitStatus = this.commitStatus.bind(this)
  }
  /** 查询商圈会员当日待积分状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534994.md
   */
  commitStatus(
    params: Types.BusinessCircleGetPointsStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCirclePointsStatus> {
    return this.#executor.request('businessCircle.users.points.commitStatus', params, options)
  }
}
export interface BusinessCircleUsersPointsResource extends BusinessCircleUsersPoints {}
export class BusinessCircleUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #points?: BusinessCircleUsersPoints
  get points(): BusinessCircleUsersPointsResource {
    return (this.#points ??= new BusinessCircleUsersPoints(this.#executor))
  }
}
export interface BusinessCircleUsersResource extends BusinessCircleUsers {}
export class BusinessCircle {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.userAuthorizations = this.userAuthorizations.bind(this)
    this.parkings = this.parkings.bind(this)
  }
  #points?: BusinessCirclePoints
  get points(): BusinessCirclePointsResource {
    return (this.#points ??= new BusinessCirclePoints(this.#executor))
  }
  /** 查询商圈会员积分服务授权状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534848.md
   */
  userAuthorizations(
    params: Types.BusinessCircleGetAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCircleAuthorization> {
    return this.#executor.request('businessCircle.userAuthorizations', params, options)
  }
  #users?: BusinessCircleUsers
  get users(): BusinessCircleUsersResource {
    return (this.#users ??= new BusinessCircleUsers(this.#executor))
  }
  /** 同步商圈会员车辆进出场状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535502.md
   */
  parkings(
    params: Types.BusinessCircleSyncParkingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('businessCircle.parkings', params, options)
  }
}
export interface BusinessCircleResource extends BusinessCircle {}
export class SmartGuideGuides {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  list(
    params: Types.SmartGuideListParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuidePage> {
    return this.#executor.request('smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535138.md
   */
  create(
    params: Types.SmartGuideCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuideCreated> {
    return this.#executor.request('smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535160.md
   */
  update(params: Types.SmartGuideUpdateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535161.md
   */
  assign(params: Types.SmartGuideAssignParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('smartGuide.guides.assign', params, options)
  }
}
export interface SmartGuideGuidesResource extends SmartGuideGuides {}
export class SmartGuide {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #guides?: SmartGuideGuides
  get guides(): SmartGuideGuidesResource {
    return (this.#guides ??= new SmartGuideGuides(this.#executor))
  }
}
export interface SmartGuideResource extends SmartGuide {}
export class PayScoreServiceOrder {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.PayScoreOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderCreated> {
    return this.#executor.request('payScore.serviceOrder.create', params, options)
  }
  /** 按商户服务订单号或确认页查单 ID 查询支付分订单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587902.md
   */
  get(
    params: Types.PayScoreOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderDetail> {
    return this.#executor.request('payScore.serviceOrder.get', params, options)
  }
  /** 取消未完成的支付分订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587905.md
   */
  cancel(
    params: Types.PayScoreOrderCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderCanceled> {
    return this.#executor.request('payScore.serviceOrder.cancel', params, options)
  }
  /** 完结支付分订单并按实际明细收款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587955.md
   */
  complete(
    params: Types.PayScoreOrderCompleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderCompleted> {
    return this.#executor.request('payScore.serviceOrder.complete', params, options)
  }
  /** 下调待支付的支付分订单金额。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587957.md
   */
  modify(
    params: Types.PayScoreOrderModifyParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderModified> {
    return this.#executor.request('payScore.serviceOrder.modify', params, options)
  }
  /** 同步已在其他渠道收款的支付分订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587962.md
   */
  sync(
    params: Types.PayScoreOrderSyncParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayScoreOrderSynced> {
    return this.#executor.request('payScore.serviceOrder.sync', params, options)
  }
}
export interface PayScoreServiceOrderResource extends PayScoreServiceOrder {}
export class PayScore {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #serviceOrder?: PayScoreServiceOrder
  get serviceOrder(): PayScoreServiceOrderResource {
    return (this.#serviceOrder ??= new PayScoreServiceOrder(this.#executor))
  }
}
export interface PayScoreResource extends PayScore {}
export class MobilePlusContract {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.presign = this.presign.bind(this)
    this.queryContractByContractNo = this.queryContractByContractNo.bind(this)
    this.queryContractByOutContractNo = this.queryContractByOutContractNo.bind(this)
    this.terminateContract = this.terminateContract.bind(this)
  }
  /** 申请高速手机+预签约，仅开放小程序签约。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039012.md
   */
  presign(
    params: Types.MobilePlusPresignParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusPresignToken> {
    return this.#executor.request('mobilePlus.contract.presign', params, options)
  }
  /** 按微信协议号查约，须核对本地签约记录。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039016.md
   */
  queryContractByContractNo(
    params: Types.MobilePlusContractGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusContract> {
    return this.#executor.request('mobilePlus.contract.queryContractByContractNo', params, options)
  }
  /** 按方案和商户签约号查约，须传签约用户 OpenID。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039034.md
   */
  queryContractByOutContractNo(
    params: Types.MobilePlusContractGetByOutContractNoParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusContract> {
    return this.#executor.request(
      'mobilePlus.contract.queryContractByOutContractNo',
      params,
      options,
    )
  }
  /** 发起高速手机+解约，解约中须查证，禁止循环重试。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039052.md
   */
  terminateContract(
    params: Types.MobilePlusTerminateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusTermination> {
    return this.#executor.request('mobilePlus.contract.terminateContract', params, options)
  }
}
export interface MobilePlusContractResource extends MobilePlusContract {}
export class MobilePlusOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交高速手机+异步代扣，受理后用原单号查证。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039068.md
   */
  create(
    params: Types.MobilePlusOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusOrderAcceptance> {
    return this.#executor.request('mobilePlus.orders.create', params, options)
  }
  /** 按商户订单号查询高速手机+代扣结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070042584.md
   */
  get(
    params: Types.MobilePlusOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusOrder> {
    return this.#executor.request('mobilePlus.orders.get', params, options)
  }
}
export interface MobilePlusOrdersResource extends MobilePlusOrders {}
export class MobilePlus {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #contract?: MobilePlusContract
  get contract(): MobilePlusContractResource {
    return (this.#contract ??= new MobilePlusContract(this.#executor))
  }
  #orders?: MobilePlusOrders
  get orders(): MobilePlusOrdersResource {
    return (this.#orders ??= new MobilePlusOrders(this.#executor))
  }
}
export interface MobilePlusResource extends MobilePlus {}
export class VehicleParkingParkings {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533937.md
   */
  create(
    params: Types.ParkingEntryCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingEntry> {
    return this.#executor.request('vehicle.parking.parkings.create', params, options)
  }
}
export interface VehicleParkingParkingsResource extends VehicleParkingParkings {}
export class VehicleParkingServices {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.find = this.find.bind(this)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534043.md
   */
  find(
    params: Types.ParkingServiceFindParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingService> {
    return this.#executor.request('vehicle.parking.services.find', params, options)
  }
}
export interface VehicleParkingServicesResource extends VehicleParkingServices {}
export class VehicleParking {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #parkings?: VehicleParkingParkings
  get parkings(): VehicleParkingParkingsResource {
    return (this.#parkings ??= new VehicleParkingParkings(this.#executor))
  }
  #services?: VehicleParkingServices
  get services(): VehicleParkingServicesResource {
    return (this.#services ??= new VehicleParkingServices(this.#executor))
  }
}
export interface VehicleParkingResource extends VehicleParking {}
export class VehicleTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.parking = this.parking.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534308.md
   */
  get(
    params: Types.ParkingOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingOrder> {
    return this.#executor.request('vehicle.transactions.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534352.md
   */
  parking(
    params: Types.ParkingOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingOrderAcceptance> {
    return this.#executor.request('vehicle.transactions.parking', params, options)
  }
}
export interface VehicleTransactionsResource extends VehicleTransactions {}
export class Vehicle {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #parking?: VehicleParking
  get parking(): VehicleParkingResource {
    return (this.#parking ??= new VehicleParking(this.#executor))
  }
  #transactions?: VehicleTransactions
  get transactions(): VehicleTransactionsResource {
    return (this.#transactions ??= new VehicleTransactions(this.#executor))
  }
}
export interface VehicleResource extends Vehicle {}
export class MedInsOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 创建医保自费混合订单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md
   */
  create(
    params: Types.MedicalOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder> {
    return this.#executor.request('medIns.orders.create', params, options)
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
  get(
    params: Types.MedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder> {
    return this.#executor.request('medIns.orders.get', params, options)
  }
}
export interface MedInsOrdersResource extends MedInsOrders {}
export class MedInsRefunds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 医保退款成功后主动同步结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781561.md
   */
  notify(params: Types.MedicalRefundNotifyParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('medIns.refunds.notify', params, options)
  }
}
export interface MedInsRefundsResource extends MedInsRefunds {}
export class MedIns {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #orders?: MedInsOrders
  get orders(): MedInsOrdersResource {
    return (this.#orders ??= new MedInsOrders(this.#executor))
  }
  #refunds?: MedInsRefunds
  get refunds(): MedInsRefundsResource {
    return (this.#refunds ??= new MedInsRefunds(this.#executor))
  }
}
export interface MedInsResource extends MedIns {}
export class TransferBatchesDetails {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 按微信批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   */
  get(
    params: Extract<Types.LegacyBatchDetailParams, { batch_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按商家批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  get(
    params: Extract<Types.LegacyBatchDetailParams, { out_batch_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按微信批次和明细单号查询或按商家批次和明细单号查询。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  get(
    params: Types.LegacyBatchDetailParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  get(
    params: Types.LegacyBatchDetailParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail> {
    return this.#executor.request('transfer.batches.details.get', params, options)
  }
}
export interface TransferBatchesDetailsResource extends TransferBatchesDetails {}
export class TransferBatches {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起存量商家批次转账。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md
   */
  create(
    params: Types.LegacyBatchCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchCreated> {
    return this.#executor.request('transfer.batches.create', params, options)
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
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md
   */
  get(
    params: Types.LegacyBatchGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  get(
    params: Types.LegacyBatchGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery> {
    return this.#executor.request('transfer.batches.get', params, options)
  }
  #details?: TransferBatchesDetails
  get details(): TransferBatchesDetailsResource {
    return (this.#details ??= new TransferBatchesDetails(this.#executor))
  }
}
export interface TransferBatchesResource extends TransferBatches {}
export class TransferBillReceipt {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.apply = this.apply.bind(this)
    this.get = this.get.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请批次电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458946.md
   */
  apply(
    params: Types.LegacyBatchReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchReceipt> {
    return this.#executor.request('transfer.billReceipt.apply', params, options)
  }
  /** 查询批次电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458950.md
   */
  get(
    params: Types.LegacyBatchReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchReceipt> {
    return this.#executor.request('transfer.billReceipt.get', params, options)
  }

  /** 仅接收本客户端验签的已完成批次或明细回单，十分钟内下载并校验原文摘要。返回文件原文。 */
  download(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadBatchReceipt(receipt, options)
  }
  /** 仅接收本客户端验签的已完成批次或明细回单，十分钟内下载并校验原文摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadBatchReceiptToFile(receipt, path, options)
  }
}
export interface TransferBillReceiptResource extends TransferBillReceipt {}
export class Transfer {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #batches?: TransferBatches
  get batches(): TransferBatchesResource {
    return (this.#batches ??= new TransferBatches(this.#executor))
  }
  #billReceipt?: TransferBillReceipt
  get billReceipt(): TransferBillReceiptResource {
    return (this.#billReceipt ??= new TransferBillReceipt(this.#executor))
  }
}
export interface TransferResource extends Transfer {}
export class TransferDetailElectronicReceipts {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.apply = this.apply.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请转账明细电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458967.md
   */
  apply(
    params: Types.LegacyBatchDetailReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyDetailReceipt> {
    return this.#executor.request('transferDetail.electronicReceipts.apply', params, options)
  }
  /** 查询转账明细电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458972.md
   */
  get(
    params: Types.LegacyBatchDetailReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyDetailReceipt> {
    return this.#executor.request('transferDetail.electronicReceipts.get', params, options)
  }
}
export interface TransferDetailElectronicReceiptsResource extends TransferDetailElectronicReceipts {}
export class TransferDetail {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #electronicReceipts?: TransferDetailElectronicReceipts
  get electronicReceipts(): TransferDetailElectronicReceiptsResource {
    return (this.#electronicReceipts ??= new TransferDetailElectronicReceipts(this.#executor))
  }
}
export interface TransferDetailResource extends TransferDetail {}
export class Resources {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #pay?: Pay
  get pay(): PayResource {
    return (this.#pay ??= new Pay(this.#executor))
  }
  #refund?: Refund
  get refund(): RefundResource {
    return (this.#refund ??= new Refund(this.#executor))
  }
  #combineTransactions?: CombineTransactionsResource
  /** 按合单商户订单号查询合单。 */
  get combineTransactions(): CombineTransactionsResource {
    if (this.#combineTransactions) return this.#combineTransactions
    const resource = new CombineTransactions(this.#executor)
    return (this.#combineTransactions = Object.assign(resource.invoke, {
      jsapi: resource.jsapi,
      app: resource.app,
      native: resource.native,
      h5: resource.h5,
      close: resource.close,
    }))
  }
  #bill?: Bill
  get bill(): BillResource {
    return (this.#bill ??= new Bill(this.#executor))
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
  #fundApp?: FundApp
  get fundApp(): FundAppResource {
    return (this.#fundApp ??= new FundApp(this.#executor))
  }
  #merchantService?: MerchantService
  get merchantService(): MerchantServiceResource {
    return (this.#merchantService ??= new MerchantService(this.#executor))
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
  #vehicle?: Vehicle
  get vehicle(): VehicleResource {
    return (this.#vehicle ??= new Vehicle(this.#executor))
  }
  #medIns?: MedIns
  get medIns(): MedInsResource {
    return (this.#medIns ??= new MedIns(this.#executor))
  }
  #transfer?: Transfer
  get transfer(): TransferResource {
    return (this.#transfer ??= new Transfer(this.#executor))
  }
  #transferDetail?: TransferDetail
  get transferDetail(): TransferDetailResource {
    return (this.#transferDetail ??= new TransferDetail(this.#executor))
  }
}
export class PartnerPayPartnerTransactionsEcommerce {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.native = this.native.bind(this)
    this.close = this.close.bind(this)
  }
  /** 平台普通支付按微信支付订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   */
  invoke(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 平台普通支付按商户订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  invoke(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 平台普通支付按微信支付订单号查询或平台普通支付按商户订单号查询。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  invoke(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById | Types.PartnerTransaction>
  invoke(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById | Types.PartnerTransaction> {
    return this.#executor.request('partner.pay.partner.transactions.ecommerce', params, options)
  }
  /** 平台普通支付JSAPI下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714678.md
   */
  jsapi(
    params: Types.EcommerceJsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request(
      'partner.pay.partner.transactions.ecommerce.jsapi',
      params,
      options,
    )
  }
  /** 平台普通支付APP下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714669.md
   */
  app(
    params: Types.EcommerceAppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.ecommerce.app', params, options)
  }
  /** 平台普通支付H5下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714759.md
   */
  h5(
    params: Types.EcommerceH5PrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.ecommerce.h5', params, options)
  }
  /** 平台普通支付NATIVE下单，支持指定补差金额。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012714902.md
   */
  native(
    params: Types.EcommerceNativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request(
      'partner.pay.partner.transactions.ecommerce.native',
      params,
      options,
    )
  }
  /** 平台普通支付关闭订单。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760574.md
   */
  close(params: Types.PartnerTransactionCloseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.pay.partner.transactions.ecommerce.close',
      params,
      options,
    )
  }
}
export type PartnerPayPartnerTransactionsEcommerceResource =
  PartnerPayPartnerTransactionsEcommerce['invoke'] &
    Pick<PartnerPayPartnerTransactionsEcommerce, 'jsapi' | 'app' | 'h5' | 'native' | 'close'>
export class PartnerPayPartnerTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.close = this.close.bind(this)
    this.native = this.native.bind(this)
    this.jsapi = this.jsapi.bind(this)
  }
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   */
  invoke(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  invoke(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  invoke(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction | Types.PartnerTransactionById>
  invoke(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction | Types.PartnerTransactionById> {
    return this.#executor.request('partner.pay.partner.transactions', params, options)
  }
  /** APP 下单，获取预支付标识。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080231.md
   */
  app(
    params: Types.PartnerAppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.app', params, options)
  }
  /** H5 下单，获取收银台跳转链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012738604.md
   */
  h5(
    params: Types.PartnerH5PrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.h5', params, options)
  }
  /** 关闭未支付订单。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739019
   */
  close(params: Types.PartnerTransactionCloseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.pay.partner.transactions.close', params, options)
  }
  /** Native 下单，获取二维码链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738659
   */
  native(
    params: Types.PartnerNativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.native', params, options)
  }
  /** JSAPI 或小程序下单，获取预支付标识。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738519
   */
  jsapi(
    params: Types.PartnerJsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request('partner.pay.partner.transactions.jsapi', params, options)
  }
  #ecommerce?: PartnerPayPartnerTransactionsEcommerceResource
  /** 平台普通支付按微信支付订单号查询或平台普通支付按商户订单号查询。 */
  get ecommerce(): PartnerPayPartnerTransactionsEcommerceResource {
    if (this.#ecommerce) return this.#ecommerce
    const resource = new PartnerPayPartnerTransactionsEcommerce(this.#executor)
    return (this.#ecommerce = Object.assign(resource.invoke, {
      jsapi: resource.jsapi,
      app: resource.app,
      h5: resource.h5,
      native: resource.native,
      close: resource.close,
    }))
  }
}
export type PartnerPayPartnerTransactionsResource = PartnerPayPartnerTransactions['invoke'] &
  Pick<PartnerPayPartnerTransactions, 'app' | 'h5' | 'close' | 'native' | 'jsapi' | 'ecommerce'>
export class PartnerPayPartner {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #transactions?: PartnerPayPartnerTransactionsResource
  /** 按商户订单号查单或按微信支付订单号查单。 */
  get transactions(): PartnerPayPartnerTransactionsResource {
    if (this.#transactions) return this.#transactions
    const resource = new PartnerPayPartnerTransactions(this.#executor)
    return (this.#transactions = Object.assign(resource.invoke, {
      app: resource.app,
      h5: resource.h5,
      close: resource.close,
      native: resource.native,
      jsapi: resource.jsapi,
      ecommerce: resource.ecommerce,
    }))
  }
}
export interface PartnerPayPartnerResource extends PartnerPayPartner {}
export class PartnerPay {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #partner?: PartnerPayPartner
  get partner(): PartnerPayPartnerResource {
    return (this.#partner ??= new PartnerPayPartner(this.#executor))
  }
}
export interface PartnerPayResource extends PartnerPay {}
export class PartnerRefundDomesticRefundsPayScore {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分申请退款，使用收款明细中的扣款单号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138987.md
   */
  create(
    params: Types.PartnerPayScoreRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerPayScoreRefund> {
    return this.#executor.request(
      'partner.refund.domestic.refunds.payScore.create',
      params,
      options,
    )
  }
  /** 支付分按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013139077.md
   */
  get(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerPayScoreRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.payScore.get', params, options)
  }
}
export interface PartnerRefundDomesticRefundsPayScoreResource extends PartnerRefundDomesticRefundsPayScore {}
export class PartnerRefundDomesticRefundsMobilePlus {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 高速手机免密申请退款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4071039590.md
   */
  create(
    params: Types.PartnerRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request(
      'partner.refund.domestic.refunds.mobilePlus.create',
      params,
      options,
    )
  }
  /** 高速手机免密按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4071039633.md
   */
  get(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.mobilePlus.get', params, options)
  }
}
export interface PartnerRefundDomesticRefundsMobilePlusResource extends PartnerRefundDomesticRefundsMobilePlus {}
export class PartnerRefundDomesticRefundsParking {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 支付分停车申请退款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760545.md
   */
  create(
    params: Types.PartnerRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.parking.create', params, options)
  }
  /** 支付分停车按商户退款单号查退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760554.md
   */
  get(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.parking.get', params, options)
  }
}
export interface PartnerRefundDomesticRefundsParkingResource extends PartnerRefundDomesticRefundsParking {}
export class PartnerRefundDomesticRefunds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.applyAbnormalRefund = this.applyAbnormalRefund.bind(this)
  }
  /** 申请境内退款，受理后需另行确认最终结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739034
   */
  create(
    params: Types.PartnerRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.Refund> {
    return this.#executor.request('partner.refund.domestic.refunds.create', params, options)
  }
  /** 按商户退款单号查询退款。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739043
   */
  get(params: Types.PartnerRefundGetParams, options?: RequestOptions): APIPromise<Types.Refund> {
    return this.#executor.request('partner.refund.domestic.refunds.get', params, options)
  }
  /** 对异常退款单申请退至银行卡。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013335389.md
   */
  applyAbnormalRefund(
    params: Types.PartnerAbnormalRefundParams,
    options?: RequestOptions,
  ): APIPromise<Types.Refund> {
    return this.#executor.request(
      'partner.refund.domestic.refunds.applyAbnormalRefund',
      params,
      options,
    )
  }
  #payScore?: PartnerRefundDomesticRefundsPayScore
  get payScore(): PartnerRefundDomesticRefundsPayScoreResource {
    return (this.#payScore ??= new PartnerRefundDomesticRefundsPayScore(this.#executor))
  }
  #mobilePlus?: PartnerRefundDomesticRefundsMobilePlus
  get mobilePlus(): PartnerRefundDomesticRefundsMobilePlusResource {
    return (this.#mobilePlus ??= new PartnerRefundDomesticRefundsMobilePlus(this.#executor))
  }
  #parking?: PartnerRefundDomesticRefundsParking
  get parking(): PartnerRefundDomesticRefundsParkingResource {
    return (this.#parking ??= new PartnerRefundDomesticRefundsParking(this.#executor))
  }
}
export interface PartnerRefundDomesticRefundsResource extends PartnerRefundDomesticRefunds {}
export class PartnerRefundDomestic {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #refunds?: PartnerRefundDomesticRefunds
  get refunds(): PartnerRefundDomesticRefundsResource {
    return (this.#refunds ??= new PartnerRefundDomesticRefunds(this.#executor))
  }
}
export interface PartnerRefundDomesticResource extends PartnerRefundDomestic {}
export class PartnerRefund {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #domestic?: PartnerRefundDomestic
  get domestic(): PartnerRefundDomesticResource {
    return (this.#domestic ??= new PartnerRefundDomestic(this.#executor))
  }
}
export interface PartnerRefundResource extends PartnerRefund {}
export class PartnerCombineTransactionsEcommerce {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.native = this.native.bind(this)
    this.close = this.close.bind(this)
  }
  /** 平台合单查询整单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761049.md
   */
  invoke(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerEcommerceCombineTransaction> {
    return this.#executor.request('partner.combineTransactions.ecommerce', params, options)
  }
  /** 平台合单JSAPI下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760615.md
   */
  jsapi(
    params: Types.EcommerceCombineJsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request('partner.combineTransactions.ecommerce.jsapi', params, options)
  }
  /** 平台合单APP下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760622.md
   */
  app(
    params: Types.EcommerceCombineAppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('partner.combineTransactions.ecommerce.app', params, options)
  }
  /** 平台合单H5下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760626.md
   */
  h5(
    params: Types.EcommerceCombineH5PrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('partner.combineTransactions.ecommerce.h5', params, options)
  }
  /** 平台合单NATIVE下单，支持指定补差金额。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760629.md
   */
  native(
    params: Types.EcommerceCombineNativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request('partner.combineTransactions.ecommerce.native', params, options)
  }
  /** 平台合单关闭订单。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761093.md
   */
  close(
    params: Types.PartnerCombineTransactionCloseParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.combineTransactions.ecommerce.close', params, options)
  }
}
export type PartnerCombineTransactionsEcommerceResource =
  PartnerCombineTransactionsEcommerce['invoke'] &
    Pick<PartnerCombineTransactionsEcommerce, 'jsapi' | 'app' | 'h5' | 'native' | 'close'>
export class PartnerCombineTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.native = this.native.bind(this)
    this.h5 = this.h5.bind(this)
    this.close = this.close.bind(this)
  }
  /** 按合单商户订单号查询合单。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013462164.md
   */
  invoke(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerCombineTransaction> {
    return this.#executor.request('partner.combineTransactions', params, options)
  }
  /** JSAPI 或小程序合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012757938.md
   */
  jsapi(
    params: Types.PartnerCombineJsapiPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.JsapiPrepayResponse> {
    return this.#executor.request('partner.combineTransactions.jsapi', params, options)
  }
  /** APP 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758021.md
   */
  app(
    params: Types.PartnerCombineAppPrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.AppPrepayResponse> {
    return this.#executor.request('partner.combineTransactions.app', params, options)
  }
  /** Native 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758240.md
   */
  native(
    params: Types.PartnerCombineNativePrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.NativePrepayResponse> {
    return this.#executor.request('partner.combineTransactions.native', params, options)
  }
  /** H5 合单下单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012758208.md
   */
  h5(
    params: Types.PartnerCombineH5PrepayParams,
    options?: RequestOptions,
  ): APIPromise<Types.H5PrepayResponse> {
    return this.#executor.request('partner.combineTransactions.h5', params, options)
  }
  /** 关闭整笔未支付合单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013462171.md
   */
  close(
    params: Types.PartnerCombineTransactionCloseParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.combineTransactions.close', params, options)
  }
  #ecommerce?: PartnerCombineTransactionsEcommerceResource
  /** 平台合单查询整单。 */
  get ecommerce(): PartnerCombineTransactionsEcommerceResource {
    if (this.#ecommerce) return this.#ecommerce
    const resource = new PartnerCombineTransactionsEcommerce(this.#executor)
    return (this.#ecommerce = Object.assign(resource.invoke, {
      jsapi: resource.jsapi,
      app: resource.app,
      h5: resource.h5,
      native: resource.native,
      close: resource.close,
    }))
  }
}
export type PartnerCombineTransactionsResource = PartnerCombineTransactions['invoke'] &
  Pick<PartnerCombineTransactions, 'jsapi' | 'app' | 'native' | 'h5' | 'close' | 'ecommerce'>
export class PartnerBillTradeBill {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.ecommerce = this.ecommerce.bind(this)
  }
  /** 申请全部或指定子商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080595.md
   */
  invoke(params: Types.PartnerTradeBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.tradeBill', params, options)
  }
  /** 申请平台全部或指定二级商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760667.md
   */
  ecommerce(
    params: Types.PartnerTradeBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.tradeBill.ecommerce', params, options)
  }
}
export type PartnerBillTradeBillResource = PartnerBillTradeBill['invoke'] &
  Pick<PartnerBillTradeBill, 'ecommerce'>
export class PartnerBillFundFlowBill {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.ecommerce = this.ecommerce.bind(this)
  }
  /** 申请服务商自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080596.md
   */
  invoke(params: Types.FundFlowBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.fundFlowBill', params, options)
  }
  /** 申请平台自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760672.md
   */
  ecommerce(params: Types.FundFlowBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.fundFlowBill.ecommerce', params, options)
  }
}
export type PartnerBillFundFlowBillResource = PartnerBillFundFlowBill['invoke'] &
  Pick<PartnerBillFundFlowBill, 'ecommerce'>
export class PartnerBill {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.subMerchantFundFlowBill = this.subMerchantFundFlowBill.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  #tradeBill?: PartnerBillTradeBillResource
  /** 申请全部或指定子商户的交易账单。 */
  get tradeBill(): PartnerBillTradeBillResource {
    if (this.#tradeBill) return this.#tradeBill
    const resource = new PartnerBillTradeBill(this.#executor)
    return (this.#tradeBill = Object.assign(resource.invoke, { ecommerce: resource.ecommerce }))
  }
  #fundFlowBill?: PartnerBillFundFlowBillResource
  /** 申请服务商自身资金账单。 */
  get fundFlowBill(): PartnerBillFundFlowBillResource {
    if (this.#fundFlowBill) return this.#fundFlowBill
    const resource = new PartnerBillFundFlowBill(this.#executor)
    return (this.#fundFlowBill = Object.assign(resource.invoke, { ecommerce: resource.ecommerce }))
  }
  /** 申请单个子商户的加密资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760249.md
   */
  subMerchantFundFlowBill(
    params: Types.SubMerchantFundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubMerchantBill> {
    return this.#executor.request('partner.bill.subMerchantFundFlowBill', params, options)
  }

  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要。返回文件原文。 */
  download(
    bill: Types.Bill | Types.SubMerchantBill,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options)
  }
  /** 下载同一客户端申请的账单，按序解密、解压并校验摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    bill: Types.Bill | Types.SubMerchantBill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options)
  }
}
export interface PartnerBillResource extends PartnerBill {}
export class PartnerSecurity {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.echo = this.echo.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通服务商、平台商户、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015139289.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions): APIPromise<Types.SecurityEcho> {
    return this.#executor.request('partner.security.echo', params, options)
  }
}
export interface PartnerSecurityResource extends PartnerSecurity {}
export class PartnerCertificates {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 下载已加密的平台证书列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012715700.md
   */
  list(
    params: Types.CertificateListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PlatformCertificates> {
    return this.#executor.request('partner.certificates.list', params, options)
  }
}
export interface PartnerCertificatesResource extends PartnerCertificates {}
export class PartnerProfitSharingTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.amounts = this.amounts.bind(this)
  }
  /** 查询订单剩余待分金额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012457927.md
   */
  amounts(
    params: Types.ProfitSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingRemaining> {
    return this.#executor.request('partner.profitSharing.transactions.amounts', params, options)
  }
}
export interface PartnerProfitSharingTransactionsResource extends PartnerProfitSharingTransactions {}
export class PartnerProfitSharingOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询分账或解冻结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466850.md
   */
  get(
    params: Types.PartnerProfitSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingOrder> {
    return this.#executor.request('partner.profitSharing.orders.get', params, options)
  }
  /** 按接收方明细请求分账。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012690683.md
   */
  create(
    params: Types.PartnerProfitSharingCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingOrder> {
    return this.#executor.request('partner.profitSharing.orders.create', params, options)
  }
  /** 解冻订单剩余待分资金。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466860.md
   */
  unfreeze(
    params: Types.PartnerProfitSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingOrder> {
    return this.#executor.request('partner.profitSharing.orders.unfreeze', params, options)
  }
}
export interface PartnerProfitSharingOrdersResource extends PartnerProfitSharingOrders {}
export class PartnerProfitSharingBills {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.invoke = this.invoke.bind(this)
    this.ecommerce = this.ecommerce.bind(this)
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761140.md
   */
  invoke(
    params: Types.PartnerProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('partner.profitSharing.bills', params, options)
  }
  /** 申请分账账单，限普通服务商，链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761131.md
   */
  ecommerce(
    params: Types.PartnerProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('partner.profitSharing.bills.ecommerce', params, options)
  }
}
export type PartnerProfitSharingBillsResource = PartnerProfitSharingBills['invoke'] &
  Pick<PartnerProfitSharingBills, 'ecommerce'>
export class PartnerProfitSharingReceivers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 为特约商户添加分账接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012690944.md
   */
  add(
    params: Types.PartnerProfitSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingReceiverAddResponse> {
    return this.#executor.request('partner.profitSharing.receivers.add', params, options)
  }
  /** 为特约商户删除分账接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466868.md
   */
  delete(
    params: Types.PartnerProfitSharingReceiverDeleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingReceiverDeleteResponse> {
    return this.#executor.request('partner.profitSharing.receivers.delete', params, options)
  }
}
export interface PartnerProfitSharingReceiversResource extends PartnerProfitSharingReceivers {}
export class PartnerProfitSharingReturnOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 代特约商户向商户号接收方申请分账回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466854.md
   */
  create(
    params: Types.PartnerProfitSharingReturnCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingReturn> {
    return this.#executor.request('partner.profitSharing.returnOrders.create', params, options)
  }
  /** 按特约商户号及原商户单号查询分账回退结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466858.md
   */
  get(
    params: Types.PartnerProfitSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingReturn> {
    return this.#executor.request('partner.profitSharing.returnOrders.get', params, options)
  }
}
export interface PartnerProfitSharingReturnOrdersResource extends PartnerProfitSharingReturnOrders {}
export class PartnerProfitSharing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.merchantConfigs = this.merchantConfigs.bind(this)
  }
  #transactions?: PartnerProfitSharingTransactions
  get transactions(): PartnerProfitSharingTransactionsResource {
    return (this.#transactions ??= new PartnerProfitSharingTransactions(this.#executor))
  }
  /** 查询特约商户最大分账比例。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466864.md
   */
  merchantConfigs(
    params: Types.ProfitSharingMaxRatioParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingMaxRatio> {
    return this.#executor.request('partner.profitSharing.merchantConfigs', params, options)
  }
  #orders?: PartnerProfitSharingOrders
  get orders(): PartnerProfitSharingOrdersResource {
    return (this.#orders ??= new PartnerProfitSharingOrders(this.#executor))
  }
  #bills?: PartnerProfitSharingBillsResource
  /** 申请分账账单，下载链接 30 秒内有效。 */
  get bills(): PartnerProfitSharingBillsResource {
    if (this.#bills) return this.#bills
    const resource = new PartnerProfitSharingBills(this.#executor)
    return (this.#bills = Object.assign(resource.invoke, { ecommerce: resource.ecommerce }))
  }
  #receivers?: PartnerProfitSharingReceivers
  get receivers(): PartnerProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerProfitSharingReceivers(this.#executor))
  }
  #returnOrders?: PartnerProfitSharingReturnOrders
  get returnOrders(): PartnerProfitSharingReturnOrdersResource {
    return (this.#returnOrders ??= new PartnerProfitSharingReturnOrders(this.#executor))
  }
}
export interface PartnerProfitSharingResource extends PartnerProfitSharing {}
export class PartnerMerchantMedia {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.videoUpload = this.videoUpload.bind(this)
  }
  /** 上传图片或 PDF。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760490.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016276333.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760509.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760432.md
   */
  upload(
    params: Types.PartnerMediaUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedia> {
    return this.#executor.request('partner.merchant.media.upload', params, options)
  }
  /** 上传视频。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761084.md
   */
  videoUpload(
    params: Types.PartnerMediaUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedia> {
    return this.#executor.request('partner.merchant.media.videoUpload', params, options)
  }
}
export interface PartnerMerchantMediaResource extends PartnerMerchantMedia {}
export class PartnerMerchantFundBalance {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询平台账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476700.md
   */
  get(
    params: Types.EcommerceBalanceGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceBalance> {
    return this.#executor.request('partner.merchant.fund.balance.get', params, options)
  }
}
export interface PartnerMerchantFundBalanceResource extends PartnerMerchantFundBalance {}
export class PartnerMerchantFundWithdraw {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.billType = this.billType.bind(this)
  }
  /** 发起平台预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476670.md
   */
  create(
    params: Types.EcommerceWithdrawalCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalCreated> {
    return this.#executor.request('partner.merchant.fund.withdraw.create', params, options)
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
  get(
    params: Types.EcommerceWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail> {
    return this.#executor.request('partner.merchant.fund.withdraw.get', params, options)
  }
  /** 申请平台与二级商户提现异常文件。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476678.md
   */
  billType(
    params: Types.EcommerceExceptionBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.merchant.fund.withdraw.billType', params, options)
  }
}
export interface PartnerMerchantFundWithdrawResource extends PartnerMerchantFundWithdraw {}
export class PartnerMerchantFund {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.dayEndBalance = this.dayEndBalance.bind(this)
  }
  #balance?: PartnerMerchantFundBalance
  get balance(): PartnerMerchantFundBalanceResource {
    return (this.#balance ??= new PartnerMerchantFundBalance(this.#executor))
  }
  /** 查询平台账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476702.md
   */
  dayEndBalance(
    params: Types.EcommerceBalanceDayEndParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceBalance> {
    return this.#executor.request('partner.merchant.fund.dayEndBalance', params, options)
  }
  #withdraw?: PartnerMerchantFundWithdraw
  get withdraw(): PartnerMerchantFundWithdrawResource {
    return (this.#withdraw ??= new PartnerMerchantFundWithdraw(this.#executor))
  }
}
export interface PartnerMerchantFundResource extends PartnerMerchantFund {}
export class PartnerMerchant {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #media?: PartnerMerchantMedia
  get media(): PartnerMerchantMediaResource {
    return (this.#media ??= new PartnerMerchantMedia(this.#executor))
  }
  #fund?: PartnerMerchantFund
  get fund(): PartnerMerchantFundResource {
    return (this.#fund ??= new PartnerMerchantFund(this.#executor))
  }
}
export interface PartnerMerchantResource extends PartnerMerchant {}
export class PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerifications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询不活跃商户身份核实结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471359.md
   */
  get(
    params: Types.InactiveVerificationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InactiveVerification> {
    return this.#executor.request(
      'partner.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get',
      params,
      options,
    )
  }
}
export interface PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerificationsResource extends PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerifications {}
export class PartnerComplianceInactiveMerchantIdentityVerificationMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 发起不活跃商户身份核实。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471357.md
   */
  create(
    params: Types.InactiveVerificationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.InactiveVerificationCreated> {
    return this.#executor.request(
      'partner.compliance.inactiveMerchantIdentityVerification.merchants.create',
      params,
      options,
    )
  }
  #verifications?: PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerifications
  get verifications(): PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerificationsResource {
    return (this.#verifications ??=
      new PartnerComplianceInactiveMerchantIdentityVerificationMerchantsVerifications(
        this.#executor,
      ))
  }
}
export interface PartnerComplianceInactiveMerchantIdentityVerificationMerchantsResource extends PartnerComplianceInactiveMerchantIdentityVerificationMerchants {}
export class PartnerComplianceInactiveMerchantIdentityVerification {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #merchants?: PartnerComplianceInactiveMerchantIdentityVerificationMerchants
  get merchants(): PartnerComplianceInactiveMerchantIdentityVerificationMerchantsResource {
    return (this.#merchants ??= new PartnerComplianceInactiveMerchantIdentityVerificationMerchants(
      this.#executor,
    ))
  }
}
export interface PartnerComplianceInactiveMerchantIdentityVerificationResource extends PartnerComplianceInactiveMerchantIdentityVerification {}
export class PartnerCompliance {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #inactiveMerchantIdentityVerification?: PartnerComplianceInactiveMerchantIdentityVerification
  get inactiveMerchantIdentityVerification(): PartnerComplianceInactiveMerchantIdentityVerificationResource {
    return (this.#inactiveMerchantIdentityVerification ??=
      new PartnerComplianceInactiveMerchantIdentityVerification(this.#executor))
  }
}
export interface PartnerComplianceResource extends PartnerCompliance {}
export class PartnerCapitalCapitalLhhBanks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.personalBanking = this.personalBanking.bind(this)
    this.corporateBanking = this.corporateBanking.bind(this)
    this.branches = this.branches.bind(this)
  }
  /** 查询对私银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697583.md
   */
  personalBanking(
    params: Types.BankListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BankList> {
    return this.#executor.request(
      'partner.capital.capitalLhh.banks.personalBanking',
      params,
      options,
    )
  }
  /** 查询对公银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697626.md
   */
  corporateBanking(
    params: Types.BankListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BankList> {
    return this.#executor.request(
      'partner.capital.capitalLhh.banks.corporateBanking',
      params,
      options,
    )
  }
  /** 查询支行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697673.md
   */
  branches(
    params: Types.BankBranchListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BankBranchList> {
    return this.#executor.request('partner.capital.capitalLhh.banks.branches', params, options)
  }
}
export interface PartnerCapitalCapitalLhhBanksResource extends PartnerCapitalCapitalLhhBanks {}
export class PartnerCapitalCapitalLhh {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #banks?: PartnerCapitalCapitalLhhBanks
  get banks(): PartnerCapitalCapitalLhhBanksResource {
    return (this.#banks ??= new PartnerCapitalCapitalLhhBanks(this.#executor))
  }
}
export interface PartnerCapitalCapitalLhhResource extends PartnerCapitalCapitalLhh {}
export class PartnerCapital {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #capitalLhh?: PartnerCapitalCapitalLhh
  get capitalLhh(): PartnerCapitalCapitalLhhResource {
    return (this.#capitalLhh ??= new PartnerCapitalCapitalLhh(this.#executor))
  }
}
export interface PartnerCapitalResource extends PartnerCapital {}
export class PartnerApplyment4subApplyment {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交特约商户申请单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012719997.md
   */
  create(
    params: Types.SubApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplicationCreated> {
    return this.#executor.request('partner.applyment4sub.applyment.create', params, options)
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
  get(
    params: Types.SubApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication> {
    return this.#executor.request('partner.applyment4sub.applyment.get', params, options)
  }
}
export interface PartnerApplyment4subApplymentResource extends PartnerApplyment4subApplyment {}
export class PartnerApplyment4sub {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #applyment?: PartnerApplyment4subApplyment
  get applyment(): PartnerApplyment4subApplymentResource {
    return (this.#applyment ??= new PartnerApplyment4subApplyment(this.#executor))
  }
}
export interface PartnerApplyment4subResource extends PartnerApplyment4sub {}
export class PartnerApply4subSubMerchantsSettlement {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询结算账户。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761113.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761142.md
   */
  get(
    params: Types.SubSettlementGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlement> {
    return this.#executor.request('partner.apply4sub.subMerchants.settlement.get', params, options)
  }
}
export interface PartnerApply4subSubMerchantsSettlementResource extends PartnerApply4subSubMerchantsSettlement {}
export class PartnerApply4subSubMerchantsApplication {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询结算账户修改申请状态。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761120.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761169.md
   */
  get(
    params: Types.SubSettlementGetApplicationParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlementApplication> {
    return this.#executor.request('partner.apply4sub.subMerchants.application.get', params, options)
  }
}
export interface PartnerApply4subSubMerchantsApplicationResource extends PartnerApply4subSubMerchantsApplication {}
export class PartnerApply4subSubMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.modifySettlement = this.modifySettlement.bind(this)
  }
  /** 修改结算账户。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761102.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761138.md
   */
  modifySettlement(
    params: Types.SubSettlementModifyParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlementModifyResponse> {
    return this.#executor.request(
      'partner.apply4sub.subMerchants.modifySettlement',
      params,
      options,
    )
  }
  #settlement?: PartnerApply4subSubMerchantsSettlement
  get settlement(): PartnerApply4subSubMerchantsSettlementResource {
    return (this.#settlement ??= new PartnerApply4subSubMerchantsSettlement(this.#executor))
  }
  #application?: PartnerApply4subSubMerchantsApplication
  get application(): PartnerApply4subSubMerchantsApplicationResource {
    return (this.#application ??= new PartnerApply4subSubMerchantsApplication(this.#executor))
  }
}
export interface PartnerApply4subSubMerchantsResource extends PartnerApply4subSubMerchants {}
export class PartnerApply4sub {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #subMerchants?: PartnerApply4subSubMerchants
  get subMerchants(): PartnerApply4subSubMerchantsResource {
    return (this.#subMerchants ??= new PartnerApply4subSubMerchants(this.#executor))
  }
}
export interface PartnerApply4subResource extends PartnerApply4sub {}
export class PartnerMchOperationManageMerchantLimitations {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询子商户管控情况。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012803072.md
   */
  get(
    params: Types.SubMerchantLimitationsParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubMerchantLimitations> {
    return this.#executor.request(
      'partner.mchOperationManage.merchantLimitations.get',
      params,
      options,
    )
  }
}
export interface PartnerMchOperationManageMerchantLimitationsResource extends PartnerMchOperationManageMerchantLimitations {}
export class PartnerMchOperationManage {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #merchantLimitations?: PartnerMchOperationManageMerchantLimitations
  get merchantLimitations(): PartnerMchOperationManageMerchantLimitationsResource {
    return (this.#merchantLimitations ??= new PartnerMchOperationManageMerchantLimitations(
      this.#executor,
    ))
  }
}
export interface PartnerMchOperationManageResource extends PartnerMchOperationManage {}
export class PartnerMerchantServiceComplaintsV2 {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.negotiationHistorys = this.negotiationHistorys.bind(this)
    this.response = this.response.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.responseImmediateService = this.responseImmediateService.bind(this)
  }
  /** 查询投诉单列表。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691285.md
   */
  list(
    params: Types.ComplaintListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerComplaintList> {
    return this.#executor.request('partner.merchantService.complaintsV2.list', params, options)
  }
  /** 查询投诉单详情。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691648.md
   */
  get(
    params: Types.ComplaintGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerComplaint> {
    return this.#executor.request('partner.merchantService.complaintsV2.get', params, options)
  }
  /** 查询投诉单协商历史。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691802.md
   */
  negotiationHistorys(
    params: Types.ComplaintHistoryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintHistory> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.negotiationHistorys',
      params,
      options,
    )
  }
  /** 回复投诉用户。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467213.md
   */
  response(params: Types.ComplaintRespondParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.merchantService.complaintsV2.response', params, options)
  }
  /** 反馈投诉处理完成。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467217.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.merchantService.complaintsV2.complete', params, options)
  }
  /** 更新退款审批结果。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467218.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.updateRefundProgress',
      params,
      options,
    )
  }
  /** 回复需要即时服务的投诉单。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017151726.md
   */
  responseImmediateService(
    params: Types.ComplaintRespondImmediateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImmediateResponse> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.responseImmediateService',
      params,
      options,
    )
  }
}
export interface PartnerMerchantServiceComplaintsV2Resource extends PartnerMerchantServiceComplaintsV2 {}
export class PartnerMerchantServiceComplaintNotifications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.create',
      params,
      options,
    )
  }
  /** 查询投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459065.md
   */
  get(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.get',
      params,
      options,
    )
  }
  /** 更新投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459287.md
   */
  update(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.update',
      params,
      options,
    )
  }
  /** 删除投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460474.md
   */
  delete(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.delete',
      params,
      options,
    )
  }
}
export interface PartnerMerchantServiceComplaintNotificationsResource extends PartnerMerchantServiceComplaintNotifications {}
export class PartnerMerchantServiceImages {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467222.md
   */
  upload(
    params: Types.ComplaintImageUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImageUploaded> {
    return this.#executor.request('partner.merchantService.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467223.md
   */
  download(
    params: Types.ComplaintImageDownloadParams,
    options?: RequestOptions,
  ): APIPromise<Buffer> {
    return this.#executor.request('partner.merchantService.images.download', params, options)
  }
}
export interface PartnerMerchantServiceImagesResource extends PartnerMerchantServiceImages {}
export class PartnerMerchantService {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #complaintsV2?: PartnerMerchantServiceComplaintsV2
  get complaintsV2(): PartnerMerchantServiceComplaintsV2Resource {
    return (this.#complaintsV2 ??= new PartnerMerchantServiceComplaintsV2(this.#executor))
  }
  #complaintNotifications?: PartnerMerchantServiceComplaintNotifications
  get complaintNotifications(): PartnerMerchantServiceComplaintNotificationsResource {
    return (this.#complaintNotifications ??= new PartnerMerchantServiceComplaintNotifications(
      this.#executor,
    ))
  }
  #images?: PartnerMerchantServiceImages
  get images(): PartnerMerchantServiceImagesResource {
    return (this.#images ??= new PartnerMerchantServiceImages(this.#executor))
  }
}
export interface PartnerMerchantServiceResource extends PartnerMerchantService {}
export class PartnerEcommerceApplyments {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.revoke = this.revoke.bind(this)
  }
  /** 提交平台二级商户进件申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012713017.md
   */
  create(
    params: Types.EcommerceApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationCreated> {
    return this.#executor.request('partner.ecommerce.applyments.create', params, options)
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
  get(
    params: Types.EcommerceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication> {
    return this.#executor.request('partner.ecommerce.applyments.get', params, options)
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
  revoke(
    params: Types.EcommerceApplicationRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked> {
    return this.#executor.request('partner.ecommerce.applyments.revoke', params, options)
  }
}
export interface PartnerEcommerceApplymentsResource extends PartnerEcommerceApplyments {}
export class PartnerEcommerceAccountApplyCancelWithdraw {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.validateCancel = this.validateCancel.bind(this)
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 校验二级商户注销资格并查询实时余额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016420099.md
   */
  validateCancel(
    params: Types.EcommerceCancellationValidateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellationEligibility> {
    return this.#executor.request(
      'partner.ecommerce.account.applyCancelWithdraw.validateCancel',
      params,
      options,
    )
  }
  /** 提交二级商户注销或注销提现申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892756.md
   */
  create(
    params: Types.EcommerceCancellationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellationCreated> {
    return this.#executor.request(
      'partner.ecommerce.account.applyCancelWithdraw.create',
      params,
      options,
    )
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
  get(
    params: Types.EcommerceCancellationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation> {
    return this.#executor.request(
      'partner.ecommerce.account.applyCancelWithdraw.get',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceAccountApplyCancelWithdrawResource extends PartnerEcommerceAccountApplyCancelWithdraw {}
export class PartnerEcommerceAccountCancelApplications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.media = this.media.bind(this)
  }
  /** 旧流程提交二级商户注销申请，新增接入优先使用一体化注销提现。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476217.md
   */
  create(
    params: Types.LegacyCancellationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationApplication> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.create',
      params,
      options,
    )
  }
  /** 按原商户注销申请单号查旧流程进度，仅普通服务商。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476223.md
   */
  get(
    params: Types.LegacyCancellationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationApplication> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.get',
      params,
      options,
    )
  }
  /** 上传旧版注销申请书图片，签名仅覆盖 file_name 和 file_digest。普通服务商、平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691710.md
   */
  media(
    params: Types.LegacyCancellationUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationImage> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.media',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceAccountCancelApplicationsResource extends PartnerEcommerceAccountCancelApplications {}
export class PartnerEcommerceAccount {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #applyCancelWithdraw?: PartnerEcommerceAccountApplyCancelWithdraw
  get applyCancelWithdraw(): PartnerEcommerceAccountApplyCancelWithdrawResource {
    return (this.#applyCancelWithdraw ??= new PartnerEcommerceAccountApplyCancelWithdraw(
      this.#executor,
    ))
  }
  #cancelApplications?: PartnerEcommerceAccountCancelApplications
  get cancelApplications(): PartnerEcommerceAccountCancelApplicationsResource {
    return (this.#cancelApplications ??= new PartnerEcommerceAccountCancelApplications(
      this.#executor,
    ))
  }
}
export interface PartnerEcommerceAccountResource extends PartnerEcommerceAccount {}
export class PartnerEcommerceProfitSharingOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.amounts = this.amounts.bind(this)
  }
  /** 按平台二级商户和接收方明细请求电商分账。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691594.md
   */
  create(
    params: Types.EcommerceSharingCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingCreated> {
    return this.#executor.request('partner.ecommerce.profitSharing.orders.create', params, options)
  }
  /** 查询电商分账或解冻结果，逐笔核对接收方。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477734.md
   */
  get(
    params: Types.EcommerceSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingOrder> {
    return this.#executor.request('partner.ecommerce.profitSharing.orders.get', params, options)
  }
  /** 查询电商订单剩余待分金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477751.md
   */
  amounts(
    params: Types.EcommerceSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingRemaining> {
    return this.#executor.request('partner.ecommerce.profitSharing.orders.amounts', params, options)
  }
}
export interface PartnerEcommerceProfitSharingOrdersResource extends PartnerEcommerceProfitSharingOrders {}
export class PartnerEcommerceProfitSharingReturnOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 对已完成且商户接收成功的明细发起电商分账回退。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477737.md
   */
  create(
    params: Types.EcommerceSharingReturnCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReturn> {
    return this.#executor.request(
      'partner.ecommerce.profitSharing.returnOrders.create',
      params,
      options,
    )
  }
  /** 按原分账单与商户回退单号查询电商分账回退。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477740.md
   */
  get(
    params: Types.EcommerceSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReturn> {
    return this.#executor.request(
      'partner.ecommerce.profitSharing.returnOrders.get',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceProfitSharingReturnOrdersResource extends PartnerEcommerceProfitSharingReturnOrders {}
export class PartnerEcommerceProfitSharingReceivers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 为整个平台添加电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477758.md
   */
  add(
    params: Types.EcommerceSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReceiver> {
    return this.#executor.request('partner.ecommerce.profitSharing.receivers.add', params, options)
  }
  /** 从平台共享列表删除电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477759.md
   */
  delete(
    params: Types.EcommerceSharingReceiverDeleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReceiver> {
    return this.#executor.request(
      'partner.ecommerce.profitSharing.receivers.delete',
      params,
      options,
    )
  }
}
export interface PartnerEcommerceProfitSharingReceiversResource extends PartnerEcommerceProfitSharingReceivers {}
export class PartnerEcommerceProfitSharing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.finishOrder = this.finishOrder.bind(this)
  }
  #orders?: PartnerEcommerceProfitSharingOrders
  get orders(): PartnerEcommerceProfitSharingOrdersResource {
    return (this.#orders ??= new PartnerEcommerceProfitSharingOrders(this.#executor))
  }
  #returnOrders?: PartnerEcommerceProfitSharingReturnOrders
  get returnOrders(): PartnerEcommerceProfitSharingReturnOrdersResource {
    return (this.#returnOrders ??= new PartnerEcommerceProfitSharingReturnOrders(this.#executor))
  }
  /** 以新的分账单号解冻二级商户剩余待分资金。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477745.md
   */
  finishOrder(
    params: Types.EcommerceSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingUnfrozen> {
    return this.#executor.request('partner.ecommerce.profitSharing.finishOrder', params, options)
  }
  #receivers?: PartnerEcommerceProfitSharingReceivers
  get receivers(): PartnerEcommerceProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerEcommerceProfitSharingReceivers(this.#executor))
  }
}
export interface PartnerEcommerceProfitSharingResource extends PartnerEcommerceProfitSharing {}
export class PartnerEcommerceSubsidies {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.return = this.return.bind(this)
    this.cancel = this.cancel.bind(this)
  }
  /** 在支付结算后、分账前请求补差。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477631.md
   */
  create(
    params: Types.EcommerceSubsidyCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubsidy> {
    return this.#executor.request('partner.ecommerce.subsidies.create', params, options)
  }
  /** 按原补差单请求补差回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477636.md
   */
  return(
    params: Types.EcommerceSubsidyReturnParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubsidyReturn> {
    return this.#executor.request('partner.ecommerce.subsidies.return', params, options)
  }
  /** 订单发生退款且不再需要补差时取消补差。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477639.md
   */
  cancel(
    params: Types.EcommerceSubsidyCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubsidyCanceled> {
    return this.#executor.request('partner.ecommerce.subsidies.cancel', params, options)
  }
}
export interface PartnerEcommerceSubsidiesResource extends PartnerEcommerceSubsidies {}
export class PartnerEcommerceRefundsReturnAdvance {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.create = this.create.bind(this)
  }
  /** 查询原垫付退款的回补结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476916.md
   */
  get(
    params: Types.EcommerceRefundAdvanceParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundAdvanceReturn> {
    return this.#executor.request('partner.ecommerce.refunds.returnAdvance.get', params, options)
  }
  /** 从二级商户回补已垫付的退款至平台账户。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476927.md
   */
  create(
    params: Types.EcommerceRefundAdvanceParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundAdvanceReturn> {
    return this.#executor.request('partner.ecommerce.refunds.returnAdvance.create', params, options)
  }
}
export interface PartnerEcommerceRefundsReturnAdvanceResource extends PartnerEcommerceRefundsReturnAdvance {}
export class PartnerEcommerceRefunds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.apply = this.apply.bind(this)
    this.get = this.get.bind(this)
    this.applyAbnormalRefund = this.applyAbnormalRefund.bind(this)
  }
  /** 申请电商退款，实际出资方和最终状态需查单确认。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476892.md
   */
  apply(
    params: Types.EcommerceRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundCreated> {
    return this.#executor.request('partner.ecommerce.refunds.apply', params, options)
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
  get(
    params: Types.EcommerceRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund> {
    return this.#executor.request('partner.ecommerce.refunds.get', params, options)
  }
  #returnAdvance?: PartnerEcommerceRefundsReturnAdvance
  get returnAdvance(): PartnerEcommerceRefundsReturnAdvanceResource {
    return (this.#returnAdvance ??= new PartnerEcommerceRefundsReturnAdvance(this.#executor))
  }
  /** 对已确认异常的电商退款申请退至用户或商户银行卡。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015181616.md
   */
  applyAbnormalRefund(
    params: Types.EcommerceRefundAbnormalParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund> {
    return this.#executor.request('partner.ecommerce.refunds.applyAbnormalRefund', params, options)
  }
}
export interface PartnerEcommerceRefundsResource extends PartnerEcommerceRefunds {}
export class PartnerEcommerceFundBalance {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询二级商户账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476690.md
   */
  get(
    params: Types.EcommerceBalanceSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubMerchantBalance> {
    return this.#executor.request('partner.ecommerce.fund.balance.get', params, options)
  }
}
export interface PartnerEcommerceFundBalanceResource extends PartnerEcommerceFundBalance {}
export class PartnerEcommerceFundWithdraw {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起二级商户预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476652.md
   */
  create(
    params: Types.EcommerceWithdrawalSubMerchantCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantCreated> {
    return this.#executor.request('partner.ecommerce.fund.withdraw.create', params, options)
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
  get(
    params: Types.EcommerceWithdrawalSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail> {
    return this.#executor.request('partner.ecommerce.fund.withdraw.get', params, options)
  }
}
export interface PartnerEcommerceFundWithdrawResource extends PartnerEcommerceFundWithdraw {}
export class PartnerEcommerceFund {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.endDayBalance = this.endDayBalance.bind(this)
  }
  #balance?: PartnerEcommerceFundBalance
  get balance(): PartnerEcommerceFundBalanceResource {
    return (this.#balance ??= new PartnerEcommerceFundBalance(this.#executor))
  }
  /** 查询二级商户账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476693.md
   */
  endDayBalance(
    params: Types.EcommerceBalanceSubMerchantDayEndParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubMerchantDayEndBalance> {
    return this.#executor.request('partner.ecommerce.fund.endDayBalance', params, options)
  }
  #withdraw?: PartnerEcommerceFundWithdraw
  get withdraw(): PartnerEcommerceFundWithdrawResource {
    return (this.#withdraw ??= new PartnerEcommerceFundWithdraw(this.#executor))
  }
}
export interface PartnerEcommerceFundResource extends PartnerEcommerceFund {}
export class PartnerEcommerceBill {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.fundFlowBill = this.fundFlowBill.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请全部二级商户加密资金账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760697.md
   */
  fundFlowBill(
    params: Types.EcommerceFundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubMerchantBill> {
    return this.#executor.request('partner.ecommerce.bill.fundFlowBill', params, options)
  }

  /** 下载同一客户端申请的平台账单，按序解密、解压并校验摘要。返回文件原文。 */
  download(
    bill: Types.Bill | Types.SubMerchantBill,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.download(bill, options, 'ecommerceBill')
  }
  /** 下载同一客户端申请的平台账单，按序解密、解压并校验摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    bill: Types.Bill | Types.SubMerchantBill,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadToFile(bill, path, options, 'ecommerceBill')
  }
}
export interface PartnerEcommerceBillResource extends PartnerEcommerceBill {}
export class PartnerEcommerce {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.subjectSubMerchants = this.subjectSubMerchants.bind(this)
  }
  #applyments?: PartnerEcommerceApplyments
  get applyments(): PartnerEcommerceApplymentsResource {
    return (this.#applyments ??= new PartnerEcommerceApplyments(this.#executor))
  }
  #account?: PartnerEcommerceAccount
  get account(): PartnerEcommerceAccountResource {
    return (this.#account ??= new PartnerEcommerceAccount(this.#executor))
  }
  /** 按主体类型和证件号码分页查询子商户列表。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4033742105.md
   */
  subjectSubMerchants(
    params: Types.EcommerceSubjectListParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectList> {
    return this.#executor.request('partner.ecommerce.subjectSubMerchants', params, options)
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
  #fund?: PartnerEcommerceFund
  get fund(): PartnerEcommerceFundResource {
    return (this.#fund ??= new PartnerEcommerceFund(this.#executor))
  }
  #bill?: PartnerEcommerceBill
  get bill(): PartnerEcommerceBillResource {
    return (this.#bill ??= new PartnerEcommerceBill(this.#executor))
  }
}
export interface PartnerEcommerceResource extends PartnerEcommerce {}
export class PartnerMchAlterApplyMchSubjectAlterApplyment {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.revoke = this.revoke.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交商户主体资料变更申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090649.md
   */
  create(
    params: Types.EcommerceSubjectChangeCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChangeCreated> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.create',
      params,
      options,
    )
  }
  /** 撤销编辑中、审核中或已驳回的主体变更申请，检查 result 确认是否成功。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090672.md
   */
  revoke(
    params: Types.EcommerceSubjectChangeRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChangeRevoked> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.revoke',
      params,
      options,
    )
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
  get(
    params: Types.EcommerceSubjectChangeGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.get',
      params,
      options,
    )
  }
}
export interface PartnerMchAlterApplyMchSubjectAlterApplymentResource extends PartnerMchAlterApplyMchSubjectAlterApplyment {}
export class PartnerMchAlterApply {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #mchSubjectAlterApplyment?: PartnerMchAlterApplyMchSubjectAlterApplyment
  get mchSubjectAlterApplyment(): PartnerMchAlterApplyMchSubjectAlterApplymentResource {
    return (this.#mchSubjectAlterApplyment ??= new PartnerMchAlterApplyMchSubjectAlterApplyment(
      this.#executor,
    ))
  }
}
export interface PartnerMchAlterApplyResource extends PartnerMchAlterApply {}
export class PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdraw {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 发起二级商户按日终余额预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013328143.md
   */
  create(
    params: Types.EcommerceWithdrawalDayEndCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDayEndDetail> {
    return this.#executor.request(
      'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create',
      params,
      options,
    )
  }
  /** 按商户单号查询二级商户按日终余额预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013328163.md
   */
  get(
    params: Types.EcommerceWithdrawalDayEndGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDayEndDetail> {
    return this.#executor.request(
      'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get',
      params,
      options,
    )
  }
}
export interface PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdrawResource extends PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdraw {}
export class PartnerPlatSolutionEcommerceWithdraw {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #dayEndBalanceWithdraw?: PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdraw
  get dayEndBalanceWithdraw(): PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdrawResource {
    return (this.#dayEndBalanceWithdraw ??=
      new PartnerPlatSolutionEcommerceWithdrawDayEndBalanceWithdraw(this.#executor))
  }
}
export interface PartnerPlatSolutionEcommerceWithdrawResource extends PartnerPlatSolutionEcommerceWithdraw {}
export class PartnerPlatSolutionEcommerce {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #withdraw?: PartnerPlatSolutionEcommerceWithdraw
  get withdraw(): PartnerPlatSolutionEcommerceWithdrawResource {
    return (this.#withdraw ??= new PartnerPlatSolutionEcommerceWithdraw(this.#executor))
  }
}
export interface PartnerPlatSolutionEcommerceResource extends PartnerPlatSolutionEcommerce {}
export class PartnerPlatSolution {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #ecommerce?: PartnerPlatSolutionEcommerce
  get ecommerce(): PartnerPlatSolutionEcommerceResource {
    return (this.#ecommerce ??= new PartnerPlatSolutionEcommerce(this.#executor))
  }
}
export interface PartnerPlatSolutionResource extends PartnerPlatSolution {}
export class PartnerFundsToOverseaTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.availableAbroadAmounts = this.availableAbroadAmounts.bind(this)
  }
  /** 按二级商户和微信支付订单号查询剩余可出境金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476109.md
   */
  availableAbroadAmounts(
    params: Types.EcommerceOverseasRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasRemaining> {
    return this.#executor.request(
      'partner.fundsToOversea.transactions.availableAbroadAmounts',
      params,
      options,
    )
  }
}
export interface PartnerFundsToOverseaTransactionsResource extends PartnerFundsToOverseaTransactions {}
export class PartnerFundsToOverseaOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请资金出境，受理后用原商户出境单号查询结果。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476113.md
   */
  create(
    params: Types.EcommerceOverseasCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasOrder> {
    return this.#executor.request('partner.fundsToOversea.orders.create', params, options)
  }
  /** 按原商户出境单号、二级商户和微信支付订单号查询出境结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476127.md
   */
  get(
    params: Types.EcommerceOverseasGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasOrder> {
    return this.#executor.request('partner.fundsToOversea.orders.get', params, options)
  }
}
export interface PartnerFundsToOverseaOrdersResource extends PartnerFundsToOverseaOrders {}
export class PartnerFundsToOversea {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.billDownloadUrl = this.billDownloadUrl.bind(this)
  }
  /** 申请资金出境购付汇账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476132.md
   */
  billDownloadUrl(
    params: Types.EcommerceExchangeBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.fundsToOversea.billDownloadUrl', params, options)
  }
  #transactions?: PartnerFundsToOverseaTransactions
  get transactions(): PartnerFundsToOverseaTransactionsResource {
    return (this.#transactions ??= new PartnerFundsToOverseaTransactions(this.#executor))
  }
  #orders?: PartnerFundsToOverseaOrders
  get orders(): PartnerFundsToOverseaOrdersResource {
    return (this.#orders ??= new PartnerFundsToOverseaOrders(this.#executor))
  }
}
export interface PartnerFundsToOverseaResource extends PartnerFundsToOversea {}
export class PartnerMarketingFavorStocks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.merchants = this.merchants.bind(this)
    this.items = this.items.bind(this)
    this.useFlow = this.useFlow.bind(this)
    this.refundFlow = this.refundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 激活代金券批次，预充值批次将锁定营销资金。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460237.md
   */
  start(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockStarted> {
    return this.#executor.request('partner.marketing.favor.stocks.start', params, options)
  }
  /** 暂停代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460340.md
   */
  pause(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockPaused> {
    return this.#executor.request('partner.marketing.favor.stocks.pause', params, options)
  }
  /** 重启代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460448.md
   */
  restart(
    params: Types.FavorStockParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockRestarted> {
    return this.#executor.request('partner.marketing.favor.stocks.restart', params, options)
  }
  /** 条件查询批次列表。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460518.md
   */
  list(
    params: Types.FavorStockListParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockPage> {
    return this.#executor.request('partner.marketing.favor.stocks.list', params, options)
  }
  /** 查询批次详情。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460606.md
   */
  get(params: Types.FavorStockParams, options?: RequestOptions): APIPromise<Types.FavorStock> {
    return this.#executor.request('partner.marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463409.md
   */
  merchants(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockMerchants> {
    return this.#executor.request('partner.marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463475.md
   */
  items(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockItems> {
    return this.#executor.request('partner.marketing.favor.stocks.items', params, options)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463698.md
   */
  useFlow(params: Types.FavorFlowParams, options?: RequestOptions): APIPromise<Types.FavorFlow> {
    return this.#executor.request('partner.marketing.favor.stocks.useFlow', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463548.md
   */
  refundFlow(params: Types.FavorFlowParams, options?: RequestOptions): APIPromise<Types.FavorFlow> {
    return this.#executor.request('partner.marketing.favor.stocks.refundFlow', params, options)
  }

  /** 在 30 秒内下载本客户端申请的代金券明细并校验文件摘要。返回文件原文。 */
  download(flow: Types.FavorFlow, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadFlow(flow, options)
  }
  /** 在 30 秒内下载本客户端申请的代金券明细并校验文件摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    flow: Types.FavorFlow,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadFlowToFile(flow, path, options)
  }
}
export interface PartnerMarketingFavorStocksResource extends PartnerMarketingFavorStocks {}
export class PartnerMarketingFavorUsersCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.get = this.get.bind(this)
  }
  /** 按创建方或可核销商户查询用户券。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012494237.md
   */
  list(
    params: Types.FavorCouponListParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCouponPage> {
    return this.#executor.request('partner.marketing.favor.users.coupons.list', params, options)
  }
  /** 发放指定批次代金券，可由授权发券方跨商户发放。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463807.md
   */
  send(
    params: Types.FavorCouponSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCouponSent> {
    return this.#executor.request('partner.marketing.favor.users.coupons.send', params, options)
  }
  /** 查询代金券详情。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492796.md
   */
  get(params: Types.FavorCouponGetParams, options?: RequestOptions): APIPromise<Types.FavorCoupon> {
    return this.#executor.request('partner.marketing.favor.users.coupons.get', params, options)
  }
}
export interface PartnerMarketingFavorUsersCouponsResource extends PartnerMarketingFavorUsersCoupons {}
export class PartnerMarketingFavorUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #coupons?: PartnerMarketingFavorUsersCoupons
  get coupons(): PartnerMarketingFavorUsersCouponsResource {
    return (this.#coupons ??= new PartnerMarketingFavorUsersCoupons(this.#executor))
  }
}
export interface PartnerMarketingFavorUsersResource extends PartnerMarketingFavorUsers {}
export class PartnerMarketingFavorCallbacks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012464155.md
   */
  get(
    params: Types.FavorCallbackGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCallback> {
    return this.#executor.request('partner.marketing.favor.callbacks.get', params, options)
  }
  /** 设置代金券核销通知地址和回传 OpenID 的应用。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012464176.md
   */
  set(
    params: Types.FavorCallbackSetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCallbackUpdated> {
    return this.#executor.request('partner.marketing.favor.callbacks.set', params, options)
  }
}
export interface PartnerMarketingFavorCallbacksResource extends PartnerMarketingFavorCallbacks {}
export class PartnerMarketingFavorMedia {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.imageUpload = this.imageUpload.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012759802.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760270.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015900513.md
   */
  imageUpload(
    params: Types.MarketingImageParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingImage> {
    return this.#executor.request('partner.marketing.favor.media.imageUpload', params, options)
  }
}
export interface PartnerMarketingFavorMediaResource extends PartnerMarketingFavorMedia {}
export class PartnerMarketingFavor {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.couponStocks = this.couponStocks.bind(this)
  }
  /** 创建代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534537.md
   */
  couponStocks(
    params: Types.FavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockCreated> {
    return this.#executor.request('partner.marketing.favor.couponStocks', params, options)
  }
  #stocks?: PartnerMarketingFavorStocks
  get stocks(): PartnerMarketingFavorStocksResource {
    return (this.#stocks ??= new PartnerMarketingFavorStocks(this.#executor))
  }
  #users?: PartnerMarketingFavorUsers
  get users(): PartnerMarketingFavorUsersResource {
    return (this.#users ??= new PartnerMarketingFavorUsers(this.#executor))
  }
  #callbacks?: PartnerMarketingFavorCallbacks
  get callbacks(): PartnerMarketingFavorCallbacksResource {
    return (this.#callbacks ??= new PartnerMarketingFavorCallbacks(this.#executor))
  }
  #media?: PartnerMarketingFavorMedia
  get media(): PartnerMarketingFavorMediaResource {
    return (this.#media ??= new PartnerMarketingFavorMedia(this.#executor))
  }
}
export interface PartnerMarketingFavorResource extends PartnerMarketingFavor {}
export class PartnerMarketingPartnerships {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.build = this.build.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381469.md
   */
  build(
    params: Types.MarketingPartnershipBuildParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnership> {
    return this.#executor.request('partner.marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381479.md
   */
  list(
    params: Types.MarketingPartnershipListParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnershipPage> {
    return this.#executor.request('partner.marketing.partnerships.list', params, options)
  }
}
export interface PartnerMarketingPartnershipsResource extends PartnerMarketingPartnerships {}
export class PartnerMarketingBusiFavorStocks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建商家券批次，保留商户请求单号。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012692931.md
   */
  create(
    params: Types.PartnerBusiFavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorStockCreated> {
    return this.#executor.request('partner.marketing.busiFavor.stocks.create', params, options)
  }
}
export interface PartnerMarketingBusiFavorStocksResource extends PartnerMarketingBusiFavorStocks {}
export class PartnerMarketingBusiFavorUsersCouponsAppids {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 按券码与用户身份查询商家券详情。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012693103.md
   */
  get(
    params: Types.BusiFavorCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorCoupon> {
    return this.#executor.request(
      'partner.marketing.busiFavor.users.coupons.appids.get',
      params,
      options,
    )
  }
}
export interface PartnerMarketingBusiFavorUsersCouponsAppidsResource extends PartnerMarketingBusiFavorUsersCouponsAppids {}
export class PartnerMarketingBusiFavorUsersCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 按商户身份、批次及状态查询用户的商家券。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012693087.md
   */
  list(
    params: Types.BusiFavorCouponListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorCouponPage> {
    return this.#executor.request('partner.marketing.busiFavor.users.coupons.list', params, options)
  }
  #appids?: PartnerMarketingBusiFavorUsersCouponsAppids
  get appids(): PartnerMarketingBusiFavorUsersCouponsAppidsResource {
    return (this.#appids ??= new PartnerMarketingBusiFavorUsersCouponsAppids(this.#executor))
  }
}
export interface PartnerMarketingBusiFavorUsersCouponsResource extends PartnerMarketingBusiFavorUsersCoupons {}
export class PartnerMarketingBusiFavorUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #coupons?: PartnerMarketingBusiFavorUsersCoupons
  get coupons(): PartnerMarketingBusiFavorUsersCouponsResource {
    return (this.#coupons ??= new PartnerMarketingBusiFavorUsersCoupons(this.#executor))
  }
}
export interface PartnerMarketingBusiFavorUsersResource extends PartnerMarketingBusiFavorUsers {}
export class PartnerMarketingBusiFavor {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #stocks?: PartnerMarketingBusiFavorStocks
  get stocks(): PartnerMarketingBusiFavorStocksResource {
    return (this.#stocks ??= new PartnerMarketingBusiFavorStocks(this.#executor))
  }
  #users?: PartnerMarketingBusiFavorUsers
  get users(): PartnerMarketingBusiFavorUsersResource {
    return (this.#users ??= new PartnerMarketingBusiFavorUsers(this.#executor))
  }
}
export interface PartnerMarketingBusiFavorResource extends PartnerMarketingBusiFavor {}
export class PartnerMarketingMemberCardOpenCardsCodes {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.rights = this.rights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012729622.md
   */
  rights(params: Types.PartnerMemberCardRightsParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.marketing.memberCardOpen.cards.codes.rights',
      params,
      options,
    )
  }
}
export interface PartnerMarketingMemberCardOpenCardsCodesResource extends PartnerMarketingMemberCardOpenCardsCodes {}
export class PartnerMarketingMemberCardOpenCards {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #codes?: PartnerMarketingMemberCardOpenCardsCodes
  get codes(): PartnerMarketingMemberCardOpenCardsCodesResource {
    return (this.#codes ??= new PartnerMarketingMemberCardOpenCardsCodes(this.#executor))
  }
}
export interface PartnerMarketingMemberCardOpenCardsResource extends PartnerMarketingMemberCardOpenCards {}
export class PartnerMarketingMemberCardOpen {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #cards?: PartnerMarketingMemberCardOpenCards
  get cards(): PartnerMarketingMemberCardOpenCardsResource {
    return (this.#cards ??= new PartnerMarketingMemberCardOpenCards(this.#executor))
  }
}
export interface PartnerMarketingMemberCardOpenResource extends PartnerMarketingMemberCardOpen {}
export class PartnerMarketingPartnerDeliveryPlanDeliveryPlans {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.deliveryPlans = this.deliveryPlans.bind(this)
    this.update = this.update.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 按品牌创建单券或多次优惠投放计划。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184554.md
   */
  create(
    params: Types.DeliveryPlanCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanResult> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.create',
      params,
      options,
    )
  }
  /** 按品牌、计划和审核状态分页查询投放计划。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184563.md
   */
  deliveryPlans(
    params: Types.DeliveryPlanListParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanPage> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.deliveryPlans',
      params,
      options,
    )
  }
  /** 部分更新投放计划，修改名称需重新审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184594.md
   */
  update(
    params: Types.DeliveryPlanUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanResult> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.update',
      params,
      options,
    )
  }
  /** 终止投放计划，仅对路径签名，无请求正文。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184572.md
   */
  terminate(params: Types.DeliveryPlanTerminateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.terminate',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerDeliveryPlanDeliveryPlansResource extends PartnerMarketingPartnerDeliveryPlanDeliveryPlans {}
export class PartnerMarketingPartnerDeliveryPlan {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notifyUrl = this.notifyUrl.bind(this)
  }
  #deliveryPlans?: PartnerMarketingPartnerDeliveryPlanDeliveryPlans
  get deliveryPlans(): PartnerMarketingPartnerDeliveryPlanDeliveryPlansResource {
    return (this.#deliveryPlans ??= new PartnerMarketingPartnerDeliveryPlanDeliveryPlans(
      this.#executor,
    ))
  }
  /** 配置投放计划通知地址，路径中的服务商号取自签名配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184598.md
   */
  notifyUrl(
    params: Types.DeliveryPlanCallbackParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanCallback> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.notifyUrl',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerDeliveryPlanResource extends PartnerMarketingPartnerDeliveryPlan {}
export class PartnerMarketingPartnerProductCouponMedia {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.uploadImage = this.uploadImage.bind(this)
  }
  /** 上传商品券专用图片，签名仅覆盖元信息，返回 image_url。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781275.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435731.md
   */
  uploadImage(
    params: Types.ProductCouponUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.media.uploadImage',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponMediaResource extends PartnerMarketingPartnerProductCouponMedia {}
export class PartnerMarketingPartnerProductCouponProductCouponsStocks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
    this.update = this.update.bind(this)
    this.updateBudget = this.updateBudget.bind(this)
    this.deactivate = this.deactivate.bind(this)
    this.associateStores = this.associateStores.bind(this)
    this.associatedStores = this.associatedStores.bind(this)
    this.disassociateStores = this.disassociateStores.bind(this)
    this.uploadCouponCodes = this.uploadCouponCodes.bind(this)
  }
  /** 为已生效的单券添加一个批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781304.md
   */
  create(
    params: Types.ProductStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.create',
      params,
      options,
    )
  }
  /** 分页查询商品券批次，支持按状态及批次组过滤。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781553.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434641.md
   */
  list(
    params: Types.ProductStockListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockPage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.list',
      params,
      options,
    )
  }
  /** 查询单券批次或多次优惠的指定轮次。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781542.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434649.md
   */
  get(
    params: Types.ProductStockGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockDetail> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.get',
      params,
      options,
    )
  }
  /** 修改单券批次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781556.md
   */
  update(
    params: Types.ProductStockUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.update',
      params,
      options,
    )
  }
  /** 修改单券批次总预算或每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781561.md
   */
  updateBudget(
    params: Types.ProductStockBudgetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.updateBudget',
      params,
      options,
    )
  }
  /** 失效商品券批次，历史发券仍有效。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781532.md
   */
  deactivate(
    params: Types.ProductStockDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.deactivate',
      params,
      options,
    )
  }
  /** 将品牌门店关联到指定单券批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781302.md
   */
  associateStores(
    params: Types.ProductStockStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.associateStores',
      params,
      options,
    )
  }
  /** 按批次分页查询已关联门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781546.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434665.md
   */
  associatedStores(
    params: Types.ProductStockStoreListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStorePage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.associatedStores',
      params,
      options,
    )
  }
  /** 解除指定单券批次与品牌门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781537.md
   */
  disassociateStores(
    params: Types.ProductStockStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.disassociateStores',
      params,
      options,
    )
  }
  /** 按批次预上传自定义券 Code。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781572.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434668.md
   */
  uploadCouponCodes(
    params: Types.ProductStockUploadCodesParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockCodeResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.uploadCouponCodes',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponProductCouponsStocksResource extends PartnerMarketingPartnerProductCouponProductCouponsStocks {}
export class PartnerMarketingPartnerProductCouponProductCouponsStockBundles {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.ProductStockBundleCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.create',
      params,
      options,
    )
  }
  /** 批量修改同组所有轮次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280633.md
   */
  update(
    params: Types.ProductStockBundleUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.update',
      params,
      options,
    )
  }
  /** 修改批次组总预算或首轮每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280642.md
   */
  updateBudget(
    params: Types.ProductStockBundleBudgetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.updateBudget',
      params,
      options,
    )
  }
  /** 批量关联门店到批次组内所有批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280620.md
   */
  associateStores(
    params: Types.ProductStockBundleStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.associateStores',
      params,
      options,
    )
  }
  /** 解除批次组内所有批次与门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280629.md
   */
  disassociateStores(
    params: Types.ProductStockBundleStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.disassociateStores',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponProductCouponsStockBundlesResource extends PartnerMarketingPartnerProductCouponProductCouponsStockBundles {}
export class PartnerMarketingPartnerProductCouponProductCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.get = this.get.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  /** 创建商品券及首个批次或批次组，须先设置回调地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781289.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434630.md
   */
  create(
    params: Types.ProductCouponCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCreated> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.create',
      params,
      options,
    )
  }
  /** 修改商品券展示或商品编码，仅影响新发券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781296.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434633.md
   */
  update(
    params: Types.ProductCouponUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.update',
      params,
      options,
    )
  }
  /** 查询商品券范围、使用模式和生效状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781292.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434632.md
   */
  get(
    params: Types.ProductCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.get',
      params,
      options,
    )
  }
  /** 失效商品券，核对品牌和原请求单号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781290.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434631.md
   */
  deactivate(
    params: Types.ProductCouponDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.deactivate',
      params,
      options,
    )
  }
  #stocks?: PartnerMarketingPartnerProductCouponProductCouponsStocks
  get stocks(): PartnerMarketingPartnerProductCouponProductCouponsStocksResource {
    return (this.#stocks ??= new PartnerMarketingPartnerProductCouponProductCouponsStocks(
      this.#executor,
    ))
  }
  #stockBundles?: PartnerMarketingPartnerProductCouponProductCouponsStockBundles
  get stockBundles(): PartnerMarketingPartnerProductCouponProductCouponsStockBundlesResource {
    return (this.#stockBundles ??=
      new PartnerMarketingPartnerProductCouponProductCouponsStockBundles(this.#executor))
  }
}
export interface PartnerMarketingPartnerProductCouponProductCouponsResource extends PartnerMarketingPartnerProductCouponProductCoupons {}
export class PartnerMarketingPartnerProductCouponNotifyConfigs {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询服务商级商品券事件通知地址。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781284.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435718.md
   */
  get(
    params: Types.ProductCouponCallbackGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCallback> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.notifyConfigs.get',
      params,
      options,
    )
  }
  /** 设置服务商级领券与图片生成通知地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781286.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435719.md
   */
  set(
    params: Types.ProductCouponCallbackSetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCallback> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.notifyConfigs.set',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponNotifyConfigsResource extends PartnerMarketingPartnerProductCouponNotifyConfigs {}
export class PartnerMarketingPartnerProductCouponImageGenerationTasks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交商品券拼图或抠图任务，任务号在服务商内唯一。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327735.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327752.md
   */
  create(
    params: Types.ProductCouponImageCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImageReceipt> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.imageGenerationTasks.create',
      params,
      options,
    )
  }
  /** 按品牌、任务号和类型查询商品券头图生成结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327739.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327753.md
   */
  get(
    params: Types.ProductCouponImageTaskParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImageTask> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.imageGenerationTasks.get',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponImageGenerationTasksResource extends PartnerMarketingPartnerProductCouponImageGenerationTasks {}
export class PartnerMarketingPartnerProductCouponUsersCoupons {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.send = this.send.bind(this)
    this.confirm = this.confirm.bind(this)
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
  send(
    params: Types.ProductUserSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.send',
      params,
      options,
    )
  }
  /** 按发券事件逐张确认商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781575.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435562.md
   */
  confirm(
    params: Types.ProductUserConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserConfirmed> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.confirm',
      params,
      options,
    )
  }
  /** 按微信支付单或支付分服务单核销用户商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781608.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435636.md
   */
  use(
    params: Types.ProductUserUseParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.use',
      params,
      options,
    )
  }
  /** 查询用户的单券或多次优惠券详情。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781582.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435702.md
   */
  get(
    params: Types.ProductUserGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.get',
      params,
      options,
    )
  }
  /** 按品牌、状态或用户券组翻页查询用户商品券。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781590.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435703.md
   */
  list(
    params: Types.ProductUserListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.list',
      params,
      options,
    )
  }
  /** 失效用户持有的单券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781578.md
   */
  deactivate(
    params: Types.ProductUserDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.deactivate',
      params,
      options,
    )
  }
  /** 退回用户已核销的商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781599.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435674.md
   */
  return(
    params: Types.ProductUserReturnParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserReturned> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.return',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponUsersCouponsResource extends PartnerMarketingPartnerProductCouponUsersCoupons {}
export class PartnerMarketingPartnerProductCouponUsersCouponBundles {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.send = this.send.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  /** 向用户发放多次优惠券组，首次只发第一张。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280664.md
   */
  send(
    params: Types.ProductUserBundleSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.couponBundles.send',
      params,
      options,
    )
  }
  /** 按用户券组 ID 失效整组商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280658.md
   */
  deactivate(
    params: Types.ProductUserBundleDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.couponBundles.deactivate',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponUsersCouponBundlesResource extends PartnerMarketingPartnerProductCouponUsersCouponBundles {}
export class PartnerMarketingPartnerProductCouponUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.preSendCoupon = this.preSendCoupon.bind(this)
    this.preSendCouponBundle = this.preSendCouponBundle.bind(this)
  }
  #coupons?: PartnerMarketingPartnerProductCouponUsersCoupons
  get coupons(): PartnerMarketingPartnerProductCouponUsersCouponsResource {
    return (this.#coupons ??= new PartnerMarketingPartnerProductCouponUsersCoupons(this.#executor))
  }
  /** 为单券领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434365.md
   */
  preSendCoupon(
    params: Types.ProductUserPreSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPreSendToken> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.preSendCoupon',
      params,
      options,
    )
  }
  #couponBundles?: PartnerMarketingPartnerProductCouponUsersCouponBundles
  get couponBundles(): PartnerMarketingPartnerProductCouponUsersCouponBundlesResource {
    return (this.#couponBundles ??= new PartnerMarketingPartnerProductCouponUsersCouponBundles(
      this.#executor,
    ))
  }
  /** 为多次优惠领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280670.md
   */
  preSendCouponBundle(
    params: Types.ProductUserBundlePreSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPreSendToken> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.preSendCouponBundle',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPartnerProductCouponUsersResource extends PartnerMarketingPartnerProductCouponUsers {}
export class PartnerMarketingPartnerProductCoupon {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #media?: PartnerMarketingPartnerProductCouponMedia
  get media(): PartnerMarketingPartnerProductCouponMediaResource {
    return (this.#media ??= new PartnerMarketingPartnerProductCouponMedia(this.#executor))
  }
  #productCoupons?: PartnerMarketingPartnerProductCouponProductCoupons
  get productCoupons(): PartnerMarketingPartnerProductCouponProductCouponsResource {
    return (this.#productCoupons ??= new PartnerMarketingPartnerProductCouponProductCoupons(
      this.#executor,
    ))
  }
  #notifyConfigs?: PartnerMarketingPartnerProductCouponNotifyConfigs
  get notifyConfigs(): PartnerMarketingPartnerProductCouponNotifyConfigsResource {
    return (this.#notifyConfigs ??= new PartnerMarketingPartnerProductCouponNotifyConfigs(
      this.#executor,
    ))
  }
  #imageGenerationTasks?: PartnerMarketingPartnerProductCouponImageGenerationTasks
  get imageGenerationTasks(): PartnerMarketingPartnerProductCouponImageGenerationTasksResource {
    return (this.#imageGenerationTasks ??=
      new PartnerMarketingPartnerProductCouponImageGenerationTasks(this.#executor))
  }
  #users?: PartnerMarketingPartnerProductCouponUsers
  get users(): PartnerMarketingPartnerProductCouponUsersResource {
    return (this.#users ??= new PartnerMarketingPartnerProductCouponUsers(this.#executor))
  }
}
export interface PartnerMarketingPartnerProductCouponResource extends PartnerMarketingPartnerProductCoupon {}
export class PartnerMarketingPartner {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #deliveryPlan?: PartnerMarketingPartnerDeliveryPlan
  get deliveryPlan(): PartnerMarketingPartnerDeliveryPlanResource {
    return (this.#deliveryPlan ??= new PartnerMarketingPartnerDeliveryPlan(this.#executor))
  }
  #productCoupon?: PartnerMarketingPartnerProductCoupon
  get productCoupon(): PartnerMarketingPartnerProductCouponResource {
    return (this.#productCoupon ??= new PartnerMarketingPartnerProductCoupon(this.#executor))
  }
}
export interface PartnerMarketingPartnerResource extends PartnerMarketingPartner {}
export class PartnerMarketingPayGiftActivityActivitiesMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 查询存量支付有礼活动的发券商户。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466191.md
   */
  list(
    params: Types.PayGiftMembersParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantPage> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.merchants.list',
      params,
      options,
    )
  }
  /** 新增存量支付有礼活动的发券商户，须核对失败列表。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466735.md
   */
  add(
    params: Types.PayGiftAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantsAdded> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.merchants.add',
      params,
      options,
    )
  }
  /** 移除存量支付有礼活动的发券商户。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466827.md
   */
  delete(
    params: Types.PayGiftRemoveParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftMerchantsRemoved> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.merchants.delete',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPayGiftActivityActivitiesMerchantsResource extends PartnerMarketingPayGiftActivityActivitiesMerchants {}
export class PartnerMarketingPayGiftActivityActivitiesGoods {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 查询存量支付有礼活动的指定商品。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466492.md
   */
  list(
    params: Types.PayGiftMembersParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftGoodsPage> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.goods.list',
      params,
      options,
    )
  }
}
export interface PartnerMarketingPayGiftActivityActivitiesGoodsResource extends PartnerMarketingPayGiftActivityActivitiesGoods {}
export class PartnerMarketingPayGiftActivityActivities {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.list = this.list.bind(this)
    this.terminate = this.terminate.bind(this)
  }
  /** 查询存量支付有礼活动详情。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492967.md
   */
  get(params: Types.PayGiftGetParams, options?: RequestOptions): APIPromise<Types.PayGiftActivity> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.get',
      params,
      options,
    )
  }
  /** 分页查询存量支付有礼活动，页码从零开始。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012493214.md
   */
  list(params: Types.PayGiftListParams, options?: RequestOptions): APIPromise<Types.PayGiftPage> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.list',
      params,
      options,
    )
  }
  /** 终止存量支付有礼活动，签名正文为空。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466633.md
   */
  terminate(
    params: Types.PayGiftGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftTerminated> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.activities.terminate',
      params,
      options,
    )
  }
  #merchants?: PartnerMarketingPayGiftActivityActivitiesMerchants
  get merchants(): PartnerMarketingPayGiftActivityActivitiesMerchantsResource {
    return (this.#merchants ??= new PartnerMarketingPayGiftActivityActivitiesMerchants(
      this.#executor,
    ))
  }
  #goods?: PartnerMarketingPayGiftActivityActivitiesGoods
  get goods(): PartnerMarketingPayGiftActivityActivitiesGoodsResource {
    return (this.#goods ??= new PartnerMarketingPayGiftActivityActivitiesGoods(this.#executor))
  }
}
export interface PartnerMarketingPayGiftActivityActivitiesResource extends PartnerMarketingPayGiftActivityActivities {}
export class PartnerMarketingPayGiftActivity {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.uniqueThresholdActivity = this.uniqueThresholdActivity.bind(this)
  }
  /** 创建支付有礼全场满额送，仅限仍有权限的存量接入。普通服务商，不自动重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492900.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012072117.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012072119.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4055251397.md
   */
  uniqueThresholdActivity(
    params: Types.PayGiftCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftCreated> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.uniqueThresholdActivity',
      params,
      options,
    )
  }
  #activities?: PartnerMarketingPayGiftActivityActivities
  get activities(): PartnerMarketingPayGiftActivityActivitiesResource {
    return (this.#activities ??= new PartnerMarketingPayGiftActivityActivities(this.#executor))
  }
}
export interface PartnerMarketingPayGiftActivityResource extends PartnerMarketingPayGiftActivity {}
export class PartnerMarketing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #favor?: PartnerMarketingFavor
  get favor(): PartnerMarketingFavorResource {
    return (this.#favor ??= new PartnerMarketingFavor(this.#executor))
  }
  #partnerships?: PartnerMarketingPartnerships
  get partnerships(): PartnerMarketingPartnershipsResource {
    return (this.#partnerships ??= new PartnerMarketingPartnerships(this.#executor))
  }
  #busiFavor?: PartnerMarketingBusiFavor
  get busiFavor(): PartnerMarketingBusiFavorResource {
    return (this.#busiFavor ??= new PartnerMarketingBusiFavor(this.#executor))
  }
  #memberCardOpen?: PartnerMarketingMemberCardOpen
  get memberCardOpen(): PartnerMarketingMemberCardOpenResource {
    return (this.#memberCardOpen ??= new PartnerMarketingMemberCardOpen(this.#executor))
  }
  #partner?: PartnerMarketingPartner
  get partner(): PartnerMarketingPartnerResource {
    return (this.#partner ??= new PartnerMarketingPartner(this.#executor))
  }
  #payGiftActivity?: PartnerMarketingPayGiftActivity
  get payGiftActivity(): PartnerMarketingPayGiftActivityResource {
    return (this.#payGiftActivity ??= new PartnerMarketingPayGiftActivity(this.#executor))
  }
}
export interface PartnerMarketingResource extends PartnerMarketing {}
export class PartnerBusinessCirclePoints {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 同步商圈会员积分结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474133.md
   */
  notify(
    params: Types.PartnerBusinessCircleNotifyPointsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.businessCircle.points.notify', params, options)
  }
}
export interface PartnerBusinessCirclePointsResource extends PartnerBusinessCirclePoints {}
export class PartnerBusinessCircleUsersPoints {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.commitStatus = this.commitStatus.bind(this)
  }
  /** 查询商圈会员当日待积分状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474129.md
   */
  commitStatus(
    params: Types.PartnerBusinessCircleGetPointsStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCirclePointsStatus> {
    return this.#executor.request(
      'partner.businessCircle.users.points.commitStatus',
      params,
      options,
    )
  }
}
export interface PartnerBusinessCircleUsersPointsResource extends PartnerBusinessCircleUsersPoints {}
export class PartnerBusinessCircleUsers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #points?: PartnerBusinessCircleUsersPoints
  get points(): PartnerBusinessCircleUsersPointsResource {
    return (this.#points ??= new PartnerBusinessCircleUsersPoints(this.#executor))
  }
}
export interface PartnerBusinessCircleUsersResource extends PartnerBusinessCircleUsers {}
export class PartnerBusinessCircle {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.userAuthorizations = this.userAuthorizations.bind(this)
    this.parkings = this.parkings.bind(this)
  }
  #points?: PartnerBusinessCirclePoints
  get points(): PartnerBusinessCirclePointsResource {
    return (this.#points ??= new PartnerBusinessCirclePoints(this.#executor))
  }
  /** 查询商圈会员积分服务授权状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474135.md
   */
  userAuthorizations(
    params: Types.PartnerBusinessCircleGetAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCircleAuthorization> {
    return this.#executor.request('partner.businessCircle.userAuthorizations', params, options)
  }
  #users?: PartnerBusinessCircleUsers
  get users(): PartnerBusinessCircleUsersResource {
    return (this.#users ??= new PartnerBusinessCircleUsers(this.#executor))
  }
  /** 同步商圈会员车辆进出场状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474127.md
   */
  parkings(
    params: Types.PartnerBusinessCircleSyncParkingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.businessCircle.parkings', params, options)
  }
}
export interface PartnerBusinessCircleResource extends PartnerBusinessCircle {}
export class PartnerSmartGuideGuides {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  list(
    params: Types.PartnerSmartGuideListParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuidePage> {
    return this.#executor.request('partner.smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688564.md
   */
  create(
    params: Types.PartnerSmartGuideCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuideCreated> {
    return this.#executor.request('partner.smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688570.md
   */
  update(params: Types.PartnerSmartGuideUpdateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474145.md
   */
  assign(params: Types.PartnerSmartGuideAssignParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.smartGuide.guides.assign', params, options)
  }
}
export interface PartnerSmartGuideGuidesResource extends PartnerSmartGuideGuides {}
export class PartnerSmartGuide {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #guides?: PartnerSmartGuideGuides
  get guides(): PartnerSmartGuideGuidesResource {
    return (this.#guides ??= new PartnerSmartGuideGuides(this.#executor))
  }
}
export interface PartnerSmartGuideResource extends PartnerSmartGuide {}
export class PartnerBrandApplyments {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.cancelApplyment = this.cancelApplyment.bind(this)
  }
  /** 提交品牌入驻资料，管理员姓名和证件号由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016249989.md
   */
  create(
    params: Types.BrandApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplicationReceipt> {
    return this.#executor.request('partner.brand.applyments.create', params, options)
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
  get(
    params: Types.BrandApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication> {
    return this.#executor.request('partner.brand.applyments.get', params, options)
  }
  /** 撤销品牌入驻申请，提交前先核实状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257700.md
   */
  cancelApplyment(
    params: Types.BrandApplicationCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplicationReceipt> {
    return this.#executor.request('partner.brand.applyments.cancelApplyment', params, options)
  }
}
export interface PartnerBrandApplymentsResource extends PartnerBrandApplyments {}
export class PartnerBrandCardCardConfigs {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.publish = this.publish.bind(this)
    this.cancelApplyment = this.cancelApplyment.bind(this)
    this.get = this.get.bind(this)
    this.previewUrl = this.previewUrl.bind(this)
  }
  /** 提交商家名片全量配置并获取预览链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016468440.md
   */
  create(
    params: Types.BrandCardCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPreview> {
    return this.#executor.request('partner.brand.card.cardConfigs.create', params, options)
  }
  /** 申请立即或定时发布商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475176.md
   */
  publish(
    params: Types.BrandCardPublishParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPublication> {
    return this.#executor.request('partner.brand.card.cardConfigs.publish', params, options)
  }
  /** 撤销尚未发布的商家名片配置申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475172.md
   */
  cancelApplyment(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardCancellation> {
    return this.#executor.request('partner.brand.card.cardConfigs.cancelApplyment', params, options)
  }
  /** 查询商家名片配置申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475174.md
   */
  get(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardConfiguration> {
    return this.#executor.request('partner.brand.card.cardConfigs.get', params, options)
  }
  /** 发布前重新获取商家名片预览二维码链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016641998.md
   */
  previewUrl(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPreview> {
    return this.#executor.request('partner.brand.card.cardConfigs.previewUrl', params, options)
  }
}
export interface PartnerBrandCardCardConfigsResource extends PartnerBrandCardCardConfigs {}
export class PartnerBrandCardCardLinks {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.unbindCardLink = this.unbindCardLink.bind(this)
    this.cancelApplyment = this.cancelApplyment.bind(this)
    this.list = this.list.bind(this)
    this.get = this.get.bind(this)
  }
  /** 申请按交易场景连接商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016333302.md
   */
  create(
    params: Types.BrandCardLinkCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkCreated> {
    return this.#executor.request('partner.brand.card.cardLinks.create', params, options)
  }
  /** 解除已生效的交易连接名片规则。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366804.md
   */
  unbindCardLink(
    params: Types.BrandCardLinkUnbindParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkUnbound> {
    return this.#executor.request('partner.brand.card.cardLinks.unbindCardLink', params, options)
  }
  /** 撤销交易连接名片规则申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366797.md
   */
  cancelApplyment(
    params: Types.BrandCardLinkGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkCanceled> {
    return this.#executor.request('partner.brand.card.cardLinks.cancelApplyment', params, options)
  }
  /** 分页查询已生效的交易连接名片规则。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366785.md
   */
  list(
    params: Types.BrandCardLinkListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkPage> {
    return this.#executor.request('partner.brand.card.cardLinks.list', params, options)
  }
  /** 按业务编号查询交易连接名片规则申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366816.md
   */
  get(
    params: Types.BrandCardLinkGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLink> {
    return this.#executor.request('partner.brand.card.cardLinks.get', params, options)
  }
}
export interface PartnerBrandCardCardLinksResource extends PartnerBrandCardCardLinks {}
export class PartnerBrandCard {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #cardConfigs?: PartnerBrandCardCardConfigs
  get cardConfigs(): PartnerBrandCardCardConfigsResource {
    return (this.#cardConfigs ??= new PartnerBrandCardCardConfigs(this.#executor))
  }
  #cardLinks?: PartnerBrandCardCardLinks
  get cardLinks(): PartnerBrandCardCardLinksResource {
    return (this.#cardLinks ??= new PartnerBrandCardCardLinks(this.#executor))
  }
}
export interface PartnerBrandCardResource extends PartnerBrandCard {}
export class PartnerBrandPartnerStoreBrandStores {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.BrandStoreCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.create', params, options)
  }
  /** 查询品牌门店及审核结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783153.md
   */
  get(params: Types.BrandStoreParams, options?: RequestOptions): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.get', params, options)
  }
  /** 按品牌及营业状态分页查询门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756674.md
   */
  list(
    params: Types.BrandStoreListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStorePage> {
    return this.#executor.request('partner.brand.partner.store.brandStores.list', params, options)
  }
  /** 部分更新品牌门店资料，修改资料可能触发审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783158.md
   */
  update(
    params: Types.BrandStoreUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.update', params, options)
  }
  /** 永久删除品牌门店，删除后无法恢复。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783113.md
   */
  delete(params: Types.BrandStoreParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.brand.partner.store.brandStores.delete', params, options)
  }
  /** 暂停品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756671.md
   */
  close(
    params: Types.BrandStoreParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStoreState> {
    return this.#executor.request('partner.brand.partner.store.brandStores.close', params, options)
  }
  /** 恢复品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756672.md
   */
  resume(
    params: Types.BrandStoreParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStoreState> {
    return this.#executor.request('partner.brand.partner.store.brandStores.resume', params, options)
  }
}
export interface PartnerBrandPartnerStoreBrandStoresResource extends PartnerBrandPartnerStoreBrandStores {}
export class PartnerBrandPartnerStore {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #brandStores?: PartnerBrandPartnerStoreBrandStores
  get brandStores(): PartnerBrandPartnerStoreBrandStoresResource {
    return (this.#brandStores ??= new PartnerBrandPartnerStoreBrandStores(this.#executor))
  }
}
export interface PartnerBrandPartnerStoreResource extends PartnerBrandPartnerStore {}
export class PartnerBrandPartnerCardMemberCards {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.BrandMemberCardCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.create', params, options)
  }
  /** 按品牌查询会员卡模板列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336976.md
   */
  list(
    params: Types.BrandMemberCardListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCardPage> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.list', params, options)
  }
  /** 查询会员卡模板信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336974.md
   */
  get(
    params: Types.BrandMemberCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.get', params, options)
  }
  /** 修改会员卡模板信息，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336977.md
   */
  update(
    params: Types.BrandMemberCardUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.update', params, options)
  }
  /** 作废会员卡模板，停止投放。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336972.md
   */
  invalidate(
    params: Types.BrandMemberCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.cards.invalidate',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberCardsResource extends PartnerBrandPartnerCardMemberCards {}
export class PartnerBrandPartnerCardMemberUserCards {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  get(
    params: Types.BrandMemberUserCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request('partner.brand.partner.cardMember.userCards.get', params, options)
  }
  /** 查询用户在品牌下的会员卡。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336984.md
   */
  list(
    params: Types.BrandMemberUserCardListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCardPage> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.list',
      params,
      options,
    )
  }
  /** 修改已激活的用户会员卡，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336985.md
   */
  update(
    params: Types.BrandMemberUserCardUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.update',
      params,
      options,
    )
  }
  /** 取得用户同意后作废用户会员卡，操作不可逆。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336983.md
   */
  invalidate(
    params: Types.BrandMemberUserCardInvalidateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.invalidate',
      params,
      options,
    )
  }
  /** 按 OpenID 导入存量会员卡，需提供唯一会员卡号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336981.md
   */
  importByOpenid(
    params: Types.BrandMemberUserCardImportParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.importByOpenid',
      params,
      options,
    )
  }
  /** 同步入会组件或商家名片的开卡结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336979.md
   */
  confirm(
    params: Types.BrandMemberUserCardConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.confirm',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberUserCardsResource extends PartnerBrandPartnerCardMemberUserCards {}
export class PartnerBrandPartnerCardMemberPreAuthTokens {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建一小时有效的入会组件预授权凭证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336986.md
   */
  create(
    params: Types.BrandMemberPreAuthTokenParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberPreAuthToken> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.preAuthTokens.create',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberPreAuthTokensResource extends PartnerBrandPartnerCardMemberPreAuthTokens {}
export class PartnerBrandPartnerCardMemberUserFeeds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 同步非微信支付渠道的会员动态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336987.md
   */
  create(
    params: Types.BrandMemberFeedCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberFeed> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userFeeds.create',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberUserFeedsResource extends PartnerBrandPartnerCardMemberUserFeeds {}
export class PartnerBrandPartnerCardMemberMemberDiscountActivities {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建会员优惠活动，须继续核对活动状态和审核状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4046372594.md
   */
  create(
    params: Types.BrandMemberDiscountActivityCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberDiscountActivity> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.memberDiscountActivities.create',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberMemberDiscountActivitiesResource extends PartnerBrandPartnerCardMemberMemberDiscountActivities {}
export class PartnerBrandPartnerCardMemberUserPointsExchangeCoupon {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.confirm = this.confirm.bind(this)
  }
  /** 同步积分兑券决策，按平台返回的最终结果处理积分。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897268.md
   */
  confirm(
    params: Types.BrandMemberExchangeConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberExchange> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userPoints.exchangeCoupon.confirm',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberUserPointsExchangeCouponResource extends PartnerBrandPartnerCardMemberUserPointsExchangeCoupon {}
export class PartnerBrandPartnerCardMemberUserPoints {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.sync = this.sync.bind(this)
  }
  #exchangeCoupon?: PartnerBrandPartnerCardMemberUserPointsExchangeCoupon
  get exchangeCoupon(): PartnerBrandPartnerCardMemberUserPointsExchangeCouponResource {
    return (this.#exchangeCoupon ??= new PartnerBrandPartnerCardMemberUserPointsExchangeCoupon(
      this.#executor,
    ))
  }
  /** 同步会员积分余额。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897280.md
   */
  sync(
    params: Types.BrandMemberPointsSyncParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberPoints> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userPoints.sync',
      params,
      options,
    )
  }
}
export interface PartnerBrandPartnerCardMemberUserPointsResource extends PartnerBrandPartnerCardMemberUserPoints {}
export class PartnerBrandPartnerCardMember {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #cards?: PartnerBrandPartnerCardMemberCards
  get cards(): PartnerBrandPartnerCardMemberCardsResource {
    return (this.#cards ??= new PartnerBrandPartnerCardMemberCards(this.#executor))
  }
  #userCards?: PartnerBrandPartnerCardMemberUserCards
  get userCards(): PartnerBrandPartnerCardMemberUserCardsResource {
    return (this.#userCards ??= new PartnerBrandPartnerCardMemberUserCards(this.#executor))
  }
  #preAuthTokens?: PartnerBrandPartnerCardMemberPreAuthTokens
  get preAuthTokens(): PartnerBrandPartnerCardMemberPreAuthTokensResource {
    return (this.#preAuthTokens ??= new PartnerBrandPartnerCardMemberPreAuthTokens(this.#executor))
  }
  #userFeeds?: PartnerBrandPartnerCardMemberUserFeeds
  get userFeeds(): PartnerBrandPartnerCardMemberUserFeedsResource {
    return (this.#userFeeds ??= new PartnerBrandPartnerCardMemberUserFeeds(this.#executor))
  }
  #memberDiscountActivities?: PartnerBrandPartnerCardMemberMemberDiscountActivities
  get memberDiscountActivities(): PartnerBrandPartnerCardMemberMemberDiscountActivitiesResource {
    return (this.#memberDiscountActivities ??=
      new PartnerBrandPartnerCardMemberMemberDiscountActivities(this.#executor))
  }
  #userPoints?: PartnerBrandPartnerCardMemberUserPoints
  get userPoints(): PartnerBrandPartnerCardMemberUserPointsResource {
    return (this.#userPoints ??= new PartnerBrandPartnerCardMemberUserPoints(this.#executor))
  }
}
export interface PartnerBrandPartnerCardMemberResource extends PartnerBrandPartnerCardMember {}
export class PartnerBrandPartner {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #store?: PartnerBrandPartnerStore
  get store(): PartnerBrandPartnerStoreResource {
    return (this.#store ??= new PartnerBrandPartnerStore(this.#executor))
  }
  #cardMember?: PartnerBrandPartnerCardMember
  get cardMember(): PartnerBrandPartnerCardMemberResource {
    return (this.#cardMember ??= new PartnerBrandPartnerCardMember(this.#executor))
  }
}
export interface PartnerBrandPartnerResource extends PartnerBrandPartner {}
export class PartnerBrandProfitSharingOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
    this.amounts = this.amounts.bind(this)
  }
  /** 申请品牌连锁分账，接收方姓名由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012692975.md
   */
  create(
    params: Types.BrandSharingCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingCreated> {
    return this.#executor.request('partner.brand.profitSharing.orders.create', params, options)
  }
  /** 按收款商户、微信订单号与商户分账单号查询品牌分账或解冻。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467002.md
   */
  get(
    params: Types.BrandSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingOrder> {
    return this.#executor.request('partner.brand.profitSharing.orders.get', params, options)
  }
  /** 查询品牌订单剩余可分金额，单位分。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467021.md
   */
  amounts(
    params: Types.BrandSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingRemaining> {
    return this.#executor.request('partner.brand.profitSharing.orders.amounts', params, options)
  }
}
export interface PartnerBrandProfitSharingOrdersResource extends PartnerBrandProfitSharingOrders {}
export class PartnerBrandProfitSharingReturnOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 向商户号接收方申请品牌分账回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467097.md
   */
  create(
    params: Types.BrandSharingReturnCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReturn> {
    return this.#executor.request(
      'partner.brand.profitSharing.returnOrders.create',
      params,
      options,
    )
  }
  /** 按原分账单号与商户回退单号查询品牌回退。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467011.md
   */
  get(
    params: Types.BrandSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReturn> {
    return this.#executor.request('partner.brand.profitSharing.returnOrders.get', params, options)
  }
}
export interface PartnerBrandProfitSharingReturnOrdersResource extends PartnerBrandProfitSharingReturnOrders {}
export class PartnerBrandProfitSharingReceivers {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.add = this.add.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 按品牌添加接收方，名称由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467100.md
   */
  add(
    params: Types.BrandSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReceiver> {
    return this.#executor.request('partner.brand.profitSharing.receivers.add', params, options)
  }
  /** 从品牌主接收方列表移除接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467103.md
   */
  delete(
    params: Types.BrandSharingReceiverDeleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReceiver> {
    return this.#executor.request('partner.brand.profitSharing.receivers.delete', params, options)
  }
}
export interface PartnerBrandProfitSharingReceiversResource extends PartnerBrandProfitSharingReceivers {}
export class PartnerBrandProfitSharing {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.finishOrder = this.finishOrder.bind(this)
    this.brandConfigs = this.brandConfigs.bind(this)
  }
  #orders?: PartnerBrandProfitSharingOrders
  get orders(): PartnerBrandProfitSharingOrdersResource {
    return (this.#orders ??= new PartnerBrandProfitSharingOrders(this.#executor))
  }
  #returnOrders?: PartnerBrandProfitSharingReturnOrders
  get returnOrders(): PartnerBrandProfitSharingReturnOrdersResource {
    return (this.#returnOrders ??= new PartnerBrandProfitSharingReturnOrders(this.#executor))
  }
  /** 按新的商户分账单号解冻剩余资金。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467016.md
   */
  finishOrder(
    params: Types.BrandSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingUnfrozen> {
    return this.#executor.request('partner.brand.profitSharing.finishOrder', params, options)
  }
  /** 查询品牌最大分账比例，单位万分之一。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467022.md
   */
  brandConfigs(
    params: Types.BrandSharingRatioParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingRatio> {
    return this.#executor.request('partner.brand.profitSharing.brandConfigs', params, options)
  }
  #receivers?: PartnerBrandProfitSharingReceivers
  get receivers(): PartnerBrandProfitSharingReceiversResource {
    return (this.#receivers ??= new PartnerBrandProfitSharingReceivers(this.#executor))
  }
}
export interface PartnerBrandProfitSharingResource extends PartnerBrandProfitSharing {}
export class PartnerBrand {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #applyments?: PartnerBrandApplyments
  get applyments(): PartnerBrandApplymentsResource {
    return (this.#applyments ??= new PartnerBrandApplyments(this.#executor))
  }
  #card?: PartnerBrandCard
  get card(): PartnerBrandCardResource {
    return (this.#card ??= new PartnerBrandCard(this.#executor))
  }
  #partner?: PartnerBrandPartner
  get partner(): PartnerBrandPartnerResource {
    return (this.#partner ??= new PartnerBrandPartner(this.#executor))
  }
  #profitSharing?: PartnerBrandProfitSharing
  get profitSharing(): PartnerBrandProfitSharingResource {
    return (this.#profitSharing ??= new PartnerBrandProfitSharing(this.#executor))
  }
}
export interface PartnerBrandResource extends PartnerBrand {}
export class PartnerBrandBasicPartnerBrandsProductAuthorities {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
  }
  /** 查询品牌当前生效的产品权限。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017410365.md
   */
  get(
    params: Types.BrandAuthorityParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandAuthority> {
    return this.#executor.request(
      'partner.brandBasic.partner.brands.productAuthorities.get',
      params,
      options,
    )
  }
}
export interface PartnerBrandBasicPartnerBrandsProductAuthoritiesResource extends PartnerBrandBasicPartnerBrandsProductAuthorities {}
export class PartnerBrandBasicPartnerBrands {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #productAuthorities?: PartnerBrandBasicPartnerBrandsProductAuthorities
  get productAuthorities(): PartnerBrandBasicPartnerBrandsProductAuthoritiesResource {
    return (this.#productAuthorities ??= new PartnerBrandBasicPartnerBrandsProductAuthorities(
      this.#executor,
    ))
  }
}
export interface PartnerBrandBasicPartnerBrandsResource extends PartnerBrandBasicPartnerBrands {}
export class PartnerBrandBasicPartner {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #brands?: PartnerBrandBasicPartnerBrands
  get brands(): PartnerBrandBasicPartnerBrandsResource {
    return (this.#brands ??= new PartnerBrandBasicPartnerBrands(this.#executor))
  }
}
export interface PartnerBrandBasicPartnerResource extends PartnerBrandBasicPartner {}
export class PartnerBrandBasic {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #partner?: PartnerBrandBasicPartner
  get partner(): PartnerBrandBasicPartnerResource {
    return (this.#partner ??= new PartnerBrandBasicPartner(this.#executor))
  }
}
export interface PartnerBrandBasicResource extends PartnerBrandBasic {}
export class PartnerGoldPlanMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.changeGoldPlanStatus = this.changeGoldPlanStatus.bind(this)
    this.changeCustomPageStatus = this.changeCustomPageStatus.bind(this)
    this.setAdvertisingIndustryFilter = this.setAdvertisingIndustryFilter.bind(this)
    this.openAdvertisingShow = this.openAdvertisingShow.bind(this)
    this.closeAdvertisingShow = this.closeAdvertisingShow.bind(this)
  }
  /** 按支付场景开通或关闭点金计划，默认 JSAPI。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473796.md
   */
  changeGoldPlanStatus(
    params: Types.GoldPlanChangeParams,
    options?: RequestOptions,
  ): APIPromise<Types.GoldPlanMerchant> {
    return this.#executor.request(
      'partner.goldPlan.merchants.changeGoldPlanStatus',
      params,
      options,
    )
  }
  /** 开通或关闭商家自定义小票。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473788.md
   */
  changeCustomPageStatus(
    params: Types.GoldPlanReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.GoldPlanMerchant> {
    return this.#executor.request(
      'partner.goldPlan.merchants.changeCustomPageStatus',
      params,
      options,
    )
  }
  /** 覆盖特约商户的同业过滤标签，最多三项。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473784.md
   */
  setAdvertisingIndustryFilter(
    params: Types.GoldPlanFilterParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.goldPlan.merchants.setAdvertisingIndustryFilter',
      params,
      options,
    )
  }
  /** 开通广告展示，可同时覆盖同业过滤标签。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473794.md
   */
  openAdvertisingShow(
    params: Types.GoldPlanOpenAdsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.goldPlan.merchants.openAdvertisingShow', params, options)
  }
  /** 关闭点金计划广告展示。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473781.md
   */
  closeAdvertisingShow(
    params: Types.GoldPlanCloseAdsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.goldPlan.merchants.closeAdvertisingShow',
      params,
      options,
    )
  }
}
export interface PartnerGoldPlanMerchantsResource extends PartnerGoldPlanMerchants {}
export class PartnerGoldPlan {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #merchants?: PartnerGoldPlanMerchants
  get merchants(): PartnerGoldPlanMerchantsResource {
    return (this.#merchants ??= new PartnerGoldPlanMerchants(this.#executor))
  }
}
export interface PartnerGoldPlanResource extends PartnerGoldPlan {}
export class PartnerPayScorePartnerServiceOrder {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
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
  create(
    params: Types.PartnerPayScoreOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerPayScoreOrderCreated> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.create', params, options)
  }
  /** 按商户服务订单号或确认页查单 ID 查询支付分订单。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138559.md
   */
  get(
    params: Types.PartnerPayScoreOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerPayScoreOrderDetail> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.get', params, options)
  }
  /** 取消未完成的支付分订单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138589.md
   */
  cancel(
    params: Types.PartnerPayScoreOrderCancelParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.cancel', params, options)
  }
  /** 完结支付分订单并按实际明细收款。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138598.md
   */
  complete(
    params: Types.PartnerPayScoreOrderCompleteParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.complete', params, options)
  }
  /** 下调待支付的支付分订单金额。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138819.md
   */
  modify(
    params: Types.PartnerPayScoreOrderModifyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.modify', params, options)
  }
  /** 同步已在其他渠道收款的支付分订单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013138975.md
   */
  sync(params: Types.PartnerPayScoreOrderSyncParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.payScore.partner.serviceOrder.sync', params, options)
  }
}
export interface PartnerPayScorePartnerServiceOrderResource extends PartnerPayScorePartnerServiceOrder {}
export class PartnerPayScorePartner {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #serviceOrder?: PartnerPayScorePartnerServiceOrder
  get serviceOrder(): PartnerPayScorePartnerServiceOrderResource {
    return (this.#serviceOrder ??= new PartnerPayScorePartnerServiceOrder(this.#executor))
  }
}
export interface PartnerPayScorePartnerResource extends PartnerPayScorePartner {}
export class PartnerPayScore {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #partner?: PartnerPayScorePartner
  get partner(): PartnerPayScorePartnerResource {
    return (this.#partner ??= new PartnerPayScorePartner(this.#executor))
  }
}
export interface PartnerPayScoreResource extends PartnerPayScore {}
export class PartnerMobilePlusContract {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.presign = this.presign.bind(this)
    this.queryContractByContractNo = this.queryContractByContractNo.bind(this)
    this.queryContractByOutContractNo = this.queryContractByOutContractNo.bind(this)
    this.terminateContract = this.terminateContract.bind(this)
  }
  /** 申请高速手机+预签约，仅开放小程序签约。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039293.md
   */
  presign(
    params: Types.PartnerMobilePlusPresignParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusPresignToken> {
    return this.#executor.request('partner.mobilePlus.contract.presign', params, options)
  }
  /** 按微信协议号查约，须核对本地签约记录。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039350.md
   */
  queryContractByContractNo(
    params: Types.MobilePlusContractGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMobilePlusContract> {
    return this.#executor.request(
      'partner.mobilePlus.contract.queryContractByContractNo',
      params,
      options,
    )
  }
  /** 按方案和商户签约号查约，须传签约用户 OpenID。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039402.md
   */
  queryContractByOutContractNo(
    params: Types.MobilePlusContractGetByOutContractNoParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMobilePlusContract> {
    return this.#executor.request(
      'partner.mobilePlus.contract.queryContractByOutContractNo',
      params,
      options,
    )
  }
  /** 发起高速手机+解约，解约中须查证，禁止循环重试。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039492.md
   */
  terminateContract(
    params: Types.PartnerMobilePlusTerminateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusTermination> {
    return this.#executor.request('partner.mobilePlus.contract.terminateContract', params, options)
  }
}
export interface PartnerMobilePlusContractResource extends PartnerMobilePlusContract {}
export class PartnerMobilePlusOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交高速手机+异步代扣，受理后用原单号查证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070039553.md
   */
  create(
    params: Types.PartnerMobilePlusOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMobilePlusOrderAcceptance> {
    return this.#executor.request('partner.mobilePlus.orders.create', params, options)
  }
  /** 按商户订单号查询高速手机+代扣结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4070042620.md
   */
  get(
    params: Types.PartnerMobilePlusOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMobilePlusOrder> {
    return this.#executor.request('partner.mobilePlus.orders.get', params, options)
  }
}
export interface PartnerMobilePlusOrdersResource extends PartnerMobilePlusOrders {}
export class PartnerMobilePlus {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #contract?: PartnerMobilePlusContract
  get contract(): PartnerMobilePlusContractResource {
    return (this.#contract ??= new PartnerMobilePlusContract(this.#executor))
  }
  #orders?: PartnerMobilePlusOrders
  get orders(): PartnerMobilePlusOrdersResource {
    return (this.#orders ??= new PartnerMobilePlusOrders(this.#executor))
  }
}
export interface PartnerMobilePlusResource extends PartnerMobilePlus {}
export class PartnerVehicleParkingParkings {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012533994.md
   */
  create(
    params: Types.PartnerParkingEntryCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingEntry> {
    return this.#executor.request('partner.vehicle.parking.parkings.create', params, options)
  }
}
export interface PartnerVehicleParkingParkingsResource extends PartnerVehicleParkingParkings {}
export class PartnerVehicleParkingServices {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.find = this.find.bind(this)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534183.md
   */
  find(
    params: Types.PartnerParkingServiceFindParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingService> {
    return this.#executor.request('partner.vehicle.parking.services.find', params, options)
  }
}
export interface PartnerVehicleParkingServicesResource extends PartnerVehicleParkingServices {}
export class PartnerVehicleParking {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #parkings?: PartnerVehicleParkingParkings
  get parkings(): PartnerVehicleParkingParkingsResource {
    return (this.#parkings ??= new PartnerVehicleParkingParkings(this.#executor))
  }
  #services?: PartnerVehicleParkingServices
  get services(): PartnerVehicleParkingServicesResource {
    return (this.#services ??= new PartnerVehicleParkingServices(this.#executor))
  }
}
export interface PartnerVehicleParkingResource extends PartnerVehicleParking {}
export class PartnerVehicleTransactions {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.parking = this.parking.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534441.md
   */
  get(
    params: Types.PartnerParkingOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerParkingOrder> {
    return this.#executor.request('partner.vehicle.transactions.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534427.md
   */
  parking(
    params: Types.PartnerParkingOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerParkingOrderAcceptance> {
    return this.#executor.request('partner.vehicle.transactions.parking', params, options)
  }
}
export interface PartnerVehicleTransactionsResource extends PartnerVehicleTransactions {}
export class PartnerVehicle {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #parking?: PartnerVehicleParking
  get parking(): PartnerVehicleParkingResource {
    return (this.#parking ??= new PartnerVehicleParking(this.#executor))
  }
  #transactions?: PartnerVehicleTransactions
  get transactions(): PartnerVehicleTransactionsResource {
    return (this.#transactions ??= new PartnerVehicleTransactions(this.#executor))
  }
}
export interface PartnerVehicleResource extends PartnerVehicle {}
export class PartnerParkingRemindersApplication {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.withdraw = this.withdraw.bind(this)
  }
  /** 提交停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557780.md
   */
  create(
    params: Types.ParkingReminderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderCreated> {
    return this.#executor.request('partner.parking.reminders.application.create', params, options)
  }
  /** 按审核单号和商户停车场编号查询申请。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557794.md
   */
  query(
    params: Types.ParkingReminderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderDetail> {
    return this.#executor.request('partner.parking.reminders.application.query', params, options)
  }
  /** 撤回停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557799.md
   */
  withdraw(
    params: Types.ParkingReminderWithdrawParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.application.withdraw', params, options)
  }
}
export interface PartnerParkingRemindersApplicationResource extends PartnerParkingRemindersApplication {}
export class PartnerParkingRemindersApplications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.list = this.list.bind(this)
  }
  /** 按商户停车场编号查询进件记录。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557811.md
   */
  list(
    params: Types.ParkingReminderListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderPage> {
    return this.#executor.request('partner.parking.reminders.applications.list', params, options)
  }
}
export interface PartnerParkingRemindersApplicationsResource extends PartnerParkingRemindersApplications {}
export class PartnerParkingReminders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.entry = this.entry.bind(this)
    this.exit = this.exit.bind(this)
    this.payment = this.payment.bind(this)
    this.extPayment = this.extPayment.bind(this)
    this.parkingLot = this.parkingLot.bind(this)
    this.parkingFee = this.parkingFee.bind(this)
  }
  #application?: PartnerParkingRemindersApplication
  get application(): PartnerParkingRemindersApplicationResource {
    return (this.#application ??= new PartnerParkingRemindersApplication(this.#executor))
  }
  #applications?: PartnerParkingRemindersApplications
  get applications(): PartnerParkingRemindersApplicationsResource {
    return (this.#applications ??= new PartnerParkingRemindersApplications(this.#executor))
  }
  /** 同步车辆入场并获取微信停车单号。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557757.md
   */
  entry(
    params: Types.ParkingReminderEntryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderEntered> {
    return this.#executor.request('partner.parking.reminders.entry', params, options)
  }
  /** 同步车辆离场，可一并同步微信支付结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557725.md
   */
  exit(
    params: Types.ParkingReminderExitParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.exit', params, options)
  }
  /** 同步微信支付缴费结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557765.md
   */
  payment(
    params: Types.ParkingReminderPaymentParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.payment', params, options)
  }
  /** 同步月卡等非临停费用。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4020338487.md
   */
  extPayment(
    params: Types.ParkingReminderExtPaymentParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.extPayment', params, options)
  }
  /** 按商户或微信停车场编号查询启用情况。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4023070758.md
   */
  parkingLot(
    params: Types.ParkingReminderLotGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderLotDetail> {
    return this.#executor.request('partner.parking.reminders.parkingLot', params, options)
  }
  /** 主动查询停车费用和当前状态。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557825.md
   */
  parkingFee(
    params: Types.ParkingReminderFeeParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderFee> {
    return this.#executor.request('partner.parking.reminders.parkingFee', params, options)
  }
}
export interface PartnerParkingRemindersResource extends PartnerParkingReminders {}
export class PartnerParking {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #reminders?: PartnerParkingReminders
  get reminders(): PartnerParkingRemindersResource {
    return (this.#reminders ??= new PartnerParkingReminders(this.#executor))
  }
}
export interface PartnerParkingResource extends PartnerParking {}
export class PartnerMedInsOrders {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 创建医保自费混合订单。普通服务商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503131.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300080.md
   */
  create(
    params: Types.PartnerMedicalOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder> {
    return this.#executor.request('partner.medIns.orders.create', params, options)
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
  get(
    params: Types.PartnerMedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder> {
    return this.#executor.request('partner.medIns.orders.get', params, options)
  }
}
export interface PartnerMedInsOrdersResource extends PartnerMedInsOrders {}
export class PartnerMedInsRefunds {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.notify = this.notify.bind(this)
  }
  /** 医保退款成功后主动同步结果。普通服务商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012166534.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4018300085.md
   */
  notify(
    params: Types.PartnerMedicalRefundNotifyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.medIns.refunds.notify', params, options)
  }
}
export interface PartnerMedInsRefundsResource extends PartnerMedInsRefunds {}
export class PartnerMedIns {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #orders?: PartnerMedInsOrders
  get orders(): PartnerMedInsOrdersResource {
    return (this.#orders ??= new PartnerMedInsOrders(this.#executor))
  }
  #refunds?: PartnerMedInsRefunds
  get refunds(): PartnerMedInsRefundsResource {
    return (this.#refunds ??= new PartnerMedInsRefunds(this.#executor))
  }
}
export interface PartnerMedInsResource extends PartnerMedIns {}
export class PartnerNewTaxControlFapiaoFapiaoMerchant {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.getSpInviteUrl = this.getSpInviteUrl.bind(this)
    this.listSpInviteMchInfo = this.listSpInviteMchInfo.bind(this)
  }
  /** 获取电子发票开通邀请链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941495.md
   */
  getSpInviteUrl(
    params: Types.InvoiceInviteUrlParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceInviteUrl> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl',
      params,
      options,
    )
  }
  /** 分页查询邀请开通结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941524.md
   */
  listSpInviteMchInfo(
    params: Types.InvoiceInvitedListParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceInvitedPage> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoMerchant.listSpInviteMchInfo',
      params,
      options,
    )
  }
}
export interface PartnerNewTaxControlFapiaoFapiaoMerchantResource extends PartnerNewTaxControlFapiaoFapiaoMerchant {}
export class PartnerNewTaxControlFapiaoMerchant {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.checkStatus = this.checkStatus.bind(this)
    this.developmentConfig = this.developmentConfig.bind(this)
  }
  /** 检查子商户开票功能状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792561.md
   */
  checkStatus(
    params: Types.InvoiceMerchantStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceMerchantStatus> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.merchant.checkStatus',
      params,
      options,
    )
  }
  /** 配置电子发票回调和账单入口。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792563.md
   */
  developmentConfig(
    params: Types.InvoiceConfigureParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceConfiguration> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.merchant.developmentConfig',
      params,
      options,
    )
  }
}
export interface PartnerNewTaxControlFapiaoMerchantResource extends PartnerNewTaxControlFapiaoMerchant {}
export class PartnerNewTaxControlFapiaoCardTemplate {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
  }
  /** 创建电子发票卡券模板。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792562.md
   */
  create(
    params: Types.InvoiceTemplateCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTemplate> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.cardTemplate.create',
      params,
      options,
    )
  }
}
export interface PartnerNewTaxControlFapiaoCardTemplateResource extends PartnerNewTaxControlFapiaoCardTemplate {}
export class PartnerNewTaxControlFapiaoUserTitle {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.titleUrl = this.titleUrl.bind(this)
    this.get = this.get.bind(this)
  }
  /** 获取用户抬头填写链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015770776.md
   */
  titleUrl(
    params: Types.InvoiceTitleUrlParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTitleUrl> {
    return this.#executor.request('partner.newTaxControlFapiao.userTitle.titleUrl', params, options)
  }
  /** 查询用户填写的抬头。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015784260.md
   */
  get(
    params: Types.InvoiceTitleGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTitle> {
    return this.#executor.request('partner.newTaxControlFapiao.userTitle.get', params, options)
  }
}
export interface PartnerNewTaxControlFapiaoUserTitleResource extends PartnerNewTaxControlFapiaoUserTitle {}
export class PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFiles {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.download = this.download.bind(this)
  }
  /** 获取电子发票文件下载信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792576.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792569.md
   */
  get(
    params: Types.InvoiceFilesGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceFiles> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get',
      params,
      options,
    )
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
export interface PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFilesResource extends PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFiles {}
export class PartnerNewTaxControlFapiaoFapiaoApplications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.issueGeneral = this.issueGeneral.bind(this)
    this.realEstateLeasing = this.realEstateLeasing.bind(this)
    this.issueRefinedOil = this.issueRefinedOil.bind(this)
    this.issuePassengerTransport = this.issuePassengerTransport.bind(this)
    this.reverse = this.reverse.bind(this)
    this.get = this.get.bind(this)
    this.uploadFapiaoFile = this.uploadFapiaoFile.bind(this)
    this.insertCards = this.insertCards.bind(this)
  }
  /** 开具通用行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792574.md
   */
  issueGeneral(
    params: Types.InvoiceIssueGeneralParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issueGeneral',
      params,
      options,
    )
  }
  /** 开具不动产租赁行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941740.md
   */
  realEstateLeasing(
    params: Types.InvoiceIssueRealEstateLeasingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.realEstateLeasing',
      params,
      options,
    )
  }
  /** 开具成品油行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016760559.md
   */
  issueRefinedOil(
    params: Types.InvoiceIssueRefinedOilParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issueRefinedOil',
      params,
      options,
    )
  }
  /** 开具旅客运输行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4025863376.md
   */
  issuePassengerTransport(
    params: Types.InvoiceIssuePassengerTransportParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issuePassengerTransport',
      params,
      options,
    )
  }
  /** 申请冲红电子发票，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792575.md
   */
  reverse(params: Types.InvoiceReverseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.reverse',
      params,
      options,
    )
  }
  /** 按申请单查询开票、冲红和插卡结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792567.md
   */
  get(
    params: Types.InvoiceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceApplication> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.get',
      params,
      options,
    )
  }
  #fapiaoFiles?: PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFiles
  get fapiaoFiles(): PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFilesResource {
    return (this.#fapiaoFiles ??= new PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFiles(
      this.#executor,
    ))
  }
  /** 上传自行开具的 PDF 电子发票。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792580.md
   */
  uploadFapiaoFile(
    params: Types.InvoiceFileUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceFileUpload> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile',
      params,
      options,
    )
  }
  /** 将自行开具的发票插入卡包，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792579.md
   */
  insertCards(params: Types.InvoiceInsertParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.insertCards',
      params,
      options,
    )
  }
}
export interface PartnerNewTaxControlFapiaoFapiaoApplicationsResource extends PartnerNewTaxControlFapiaoFapiaoApplications {}
export class PartnerNewTaxControlFapiao {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #fapiaoMerchant?: PartnerNewTaxControlFapiaoFapiaoMerchant
  get fapiaoMerchant(): PartnerNewTaxControlFapiaoFapiaoMerchantResource {
    return (this.#fapiaoMerchant ??= new PartnerNewTaxControlFapiaoFapiaoMerchant(this.#executor))
  }
  #merchant?: PartnerNewTaxControlFapiaoMerchant
  get merchant(): PartnerNewTaxControlFapiaoMerchantResource {
    return (this.#merchant ??= new PartnerNewTaxControlFapiaoMerchant(this.#executor))
  }
  #cardTemplate?: PartnerNewTaxControlFapiaoCardTemplate
  get cardTemplate(): PartnerNewTaxControlFapiaoCardTemplateResource {
    return (this.#cardTemplate ??= new PartnerNewTaxControlFapiaoCardTemplate(this.#executor))
  }
  #userTitle?: PartnerNewTaxControlFapiaoUserTitle
  get userTitle(): PartnerNewTaxControlFapiaoUserTitleResource {
    return (this.#userTitle ??= new PartnerNewTaxControlFapiaoUserTitle(this.#executor))
  }
  #fapiaoApplications?: PartnerNewTaxControlFapiaoFapiaoApplications
  get fapiaoApplications(): PartnerNewTaxControlFapiaoFapiaoApplicationsResource {
    return (this.#fapiaoApplications ??= new PartnerNewTaxControlFapiaoFapiaoApplications(
      this.#executor,
    ))
  }
}
export interface PartnerNewTaxControlFapiaoResource extends PartnerNewTaxControlFapiao {}
export class PartnerMerchantRiskManageViolationNotifications {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.get = this.get.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 查询存量商户违规通知地址。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471327.md
   */
  get(
    params: Types.LegacyViolationCallbackParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyViolationAddress> {
    return this.#executor.request(
      'partner.merchantRiskManage.violationNotifications.get',
      params,
      options,
    )
  }
  /** 删除存量商户违规通知地址，删除后无法通过旧接口恢复。普通服务商、渠道商、银行、支付机构，不自动重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471334.md
   */
  delete(params: Types.LegacyViolationCallbackParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantRiskManage.violationNotifications.delete',
      params,
      options,
    )
  }
}
export interface PartnerMerchantRiskManageViolationNotificationsResource extends PartnerMerchantRiskManageViolationNotifications {}
export class PartnerMerchantRiskManage {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #violationNotifications?: PartnerMerchantRiskManageViolationNotifications
  get violationNotifications(): PartnerMerchantRiskManageViolationNotificationsResource {
    return (this.#violationNotifications ??= new PartnerMerchantRiskManageViolationNotifications(
      this.#executor,
    ))
  }
}
export interface PartnerMerchantRiskManageResource extends PartnerMerchantRiskManage {}
export class PartnerMchOperateRiskWithdrawlApply {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.get = this.get.bind(this)
  }
  /** 旧流程为已注销二级商户提交余额提现申请，结果不明时先查原单。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012488950.md
   */
  create(
    params: Types.LegacyCancellationWithdrawalCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawalCreated> {
    return this.#executor.request('partner.mchOperate.risk.withdrawlApply.create', params, options)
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
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476164.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012778400.md
   */
  get(
    params: Types.LegacyCancellationWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  get(
    params: Types.LegacyCancellationWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal> {
    return this.#executor.request('partner.mchOperate.risk.withdrawlApply.get', params, options)
  }
}
export interface PartnerMchOperateRiskWithdrawlApplyResource extends PartnerMchOperateRiskWithdrawlApply {}
export class PartnerMchOperateRisk {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #withdrawlApply?: PartnerMchOperateRiskWithdrawlApply
  get withdrawlApply(): PartnerMchOperateRiskWithdrawlApplyResource {
    return (this.#withdrawlApply ??= new PartnerMchOperateRiskWithdrawlApply(this.#executor))
  }
}
export interface PartnerMchOperateRiskResource extends PartnerMchOperateRisk {}
export class PartnerMchOperate {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #risk?: PartnerMchOperateRisk
  get risk(): PartnerMchOperateRiskResource {
    return (this.#risk ??= new PartnerMchOperateRisk(this.#executor))
  }
}
export interface PartnerMchOperateResource extends PartnerMchOperate {}
export class PartnerApply4subjectApplymentMerchants {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.state = this.state.bind(this)
  }
  /** 获取特约商户开户意愿确认授权状态。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467549.md
   */
  state(
    params: Types.OpeningConfirmationStateParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningConfirmationState> {
    return this.#executor.request(
      'partner.apply4subject.applyment.merchants.state',
      params,
      options,
    )
  }
}
export interface PartnerApply4subjectApplymentMerchantsResource extends PartnerApply4subjectApplymentMerchants {}
export class PartnerApply4subjectApplyment {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.get = this.get.bind(this)
  }
  /** 提交商户开户意愿确认申请，机构调用须指定渠道商户号。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012722388.md
   */
  create(
    params: Types.OpeningApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningApplicationCreated> {
    return this.#executor.request('partner.apply4subject.applyment.create', params, options)
  }
  /** 按业务申请编号或微信支付申请单号撤销开户意愿申请，结果不明时先查单。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697627.md
   */
  cancel(params: Types.OpeningApplicationCancelParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.apply4subject.applyment.cancel', params, options)
  }
  /** 查询开户意愿申请单审核结果，审核通过后仍须核实授权。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697715.md
   */
  get(
    params: Types.OpeningApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningApplication> {
    return this.#executor.request('partner.apply4subject.applyment.get', params, options)
  }
  #merchants?: PartnerApply4subjectApplymentMerchants
  get merchants(): PartnerApply4subjectApplymentMerchantsResource {
    return (this.#merchants ??= new PartnerApply4subjectApplymentMerchants(this.#executor))
  }
}
export interface PartnerApply4subjectApplymentResource extends PartnerApply4subjectApplyment {}
export class PartnerApply4subject {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #applyment?: PartnerApply4subjectApplyment
  get applyment(): PartnerApply4subjectApplymentResource {
    return (this.#applyment ??= new PartnerApply4subjectApplyment(this.#executor))
  }
}
export interface PartnerApply4subjectResource extends PartnerApply4subject {}
export class PartnerResources {
  readonly #executor: ClientPort
  constructor(executor: ClientPort) {
    this.#executor = executor
  }
  #pay?: PartnerPay
  get pay(): PartnerPayResource {
    return (this.#pay ??= new PartnerPay(this.#executor))
  }
  #refund?: PartnerRefund
  get refund(): PartnerRefundResource {
    return (this.#refund ??= new PartnerRefund(this.#executor))
  }
  #combineTransactions?: PartnerCombineTransactionsResource
  /** 按合单商户订单号查询合单。 */
  get combineTransactions(): PartnerCombineTransactionsResource {
    if (this.#combineTransactions) return this.#combineTransactions
    const resource = new PartnerCombineTransactions(this.#executor)
    return (this.#combineTransactions = Object.assign(resource.invoke, {
      jsapi: resource.jsapi,
      app: resource.app,
      native: resource.native,
      h5: resource.h5,
      close: resource.close,
      ecommerce: resource.ecommerce,
    }))
  }
  #bill?: PartnerBill
  get bill(): PartnerBillResource {
    return (this.#bill ??= new PartnerBill(this.#executor))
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
  #merchant?: PartnerMerchant
  get merchant(): PartnerMerchantResource {
    return (this.#merchant ??= new PartnerMerchant(this.#executor))
  }
  #compliance?: PartnerCompliance
  get compliance(): PartnerComplianceResource {
    return (this.#compliance ??= new PartnerCompliance(this.#executor))
  }
  #capital?: PartnerCapital
  get capital(): PartnerCapitalResource {
    return (this.#capital ??= new PartnerCapital(this.#executor))
  }
  #applyment4sub?: PartnerApplyment4sub
  get applyment4sub(): PartnerApplyment4subResource {
    return (this.#applyment4sub ??= new PartnerApplyment4sub(this.#executor))
  }
  #apply4sub?: PartnerApply4sub
  get apply4sub(): PartnerApply4subResource {
    return (this.#apply4sub ??= new PartnerApply4sub(this.#executor))
  }
  #mchOperationManage?: PartnerMchOperationManage
  get mchOperationManage(): PartnerMchOperationManageResource {
    return (this.#mchOperationManage ??= new PartnerMchOperationManage(this.#executor))
  }
  #merchantService?: PartnerMerchantService
  get merchantService(): PartnerMerchantServiceResource {
    return (this.#merchantService ??= new PartnerMerchantService(this.#executor))
  }
  #ecommerce?: PartnerEcommerce
  get ecommerce(): PartnerEcommerceResource {
    return (this.#ecommerce ??= new PartnerEcommerce(this.#executor))
  }
  #mchAlterApply?: PartnerMchAlterApply
  get mchAlterApply(): PartnerMchAlterApplyResource {
    return (this.#mchAlterApply ??= new PartnerMchAlterApply(this.#executor))
  }
  #platSolution?: PartnerPlatSolution
  get platSolution(): PartnerPlatSolutionResource {
    return (this.#platSolution ??= new PartnerPlatSolution(this.#executor))
  }
  #fundsToOversea?: PartnerFundsToOversea
  get fundsToOversea(): PartnerFundsToOverseaResource {
    return (this.#fundsToOversea ??= new PartnerFundsToOversea(this.#executor))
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
  #brandBasic?: PartnerBrandBasic
  get brandBasic(): PartnerBrandBasicResource {
    return (this.#brandBasic ??= new PartnerBrandBasic(this.#executor))
  }
  #goldPlan?: PartnerGoldPlan
  get goldPlan(): PartnerGoldPlanResource {
    return (this.#goldPlan ??= new PartnerGoldPlan(this.#executor))
  }
  #payScore?: PartnerPayScore
  get payScore(): PartnerPayScoreResource {
    return (this.#payScore ??= new PartnerPayScore(this.#executor))
  }
  #mobilePlus?: PartnerMobilePlus
  get mobilePlus(): PartnerMobilePlusResource {
    return (this.#mobilePlus ??= new PartnerMobilePlus(this.#executor))
  }
  #vehicle?: PartnerVehicle
  get vehicle(): PartnerVehicleResource {
    return (this.#vehicle ??= new PartnerVehicle(this.#executor))
  }
  #parking?: PartnerParking
  get parking(): PartnerParkingResource {
    return (this.#parking ??= new PartnerParking(this.#executor))
  }
  #medIns?: PartnerMedIns
  get medIns(): PartnerMedInsResource {
    return (this.#medIns ??= new PartnerMedIns(this.#executor))
  }
  #newTaxControlFapiao?: PartnerNewTaxControlFapiao
  get newTaxControlFapiao(): PartnerNewTaxControlFapiaoResource {
    return (this.#newTaxControlFapiao ??= new PartnerNewTaxControlFapiao(this.#executor))
  }
  #merchantRiskManage?: PartnerMerchantRiskManage
  get merchantRiskManage(): PartnerMerchantRiskManageResource {
    return (this.#merchantRiskManage ??= new PartnerMerchantRiskManage(this.#executor))
  }
  #mchOperate?: PartnerMchOperate
  get mchOperate(): PartnerMchOperateResource {
    return (this.#mchOperate ??= new PartnerMchOperate(this.#executor))
  }
  #apply4subject?: PartnerApply4subject
  get apply4subject(): PartnerApply4subjectResource {
    return (this.#apply4subject ??= new PartnerApply4subject(this.#executor))
  }
}
