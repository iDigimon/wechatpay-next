// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  LegacyCancellationCreateParams,
  LegacyCancellationApplication,
  LegacyCancellationGetParams,
  LegacyCancellationUploadParams,
  LegacyCancellationImage,
  LegacyCancellationWithdrawalCreateParams,
  LegacyCancellationWithdrawalCreated,
  LegacyCancellationWithdrawalGetParams,
  LegacyCancellationWithdrawal,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerCancellationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.upload = this.upload.bind(this)
  }
  /** 旧流程提交二级商户注销申请，新增接入优先使用一体化注销提现。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476217.md
   */
  create(
    params: Types.LegacyCancellationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationApplication> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.create',
      params,
      options,
    )
  }
  /** 按原商户注销申请单号查旧流程进度，仅普通服务商。普通服务商，可显式开启瞬时故障重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476223.md
   */
  query(
    params: Types.LegacyCancellationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationApplication> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.get',
      params,
      options,
    )
  }
  /** 上传旧版注销申请书图片，签名仅覆盖 file_name 和 file_digest。普通服务商、平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012691710.md
   */
  upload(
    params: Types.LegacyCancellationUploadParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationImage> {
    return this.#executor.request(
      'partner.ecommerce.account.cancelApplications.media',
      params,
      options,
    )
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerWithdrawalAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
  }
  /** 旧流程为已注销二级商户提交余额提现申请，结果不明时先查原单。平台商户，不自动重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012488950.md
   */
  create(
    params: Types.LegacyCancellationWithdrawalCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawalCreated> {
    return this.#executor.request('partner.mchOperate.risk.withdrawlApply.create', params, options)
  }
  /** 按商户提现申请单号查询旧流程出款状态与银行退票。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476164.md
   */
  query(
    params: Extract<Types.LegacyCancellationWithdrawalGetParams, { out_request_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  /** 按微信支付提现申请单号查询旧流程出款状态与银行退票。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012778400.md
   */
  query(
    params: Extract<Types.LegacyCancellationWithdrawalGetParams, { applyment_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  /** 按商户提现申请单号查询旧流程出款状态与银行退票或按微信支付提现申请单号查询旧流程出款状态与银行退票。平台商户，可显式开启瞬时故障重试。
   * @deprecated 注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476164.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012778400.md
   */
  query(
    params: Types.LegacyCancellationWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal>
  query(
    params: Types.LegacyCancellationWithdrawalGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyCancellationWithdrawal> {
    return this.#executor.request('partner.mchOperate.risk.withdrawlApply.get', params, options)
  }
}
