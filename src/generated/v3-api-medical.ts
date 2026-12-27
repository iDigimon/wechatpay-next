// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  MedicalOrderCreateParams,
  MedicalOrder,
  MedicalOrderGetParams,
  MedicalRefundNotifyParams,
  PartnerMedicalOrderCreateParams,
  PartnerMedicalOrder,
  PartnerMedicalOrderGetParams,
  PartnerMedicalRefundNotifyParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Extract<Types.MedicalOrderGetParams, { mix_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder>
  /** 按下单方订单号查医保混合单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md
   */
  query(
    params: Extract<Types.MedicalOrderGetParams, { out_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder>
  /** 按医保自费混合订单号查单或按下单方订单号查医保混合单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781479.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md
   */
  query(
    params: Types.MedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder>
  query(
    params: Types.MedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.MedicalOrder> {
    return this.#executor.request('medIns.orders.get', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class RefundAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Extract<Types.PartnerMedicalOrderGetParams, { mix_trade_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder>
  /** 按下单方订单号查医保混合单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012503286.md
   */
  query(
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
  query(
    params: Types.PartnerMedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder>
  query(
    params: Types.PartnerMedicalOrderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedicalOrder> {
    return this.#executor.request('partner.medIns.orders.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerRefundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
