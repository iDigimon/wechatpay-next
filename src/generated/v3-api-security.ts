// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  SecurityEchoParams,
  SecurityEcho,
  CertificateListParams,
  PlatformCertificates,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class PlatformAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.echo = this.echo.bind(this)
    this.listCertificates = this.listCertificates.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions): APIPromise<Types.SecurityEcho> {
    return this.#executor.request('security.echo', params, options)
  }
  /** 下载已加密的平台证书列表。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md
   */
  listCertificates(
    params: Types.CertificateListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PlatformCertificates> {
    return this.#executor.request('certificates.list', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerPlatformAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.echo = this.echo.bind(this)
    this.listCertificates = this.listCertificates.bind(this)
  }
  /** 签名验签与敏感字段加解密测试。普通服务商、平台商户、渠道商、银行、支付机构、清算机构，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015139289.md
   */
  echo(params: Types.SecurityEchoParams, options?: RequestOptions): APIPromise<Types.SecurityEcho> {
    return this.#executor.request('partner.security.echo', params, options)
  }
  /** 下载已加密的平台证书列表。普通服务商，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012715700.md
   */
  listCertificates(
    params: Types.CertificateListParams,
    options?: RequestOptions,
  ): APIPromise<Types.PlatformCertificates> {
    return this.#executor.request('partner.certificates.list', params, options)
  }
}
