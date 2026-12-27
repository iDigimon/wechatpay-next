// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  FavorStockCreateParams,
  FavorStockCreated,
  FavorStockParams,
  FavorStockStarted,
  FavorStockPaused,
  FavorStockRestarted,
  FavorStockListParams,
  FavorStockPage,
  FavorStock,
  FavorStockScopeParams,
  FavorStockMerchants,
  FavorStockItems,
  FavorFlowParams,
  FavorFlow,
  FavorCouponListParams,
  FavorCouponPage,
  FavorCouponSendParams,
  FavorCouponSent,
  FavorCouponGetParams,
  FavorCoupon,
  FavorCallbackGetParams,
  FavorCallback,
  FavorCallbackSetParams,
  FavorCallbackUpdated,
  MarketingImageParams,
  MarketingImage,
} from './models.js'
export type { RequestOptions, BillDownloadOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class StockAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
    this.listMerchants = this.listMerchants.bind(this)
    this.listItems = this.listItems.bind(this)
    this.applyUseFlow = this.applyUseFlow.bind(this)
    this.applyRefundFlow = this.applyRefundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 创建代金券批次。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md
   */
  create(
    params: Types.FavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockCreated> {
    return this.#executor.request('marketing.favor.couponStocks', params, options)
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
  query(params: Types.FavorStockParams, options?: RequestOptions): APIPromise<Types.FavorStock> {
    return this.#executor.request('marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463358.md
   */
  listMerchants(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockMerchants> {
    return this.#executor.request('marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463442.md
   */
  listItems(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockItems> {
    return this.#executor.request('marketing.favor.stocks.items', params, options)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md
   */
  applyUseFlow(
    params: Types.FavorFlowParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorFlow> {
    return this.#executor.request('marketing.favor.stocks.useFlow', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012463523.md
   */
  applyRefundFlow(
    params: Types.FavorFlowParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorFlow> {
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class CouponAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.FavorCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCoupon> {
    return this.#executor.request('marketing.favor.users.coupons.get', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class NotificationAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.query = this.query.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012464070.md
   */
  query(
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerStockAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.start = this.start.bind(this)
    this.pause = this.pause.bind(this)
    this.restart = this.restart.bind(this)
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
    this.listMerchants = this.listMerchants.bind(this)
    this.listItems = this.listItems.bind(this)
    this.applyUseFlow = this.applyUseFlow.bind(this)
    this.applyRefundFlow = this.applyRefundFlow.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 创建代金券批次。普通服务商、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012534537.md
   */
  create(
    params: Types.FavorStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockCreated> {
    return this.#executor.request('partner.marketing.favor.couponStocks', params, options)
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
  query(params: Types.FavorStockParams, options?: RequestOptions): APIPromise<Types.FavorStock> {
    return this.#executor.request('partner.marketing.favor.stocks.get', params, options)
  }
  /** 查询代金券可用商户。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463409.md
   */
  listMerchants(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockMerchants> {
    return this.#executor.request('partner.marketing.favor.stocks.merchants', params, options)
  }
  /** 查询代金券可用单品。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463475.md
   */
  listItems(
    params: Types.FavorStockScopeParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorStockItems> {
    return this.#executor.request('partner.marketing.favor.stocks.items', params, options)
  }
  /** 申请批次核销明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463698.md
   */
  applyUseFlow(
    params: Types.FavorFlowParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorFlow> {
    return this.#executor.request('partner.marketing.favor.stocks.useFlow', params, options)
  }
  /** 申请批次退款明细，下载链接 30 秒有效。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012463548.md
   */
  applyRefundFlow(
    params: Types.FavorFlowParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorFlow> {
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
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCouponAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.list = this.list.bind(this)
    this.send = this.send.bind(this)
    this.query = this.query.bind(this)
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
  query(
    params: Types.FavorCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.FavorCoupon> {
    return this.#executor.request('partner.marketing.favor.users.coupons.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerNotificationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.query = this.query.bind(this)
    this.set = this.set.bind(this)
  }
  /** 查询代金券消息通知地址。普通服务商、渠道商、银行、支付机构、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012464155.md
   */
  query(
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
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class MediaAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.uploadImage = this.uploadImage.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012557248.md
   */
  uploadImage(
    params: Types.MarketingImageParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingImage> {
    return this.#executor.request('marketing.favor.media.imageUpload', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMediaAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.uploadImage = this.uploadImage.bind(this)
  }
  /** 上传营销图片，返回永久媒体地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012759802.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760270.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015900513.md
   */
  uploadImage(
    params: Types.MarketingImageParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingImage> {
    return this.#executor.request('partner.marketing.favor.media.imageUpload', params, options)
  }
}
