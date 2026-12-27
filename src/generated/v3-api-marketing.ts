// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  BusinessCircleNotifyPointsParams,
  BusinessCircleGetAuthorizationParams,
  BusinessCircleAuthorization,
  BusinessCircleGetPointsStatusParams,
  BusinessCirclePointsStatus,
  BusinessCircleSyncParkingParams,
  SmartGuideListParams,
  SmartGuidePage,
  SmartGuideCreateParams,
  SmartGuideCreated,
  SmartGuideUpdateParams,
  SmartGuideAssignParams,
  PartnerBusinessCircleNotifyPointsParams,
  PartnerBusinessCircleGetAuthorizationParams,
  PartnerBusinessCircleGetPointsStatusParams,
  PartnerBusinessCircleSyncParkingParams,
  PartnerSmartGuideListParams,
  PartnerSmartGuideCreateParams,
  PartnerSmartGuideUpdateParams,
  PartnerSmartGuideAssignParams,
  MarketingPartnershipBuildParams,
  MarketingPartnership,
  MarketingPartnershipListParams,
  MarketingPartnershipPage,
  MemberCardRightsParams,
  PartnerMemberCardRightsParams,
  GoldPlanChangeParams,
  GoldPlanMerchant,
  GoldPlanReceiptParams,
  GoldPlanFilterParams,
  GoldPlanOpenAdsParams,
  GoldPlanCloseAdsParams,
  DeliveryPlanCreateParams,
  DeliveryPlanResult,
  DeliveryPlanListParams,
  DeliveryPlanPage,
  DeliveryPlanUpdateParams,
  DeliveryPlanTerminateParams,
  DeliveryPlanCallbackParams,
  DeliveryPlanCallback,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class BusinessCircleAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.notifyPoints = this.notifyPoints.bind(this)
    this.queryAuthorization = this.queryAuthorization.bind(this)
    this.queryPointsStatus = this.queryPointsStatus.bind(this)
    this.syncParking = this.syncParking.bind(this)
  }
  /** 同步商圈会员积分结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534698.md
   */
  notifyPoints(
    params: Types.BusinessCircleNotifyPointsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('businessCircle.points.notify', params, options)
  }
  /** 查询商圈会员积分服务授权状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534848.md
   */
  queryAuthorization(
    params: Types.BusinessCircleGetAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCircleAuthorization> {
    return this.#executor.request('businessCircle.userAuthorizations', params, options)
  }
  /** 查询商圈会员当日待积分状态。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012534994.md
   */
  queryPointsStatus(
    params: Types.BusinessCircleGetPointsStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCirclePointsStatus> {
    return this.#executor.request('businessCircle.users.points.commitStatus', params, options)
  }
  /** 同步商圈会员车辆进出场状态。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535502.md
   */
  syncParking(
    params: Types.BusinessCircleSyncParkingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('businessCircle.parkings', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class GuideAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.list = this.list.bind(this)
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.assign = this.assign.bind(this)
  }
  /** 查询门店服务人员并解密姓名、手机号码。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535123.md
   */
  list(
    params: Types.SmartGuideListParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuidePage> {
    return this.#executor.request('smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535138.md
   */
  create(
    params: Types.SmartGuideCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuideCreated> {
    return this.#executor.request('smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535160.md
   */
  update(params: Types.SmartGuideUpdateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012535161.md
   */
  assign(params: Types.SmartGuideAssignParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('smartGuide.guides.assign', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerBusinessCircleAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.notifyPoints = this.notifyPoints.bind(this)
    this.queryAuthorization = this.queryAuthorization.bind(this)
    this.queryPointsStatus = this.queryPointsStatus.bind(this)
    this.syncParking = this.syncParking.bind(this)
  }
  /** 同步商圈会员积分结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474133.md
   */
  notifyPoints(
    params: Types.PartnerBusinessCircleNotifyPointsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.businessCircle.points.notify', params, options)
  }
  /** 查询商圈会员积分服务授权状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474135.md
   */
  queryAuthorization(
    params: Types.PartnerBusinessCircleGetAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCircleAuthorization> {
    return this.#executor.request('partner.businessCircle.userAuthorizations', params, options)
  }
  /** 查询商圈会员当日待积分状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474129.md
   */
  queryPointsStatus(
    params: Types.PartnerBusinessCircleGetPointsStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.BusinessCirclePointsStatus> {
    return this.#executor.request(
      'partner.businessCircle.users.points.commitStatus',
      params,
      options,
    )
  }
  /** 同步商圈会员车辆进出场状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474127.md
   */
  syncParking(
    params: Types.PartnerBusinessCircleSyncParkingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('partner.businessCircle.parkings', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerGuideAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.list = this.list.bind(this)
    this.create = this.create.bind(this)
    this.update = this.update.bind(this)
    this.assign = this.assign.bind(this)
  }
  /** 查询门店服务人员并解密姓名、手机号码。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688558.md
   */
  list(
    params: Types.PartnerSmartGuideListParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuidePage> {
    return this.#executor.request('partner.smartGuide.guides.list', params, options)
  }
  /** 注册企业微信服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688564.md
   */
  create(
    params: Types.PartnerSmartGuideCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SmartGuideCreated> {
    return this.#executor.request('partner.smartGuide.guides.create', params, options)
  }
  /** 更新服务人员资料，至少指定一个修改字段。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012688570.md
   */
  update(params: Types.PartnerSmartGuideUpdateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.smartGuide.guides.update', params, options)
  }
  /** 顾客下单后、支付完成前分配服务人员。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012474145.md
   */
  assign(params: Types.PartnerSmartGuideAssignParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.smartGuide.guides.assign', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class PartnershipAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380498.md
   */
  create(
    params: Types.MarketingPartnershipBuildParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnership> {
    return this.#executor.request('marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012380536.md
   */
  list(
    params: Types.MarketingPartnershipListParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnershipPage> {
    return this.#executor.request('marketing.partnerships.list', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerPartnershipAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
  }
  /** 建立营销合作关系，使用唯一的 Idempotency-Key。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381469.md
   */
  create(
    params: Types.MarketingPartnershipBuildParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnership> {
    return this.#executor.request('partner.marketing.partnerships.build', params, options)
  }
  /** 按批次及合作方查询营销合作关系。普通服务商、渠道商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012381479.md
   */
  list(
    params: Types.MarketingPartnershipListParams,
    options?: RequestOptions,
  ): APIPromise<Types.MarketingPartnershipPage> {
    return this.#executor.request('partner.marketing.partnerships.list', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class MembershipAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.updateRights = this.updateRights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551213.md
   */
  updateRights(params: Types.MemberCardRightsParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('marketing.memberCardOpen.cards.codes.rights', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMembershipAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.updateRights = this.updateRights.bind(this)
  }
  /** 更新微信会员卡积分、专享价、发票或专属咨询信息。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012729622.md
   */
  updateRights(
    params: Types.PartnerMemberCardRightsParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.marketing.memberCardOpen.cards.codes.rights',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerGoldPlanAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.setStatus = this.setStatus.bind(this)
    this.setCustomPageStatus = this.setCustomPageStatus.bind(this)
    this.setAdvertisingIndustryFilter = this.setAdvertisingIndustryFilter.bind(this)
    this.enableAds = this.enableAds.bind(this)
    this.disableAds = this.disableAds.bind(this)
  }
  /** 按支付场景开通或关闭点金计划，默认 JSAPI。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473796.md
   */
  setStatus(
    params: Types.GoldPlanChangeParams,
    options?: RequestOptions,
  ): APIPromise<Types.GoldPlanMerchant> {
    return this.#executor.request(
      'partner.goldPlan.merchants.changeGoldPlanStatus',
      params,
      options,
    )
  }
  /** 开通或关闭商家自定义小票。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473788.md
   */
  setCustomPageStatus(
    params: Types.GoldPlanReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.GoldPlanMerchant> {
    return this.#executor.request(
      'partner.goldPlan.merchants.changeCustomPageStatus',
      params,
      options,
    )
  }
  /** 覆盖特约商户的同业过滤标签，最多三项。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473784.md
   */
  setAdvertisingIndustryFilter(
    params: Types.GoldPlanFilterParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.goldPlan.merchants.setAdvertisingIndustryFilter',
      params,
      options,
    )
  }
  /** 开通广告展示，可同时覆盖同业过滤标签。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473794.md
   */
  enableAds(params: Types.GoldPlanOpenAdsParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.goldPlan.merchants.openAdvertisingShow', params, options)
  }
  /** 关闭点金计划广告展示。普通服务商、渠道商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012473781.md
   */
  disableAds(params: Types.GoldPlanCloseAdsParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.goldPlan.merchants.closeAdvertisingShow',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerDeliveryPlanAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.list = this.list.bind(this)
    this.update = this.update.bind(this)
    this.terminate = this.terminate.bind(this)
    this.setNotifyUrl = this.setNotifyUrl.bind(this)
  }
  /** 按品牌创建单券或多次优惠投放计划。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184554.md
   */
  create(
    params: Types.DeliveryPlanCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanResult> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.create',
      params,
      options,
    )
  }
  /** 按品牌、计划和审核状态分页查询投放计划。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184563.md
   */
  list(
    params: Types.DeliveryPlanListParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanPage> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.deliveryPlans',
      params,
      options,
    )
  }
  /** 部分更新投放计划，修改名称需重新审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184594.md
   */
  update(
    params: Types.DeliveryPlanUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanResult> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.update',
      params,
      options,
    )
  }
  /** 终止投放计划，仅对路径签名，无请求正文。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184572.md
   */
  terminate(params: Types.DeliveryPlanTerminateParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.deliveryPlans.terminate',
      params,
      options,
    )
  }
  /** 配置投放计划通知地址，路径中的服务商号取自签名配置。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016184598.md
   */
  setNotifyUrl(
    params: Types.DeliveryPlanCallbackParams,
    options?: RequestOptions,
  ): APIPromise<Types.DeliveryPlanCallback> {
    return this.#executor.request(
      'partner.marketing.partner.deliveryPlan.notifyUrl',
      params,
      options,
    )
  }
}
