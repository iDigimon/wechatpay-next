// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  BusiFavorStockCreateParams,
  BusiFavorStockCreated,
  PartnerBusiFavorStockCreateParams,
  BusiFavorCouponListParams,
  BusiFavorCouponPage,
  BusiFavorCouponGetParams,
  BusiFavorCoupon,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class StockAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerStockAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class CouponAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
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
  /** 按券码与用户身份查询商家券详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535011.md
   */
  query(
    params: Types.BusiFavorCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusiFavorCoupon> {
    return this.#executor.request('marketing.busiFavor.users.coupons.appids.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCouponAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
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
  /** 按券码与用户身份查询商家券详情。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012693103.md
   */
  query(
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
