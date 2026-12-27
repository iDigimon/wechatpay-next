// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  PayGiftCreateParams,
  PayGiftCreated,
  PayGiftGetParams,
  PayGiftActivity,
  PayGiftListParams,
  PayGiftPage,
  PayGiftTerminated,
  PayGiftMembersParams,
  PayGiftMerchantPage,
  PayGiftAddParams,
  PayGiftMerchantsAdded,
  PayGiftRemoveParams,
  PayGiftMerchantsRemoved,
  PayGiftGoodsPage,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ActivityAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  create(
    params: Types.PayGiftCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftCreated> {
    return this.#executor.request(
      'marketing.payGiftActivity.uniqueThresholdActivity',
      params,
      options,
    )
  }
  /** 查询存量支付有礼活动详情。普通商户，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012487971.md
   */
  query(
    params: Types.PayGiftGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftActivity> {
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
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class MerchantAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class GoodsAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerActivityAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  create(
    params: Types.PayGiftCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftCreated> {
    return this.#executor.request(
      'partner.marketing.payGiftActivity.uniqueThresholdActivity',
      params,
      options,
    )
  }
  /** 查询存量支付有礼活动详情。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 支付有礼旧入口逐步停止新增。新投放请评估投放计划。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012492967.md
   */
  query(
    params: Types.PayGiftGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PayGiftActivity> {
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
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMerchantAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerGoodsAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
