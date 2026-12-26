import type { APIPromise } from '../core/api-promise.js'
import { ConfigurationError } from '../core/errors.js'
import type { RequestOptions } from '../core/operation.js'
import type { RequestObserver } from '../core/request-options.js'
import type { V2Operation } from '../generated/v2.js'
import { V2Executor } from './execute.js'
import { V2Frontend } from './frontend.js'
import { MiniRedPacketGrants } from './mini-red-packet.js'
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

type V2Method<N extends V2Operation> = (
  params: V2Params<N>,
  options?: V2RequestOptions,
) => APIPromise<V2Result<N>>
type ContractOrder = V2Params<'papay.contractOrder'>
type ContractOrderResult<T extends ContractOrder['trade_type']> = Extract<
  V2Result<'papay.contractOrder'>,
  { trade_type: T }
>

/** 直连商户的 V2 委托代扣接口。 */
export interface V2PapayResource {
  /** APP 纯签约。把验签后的结果交给 frontend.papay 调起，签约结果另查。 */
  preEntrust: V2Method<'papay.preEntrust'>
  /** H5 纯签约。GET 获取有效期 10 分钟的 redirect_url，不自动跟随跳转。 */
  h5: V2Method<'papay.h5'>
  /** 支付中签约。支付与签约结果分别通知，核对 contract_result_code 后再调起。 */
  contractOrder<T extends ContractOrder['trade_type']>(
    params: ContractOrder & { trade_type: T },
    options?: V2RequestOptions,
  ): APIPromise<ContractOrderResult<T>>
  /** 按微信协议 ID 或模板 ID 与商户协议号查询签约关系。仅状态 0 为已签约。 */
  get: V2Method<'papay.get'>
  /** 申请扣款。受理后通过扣款通知或原单查单确认，禁止无结果时换单。 */
  apply: V2Method<'papay.apply'>
  /** 申请解约，提供解约原因。结果不明时查询原协议。 */
  terminate: V2Method<'papay.terminate'>
}

/** 已开通付款到银行卡的 V2 直连商户。全部接口使用商户双向证书。 */
export interface V2BankTransfersResource {
  /** 从专用风控域名获取 RSA 公钥。原结果可在同一客户端用于付款。 */
  getPublicKey(
    params?: V2Params<'bankTransfers.getPublicKey'>,
    options?: V2RequestOptions,
  ): APIPromise<V2Result<'bankTransfers.getPublicKey'>>
  /** 使用原始取钥结果加密卡号和姓名。受理或结果不明时保留原单号查款，不自动重发。 */
  create: V2Method<'bankTransfers.create'>
  /** 按原商户付款单号查款。SUCCESS 后仍可能发生银行退票 BANK_FAIL。 */
  get: V2Method<'bankTransfers.get'>
}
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
    const packets = new MiniRedPacketGrants()
    this.#executor = new V2Executor(options, config, packets)
    this.notifications = new V2Notifications(config)
    this.frontend = new V2Frontend(config, packets)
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
  /** 直连委托代扣。预扣费通知通过 V3 客户端的 papay.notify 发送。 */
  readonly papay: V2PapayResource = {
    preEntrust: this.#method('papay.preEntrust'),
    h5: this.#method('papay.h5'),
    // 解码器核对交易类型并校验对应渠道的调起字段。
    contractOrder: this.#method('papay.contractOrder') as V2PapayResource['contractOrder'],
    get: this.#method('papay.get'),
    apply: this.#method('papay.apply'),
    terminate: this.#method('papay.terminate'),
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
  readonly reports = {
    /** 交易保障。直连按次须填 return_msg，服务商按次须填 sub_mch_id。批量使用 trades。 */
    submit: this.#method('reports.submit'),
  }
  readonly tools = {
    authCodeToOpenId: this.#method('tools.authCodeToOpenId'),
    /** 转换 Native 短链接。long_url 传原串，SDK 在签名完成后编码。 */
    shortUrl: this.#method('tools.shortUrl'),
  }
  /** 普通商户分账。固定使用 HMAC-SHA256，金额单位为分。 */
  readonly profitSharing = {
    /** 单次分账并解冻剩余金额，需要商户证书。结果不明时按原单号查询。 */
    create: this.#method('profitSharing.create'),
    /** 多次分账，保留剩余金额。每次分账使用独立单号，需要商户证书。 */
    createMulti: this.#method('profitSharing.createMulti'),
    /** 查询分账或完结结果。FINISHED 后仍需逐项核对接收方结果。 */
    get: this.#method('profitSharing.get'),
    /** 查询订单剩余待分金额。unsplit_amount 为十进制整数字符串，单位为分。 */
    getAmounts: this.#method('profitSharing.getAmounts'),
    /** 解冻剩余待分金额，需要商户证书。成功后不能再次分账。 */
    finish: this.#method('profitSharing.finish'),
    receivers: {
      /** 添加分账接收方。商户须填全称，小微商户或个体户填开户人姓名。 */
      add: this.#method('profitSharing.receivers.add'),
      /** 按类型和账号删除接收关系。 */
      remove: this.#method('profitSharing.receivers.remove'),
    },
    returns: {
      /** 发起回退，需要商户证书和商户接收方授权。处理中保留原回退单号。 */
      create: this.#method('profitSharing.returns.create'),
      /** 按原分账单标识及商户回退单号查询。仅 SUCCESS 表示已回退。 */
      get: this.#method('profitSharing.returns.get'),
    },
  }
  readonly customs = {
    declare: this.#method('customs.declare'),
    get: this.#method('customs.get'),
    redeclare: this.#method('customs.redeclare'),
  }
  readonly redPackets = {
    send: this.#method('redPackets.send'),
    /** 存量小程序红包。收到发放结果后交给同一客户端的 frontend.redPacket。 */
    sendMiniProgram: this.#method('redPackets.sendMiniProgram'),
    /** 普通红包和小程序红包共用查询。核对原单和领取状态。 */
    get: this.#method('redPackets.get'),
  }
  /** 存量商户付款至个人银行卡。 */
  readonly bankTransfers: V2BankTransfersResource = {
    getPublicKey: (params = {}, options) =>
      this.#executor.request('bankTransfers.getPublicKey', params, options),
    create: this.#method('bankTransfers.create'),
    get: this.#method('bankTransfers.get'),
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
