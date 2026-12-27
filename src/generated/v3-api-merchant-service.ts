// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  ComplaintListParams,
  ComplaintList,
  ComplaintGetParams,
  Complaint,
  ComplaintHistoryParams,
  ComplaintHistory,
  ComplaintRespondParams,
  ComplaintCompleteParams,
  ComplaintUpdateRefundProgressParams,
  ComplaintRespondImmediateParams,
  ComplaintImmediateResponse,
  PartnerComplaintList,
  PartnerComplaint,
  ComplaintNotificationAddressParams,
  ComplaintNotificationAddress,
  ComplaintNotificationEmptyParams,
  ComplaintImageUploadParams,
  ComplaintImageUploaded,
  ComplaintImageDownloadParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ComplaintAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
    this.listHistory = this.listHistory.bind(this)
    this.reply = this.reply.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.replyImmediately = this.replyImmediately.bind(this)
  }
  /** 查询投诉单列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md
   */
  list(
    params: Types.ComplaintListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintList> {
    return this.#executor.request('merchantService.complaintsV2.list', params, options)
  }
  /** 查询投诉单详情。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533436.md
   */
  query(params: Types.ComplaintGetParams, options?: RequestOptions): APIPromise<Types.Complaint> {
    return this.#executor.request('merchantService.complaintsV2.get', params, options)
  }
  /** 查询投诉单协商历史。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012533439.md
   */
  listHistory(
    params: Types.ComplaintHistoryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintHistory> {
    return this.#executor.request(
      'merchantService.complaintsV2.negotiationHistorys',
      params,
      options,
    )
  }
  /** 回复投诉用户。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467254.md
   */
  reply(params: Types.ComplaintRespondParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('merchantService.complaintsV2.response', params, options)
  }
  /** 反馈投诉处理完成。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467255.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('merchantService.complaintsV2.complete', params, options)
  }
  /** 更新退款审批结果。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'merchantService.complaintsV2.updateRefundProgress',
      params,
      options,
    )
  }
  /** 回复需要即时服务的投诉单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md
   */
  replyImmediately(
    params: Types.ComplaintRespondImmediateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImmediateResponse> {
    return this.#executor.request(
      'merchantService.complaintsV2.responseImmediateService',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerComplaintAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.list = this.list.bind(this)
    this.query = this.query.bind(this)
    this.listHistory = this.listHistory.bind(this)
    this.reply = this.reply.bind(this)
    this.complete = this.complete.bind(this)
    this.updateRefundProgress = this.updateRefundProgress.bind(this)
    this.replyImmediately = this.replyImmediately.bind(this)
  }
  /** 查询投诉单列表。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691285.md
   */
  list(
    params: Types.ComplaintListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerComplaintList> {
    return this.#executor.request('partner.merchantService.complaintsV2.list', params, options)
  }
  /** 查询投诉单详情。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691648.md
   */
  query(
    params: Types.ComplaintGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.PartnerComplaint> {
    return this.#executor.request('partner.merchantService.complaintsV2.get', params, options)
  }
  /** 查询投诉单协商历史。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691802.md
   */
  listHistory(
    params: Types.ComplaintHistoryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintHistory> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.negotiationHistorys',
      params,
      options,
    )
  }
  /** 回复投诉用户。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467213.md
   */
  reply(params: Types.ComplaintRespondParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.merchantService.complaintsV2.response', params, options)
  }
  /** 反馈投诉处理完成。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467217.md
   */
  complete(params: Types.ComplaintCompleteParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('partner.merchantService.complaintsV2.complete', params, options)
  }
  /** 更新退款审批结果。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467218.md
   */
  updateRefundProgress(
    params: Types.ComplaintUpdateRefundProgressParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.updateRefundProgress',
      params,
      options,
    )
  }
  /** 回复需要即时服务的投诉单。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4017151726.md
   */
  replyImmediately(
    params: Types.ComplaintRespondImmediateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImmediateResponse> {
    return this.#executor.request(
      'partner.merchantService.complaintsV2.responseImmediateService',
      params,
      options,
    )
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class NotificationAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 创建投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458679.md
   */
  create(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.create', params, options)
  }
  /** 查询投诉通知回调地址。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459014.md
   */
  query(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.get', params, options)
  }
  /** 更新投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012459282.md
   */
  update(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request('merchantService.complaintNotifications.update', params, options)
  }
  /** 删除投诉通知回调地址。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012460452.md
   */
  delete(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request('merchantService.complaintNotifications.delete', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerNotificationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.update = this.update.bind(this)
    this.delete = this.delete.bind(this)
  }
  /** 创建投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012458106.md
   */
  create(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.create',
      params,
      options,
    )
  }
  /** 查询投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459065.md
   */
  query(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.get',
      params,
      options,
    )
  }
  /** 更新投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012459287.md
   */
  update(
    params: Types.ComplaintNotificationAddressParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintNotificationAddress> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.update',
      params,
      options,
    )
  }
  /** 删除投诉通知回调地址。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012460474.md
   */
  delete(
    params: Types.ComplaintNotificationEmptyParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    return this.#executor.request(
      'partner.merchantService.complaintNotifications.delete',
      params,
      options,
    )
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ImageAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467250.md
   */
  upload(
    params: Types.ComplaintImageUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImageUploaded> {
    return this.#executor.request('merchantService.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通商户，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012467251.md
   */
  download(
    params: Types.ComplaintImageDownloadParams,
    options?: RequestOptions,
  ): APIPromise<Buffer> {
    return this.#executor.request('merchantService.images.download', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerImageAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.upload = this.upload.bind(this)
    this.download = this.download.bind(this)
  }
  /** 上传投诉反馈图片。普通服务商、银行、支付机构、渠道商、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467222.md
   */
  upload(
    params: Types.ComplaintImageUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.ComplaintImageUploaded> {
    return this.#executor.request('partner.merchantService.images.upload', params, options)
  }
  /** 下载投诉图片凭证。普通服务商、银行、支付机构、渠道商、清算机构，可显式开启瞬时故障重试。
   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012467223.md
   */
  download(
    params: Types.ComplaintImageDownloadParams,
    options?: RequestOptions,
  ): APIPromise<Buffer> {
    return this.#executor.request('partner.merchantService.images.download', params, options)
  }
}
