// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  ParkingEntryCreateParams,
  ParkingEntry,
  ParkingServiceFindParams,
  ParkingService,
  ParkingOrderGetParams,
  ParkingOrder,
  ParkingOrderCreateParams,
  ParkingOrderAcceptance,
  PartnerParkingEntryCreateParams,
  PartnerParkingServiceFindParams,
  PartnerParkingOrderGetParams,
  PartnerParkingOrder,
  PartnerParkingOrderCreateParams,
  PartnerParkingOrderAcceptance,
  RefundCreateParams,
  TrafficRefund,
  RefundGetParams,
  PartnerRefundCreateParams,
  PartnerRefundGetParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ServiceAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.enter = this.enter.bind(this)
    this.query = this.query.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533937.md
   */
  enter(
    params: Types.ParkingEntryCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingEntry> {
    return this.#executor.request('vehicle.parking.parkings.create', params, options)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534043.md
   */
  query(
    params: Types.ParkingServiceFindParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingService> {
    return this.#executor.request('vehicle.parking.services.find', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.query = this.query.bind(this)
    this.create = this.create.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534308.md
   */
  query(
    params: Types.ParkingOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingOrder> {
    return this.#executor.request('vehicle.transactions.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534352.md
   */
  create(
    params: Types.ParkingOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingOrderAcceptance> {
    return this.#executor.request('vehicle.transactions.parking', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerServiceAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.enter = this.enter.bind(this)
    this.query = this.query.bind(this)
  }
  /** 创建支付分停车入场，留存返回的入场 ID。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012533994.md
   */
  enter(
    params: Types.PartnerParkingEntryCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingEntry> {
    return this.#executor.request('partner.vehicle.parking.parkings.create', params, options)
  }
  /** 按用户与车牌查询支付分停车开通状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534183.md
   */
  query(
    params: Types.PartnerParkingServiceFindParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingService> {
    return this.#executor.request('partner.vehicle.parking.services.find', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.query = this.query.bind(this)
    this.create = this.create.bind(this)
  }
  /** 按商户订单号查停车扣费与垫资还款状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534441.md
   */
  query(
    params: Types.PartnerParkingOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerParkingOrder> {
    return this.#executor.request('partner.vehicle.transactions.get', params, options)
  }
  /** 提交异步停车扣费，核对原入场 ID 与受理状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534427.md
   */
  create(
    params: Types.PartnerParkingOrderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerParkingOrderAcceptance> {
    return this.#executor.request('partner.vehicle.transactions.parking', params, options)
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
  query(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('refund.domestic.refunds.parking.get', params, options)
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
  query(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TrafficRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.parking.get', params, options)
  }
}
