// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  BrandApplicationCreateParams,
  BrandApplicationReceipt,
  BrandApplicationGetParams,
  BrandApplication,
  BrandApplicationCancelParams,
  BrandAuthorityParams,
  BrandAuthority,
  BrandCardCreateParams,
  BrandCardPreview,
  BrandCardPublishParams,
  BrandCardPublication,
  BrandCardLookupParams,
  BrandCardCancellation,
  BrandCardConfiguration,
  BrandCardLinkCreateParams,
  BrandCardLinkCreated,
  BrandCardLinkUnbindParams,
  BrandCardLinkUnbound,
  BrandCardLinkGetParams,
  BrandCardLinkCanceled,
  BrandCardLinkListParams,
  BrandCardLinkPage,
  BrandCardLink,
  BrandStoreCreateParams,
  BrandStore,
  BrandStoreParams,
  BrandStoreListParams,
  BrandStorePage,
  BrandStoreUpdateParams,
  BrandStoreState,
  BrandSharingCreateParams,
  BrandSharingCreated,
  BrandSharingGetParams,
  BrandSharingOrder,
  BrandSharingReturnCreateParams,
  BrandSharingReturn,
  BrandSharingReturnGetParams,
  BrandSharingUnfreezeParams,
  BrandSharingUnfrozen,
  BrandSharingRemainingParams,
  BrandSharingRemaining,
  BrandSharingRatioParams,
  BrandSharingRatio,
  BrandSharingReceiverAddParams,
  BrandSharingReceiver,
  BrandSharingReceiverDeleteParams,
  BrandMemberCardCreateParams,
  BrandMemberCard,
  BrandMemberCardListParams,
  BrandMemberCardPage,
  BrandMemberCardParams,
  BrandMemberCardUpdateParams,
  BrandMemberUserCardParams,
  BrandMemberUserCard,
  BrandMemberUserCardListParams,
  BrandMemberUserCardPage,
  BrandMemberUserCardUpdateParams,
  BrandMemberUserCardInvalidateParams,
  BrandMemberPreAuthTokenParams,
  BrandMemberPreAuthToken,
  BrandMemberUserCardImportParams,
  BrandMemberUserCardConfirmParams,
  BrandMemberFeedCreateParams,
  BrandMemberFeed,
  BrandMemberDiscountActivityCreateParams,
  BrandMemberDiscountActivity,
  BrandMemberExchangeConfirmParams,
  BrandMemberExchange,
  BrandMemberPointsSyncParams,
  BrandMemberPoints,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerApplicationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.cancel = this.cancel.bind(this)
    this.queryAuthorities = this.queryAuthorities.bind(this)
  }
  /** 提交品牌入驻资料，管理员姓名和证件号由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016249989.md
   */
  create(
    params: Types.BrandApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplicationReceipt> {
    return this.#executor.request('partner.brand.applyments.create', params, options)
  }
  /** 按业务申请编号查询品牌入驻状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257694.md
   */
  query(
    params: Extract<Types.BrandApplicationGetParams, { business_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  /** 按微信支付申请单号查询品牌入驻状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257685.md
   */
  query(
    params: Extract<Types.BrandApplicationGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  /** 按业务申请编号查询品牌入驻状态或按微信支付申请单号查询品牌入驻状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257694.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257685.md
   */
  query(
    params: Types.BrandApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication>
  query(
    params: Types.BrandApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplication> {
    return this.#executor.request('partner.brand.applyments.get', params, options)
  }
  /** 撤销品牌入驻申请，提交前先核实状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016257700.md
   */
  cancel(
    params: Types.BrandApplicationCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandApplicationReceipt> {
    return this.#executor.request('partner.brand.applyments.cancelApplyment', params, options)
  }
  /** 查询品牌当前生效的产品权限。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017410365.md
   */
  queryAuthorities(
    params: Types.BrandAuthorityParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandAuthority> {
    return this.#executor.request(
      'partner.brandBasic.partner.brands.productAuthorities.get',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCardAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.publish = this.publish.bind(this)
    this.cancel = this.cancel.bind(this)
    this.query = this.query.bind(this)
    this.previewUrl = this.previewUrl.bind(this)
    this.createLink = this.createLink.bind(this)
    this.unbindLink = this.unbindLink.bind(this)
    this.cancelLink = this.cancelLink.bind(this)
    this.listLinks = this.listLinks.bind(this)
    this.queryLink = this.queryLink.bind(this)
  }
  /** 提交商家名片全量配置并获取预览链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016468440.md
   */
  create(
    params: Types.BrandCardCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPreview> {
    return this.#executor.request('partner.brand.card.cardConfigs.create', params, options)
  }
  /** 申请立即或定时发布商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475176.md
   */
  publish(
    params: Types.BrandCardPublishParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPublication> {
    return this.#executor.request('partner.brand.card.cardConfigs.publish', params, options)
  }
  /** 撤销尚未发布的商家名片配置申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475172.md
   */
  cancel(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardCancellation> {
    return this.#executor.request('partner.brand.card.cardConfigs.cancelApplyment', params, options)
  }
  /** 查询商家名片配置申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016475174.md
   */
  query(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardConfiguration> {
    return this.#executor.request('partner.brand.card.cardConfigs.get', params, options)
  }
  /** 发布前重新获取商家名片预览二维码链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016641998.md
   */
  previewUrl(
    params: Types.BrandCardLookupParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardPreview> {
    return this.#executor.request('partner.brand.card.cardConfigs.previewUrl', params, options)
  }
  /** 申请按交易场景连接商家名片。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016333302.md
   */
  createLink(
    params: Types.BrandCardLinkCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkCreated> {
    return this.#executor.request('partner.brand.card.cardLinks.create', params, options)
  }
  /** 解除已生效的交易连接名片规则。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366804.md
   */
  unbindLink(
    params: Types.BrandCardLinkUnbindParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkUnbound> {
    return this.#executor.request('partner.brand.card.cardLinks.unbindCardLink', params, options)
  }
  /** 撤销交易连接名片规则申请。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366797.md
   */
  cancelLink(
    params: Types.BrandCardLinkGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkCanceled> {
    return this.#executor.request('partner.brand.card.cardLinks.cancelApplyment', params, options)
  }
  /** 分页查询已生效的交易连接名片规则。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366785.md
   */
  listLinks(
    params: Types.BrandCardLinkListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLinkPage> {
    return this.#executor.request('partner.brand.card.cardLinks.list', params, options)
  }
  /** 按业务编号查询交易连接名片规则申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016366816.md
   */
  queryLink(
    params: Types.BrandCardLinkGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandCardLink> {
    return this.#executor.request('partner.brand.card.cardLinks.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerStoreAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.list = this.list.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
    this.close = this.close.bind(this)
    this.resume = this.resume.bind(this)
  }
  /** 创建品牌门店并提交资料审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783183.md
   */
  create(
    params: Types.BrandStoreCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.create', params, options)
  }
  /** 查询品牌门店及审核结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783153.md
   */
  query(params: Types.BrandStoreParams, options?: RequestOptions): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.get', params, options)
  }
  /** 按品牌及营业状态分页查询门店。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756674.md
   */
  list(
    params: Types.BrandStoreListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStorePage> {
    return this.#executor.request('partner.brand.partner.store.brandStores.list', params, options)
  }
  /** 部分更新品牌门店资料，修改资料可能触发审核。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783158.md
   */
  update(
    params: Types.BrandStoreUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStore> {
    return this.#executor.request('partner.brand.partner.store.brandStores.update', params, options)
  }
  /** 永久删除品牌门店，删除后无法恢复。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015783113.md
   */
  delete(params: Types.BrandStoreParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.brand.partner.store.brandStores.delete', params, options)
  }
  /** 暂停品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756671.md
   */
  close(
    params: Types.BrandStoreParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStoreState> {
    return this.#executor.request('partner.brand.partner.store.brandStores.close', params, options)
  }
  /** 恢复品牌门店营业。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016756672.md
   */
  resume(
    params: Types.BrandStoreParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandStoreState> {
    return this.#executor.request('partner.brand.partner.store.brandStores.resume', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerProfitSharingAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.createReturn = this.createReturn.bind(this)
    this.queryReturn = this.queryReturn.bind(this)
    this.unfreeze = this.unfreeze.bind(this)
    this.queryRemainingAmount = this.queryRemainingAmount.bind(this)
    this.queryConfig = this.queryConfig.bind(this)
    this.addReceiver = this.addReceiver.bind(this)
    this.deleteReceiver = this.deleteReceiver.bind(this)
  }
  /** 申请品牌连锁分账，接收方姓名由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012692975.md
   */
  create(
    params: Types.BrandSharingCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingCreated> {
    return this.#executor.request('partner.brand.profitSharing.orders.create', params, options)
  }
  /** 按收款商户、微信订单号与商户分账单号查询品牌分账或解冻。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467002.md
   */
  query(
    params: Types.BrandSharingGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingOrder> {
    return this.#executor.request('partner.brand.profitSharing.orders.get', params, options)
  }
  /** 向商户号接收方申请品牌分账回退。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467097.md
   */
  createReturn(
    params: Types.BrandSharingReturnCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReturn> {
    return this.#executor.request(
      'partner.brand.profitSharing.returnOrders.create',
      params,
      options,
    )
  }
  /** 按原分账单号与商户回退单号查询品牌回退。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467011.md
   */
  queryReturn(
    params: Types.BrandSharingReturnGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReturn> {
    return this.#executor.request('partner.brand.profitSharing.returnOrders.get', params, options)
  }
  /** 按新的商户分账单号解冻剩余资金。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467016.md
   */
  unfreeze(
    params: Types.BrandSharingUnfreezeParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingUnfrozen> {
    return this.#executor.request('partner.brand.profitSharing.finishOrder', params, options)
  }
  /** 查询品牌订单剩余可分金额，单位分。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467021.md
   */
  queryRemainingAmount(
    params: Types.BrandSharingRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingRemaining> {
    return this.#executor.request('partner.brand.profitSharing.orders.amounts', params, options)
  }
  /** 查询品牌最大分账比例，单位万分之一。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467022.md
   */
  queryConfig(
    params: Types.BrandSharingRatioParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingRatio> {
    return this.#executor.request('partner.brand.profitSharing.brandConfigs', params, options)
  }
  /** 按品牌添加接收方，名称由 SDK 加密。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467100.md
   */
  addReceiver(
    params: Types.BrandSharingReceiverAddParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReceiver> {
    return this.#executor.request('partner.brand.profitSharing.receivers.add', params, options)
  }
  /** 从品牌主接收方列表移除接收方。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467103.md
   */
  deleteReceiver(
    params: Types.BrandSharingReceiverDeleteParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandSharingReceiver> {
    return this.#executor.request('partner.brand.profitSharing.receivers.delete', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMembershipAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.createCard = this.createCard.bind(this)
    this.listCards = this.listCards.bind(this)
    this.queryCard = this.queryCard.bind(this)
    this.updateCard = this.updateCard.bind(this)
    this.invalidateCard = this.invalidateCard.bind(this)
    this.queryUserCard = this.queryUserCard.bind(this)
    this.listUserCards = this.listUserCards.bind(this)
    this.updateUserCard = this.updateUserCard.bind(this)
    this.invalidateUserCard = this.invalidateUserCard.bind(this)
    this.createPreAuthToken = this.createPreAuthToken.bind(this)
    this.importByOpenid = this.importByOpenid.bind(this)
    this.confirm = this.confirm.bind(this)
    this.syncActivity = this.syncActivity.bind(this)
    this.createDiscount = this.createDiscount.bind(this)
    this.confirmExchange = this.confirmExchange.bind(this)
    this.syncPoints = this.syncPoints.bind(this)
  }
  /** 创建普通会员卡模板，主动入会须提供权益、通知地址与协议。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336970.md
   */
  createCard(
    params: Types.BrandMemberCardCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.create', params, options)
  }
  /** 按品牌查询会员卡模板列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336976.md
   */
  listCards(
    params: Types.BrandMemberCardListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCardPage> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.list', params, options)
  }
  /** 查询会员卡模板信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336974.md
   */
  queryCard(
    params: Types.BrandMemberCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.get', params, options)
  }
  /** 修改会员卡模板信息，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336977.md
   */
  updateCard(
    params: Types.BrandMemberCardUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request('partner.brand.partner.cardMember.cards.update', params, options)
  }
  /** 作废会员卡模板，停止投放。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336972.md
   */
  invalidateCard(
    params: Types.BrandMemberCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.cards.invalidate',
      params,
      options,
    )
  }
  /** 查询用户会员卡，自动解密开卡信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336980.md
   */
  queryUserCard(
    params: Types.BrandMemberUserCardParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request('partner.brand.partner.cardMember.userCards.get', params, options)
  }
  /** 查询用户在品牌下的会员卡。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336984.md
   */
  listUserCards(
    params: Types.BrandMemberUserCardListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCardPage> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.list',
      params,
      options,
    )
  }
  /** 修改已激活的用户会员卡，仅提交变更项。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336985.md
   */
  updateUserCard(
    params: Types.BrandMemberUserCardUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.update',
      params,
      options,
    )
  }
  /** 取得用户同意后作废用户会员卡，操作不可逆。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336983.md
   */
  invalidateUserCard(
    params: Types.BrandMemberUserCardInvalidateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.invalidate',
      params,
      options,
    )
  }
  /** 创建一小时有效的入会组件预授权凭证。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336986.md
   */
  createPreAuthToken(
    params: Types.BrandMemberPreAuthTokenParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberPreAuthToken> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.preAuthTokens.create',
      params,
      options,
    )
  }
  /** 按 OpenID 导入存量会员卡，需提供唯一会员卡号。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336981.md
   */
  importByOpenid(
    params: Types.BrandMemberUserCardImportParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.importByOpenid',
      params,
      options,
    )
  }
  /** 同步入会组件或商家名片的开卡结果。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336979.md
   */
  confirm(
    params: Types.BrandMemberUserCardConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberUserCard> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userCards.confirm',
      params,
      options,
    )
  }
  /** 同步非微信支付渠道的会员动态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015336987.md
   */
  syncActivity(
    params: Types.BrandMemberFeedCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberFeed> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userFeeds.create',
      params,
      options,
    )
  }
  /** 创建会员优惠活动，须继续核对活动状态和审核状态。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4046372594.md
   */
  createDiscount(
    params: Types.BrandMemberDiscountActivityCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberDiscountActivity> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.memberDiscountActivities.create',
      params,
      options,
    )
  }
  /** 同步积分兑券决策，按平台返回的最终结果处理积分。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897268.md
   */
  confirmExchange(
    params: Types.BrandMemberExchangeConfirmParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberExchange> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userPoints.exchangeCoupon.confirm',
      params,
      options,
    )
  }
  /** 同步会员积分余额。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015897280.md
   */
  syncPoints(
    params: Types.BrandMemberPointsSyncParams,
    options?: RequestOptions,
  ): APIPromise<Types.BrandMemberPoints> {
    return this.#executor.request(
      'partner.brand.partner.cardMember.userPoints.sync',
      params,
      options,
    )
  }
}
