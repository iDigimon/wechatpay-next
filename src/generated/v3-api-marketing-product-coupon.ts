// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  ProductCouponUploadParams,
  ProductCouponImage,
  ProductCouponImageCreateParams,
  ProductCouponImageReceipt,
  ProductCouponImageTaskParams,
  ProductCouponImageTask,
  ProductCouponCreateParams,
  ProductCouponCreated,
  ProductCouponUpdateParams,
  ProductCoupon,
  ProductCouponGetParams,
  ProductCouponDeactivateParams,
  ProductCouponCallbackGetParams,
  ProductCouponCallback,
  ProductCouponCallbackSetParams,
  ProductStockCreateParams,
  ProductStock,
  ProductStockListParams,
  ProductStockPage,
  ProductStockGetParams,
  ProductStockDetail,
  ProductStockUpdateParams,
  ProductStockBudgetParams,
  ProductStockDeactivateParams,
  ProductStockStoresParams,
  ProductStockStoreResult,
  ProductStockStoreListParams,
  ProductStockStorePage,
  ProductStockUploadCodesParams,
  ProductStockCodeResult,
  ProductStockBundleCreateParams,
  ProductStockBundle,
  ProductStockBundleUpdateParams,
  ProductStockBundleBudgetParams,
  ProductStockBundleStoresParams,
  ProductUserSendParams,
  ProductUserCoupon,
  ProductUserConfirmParams,
  ProductUserConfirmed,
  ProductUserPreSendParams,
  ProductUserPreSendToken,
  ProductUserUseParams,
  ProductUserGetParams,
  ProductUserListParams,
  ProductUserPage,
  ProductUserDeactivateParams,
  ProductUserReturnParams,
  ProductUserReturned,
  ProductUserBundleSendParams,
  ProductUserBundle,
  ProductUserBundlePreSendParams,
  ProductUserBundleDeactivateParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerImageAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.upload = this.upload.bind(this)
    this.createTask = this.createTask.bind(this)
    this.queryTask = this.queryTask.bind(this)
  }
  /** 上传商品券专用图片，签名仅覆盖元信息，返回 image_url。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781275.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435731.md
   */
  upload(
    params: Types.ProductCouponUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.media.uploadImage',
      params,
      options,
    )
  }
  /** 提交商品券拼图或抠图任务，任务号在服务商内唯一。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327735.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327752.md
   */
  createTask(
    params: Types.ProductCouponImageCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImageReceipt> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.imageGenerationTasks.create',
      params,
      options,
    )
  }
  /** 按品牌、任务号和类型查询商品券头图生成结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327739.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017327753.md
   */
  queryTask(
    params: Types.ProductCouponImageTaskParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponImageTask> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.imageGenerationTasks.get',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCouponAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.query = this.query.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  /** 创建商品券及首个批次或批次组，须先设置回调地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781289.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434630.md
   */
  create(
    params: Types.ProductCouponCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCreated> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.create',
      params,
      options,
    )
  }
  /** 修改商品券展示或商品编码，仅影响新发券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781296.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434633.md
   */
  update(
    params: Types.ProductCouponUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.update',
      params,
      options,
    )
  }
  /** 查询商品券范围、使用模式和生效状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781292.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434632.md
   */
  query(
    params: Types.ProductCouponGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.get',
      params,
      options,
    )
  }
  /** 失效商品券，核对品牌和原请求单号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781290.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434631.md
   */
  deactivate(
    params: Types.ProductCouponDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.deactivate',
      params,
      options,
    )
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
  /** 查询服务商级商品券事件通知地址。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781284.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435718.md
   */
  query(
    params: Types.ProductCouponCallbackGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCallback> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.notifyConfigs.get',
      params,
      options,
    )
  }
  /** 设置服务商级领券与图片生成通知地址。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781286.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435719.md
   */
  set(
    params: Types.ProductCouponCallbackSetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductCouponCallback> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.notifyConfigs.set',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerStockAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
    this.update = this.update.bind(this)
    this.updateBudget = this.updateBudget.bind(this)
    this.deactivate = this.deactivate.bind(this)
    this.associateStores = this.associateStores.bind(this)
    this.listStores = this.listStores.bind(this)
    this.disassociateStores = this.disassociateStores.bind(this)
    this.uploadCouponCodes = this.uploadCouponCodes.bind(this)
  }
  /** 为已生效的单券添加一个批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781304.md
   */
  create(
    params: Types.ProductStockCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.create',
      params,
      options,
    )
  }
  /** 分页查询商品券批次，支持按状态及批次组过滤。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781553.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434641.md
   */
  list(
    params: Types.ProductStockListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockPage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.list',
      params,
      options,
    )
  }
  /** 查询单券批次或多次优惠的指定轮次。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781542.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434649.md
   */
  query(
    params: Types.ProductStockGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockDetail> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.get',
      params,
      options,
    )
  }
  /** 修改单券批次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781556.md
   */
  update(
    params: Types.ProductStockUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.update',
      params,
      options,
    )
  }
  /** 修改单券批次总预算或每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781561.md
   */
  updateBudget(
    params: Types.ProductStockBudgetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.updateBudget',
      params,
      options,
    )
  }
  /** 失效商品券批次，历史发券仍有效。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781532.md
   */
  deactivate(
    params: Types.ProductStockDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStock> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.deactivate',
      params,
      options,
    )
  }
  /** 将品牌门店关联到指定单券批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781302.md
   */
  associateStores(
    params: Types.ProductStockStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.associateStores',
      params,
      options,
    )
  }
  /** 按批次分页查询已关联门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781546.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434665.md
   */
  listStores(
    params: Types.ProductStockStoreListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStorePage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.associatedStores',
      params,
      options,
    )
  }
  /** 解除指定单券批次与品牌门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781537.md
   */
  disassociateStores(
    params: Types.ProductStockStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.disassociateStores',
      params,
      options,
    )
  }
  /** 按批次预上传自定义券 Code。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781572.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434668.md
   */
  uploadCouponCodes(
    params: Types.ProductStockUploadCodesParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockCodeResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stocks.uploadCouponCodes',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerStockBundleAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.updateBudget = this.updateBudget.bind(this)
    this.associateStores = this.associateStores.bind(this)
    this.disassociateStores = this.disassociateStores.bind(this)
  }
  /** 添加多次优惠批次组，按优惠顺序批量建批。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280622.md
   */
  create(
    params: Types.ProductStockBundleCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.create',
      params,
      options,
    )
  }
  /** 批量修改同组所有轮次展示、通知或门店配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280633.md
   */
  update(
    params: Types.ProductStockBundleUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.update',
      params,
      options,
    )
  }
  /** 修改批次组总预算或首轮每日预算。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280642.md
   */
  updateBudget(
    params: Types.ProductStockBundleBudgetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.updateBudget',
      params,
      options,
    )
  }
  /** 批量关联门店到批次组内所有批次。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280620.md
   */
  associateStores(
    params: Types.ProductStockBundleStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.associateStores',
      params,
      options,
    )
  }
  /** 解除批次组内所有批次与门店的关联。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280629.md
   */
  disassociateStores(
    params: Types.ProductStockBundleStoresParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductStockStoreResult> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.productCoupons.stockBundles.disassociateStores',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerUserCouponAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.send = this.send.bind(this)
    this.confirm = this.confirm.bind(this)
    this.preSend = this.preSend.bind(this)
    this.use = this.use.bind(this)
    this.query = this.query.bind(this)
    this.list = this.list.bind(this)
    this.deactivate = this.deactivate.bind(this)
    this.return = this.return.bind(this)
  }
  /** 向用户发放单券，API_ASSIGN 需自定券码。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781605.md
   */
  send(
    params: Types.ProductUserSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.send',
      params,
      options,
    )
  }
  /** 按发券事件逐张确认商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781575.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435562.md
   */
  confirm(
    params: Types.ProductUserConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserConfirmed> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.confirm',
      params,
      options,
    )
  }
  /** 为单券领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016434365.md
   */
  preSend(
    params: Types.ProductUserPreSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPreSendToken> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.preSendCoupon',
      params,
      options,
    )
  }
  /** 按微信支付单或支付分服务单核销用户商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781608.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435636.md
   */
  use(
    params: Types.ProductUserUseParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.use',
      params,
      options,
    )
  }
  /** 查询用户的单券或多次优惠券详情。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781582.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435702.md
   */
  query(
    params: Types.ProductUserGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.get',
      params,
      options,
    )
  }
  /** 按品牌、状态或用户券组翻页查询用户商品券。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781590.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435703.md
   */
  list(
    params: Types.ProductUserListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPage> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.list',
      params,
      options,
    )
  }
  /** 失效用户持有的单券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781578.md
   */
  deactivate(
    params: Types.ProductUserDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserCoupon> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.deactivate',
      params,
      options,
    )
  }
  /** 退回用户已核销的商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015781599.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016435674.md
   */
  return(
    params: Types.ProductUserReturnParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserReturned> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.coupons.return',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerUserBundleAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.send = this.send.bind(this)
    this.preSend = this.preSend.bind(this)
    this.deactivate = this.deactivate.bind(this)
  }
  /** 向用户发放多次优惠券组，首次只发第一张。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280664.md
   */
  send(
    params: Types.ProductUserBundleSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.couponBundles.send',
      params,
      options,
    )
  }
  /** 为多次优惠领券组件获取预发券凭据。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280670.md
   */
  preSend(
    params: Types.ProductUserBundlePreSendParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserPreSendToken> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.preSendCouponBundle',
      params,
      options,
    )
  }
  /** 按用户券组 ID 失效整组商品券。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016280658.md
   */
  deactivate(
    params: Types.ProductUserBundleDeactivateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ProductUserBundle> {
    return this.#executor.request(
      'partner.marketing.partner.productCoupon.users.couponBundles.deactivate',
      params,
      options,
    )
  }
}
