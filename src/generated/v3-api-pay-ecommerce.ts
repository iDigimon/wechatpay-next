// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  EcommerceApplicationCreateParams,
  EcommerceApplicationCreated,
  EcommerceApplicationGetParams,
  EcommerceApplication,
  EcommerceApplicationRevokeParams,
  EcommerceApplicationRevoked,
  EcommerceSubjectListParams,
  EcommerceSubjectList,
  EcommerceCancellationValidateParams,
  EcommerceCancellationEligibility,
  EcommerceCancellationCreateParams,
  EcommerceCancellationCreated,
  EcommerceCancellationGetParams,
  EcommerceCancellation,
  EcommerceSharingCreateParams,
  EcommerceSharingCreated,
  EcommerceSharingGetParams,
  EcommerceSharingOrder,
  EcommerceSharingReturnCreateParams,
  EcommerceSharingReturn,
  EcommerceSharingReturnGetParams,
  EcommerceSharingUnfreezeParams,
  EcommerceSharingUnfrozen,
  EcommerceSharingRemainingParams,
  EcommerceSharingRemaining,
  EcommerceSharingReceiverAddParams,
  EcommerceSharingReceiver,
  EcommerceSharingReceiverDeleteParams,
  EcommerceSubsidyCreateParams,
  EcommerceSubsidy,
  EcommerceSubsidyReturnParams,
  EcommerceSubsidyReturn,
  EcommerceSubsidyCancelParams,
  EcommerceSubsidyCanceled,
  EcommerceRefundCreateParams,
  EcommerceRefundCreated,
  EcommerceRefundGetParams,
  EcommerceRefund,
  EcommerceRefundAdvanceParams,
  EcommerceRefundAdvanceReturn,
  EcommerceRefundAbnormalParams,
  EcommerceBalanceGetParams,
  EcommerceBalance,
  EcommerceBalanceDayEndParams,
  EcommerceBalanceSubMerchantGetParams,
  EcommerceSubMerchantBalance,
  EcommerceBalanceSubMerchantDayEndParams,
  EcommerceSubMerchantDayEndBalance,
  EcommerceWithdrawalSubMerchantCreateParams,
  EcommerceWithdrawalSubMerchantCreated,
  EcommerceWithdrawalSubMerchantGetParams,
  EcommerceWithdrawalSubMerchantDetail,
  EcommerceWithdrawalCreateParams,
  EcommerceWithdrawalCreated,
  EcommerceWithdrawalGetParams,
  EcommerceWithdrawalDetail,
  EcommerceWithdrawalDayEndCreateParams,
  EcommerceWithdrawalDayEndDetail,
  EcommerceWithdrawalDayEndGetParams,
  EcommerceExceptionBillParams,
  Bill,
  EcommerceFundFlowBillParams,
  SubMerchantBill,
  PartnerTradeBillParams,
  FundFlowBillParams,
  PartnerProfitSharingBillParams,
  ProfitSharingBill,
  EcommerceJsapiPrepayParams,
  JsapiPrepayResponse,
  EcommerceAppPrepayParams,
  AppPrepayResponse,
  EcommerceH5PrepayParams,
  H5PrepayResponse,
  EcommerceNativePrepayParams,
  NativePrepayResponse,
  PartnerTransactionGetParams,
  PartnerTransactionById,
  PartnerTransaction,
  PartnerTransactionCloseParams,
  EcommerceCombineJsapiPrepayParams,
  EcommerceCombineAppPrepayParams,
  EcommerceCombineH5PrepayParams,
  EcommerceCombineNativePrepayParams,
  CombineTransactionGetParams,
  PartnerEcommerceCombineTransaction,
  PartnerCombineTransactionCloseParams,
} from './models.js'
export type { RequestOptions, BillDownloadOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMerchantAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.apply = this.apply.bind(this)
    this.queryApplication = this.queryApplication.bind(this)
    this.revokeApplication = this.revokeApplication.bind(this)
    this.listBySubject = this.listBySubject.bind(this)
  }
  /** 提交平台二级商户进件申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012713017.md
   */
  apply(
    params: Types.EcommerceApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationCreated> {
    return this.#executor.request('partner.ecommerce.applyments.create', params, options)
  }
  /** 按业务申请编号查询二级商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691376.md
   */
  queryApplication(
    params: Extract<Types.EcommerceApplicationGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  /** 按微信支付申请单号查询二级商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691469.md
   */
  queryApplication(
    params: Extract<Types.EcommerceApplicationGetParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  /** 按业务申请编号查询二级商户申请状态或按微信支付申请单号查询二级商户申请状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691376.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691469.md
   */
  queryApplication(
    params: Types.EcommerceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication>
  queryApplication(
    params: Types.EcommerceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplication> {
    return this.#executor.request('partner.ecommerce.applyments.get', params, options)
  }
  /** 按业务申请编号撤销二级商户进件申请。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616721.md
   */
  revokeApplication(
    params: Extract<Types.EcommerceApplicationRevokeParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  /** 按微信支付申请单号撤销二级商户进件申请。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616720.md
   */
  revokeApplication(
    params: Extract<Types.EcommerceApplicationRevokeParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  /** 按业务申请编号撤销二级商户进件申请或按微信支付申请单号撤销二级商户进件申请。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616721.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015616720.md
   */
  revokeApplication(
    params: Types.EcommerceApplicationRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked>
  revokeApplication(
    params: Types.EcommerceApplicationRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceApplicationRevoked> {
    return this.#executor.request('partner.ecommerce.applyments.revoke', params, options)
  }
  /** 按主体类型和证件号码分页查询子商户列表。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4033742105.md
   */
  listBySubject(
    params: Types.EcommerceSubjectListParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectList> {
    return this.#executor.request('partner.ecommerce.subjectSubMerchants', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCancellationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.validate = this.validate.bind(this)
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
  }
  /** 校验二级商户注销资格并查询实时余额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016420099.md
   */
  validate(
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
  query(
    params: Extract<Types.EcommerceCancellationGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  /** 按微信支付申请单号查询注销提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892765.md
   */
  query(
    params: Extract<Types.EcommerceCancellationGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  /** 按商户申请单号查询注销提现状态或按微信支付申请单号查询注销提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892759.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013892765.md
   */
  query(
    params: Types.EcommerceCancellationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceCancellation>
  query(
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerProfitSharingAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.createReturn = this.createReturn.bind(this)
    this.queryReturn = this.queryReturn.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
    this.queryRemainingAmount = this.queryRemainingAmount.bind(this)
    this.addReceiver = this.addReceiver.bind(this)
    this.deleteReceiver = this.deleteReceiver.bind(this)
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
  query(
    params: Types.EcommerceSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingOrder> {
    return this.#executor.request('partner.ecommerce.profitSharing.orders.get', params, options)
  }
  /** 对已完成且商户接收成功的明细发起电商分账回退。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477737.md
   */
  createReturn(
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
  queryReturn(
    params: Types.EcommerceSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReturn> {
    return this.#executor.request(
      'partner.ecommerce.profitSharing.returnOrders.get',
      params,
      options,
    )
  }
  /** 以新的分账单号解冻二级商户剩余待分资金。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477745.md
   */
  unfreeze(
    params: Types.EcommerceSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingUnfrozen> {
    return this.#executor.request('partner.ecommerce.profitSharing.finishOrder', params, options)
  }
  /** 查询电商订单剩余待分金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477751.md
   */
  queryRemainingAmount(
    params: Types.EcommerceSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingRemaining> {
    return this.#executor.request('partner.ecommerce.profitSharing.orders.amounts', params, options)
  }
  /** 为整个平台添加电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477758.md
   */
  addReceiver(
    params: Types.EcommerceSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSharingReceiver> {
    return this.#executor.request('partner.ecommerce.profitSharing.receivers.add', params, options)
  }
  /** 从平台共享列表删除电商分账接收方。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012477759.md
   */
  deleteReceiver(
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerSubsidyAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerRefundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.queryReturnAdvance = this.queryReturnAdvance.bind(this)
    this.returnAdvance = this.returnAdvance.bind(this)
    this.applyAbnormal = this.applyAbnormal.bind(this)
  }
  /** 申请电商退款，实际出资方和最终状态需查单确认。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476892.md
   */
  create(
    params: Types.EcommerceRefundCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundCreated> {
    return this.#executor.request('partner.ecommerce.refunds.apply', params, options)
  }
  /** 按微信支付退款单号查询电商退款。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476908.md
   */
  query(
    params: Extract<Types.EcommerceRefundGetParams, { refund_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  /** 按商户退款单号查询电商退款。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476911.md
   */
  query(
    params: Extract<Types.EcommerceRefundGetParams, { out_refund_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  /** 按微信支付退款单号查询电商退款或按商户退款单号查询电商退款。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476908.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476911.md
   */
  query(
    params: Types.EcommerceRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund>
  query(
    params: Types.EcommerceRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund> {
    return this.#executor.request('partner.ecommerce.refunds.get', params, options)
  }
  /** 查询原垫付退款的回补结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476916.md
   */
  queryReturnAdvance(
    params: Types.EcommerceRefundAdvanceParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundAdvanceReturn> {
    return this.#executor.request('partner.ecommerce.refunds.returnAdvance.get', params, options)
  }
  /** 从二级商户回补已垫付的退款至平台账户。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476927.md
   */
  returnAdvance(
    params: Types.EcommerceRefundAdvanceParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefundAdvanceReturn> {
    return this.#executor.request('partner.ecommerce.refunds.returnAdvance.create', params, options)
  }
  /** 对已确认异常的电商退款申请退至用户或商户银行卡。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015181616.md
   */
  applyAbnormal(
    params: Types.EcommerceRefundAbnormalParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceRefund> {
    return this.#executor.request('partner.ecommerce.refunds.applyAbnormalRefund', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerFundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.queryPlatformBalance = this.queryPlatformBalance.bind(this)
    this.queryPlatformDayEndBalance = this.queryPlatformDayEndBalance.bind(this)
    this.querySubMerchantBalance = this.querySubMerchantBalance.bind(this)
    this.querySubMerchantDayEndBalance = this.querySubMerchantDayEndBalance.bind(this)
  }
  /** 查询平台账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476700.md
   */
  queryPlatformBalance(
    params: Types.EcommerceBalanceGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceBalance> {
    return this.#executor.request('partner.merchant.fund.balance.get', params, options)
  }
  /** 查询平台账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476702.md
   */
  queryPlatformDayEndBalance(
    params: Types.EcommerceBalanceDayEndParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceBalance> {
    return this.#executor.request('partner.merchant.fund.dayEndBalance', params, options)
  }
  /** 查询二级商户账户实时余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476690.md
   */
  querySubMerchantBalance(
    params: Types.EcommerceBalanceSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubMerchantBalance> {
    return this.#executor.request('partner.ecommerce.fund.balance.get', params, options)
  }
  /** 查询二级商户账户日终余额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476693.md
   */
  querySubMerchantDayEndBalance(
    params: Types.EcommerceBalanceSubMerchantDayEndParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubMerchantDayEndBalance> {
    return this.#executor.request('partner.ecommerce.fund.endDayBalance', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerWithdrawalAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.createSubMerchant = this.createSubMerchant.bind(this)
    this.querySubMerchant = this.querySubMerchant.bind(this)
    this.createPlatform = this.createPlatform.bind(this)
    this.queryPlatform = this.queryPlatform.bind(this)
    this.createDayEnd = this.createDayEnd.bind(this)
    this.queryDayEnd = this.queryDayEnd.bind(this)
    this.applyExceptionFile = this.applyExceptionFile.bind(this)
  }
  /** 发起二级商户预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476652.md
   */
  createSubMerchant(
    params: Types.EcommerceWithdrawalSubMerchantCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantCreated> {
    return this.#executor.request('partner.ecommerce.fund.withdraw.create', params, options)
  }
  /** 按商户单号查询二级商户预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476656.md
   */
  querySubMerchant(
    params: Extract<Types.EcommerceWithdrawalSubMerchantGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  /** 按微信支付单号查询二级商户预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476665.md
   */
  querySubMerchant(
    params: Extract<Types.EcommerceWithdrawalSubMerchantGetParams, { withdraw_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  /** 按商户单号查询二级商户预约提现状态或按微信支付单号查询二级商户预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476656.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476665.md
   */
  querySubMerchant(
    params: Types.EcommerceWithdrawalSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail>
  querySubMerchant(
    params: Types.EcommerceWithdrawalSubMerchantGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalSubMerchantDetail> {
    return this.#executor.request('partner.ecommerce.fund.withdraw.get', params, options)
  }
  /** 发起平台预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476670.md
   */
  createPlatform(
    params: Types.EcommerceWithdrawalCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalCreated> {
    return this.#executor.request('partner.merchant.fund.withdraw.create', params, options)
  }
  /** 按商户单号查询平台预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476672.md
   */
  queryPlatform(
    params: Extract<Types.EcommerceWithdrawalGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  /** 按微信支付单号查询平台预约提现状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476674.md
   */
  queryPlatform(
    params: Extract<Types.EcommerceWithdrawalGetParams, { withdraw_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  /** 按商户单号查询平台预约提现状态或按微信支付单号查询平台预约提现状态。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476672.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476674.md
   */
  queryPlatform(
    params: Types.EcommerceWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail>
  queryPlatform(
    params: Types.EcommerceWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDetail> {
    return this.#executor.request('partner.merchant.fund.withdraw.get', params, options)
  }
  /** 发起二级商户按日终余额预约提现并保留原单参数。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4013328143.md
   */
  createDayEnd(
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
  queryDayEnd(
    params: Types.EcommerceWithdrawalDayEndGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceWithdrawalDayEndDetail> {
    return this.#executor.request(
      'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get',
      params,
      options,
    )
  }
  /** 申请平台与二级商户提现异常文件。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476678.md
   */
  applyExceptionFile(
    params: Types.EcommerceExceptionBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.merchant.fund.withdraw.billType', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerBillAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.applySubMerchantFundFlow = this.applySubMerchantFundFlow.bind(this)
    this.applyTrade = this.applyTrade.bind(this)
    this.applyPlatformFundFlow = this.applyPlatformFundFlow.bind(this)
    this.applyProfitSharing = this.applyProfitSharing.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请全部二级商户加密资金账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760697.md
   */
  applySubMerchantFundFlow(
    params: Types.EcommerceFundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubMerchantBill> {
    return this.#executor.request('partner.ecommerce.bill.fundFlowBill', params, options)
  }
  /** 申请平台全部或指定二级商户的交易账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760667.md
   */
  applyTrade(
    params: Types.PartnerTradeBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.tradeBill.ecommerce', params, options)
  }
  /** 申请平台自身资金账单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760672.md
   */
  applyPlatformFundFlow(
    params: Types.FundFlowBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.bill.fundFlowBill.ecommerce', params, options)
  }
  /** 申请分账账单，限普通服务商，链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761131.md
   */
  applyProfitSharing(
    params: Types.PartnerProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('partner.profitSharing.bills.ecommerce', params, options)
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.native = this.native.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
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
  /** 平台普通支付按微信支付订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   */
  query(
    params: Extract<Types.PartnerTransactionGetParams, { transaction_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById>
  /** 平台普通支付按商户订单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  query(
    params: Extract<Types.PartnerTransactionGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransaction>
  /** 平台普通支付按微信支付订单号查询或平台普通支付按商户订单号查询。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760565.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760568.md
   */
  query(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById | Types.PartnerTransaction>
  query(
    params: Types.PartnerTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerTransactionById | Types.PartnerTransaction> {
    return this.#executor.request('partner.pay.partner.transactions.ecommerce', params, options)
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCombineOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.jsapi = this.jsapi.bind(this)
    this.app = this.app.bind(this)
    this.h5 = this.h5.bind(this)
    this.native = this.native.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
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
  /** 平台合单查询整单。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761049.md
   */
  query(
    params: Types.CombineTransactionGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerEcommerceCombineTransaction> {
    return this.#executor.request('partner.combineTransactions.ecommerce', params, options)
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
