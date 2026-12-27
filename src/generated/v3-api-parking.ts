// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type PartnerClient } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  ParkingReminderCreateParams,
  ParkingReminderCreated,
  ParkingReminderGetParams,
  ParkingReminderDetail,
  ParkingReminderListParams,
  ParkingReminderPage,
  ParkingReminderWithdrawParams,
  ParkingReminderAccepted,
  ParkingReminderEntryParams,
  ParkingReminderEntered,
  ParkingReminderExitParams,
  ParkingReminderPaymentParams,
  ParkingReminderExtPaymentParams,
  ParkingReminderLotGetParams,
  ParkingReminderLotDetail,
  ParkingReminderFeeParams,
  ParkingReminderFee,
} from './models.js'
export type { RequestOptions }
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerApplicationAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.list = this.list.bind(this)
    this.withdraw = this.withdraw.bind(this)
  }
  /** 提交停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557780.md
   */
  create(
    params: Types.ParkingReminderCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderCreated> {
    return this.#executor.request('partner.parking.reminders.application.create', params, options)
  }
  /** 按审核单号和商户停车场编号查询申请。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557794.md
   */
  query(
    params: Types.ParkingReminderGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderDetail> {
    return this.#executor.request('partner.parking.reminders.application.query', params, options)
  }
  /** 按商户停车场编号查询进件记录。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557811.md
   */
  list(
    params: Types.ParkingReminderListParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderPage> {
    return this.#executor.request('partner.parking.reminders.applications.list', params, options)
  }
  /** 撤回停车场进件申请。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557799.md
   */
  withdraw(
    params: Types.ParkingReminderWithdrawParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.application.withdraw', params, options)
  }
}
/** 绑定已有的合作伙伴客户端，复用其身份、传输和授权。 */
export class PartnerReminderAPI {
  readonly #executor: ClientPort
  constructor(client: PartnerClient) {
    this.#executor = bindClient(client, 'partner')
    this.entry = this.entry.bind(this)
    this.exit = this.exit.bind(this)
    this.payment = this.payment.bind(this)
    this.extPayment = this.extPayment.bind(this)
    this.queryParkingLot = this.queryParkingLot.bind(this)
    this.queryFee = this.queryFee.bind(this)
  }
  /** 同步车辆入场并获取微信停车单号。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557757.md
   */
  entry(
    params: Types.ParkingReminderEntryParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderEntered> {
    return this.#executor.request('partner.parking.reminders.entry', params, options)
  }
  /** 同步车辆离场，可一并同步微信支付结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557725.md
   */
  exit(
    params: Types.ParkingReminderExitParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.exit', params, options)
  }
  /** 同步微信支付缴费结果。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557765.md
   */
  payment(
    params: Types.ParkingReminderPaymentParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.payment', params, options)
  }
  /** 同步月卡等非临停费用。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4020338487.md
   */
  extPayment(
    params: Types.ParkingReminderExtPaymentParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderAccepted> {
    return this.#executor.request('partner.parking.reminders.extPayment', params, options)
  }
  /** 按商户或微信停车场编号查询启用情况。普通服务商、平台商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4023070758.md
   */
  queryParkingLot(
    params: Types.ParkingReminderLotGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderLotDetail> {
    return this.#executor.request('partner.parking.reminders.parkingLot', params, options)
  }
  /** 主动查询停车费用和当前状态。普通服务商、平台商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4019557825.md
   */
  queryFee(
    params: Types.ParkingReminderFeeParams,
    options?: RequestOptions,
  ): APIPromise<Types.ParkingReminderFee> {
    return this.#executor.request('partner.parking.reminders.parkingFee', params, options)
  }
}
