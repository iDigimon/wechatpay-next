// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type {
  InvoiceDownloadOptions,
  InvoiceDownloadParams,
} from '../resources/invoice-download.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  InvoiceInviteUrlParams,
  InvoiceInviteUrl,
  InvoiceInvitedListParams,
  InvoiceInvitedPage,
  InvoiceMerchantStatusParams,
  InvoiceMerchantStatus,
  InvoiceTemplateCreateParams,
  InvoiceTemplate,
  InvoiceConfigureParams,
  InvoiceConfiguration,
  InvoiceTitleUrlParams,
  InvoiceTitleUrl,
  InvoiceTitleGetParams,
  InvoiceTitle,
  InvoiceIssueGeneralParams,
  InvoiceIssueRealEstateLeasingParams,
  InvoiceIssueRefinedOilParams,
  InvoiceIssuePassengerTransportParams,
  InvoiceReverseParams,
  InvoiceApplicationGetParams,
  InvoiceApplication,
  InvoiceInsertParams,
  InvoiceFilesGetParams,
  InvoiceFiles,
  InvoiceFileUploadParams,
  InvoiceFileUpload,
} from './models.js'
export type { RequestOptions, InvoiceDownloadParams, InvoiceDownloadOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerMerchantAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.createInviteUrl = this.createInviteUrl.bind(this)
    this.listInvites = this.listInvites.bind(this)
    this.queryStatus = this.queryStatus.bind(this)
    this.createTemplate = this.createTemplate.bind(this)
    this.setDevelopmentConfig = this.setDevelopmentConfig.bind(this)
  }
  /** 获取电子发票开通邀请链接。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941495.md
   */
  createInviteUrl(
    params: Types.InvoiceInviteUrlParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceInviteUrl> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl',
      params,
      options,
    )
  }
  /** 分页查询邀请开通结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941524.md
   */
  listInvites(
    params: Types.InvoiceInvitedListParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceInvitedPage> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoMerchant.listSpInviteMchInfo',
      params,
      options,
    )
  }
  /** 检查子商户开票功能状态。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792561.md
   */
  queryStatus(
    params: Types.InvoiceMerchantStatusParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceMerchantStatus> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.merchant.checkStatus',
      params,
      options,
    )
  }
  /** 创建电子发票卡券模板。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792562.md
   */
  createTemplate(
    params: Types.InvoiceTemplateCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTemplate> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.cardTemplate.create',
      params,
      options,
    )
  }
  /** 配置电子发票回调和账单入口。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792563.md
   */
  setDevelopmentConfig(
    params: Types.InvoiceConfigureParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceConfiguration> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.merchant.developmentConfig',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerTitleAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.createUrl = this.createUrl.bind(this)
    this.query = this.query.bind(this)
  }
  /** 获取用户抬头填写链接。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015770776.md
   */
  createUrl(
    params: Types.InvoiceTitleUrlParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTitleUrl> {
    return this.#executor.request('partner.newTaxControlFapiao.userTitle.titleUrl', params, options)
  }
  /** 查询用户填写的抬头。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015784260.md
   */
  query(
    params: Types.InvoiceTitleGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceTitle> {
    return this.#executor.request('partner.newTaxControlFapiao.userTitle.get', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerApplicationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.issueGeneral = this.issueGeneral.bind(this)
    this.issueRealEstateLeasing = this.issueRealEstateLeasing.bind(this)
    this.issueRefinedOil = this.issueRefinedOil.bind(this)
    this.issuePassengerTransport = this.issuePassengerTransport.bind(this)
    this.reverse = this.reverse.bind(this)
    this.query = this.query.bind(this)
    this.insertCards = this.insertCards.bind(this)
  }
  /** 开具通用行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792574.md
   */
  issueGeneral(
    params: Types.InvoiceIssueGeneralParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issueGeneral',
      params,
      options,
    )
  }
  /** 开具不动产租赁行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015941740.md
   */
  issueRealEstateLeasing(
    params: Types.InvoiceIssueRealEstateLeasingParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.realEstateLeasing',
      params,
      options,
    )
  }
  /** 开具成品油行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4016760559.md
   */
  issueRefinedOil(
    params: Types.InvoiceIssueRefinedOilParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issueRefinedOil',
      params,
      options,
    )
  }
  /** 开具旅客运输行业电子发票。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4025863376.md
   */
  issuePassengerTransport(
    params: Types.InvoiceIssuePassengerTransportParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.issuePassengerTransport',
      params,
      options,
    )
  }
  /** 申请冲红电子发票，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792575.md
   */
  reverse(params: Types.InvoiceReverseParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.reverse',
      params,
      options,
    )
  }
  /** 按申请单查询开票、冲红和插卡结果。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792567.md
   */
  query(
    params: Types.InvoiceApplicationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceApplication> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.get',
      params,
      options,
    )
  }
  /** 将自行开具的发票插入卡包，受理后按申请单回查。普通服务商，不自动重试。
   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792579.md
   */
  insertCards(params: Types.InvoiceInsertParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.insertCards',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerFileAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.query = this.query.bind(this)
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 获取电子发票文件下载信息。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792576.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792569.md
   */
  query(
    params: Types.InvoiceFilesGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceFiles> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get',
      params,
      options,
    )
  }
  /** 上传自行开具的 PDF 电子发票。普通服务商，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792580.md
   */
  upload(
    params: Types.InvoiceFileUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.InvoiceFileUpload> {
    return this.#executor.request(
      'partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile',
      params,
      options,
    )
  }

  /** 仅接受同一客户端最近验签的查询结果。下载时不使用普通 API 请求头，返回已核对 SM3 的文件。 */
  download(
    files: Types.InvoiceFiles,
    params: InvoiceDownloadParams,
    options?: InvoiceDownloadOptions,
  ): Promise<Buffer> {
    return this.#executor.invoiceDownloader.download(files, params, options)
  }
}
