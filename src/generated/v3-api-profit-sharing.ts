// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  ProfitSharingRemainingParams,
  ProfitSharingRemaining,
  ProfitSharingGetParams,
  ProfitSharingOrder,
  ProfitSharingCreateParams,
  ProfitSharingUnfreezeParams,
  ProfitSharingBillParams,
  ProfitSharingBill,
  ProfitSharingMaxRatioParams,
  ProfitSharingMaxRatio,
  PartnerProfitSharingGetParams,
  PartnerProfitSharingOrder,
  PartnerProfitSharingCreateParams,
  PartnerProfitSharingUnfreezeParams,
  PartnerProfitSharingBillParams,
  ProfitSharingReceiverAddParams,
  ProfitSharingReceiverAddResponse,
  ProfitSharingReceiverDeleteParams,
  ProfitSharingReceiverDeleteResponse,
  PartnerProfitSharingReceiverAddParams,
  PartnerProfitSharingReceiverAddResponse,
  PartnerProfitSharingReceiverDeleteParams,
  PartnerProfitSharingReceiverDeleteResponse,
  ProfitSharingReturnCreateParams,
  ProfitSharingReturn,
  ProfitSharingReturnGetParams,
  PartnerProfitSharingReturnCreateParams,
  PartnerProfitSharingReturn,
  PartnerProfitSharingReturnGetParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.queryRemainingAmount = this.queryRemainingAmount.bind(this)
    this.query = this.query.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询订单剩余待分金额。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012457939.md
   */
  queryRemainingAmount(
    params: Types.ProfitSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingRemaining> {
    return this.#executor.request('profitSharing.transactions.amounts', params, options)
  }
  /** 查询分账或解冻结果。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012525210.md
   */
  query(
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class BillAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.apply = this.apply.bind(this)
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md
   */
  apply(
    params: Types.ProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('profitSharing.bills', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.queryRemainingAmount = this.queryRemainingAmount.bind(this)
    this.queryMerchantConfig = this.queryMerchantConfig.bind(this)
    this.query = this.query.bind(this)
    this.create = this.create.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
  }
  /** 查询订单剩余待分金额。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012457927.md
   */
  queryRemainingAmount(
    params: Types.ProfitSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingRemaining> {
    return this.#executor.request('partner.profitSharing.transactions.amounts', params, options)
  }
  /** 查询特约商户最大分账比例。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466864.md
   */
  queryMerchantConfig(
    params: Types.ProfitSharingMaxRatioParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingMaxRatio> {
    return this.#executor.request('partner.profitSharing.merchantConfigs', params, options)
  }
  /** 查询分账或解冻结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012466850.md
   */
  query(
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerBillAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.apply = this.apply.bind(this)
  }
  /** 申请分账账单，下载链接 30 秒内有效。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761140.md
   */
  apply(
    params: Types.PartnerProfitSharingBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingBill> {
    return this.#executor.request('partner.profitSharing.bills', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ReceiverAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerReceiverAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ReturnOrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.ProfitSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProfitSharingReturn> {
    return this.#executor.request('profitSharing.returnOrders.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerReturnOrderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.PartnerProfitSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerProfitSharingReturn> {
    return this.#executor.request('partner.profitSharing.returnOrders.get', params, options)
  }
}
