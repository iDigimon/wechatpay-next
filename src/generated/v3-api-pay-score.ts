// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  PayScoreOrderCreateParams,
  PayScoreOrderCreated,
  PayScoreOrderGetParams,
  PayScoreOrderDetail,
  PayScoreOrderCancelParams,
  PayScoreOrderCanceled,
  PayScoreOrderCompleteParams,
  PayScoreOrderCompleted,
  PayScoreOrderModifyParams,
  PayScoreOrderModified,
  PayScoreOrderSyncParams,
  PayScoreOrderSynced,
  PartnerPayScoreOrderCreateParams,
  PartnerPayScoreOrderCreated,
  PartnerPayScoreOrderGetParams,
  PartnerPayScoreOrderDetail,
  PartnerPayScoreOrderCancelParams,
  PartnerPayScoreOrderCompleteParams,
  PartnerPayScoreOrderModifyParams,
  PartnerPayScoreOrderSyncParams,
  PayScoreRefundCreateParams,
  PayScoreRefund,
  RefundGetParams,
  PartnerPayScoreRefundCreateParams,
  PartnerPayScoreRefund,
  PartnerRefundGetParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class RefundAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(params: Types.RefundGetParams, options?: RequestOptions): APIPromise<Types.PayScoreRefund> {
    return this.#executor.request('refund.domestic.refunds.payScore.get', params, options)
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
  query(
    params: Types.PartnerRefundGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerPayScoreRefund> {
    return this.#executor.request('partner.refund.domestic.refunds.payScore.get', params, options)
  }
}
