// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  PartnerMediaUploadParams,
  PartnerMedia,
  InactiveVerificationCreateParams,
  InactiveVerificationCreated,
  InactiveVerificationGetParams,
  InactiveVerification,
  SubMerchantLimitationsParams,
  SubMerchantLimitations,
  LegacyViolationCallbackParams,
  LegacyViolationAddress,
  BankListParams,
  BankList,
  BankBranchListParams,
  BankBranchList,
  SubApplicationCreateParams,
  SubApplicationCreated,
  SubApplicationGetParams,
  SubApplication,
  SubSettlementModifyParams,
  SubSettlementModifyResponse,
  SubSettlementGetParams,
  SubSettlement,
  SubSettlementGetApplicationParams,
  SubSettlementApplication,
  EcommerceSubjectChangeCreateParams,
  EcommerceSubjectChangeCreated,
  EcommerceSubjectChangeRevokeParams,
  EcommerceSubjectChangeRevoked,
  EcommerceSubjectChangeGetParams,
  EcommerceSubjectChange,
  OpeningApplicationCreateParams,
  OpeningApplicationCreated,
  OpeningApplicationCancelParams,
  OpeningApplicationGetParams,
  OpeningApplication,
  OpeningConfirmationStateParams,
  OpeningConfirmationState,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMediaAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.upload = this.upload.bind(this)
    this.uploadVideo = this.uploadVideo.bind(this)
  }
  /** 上传图片或 PDF。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760490.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016276333.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760509.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012760432.md
   */
  upload(
    params: Types.PartnerMediaUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedia> {
    return this.#executor.request('partner.merchant.media.upload', params, options)
  }
  /** 上传视频。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761084.md
   */
  uploadVideo(
    params: Types.PartnerMediaUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerMedia> {
    return this.#executor.request('partner.merchant.media.videoUpload', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerRiskAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.startVerification = this.startVerification.bind(this)
    this.queryVerification = this.queryVerification.bind(this)
    this.queryLimitations = this.queryLimitations.bind(this)
    this.queryViolationNotification = this.queryViolationNotification.bind(this)
    this.deleteViolationNotification = this.deleteViolationNotification.bind(this)
  }
  /** 发起不活跃商户身份核实。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471357.md
   */
  startVerification(
    params: Types.InactiveVerificationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.InactiveVerificationCreated> {
    return this.#executor.request(
      'partner.compliance.inactiveMerchantIdentityVerification.merchants.create',
      params,
      options,
    )
  }
  /** 查询不活跃商户身份核实结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471359.md
   */
  queryVerification(
    params: Types.InactiveVerificationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InactiveVerification> {
    return this.#executor.request(
      'partner.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get',
      params,
      options,
    )
  }
  /** 查询子商户管控情况。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012803072.md
   */
  queryLimitations(
    params: Types.SubMerchantLimitationsParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubMerchantLimitations> {
    return this.#executor.request(
      'partner.mchOperationManage.merchantLimitations.get',
      params,
      options,
    )
  }
  /** 查询存量商户违规通知地址。普通服务商、渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471327.md
   */
  queryViolationNotification(
    params: Types.LegacyViolationCallbackParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyViolationAddress> {
    return this.#executor.request(
      'partner.merchantRiskManage.violationNotifications.get',
      params,
      options,
    )
  }
  /** 删除存量商户违规通知地址，删除后无法通过旧接口恢复。普通服务商、渠道商、银行、支付机构，不自动重试。
   * @deprecated 旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012471334.md
   */
  deleteViolationNotification(
    params: Types.LegacyViolationCallbackParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantRiskManage.violationNotifications.delete',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerBankAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.listPersonal = this.listPersonal.bind(this)
    this.listCorporate = this.listCorporate.bind(this)
    this.listBranches = this.listBranches.bind(this)
  }
  /** 查询对私银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697583.md
   */
  listPersonal(params: Types.BankListParams, options?: RequestOptions): APIPromise<Types.BankList> {
    return this.#executor.request(
      'partner.capital.capitalLhh.banks.personalBanking',
      params,
      options,
    )
  }
  /** 查询对公银行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697626.md
   */
  listCorporate(
    params: Types.BankListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BankList> {
    return this.#executor.request(
      'partner.capital.capitalLhh.banks.corporateBanking',
      params,
      options,
    )
  }
  /** 查询支行列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697673.md
   */
  listBranches(
    params: Types.BankBranchListParams,
    options?: RequestOptions,
  ): APIPromise<Types.BankBranchList> {
    return this.#executor.request('partner.capital.capitalLhh.banks.branches', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerApplicationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
  }
  /** 提交特约商户申请单。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012719997.md
   */
  create(
    params: Types.SubApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplicationCreated> {
    return this.#executor.request('partner.applyment4sub.applyment.create', params, options)
  }
  /** 按申请单号查询特约商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697052.md
   */
  query(
    params: Extract<Types.SubApplicationGetParams, { applyment_id: string | number }>,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  /** 按业务申请编号查询特约商户申请状态。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697168.md
   */
  query(
    params: Extract<Types.SubApplicationGetParams, { business_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  /** 按申请单号查询特约商户申请状态或按业务申请编号查询特约商户申请状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697052.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697168.md
   */
  query(
    params: Types.SubApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication>
  query(
    params: Types.SubApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubApplication> {
    return this.#executor.request('partner.applyment4sub.applyment.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerSettlementAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.update = this.update.bind(this)
    this.query = this.query.bind(this)
    this.queryApplication = this.queryApplication.bind(this)
  }
  /** 修改结算账户。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761102.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761138.md
   */
  update(
    params: Types.SubSettlementModifyParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlementModifyResponse> {
    return this.#executor.request(
      'partner.apply4sub.subMerchants.modifySettlement',
      params,
      options,
    )
  }
  /** 查询结算账户。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761113.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761142.md
   */
  query(
    params: Types.SubSettlementGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlement> {
    return this.#executor.request('partner.apply4sub.subMerchants.settlement.get', params, options)
  }
  /** 查询结算账户修改申请状态。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761120.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012761169.md
   */
  queryApplication(
    params: Types.SubSettlementGetApplicationParams,
    options?: RequestOptions,
  ): APIPromise<Types.SubSettlementApplication> {
    return this.#executor.request('partner.apply4sub.subMerchants.application.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerSubjectChangeAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.revoke = this.revoke.bind(this)
    this.query = this.query.bind(this)
  }
  /** 提交商户主体资料变更申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090649.md
   */
  create(
    params: Types.EcommerceSubjectChangeCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChangeCreated> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.create',
      params,
      options,
    )
  }
  /** 撤销编辑中、审核中或已驳回的主体变更申请，检查 result 确认是否成功。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090672.md
   */
  revoke(
    params: Types.EcommerceSubjectChangeRevokeParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChangeRevoked> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.revoke',
      params,
      options,
    )
  }
  /** 按商户号和业务申请编号查询主体变更申请。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090667.md
   */
  query(
    params: Extract<Types.EcommerceSubjectChangeGetParams, { merchant_code: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  /** 按微信支付申请单号查询主体变更申请。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090655.md
   */
  query(
    params: Extract<Types.EcommerceSubjectChangeGetParams, { apply_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  /** 按商户号和业务申请编号查询主体变更申请或按微信支付申请单号查询主体变更申请。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090667.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4014090655.md
   */
  query(
    params: Types.EcommerceSubjectChangeGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange>
  query(
    params: Types.EcommerceSubjectChangeGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceSubjectChange> {
    return this.#executor.request(
      'partner.mchAlterApply.mchSubjectAlterApplyment.get',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerAccountIntentAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.query = this.query.bind(this)
    this.queryAuthorization = this.queryAuthorization.bind(this)
  }
  /** 提交商户开户意愿确认申请，机构调用须指定渠道商户号。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012722388.md
   */
  create(
    params: Types.OpeningApplicationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningApplicationCreated> {
    return this.#executor.request('partner.apply4subject.applyment.create', params, options)
  }
  /** 按业务申请编号或微信支付申请单号撤销开户意愿申请，结果不明时先查单。渠道商、银行、支付机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697627.md
   */
  cancel(params: Types.OpeningApplicationCancelParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.apply4subject.applyment.cancel', params, options)
  }
  /** 查询开户意愿申请单审核结果，审核通过后仍须核实授权。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012697715.md
   */
  query(
    params: Types.OpeningApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningApplication> {
    return this.#executor.request('partner.apply4subject.applyment.get', params, options)
  }
  /** 获取特约商户开户意愿确认授权状态。渠道商、银行、支付机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467549.md
   */
  queryAuthorization(
    params: Types.OpeningConfirmationStateParams,
    options?: RequestOptions,
  ): APIPromise<Types.OpeningConfirmationState> {
    return this.#executor.request(
      'partner.apply4subject.applyment.merchants.state',
      params,
      options,
    )
  }
}
