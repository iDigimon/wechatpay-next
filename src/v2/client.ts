import type { APIPromise } from '../core/api-promise.js'
import { ConfigurationError } from '../core/errors.js'
import type { RequestOptions } from '../core/operation.js'
import type { RequestObserver } from '../core/request-options.js'
import type { V2Operation } from '../generated/v2.js'
import { V2Executor } from './execute.js'
import { V2Frontend } from './frontend.js'
import { V2Notifications } from './notifications.js'
import type { V2Params } from './params.js'
import type { V2Result } from './response.js'
import { credentials, type V2Credentials } from './sign.js'
import type { V2TransportOptions } from './transport.js'

export type V2ClientOptions = V2Credentials &
  V2TransportOptions & {
    /** 仅发放企业红包和向员工付款时需要的企业应用 Secret。 */
    workSecret?: string
    /** 请求总时限，单位毫秒，默认 10000。 */
    timeout?: number
    /** 每次 HTTP 尝试结束时收到脱敏事件。不会触发重试。 */
    onRequest?: RequestObserver
  }
export type V2RequestOptions = Pick<RequestOptions, 'timeout' | 'signal'>
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 声明生成需具名接口保留私有成员的身份。
export interface V2FrontendResource extends V2Frontend {}

const clientFields = {
  appId: true,
  mchId: true,
  apiV2Key: true,
  signType: true,
  timeout: true,
  workSecret: true,
  certificate: true,
  certificateTransport: true,
  transport: true,
  onRequest: true,
} satisfies Record<keyof V2ClientOptions, true>

type Prepay = V2Params<'transactions.prepay'>
type PrepayResult<T extends Prepay['trade_type']> = Extract<
  V2Result<'transactions.prepay'>,
  { trade_type: T }
>

/** 微信支付 V2 客户端。独立密钥、签名、XML 及双向 TLS，所有操作只发送一次。 */
export class PayV2Client {
  readonly #executor: V2Executor
  readonly notifications: V2Notifications
  readonly frontend: V2FrontendResource
  constructor(options: V2ClientOptions) {
    const config = credentials(options)
    if (Object.keys(options).some((key) => !Object.hasOwn(clientFields, key)))
      throw new ConfigurationError('v2', 'options', 'unknown_field')
    this.#executor = new V2Executor(options, config)
    this.notifications = new V2Notifications(config)
    this.frontend = new V2Frontend(config)
  }
  readonly transactions = {
    /** 统一下单。JSAPI 与小程序共用 JSAPI 交易类型。 */
    prepay: <T extends Prepay['trade_type']>(
      params: Prepay & { trade_type: T },
      options?: V2RequestOptions,
    ) =>
      // 解码器先核对返回的交易类型和对应的调起字段。
      this.#executor.request('transactions.prepay', params, options) as APIPromise<PrepayResult<T>>,
    /** 按微信订单号或商户订单号查单。 */
    get: this.#method('transactions.get'),
    close: this.#method('transactions.close'),
    /** 付款码支付。USERPAYING 或结果不明时使用原订单号查询。 */
    micropay: this.#method('transactions.micropay'),
    /** 撤销付款码订单，需要商户证书。 */
    reverse: this.#method('transactions.reverse'),
  }
  readonly refunds = {
    /** 需要商户证书。受理后用查询或通知确认退款结果。 */
    create: this.#method('refunds.create'),
    get: this.#method('refunds.get'),
  }
  readonly bills = {
    trade: this.#method('bills.trade'),
    fundFlow: this.#method('bills.fundFlow'),
  }
  readonly face = { getAuthInfo: this.#method('face.getAuthInfo') }
  readonly reports = { submit: this.#method('reports.submit') }
  readonly tools = { authCodeToOpenId: this.#method('tools.authCodeToOpenId') }
  readonly customs = {
    declare: this.#method('customs.declare'),
    get: this.#method('customs.get'),
    redeclare: this.#method('customs.redeclare'),
  }
  readonly redPackets = {
    send: this.#method('redPackets.send'),
    get: this.#method('redPackets.get'),
  }
  readonly work = {
    redPackets: {
      send: this.#method('work.redPackets.send'),
      get: this.#method('work.redPackets.get'),
    },
    payments: {
      create: this.#method('work.payments.create'),
      get: this.#method('work.payments.get'),
    },
  }

  #method<N extends V2Operation>(name: N) {
    return (params: V2Params<N>, options?: V2RequestOptions) =>
      this.#executor.request(name, params, options)
  }
}
