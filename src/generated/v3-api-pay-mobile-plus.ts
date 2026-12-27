// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  MobilePlusPresignParams,
  MobilePlusPresignToken,
  MobilePlusContractGetParams,
  MobilePlusContract,
  MobilePlusContractGetByOutContractNoParams,
  MobilePlusTerminateParams,
  MobilePlusTermination,
  MobilePlusOrderCreateParams,
  MobilePlusOrderAcceptance,
  MobilePlusOrderGetParams,
  MobilePlusOrder,
  PartnerMobilePlusPresignParams,
  PartnerMobilePlusContract,
  PartnerMobilePlusTerminateParams,
  PartnerMobilePlusOrderCreateParams,
  PartnerMobilePlusOrderAcceptance,
  PartnerMobilePlusOrderGetParams,
  PartnerMobilePlusOrder,
  RefundCreateParams,
  TrafficRefund,
  RefundGetParams,
  PartnerRefundCreateParams,
  PartnerRefundGetParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ContractAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.presign = this.presign.bind(this)
    this.queryByContractNo = this.queryByContractNo.bind(this)
    this.queryByOutContractNo = this.queryByOutContractNo.bind(this)
    this.terminate = this.terminate.bind(this)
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
  queryByContractNo(
    params: Types.MobilePlusContractGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusContract> {
    return this.#executor.request('mobilePlus.contract.queryContractByContractNo', params, options)
  }
  /** 按方案和商户签约号查约，须传签约用户 OpenID。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4070039034.md
   */
  queryByOutContractNo(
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
  terminate(
    params: Types.MobilePlusTerminateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusTermination> {
    return this.#executor.request('mobilePlus.contract.terminateContract', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.MobilePlusOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusOrder> {
    return this.#executor.request('mobilePlus.orders.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerContractAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.presign = this.presign.bind(this)
    this.queryByContractNo = this.queryByContractNo.bind(this)
    this.queryByOutContractNo = this.queryByOutContractNo.bind(this)
    this.terminate = this.terminate.bind(this)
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
  queryByContractNo(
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
  queryByOutContractNo(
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
  terminate(
    params: Types.PartnerMobilePlusTerminateParams,
    options?: RequestOptions,
  ): APIPromise<Types.MobilePlusTermination> {
    return this.#executor.request('partner.mobilePlus.contract.terminateContract', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.PartnerMobilePlusOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMobilePlusOrder> {
    return this.#executor.request('partner.mobilePlus.orders.get', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class RefundAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.mobilePlus.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerRefundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.mobilePlus.get', params, options)
  }
}
