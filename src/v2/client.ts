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
type UnifiedOrder = V2Params<'pay.unifiedOrder'>
type ContractOrder = V2Params<'pay.contractOrder'>

/** 下单和支付中签约都按 trade_type 返回对应的调起字段。 */
type OrderMethod<
  N extends 'pay.unifiedOrder' | 'pay.contractOrder',
  P extends UnifiedOrder | ContractOrder,
> = <T extends P['trade_type']>(
  params: P & { trade_type: T },
  options?: V2RequestOptions,
) => APIPromise<Extract<V2Result<N>, { trade_type: T }>>

export interface V2PayResource {
  /** 统一下单。JSAPI 与小程序共用 JSAPI 交易类型。 */
  unifiedOrder: OrderMethod<'pay.unifiedOrder', UnifiedOrder>
  /** 按微信订单号或商户订单号查单。 */
  orderQuery: V2Method<'pay.orderQuery'>
  closeOrder: V2Method<'pay.closeOrder'>
  /** 付款码支付。USERPAYING 或结果不明时使用原订单号查询。 */
  microPay: V2Method<'pay.microPay'>
  refundQuery: V2Method<'pay.refundQuery'>
  downloadBill: V2Method<'pay.downloadBill'>
  downloadFundFlow: V2Method<'pay.downloadFundFlow'>
  /** 查询分账或完结结果。FINISHED 后仍需逐项核对接收方结果。 */
  profitSharingQuery: V2Method<'pay.profitSharingQuery'>
  /** 添加分账接收方。商户须填全称，小微商户或个体户填开户人姓名。 */
  profitSharingAddReceiver: V2Method<'pay.profitSharingAddReceiver'>
  profitSharingRemoveReceiver: V2Method<'pay.profitSharingRemoveReceiver'>
  /** 剩余待分金额 unsplit_amount 为十进制整数字符串，单位为分。 */
  profitSharingOrderAmountQuery: V2Method<'pay.profitSharingOrderAmountQuery'>
  /** 按原分账单标识及商户回退单号查询。仅 SUCCESS 表示已回退。 */
  profitSharingReturnQuery: V2Method<'pay.profitSharingReturnQuery'>
  /** 支付中签约。核对 contract_result_code 后用 frontend.contractPayment 调起，支付与签约通知分别用 contract_payment 和 papay_contract。 */
  contractOrder: OrderMethod<'pay.contractOrder', ContractOrder>
  /** 申请扣款。受理后通过扣款通知或原单查单确认，禁止无结果时换单。 */
  papPayApply: V2Method<'pay.papPayApply'>
}

/** 直连商户的 V2 委托代扣签约接口。 */
export interface V2PapayResource {
  /** APP 纯签约。把验签后的结果交给 frontend.papay 调起，签约结果另查。 */
  preEntrustWeb: V2Method<'papay.preEntrustWeb'>
  /** H5 纯签约。GET 获取有效期 10 分钟的 redirect_url，不自动跟随跳转。 */
  h5EntrustWeb: V2Method<'papay.h5EntrustWeb'>
  /** 按微信协议 ID 或模板 ID 与商户协议号查询签约关系。仅状态 0 为已签约。 */
  queryContract: V2Method<'papay.queryContract'>
  /** 申请解约，提供解约原因。结果不明时查询原协议。 */
  deleteContract: V2Method<'papay.deleteContract'>
}

export interface V2RiskResource {
  /** 从专用风控域名获取 RSA 公钥。原结果可在同一客户端用于付款。 */
  getPublicKey(
    params?: V2Params<'risk.getPublicKey'>,
    options?: V2RequestOptions,
  ): APIPromise<V2Result<'risk.getPublicKey'>>
}

/** 已开通付款到银行卡的 V2 直连商户。全部接口使用商户双向证书。 */
export interface V2MmpaysptransResource {
  /** 使用原始取钥结果加密卡号和姓名。受理或结果不明时保留原单号查款，不自动重发。 */
  payBank: V2Method<'mmpaysptrans.payBank'>
  /** 按原商户付款单号查款。SUCCESS 后仍可能发生银行退票 BANK_FAIL。 */
  queryBank: V2Method<'mmpaysptrans.queryBank'>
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
    this.#executor = new V2Executor(options, config, packets, options)
    this.notifications = new V2Notifications(config)
    this.frontend = new V2Frontend(config, packets)
  }

  readonly pay: V2PayResource = {
    // 解码器核对下单和签约的交易类型及对应渠道的调起字段。
    unifiedOrder: this.#method('pay.unifiedOrder') as V2PayResource['unifiedOrder'],
    orderQuery: this.#method('pay.orderQuery'),
    closeOrder: this.#method('pay.closeOrder'),
    microPay: this.#method('pay.microPay'),
    refundQuery: this.#method('pay.refundQuery'),
    downloadBill: this.#method('pay.downloadBill'),
    downloadFundFlow: this.#method('pay.downloadFundFlow'),
    profitSharingQuery: this.#method('pay.profitSharingQuery'),
    profitSharingAddReceiver: this.#method('pay.profitSharingAddReceiver'),
    profitSharingRemoveReceiver: this.#method('pay.profitSharingRemoveReceiver'),
    profitSharingOrderAmountQuery: this.#method('pay.profitSharingOrderAmountQuery'),
    profitSharingReturnQuery: this.#method('pay.profitSharingReturnQuery'),
    contractOrder: this.#method('pay.contractOrder') as V2PayResource['contractOrder'],
    papPayApply: this.#method('pay.papPayApply'),
  }
  /** 这些操作需要商户双向证书。 */
  readonly secapi = {
    pay: {
      /** 撤销付款码订单。 */
      reverse: this.#method('secapi.pay.reverse'),
      /** 申请退款。受理后用查询或通知确认退款结果。 */
      refund: this.#method('secapi.pay.refund'),
      /** 单次分账并解冻剩余金额。结果不明时按原单号查询。 */
      profitSharing: this.#method('secapi.pay.profitSharing'),
      /** 多次分账，保留剩余金额。每次分账使用独立单号。 */
      multiProfitSharing: this.#method('secapi.pay.multiProfitSharing'),
      /** 解冻剩余待分金额，成功后不能再次分账。 */
      profitSharingFinish: this.#method('secapi.pay.profitSharingFinish'),
      /** 发起回退，需要接收方授权。处理中保留原回退单号。 */
      profitSharingReturn: this.#method('secapi.pay.profitSharingReturn'),
    },
  }
  /** 直连委托代扣。预扣费通知通过 V3 客户端的 papay.notify 发送。 */
  readonly papay: V2PapayResource = {
    preEntrustWeb: this.#method('papay.preEntrustWeb'),
    h5EntrustWeb: this.#method('papay.h5EntrustWeb'),
    queryContract: this.#method('papay.queryContract'),
    deleteContract: this.#method('papay.deleteContract'),
  }
  readonly tools = {
    authCodeToOpenId: this.#method('tools.authCodeToOpenId'),
    /** 转换 Native 短链接。long_url 传原串，SDK 在签名完成后编码。 */
    shortUrl: this.#method('tools.shortUrl'),
  }
  readonly face = { getWxPayFaceAuthInfo: this.#method('face.getWxPayFaceAuthInfo') }
  readonly payitil = {
    /** 交易保障。直连按次须填 return_msg，服务商按次须填 sub_mch_id。批量使用 trades。 */
    report: this.#method('payitil.report'),
  }
  readonly cgiBin = {
    mch: {
      customs: {
        customDeclareOrder: this.#method('cgiBin.mch.customs.customDeclareOrder'),
        customDeclareQuery: this.#method('cgiBin.mch.customs.customDeclareQuery'),
      },
      newCustoms: {
        customDeclareRedeclare: this.#method('cgiBin.mch.newCustoms.customDeclareRedeclare'),
      },
    },
  }
  readonly mmpaymkttransfers = {
    sendRedPack: this.#method('mmpaymkttransfers.sendRedPack'),
    /** 存量小程序红包。收到发放结果后交给同一客户端的 frontend.redPacket。 */
    sendMiniProgramHb: this.#method('mmpaymkttransfers.sendMiniProgramHb'),
    /** 普通红包和小程序红包共用查询。核对原单和领取状态。 */
    getHbInfo: this.#method('mmpaymkttransfers.getHbInfo'),
    sendWorkWxRedPack: this.#method('mmpaymkttransfers.sendWorkWxRedPack'),
    queryWorkWxRedPack: this.#method('mmpaymkttransfers.queryWorkWxRedPack'),
    promotion: {
      payWwSpTrans2Pocket: this.#method('mmpaymkttransfers.promotion.payWwSpTrans2Pocket'),
      queryWwSpTrans2Pocket: this.#method('mmpaymkttransfers.promotion.queryWwSpTrans2Pocket'),
    },
  }
  readonly risk: V2RiskResource = {
    getPublicKey: (params = {}, options) =>
      this.#executor.request('risk.getPublicKey', params, options),
  }
  readonly mmpaysptrans: V2MmpaysptransResource = {
    payBank: this.#method('mmpaysptrans.payBank'),
    queryBank: this.#method('mmpaysptrans.queryBank'),
  }

  #method<N extends V2Operation>(name: N) {
    return (params: V2Params<N>, options?: V2RequestOptions) =>
      this.#executor.request(name, params, options)
  }
}
