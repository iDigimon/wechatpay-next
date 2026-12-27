// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  EcommerceExchangeBillParams,
  Bill,
  EcommerceOverseasRemainingParams,
  EcommerceOverseasRemaining,
  EcommerceOverseasCreateParams,
  EcommerceOverseasOrder,
  EcommerceOverseasGetParams,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerFundAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.applyBill = this.applyBill.bind(this)
    this.queryAvailableAmount = this.queryAvailableAmount.bind(this)
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
  }
  /** 申请资金出境购付汇账单。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476132.md
   */
  applyBill(
    params: Types.EcommerceExchangeBillParams,
    options?: RequestOptions,
  ): APIPromise<Types.Bill> {
    return this.#executor.request('partner.fundsToOversea.billDownloadUrl', params, options)
  }
  /** 按二级商户和微信支付订单号查询剩余可出境金额。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476109.md
   */
  queryAvailableAmount(
    params: Types.EcommerceOverseasRemainingParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasRemaining> {
    return this.#executor.request(
      'partner.fundsToOversea.transactions.availableAbroadAmounts',
      params,
      options,
    )
  }
  /** 申请资金出境，受理后用原商户出境单号查询结果。平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476113.md
   */
  create(
    params: Types.EcommerceOverseasCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasOrder> {
    return this.#executor.request('partner.fundsToOversea.orders.create', params, options)
  }
  /** 按原商户出境单号、二级商户和微信支付订单号查询出境结果。平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012476127.md
   */
  query(
    params: Types.EcommerceOverseasGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.EcommerceOverseasOrder> {
    return this.#executor.request('partner.fundsToOversea.orders.get', params, options)
  }
}
