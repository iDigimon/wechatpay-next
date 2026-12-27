// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  TransactionGetParams,
  Transaction,
  TransactionById,
  TransactionCloseParams,
  NativePrepayParams,
  NativePrepayResponse,
  JsapiPrepayParams,
  JsapiPrepayResponse,
  AppPrepayParams,
  AppPrepayResponse,
  H5PrepayParams,
  H5PrepayResponse,
  RefundCreateParams,
  Refund,
  RefundGetParams,
  AbnormalRefundParams,
  PartnerAppPrepayParams,
  PartnerH5PrepayParams,
  PartnerTransactionGetParams,
  PartnerTransaction,
  PartnerTransactionById,
  PartnerTransactionCloseParams,
  PartnerNativePrepayParams,
  PartnerJsapiPrepayParams,
  PartnerRefundCreateParams,
  PartnerRefundGetParams,
  PartnerAbnormalRefundParams,
  CombineJsapiPrepayParams,
  CombineAppPrepayParams,
  CombineNativePrepayParams,
  CombineH5PrepayParams,
  CombineTransactionGetParams,
  CombineTransaction,
  CombineTransactionCloseParams,
  PartnerCombineJsapiPrepayParams,
  PartnerCombineAppPrepayParams,
  PartnerCombineNativePrepayParams,
  PartnerCombineH5PrepayParams,
  PartnerCombineTransaction,
  PartnerCombineTransactionCloseParams,
  TradeBillParams,
  Bill,
  FundFlowBillParams,
  PartnerTradeBillParams,
  SubMerchantFundFlowBillParams,
  SubMerchantBill,
} from './models.js'
export type { RequestOptions, BillDownloadOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
    this.native = this.native.bind(this)
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
  }
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   */
  query(
    params: Extract<Types.TransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  query(
    params: Extract<Types.TransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791859
   * @see https://pay.wechatpay.cn/doc/v3/merchant/4012791858
   */
  query(
    params: Types.TransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.Transaction | Types.TransactionById>
  query(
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class RefundAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.applyAbnormal = this.applyAbnormal.bind(this)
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
  query(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.Refund> {
    return this.#executor.request('refund.domestic.refunds.get', params, options)
  }
  /** 对异常退款单申请退至银行卡。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md
   */
  applyAbnormal(
    params: Types.AbnormalRefundParams,
    options?: RequestOptions,
  ): APIPromise<Types.Refund> {
    return this.#executor.request('refund.domestic.refunds.applyAbnormalRefund', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
    this.native = this.native.bind(this)
    this.jsapi = this.jsapi.bind(this)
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
  /** 按商户订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   */
  query(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 按微信支付订单号查单。可显式开启瞬时故障重试。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  query(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 按商户订单号查单或按微信支付订单号查单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012739008
   * @see https://pay.wechatpay.cn/doc/v3/partner/4012738964
   */
  query(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction | Types.PartnerTransactionById>
  query(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction | Types.PartnerTransactionById> {
    return this.#executor.request('partner.pay.partner.transactions', params, options)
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
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerRefundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.applyAbnormal = this.applyAbnormal.bind(this)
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
  query(params: Types.PartnerRefundGetParams, options?: RequestOptions): APIPromise<Types.Refund> {
    return this.#executor.request('partner.refund.domestic.refunds.get', params, options)
  }
  /** 对异常退款单申请退至银行卡。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013335389.md
   */
  applyAbnormal(
    params: Types.PartnerAbnormalRefundParams,
    options?: RequestOptions,
  ): APIPromise<Types.Refund> {
    return this.#executor.request(
      'partner.refund.domestic.refunds.applyAbnormalRefund',
      params,
      options,
    )
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class CombineOrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.native = this.native.bind(this)
    this.h5 = this.h5.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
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
  /** 按合单商户订单号查询合单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421222.md
   */
  query(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.CombineTransaction> {
    return this.#executor.request('combineTransactions', params, options)
  }
  /** 关闭整笔未支付合单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013421225.md
   */
  close(params: Types.CombineTransactionCloseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('combineTransactions.close', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCombineOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.native = this.native.bind(this)
    this.h5 = this.h5.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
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
  /** 按合单商户订单号查询合单。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013462164.md
   */
  query(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerCombineTransaction> {
    return this.#executor.request('partner.combineTransactions', params, options)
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
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class BillAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.applyTrade = this.applyTrade.bind(this)
    this.applyFundFlow = this.applyFundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请交易账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071227.md
   */
  applyTrade(params: Types.TradeBillParams, options?: RequestOptions): APIPromise<Types.Bill> {
    return this.#executor.request('bill.tradeBill', params, options)
  }
  /** 申请资金账单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4013071235.md
   */
  applyFundFlow(
    params: Types.FundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerBillAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.applyTrade = this.applyTrade.bind(this)
    this.applyFundFlow = this.applyFundFlow.bind(this)
    this.applySubMerchantFundFlow = this.applySubMerchantFundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请全部或指定子商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080595.md
   */
  applyTrade(
    params: Types.PartnerTradeBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.tradeBill', params, options)
  }
  /** 申请服务商自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013080596.md
   */
  applyFundFlow(
    params: Types.FundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.fundFlowBill', params, options)
  }
  /** 申请单个子商户的加密资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760249.md
   */
  applySubMerchantFundFlow(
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
