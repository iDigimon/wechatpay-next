import { systemSources } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { validPrepayId } from '../resources/formats.js'
import { checkInput, hasOnlyDataFields, isRecord } from '../resources/input.js'
import { type Input, validateFields } from './fields.js'
import type { MiniRedPacketGrants, V2RedPacketLaunch } from './mini-red-packet.js'
import type { V2Result } from './response.js'
import { contractOrderAlgorithm } from './papay-fields.js'
import { checkedPapayResponse, papayFrontend, type V2PapayFrontend } from './papay-frontend.js'
import type { OrdinaryPrepayId } from './papay-result.js'
import { sign, type V2Credentials, type V2SignType } from './sign.js'
import type { Role } from './binding.js'
import type { Fields } from './xml.js'

export type V2PaymentParams = { prepay_id: OrdinaryPrepayId } & (
  | { channel: 'jsapi' | 'miniapp'; sub_appid?: string; sub_mch_id?: never }
  | { channel: 'app'; sub_mch_id?: never; sub_appid?: never }
  | {
      channel: 'app'
      /** 服务商 APP 调起时必填下单使用的子商户号。 */
      sub_mch_id: string
      /** 由子商户应用调起时传下单使用的 sub_appid，省略时使用服务商应用。 */
      sub_appid?: string
    }
)
type Miniapp = {
  timeStamp: string
  nonceStr: string
  package: string
  signType: V2SignType
  paySign: string
}
type App = {
  appid: string
  partnerid: string
  prepayid: string
  package: 'Sign=WXPay'
  noncestr: string
  timestamp: string
  sign: string
}
type PaymentResults = {
  app: App
  jsapi: Miniapp & { appId: string }
  miniapp: Miniapp
}
export type V2PaymentResult<C extends V2PaymentParams['channel']> = PaymentResults[C]

/** 传入 pay.contractOrder 的完整签名回包。NATIVE 和 MWEB 直接使用各自的支付链接。 */
export type V2ContractPaymentParams =
  | {
      channel: 'jsapi' | 'miniapp'
      order: Extract<V2Result<'pay.contractOrder'>, { trade_type: 'JSAPI' }>
    }
  | { channel: 'app'; order: Extract<V2Result<'pay.contractOrder'>, { trade_type: 'APP' }> }
export type V2ContractPaymentResult<C extends V2ContractPaymentParams['channel']> = C extends 'app'
  ? App
  : PaymentResults[C] & { signType: typeof contractOrderAlgorithm }

const coupon = {
  stock_id: 20,
  out_request_no: 'pluginRequest',
  'coupon_code?': 128,
  'customize_send_time?': 'sendTime',
} as const
const plugin = { ...coupon, 'create_coupon_merchant?': 'merchant' } as const
const url = { ...coupon, out_request_no: 'urlRequest', open_id: 128 } as const
export type V2Coupon = Input<typeof plugin>
export type V2CouponUrlParams = Input<typeof url>

// 发券文档对发券方和制券方都只允许 15 位商户号，通用 V2 配置允许更长。
function couponMerchant(operation: string, merchant: string, field = 'send_coupon_merchant') {
  if (merchant.length > 15) throw new RequestValidationError(operation, field)
  return merchant
}

type ScoreBusiness = { businessType: 'wxpayScoreDetail' }
type ScoreResults = {
  miniapp_legacy: { appId: string; path: string; extraData: Fields }
  miniapp: ScoreBusiness & { extraData: Fields }
  app: ScoreBusiness & { query: string; extInfo: '{"miniProgramType":0}' }
  jsapi: ScoreBusiness & { queryString: string }
}
type ScoreChannel = keyof ScoreResults

function query(fields: Fields) {
  return Object.entries(fields)
    .map(([key, value]) => key + '=' + encodeURIComponent(value))
    .join('&')
}

export class V2Frontend {
  readonly #config
  readonly #packets: MiniRedPacketGrants
  /** 普通商户委托代扣的公众号、小程序和 APP 纯签约调起。 */
  readonly papay: V2PapayFrontend
  readonly #role: Role | undefined
  constructor(config: Required<V2Credentials>, packets: MiniRedPacketGrants, role?: Role) {
    this.#role = role
    this.#packets = packets
    this.redPacket = this.redPacket.bind(this)
    this.#config = config
    this.papay = papayFrontend(config)
    this.payment = this.payment.bind(this)
    this.contractPayment = this.contractPayment.bind(this)
    this.scoreDetail = this.scoreDetail.bind(this)
    this.couponPlugin = this.couponPlugin.bind(this)
    this.couponUrl = this.couponUrl.bind(this)
  }
  /**
   * 小程序存量红包领取。仅接受同一客户端 mmpaymkttransfers.sendMiniProgramHb 的原始成功响应。
   * 返回值直接交给 wx.sendBizRedPacket。领取结果按原商户单号查询。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937428.md
   */
  async redPacket(
    result: V2Result<'mmpaymkttransfers.sendMiniProgramHb'>,
  ): Promise<V2RedPacketLaunch> {
    return this.#packets.launch(result, this.#config)
  }
  /** 使用与统一下单一致的 APIv2 密钥和算法。支付中签约须改用 contractPayment。 */
  async payment<C extends V2PaymentParams['channel']>(
    params: V2PaymentParams & { channel: C },
  ): Promise<V2PaymentResult<C>>
  async payment(params: V2PaymentParams) {
    const operation = 'v2.frontend.payment'
    const fields = validateFields(
      operation,
      {
        channel: ['jsapi', 'miniapp', 'app'],
        prepay_id: 'prepay',
        'sub_appid?': 'app',
        'sub_mch_id?': 'merchant',
      },
      params,
    )
    const hasSubMerchant = Object.hasOwn(params, 'sub_mch_id')
    if (
      (this.#role === 'merchant' && (hasSubMerchant || Object.hasOwn(params, 'sub_appid'))) ||
      (this.#role === 'partner' && fields.channel === 'app' && !hasSubMerchant)
    )
      throw new RequestValidationError(operation, 'params', 'invalid_combination')
    if (Object.hasOwn(params, 'sub_appid') && !fields.sub_appid)
      throw new RequestValidationError(operation, 'sub_appid')
    if (hasSubMerchant && (fields.channel !== 'app' || !fields.sub_mch_id))
      throw new RequestValidationError(operation, 'sub_mch_id', 'invalid_combination')
    if (fields.channel === 'app' && fields.sub_appid && !fields.sub_mch_id)
      throw new RequestValidationError(operation, 'sub_mch_id', 'invalid_combination')
    return this.#launchPayment(fields, this.#config.signType)
  }

  /** 仅用于直连支付中签约。复核完整订单、签约受理状态与调起渠道，固定按下单算法签名。 */
  async contractPayment<C extends V2ContractPaymentParams['channel']>(
    params: V2ContractPaymentParams & { channel: C },
  ): Promise<V2ContractPaymentResult<C>>
  async contractPayment(params: V2ContractPaymentParams) {
    const operation = 'v2.frontend.contractPayment'
    if (!hasOnlyDataFields(params, ['channel', 'order']))
      throw new RequestValidationError(operation, 'params')
    const { channel, order } = params
    if (channel !== 'jsapi' && channel !== 'miniapp' && channel !== 'app')
      throw new RequestValidationError(operation, 'channel')
    const fields = checkedPapayResponse(
      operation,
      order,
      this.#config,
      contractOrderAlgorithm,
      'order',
    )
    if (
      fields.contract_result_code !== 'SUCCESS' ||
      fields.trade_type !== (channel === 'app' ? 'APP' : 'JSAPI') ||
      !fields.out_trade_no?.trim() ||
      !validPrepayId(fields.prepay_id) ||
      (fields.contract_appid !== undefined && fields.contract_appid !== this.#config.appId) ||
      (fields.contract_mchid !== undefined && fields.contract_mchid !== this.#config.mchId)
    )
      throw new RequestValidationError(operation, 'order')
    return this.#launchPayment({ channel, prepay_id: fields.prepay_id }, contractOrderAlgorithm)
  }

  #launchPayment(fields: Fields, signType: V2SignType) {
    const { mchId, apiV2Key } = this.#config
    const appId = fields.sub_appid ?? this.#config.appId
    const timeStamp = String(systemSources.now()),
      nonceStr = systemSources.nonce()
    if (fields.channel === 'app') {
      const app = {
        appid: appId,
        partnerid: fields.sub_mch_id ?? mchId,
        prepayid: fields.prepay_id!,
        package: 'Sign=WXPay' as const,
        noncestr: nonceStr,
        timestamp: timeStamp,
      }
      return { ...app, sign: sign(app, apiV2Key, signType) }
    }
    const common = { timeStamp, nonceStr, package: 'prepay_id=' + fields.prepay_id, signType }
    const paySign = sign({ appId, ...common }, apiV2Key, signType)
    return fields.channel === 'jsapi' ? { appId, ...common, paySign } : { ...common, paySign }
  }

  /**
   * 使用创单商户或服务商的 APIv2 密钥按 HMAC-SHA256 签名，调起支付分订单详情页。
   * Android、iOS 和鸿蒙使用 app，公众号使用 jsapi，两个小程序入口分别为 miniapp 和 miniapp_legacy。
   * APP 的 extInfo 固定指向正式版，不参与 query 的签名。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587980.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587983.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4012607518.md
   */
  async scoreDetail<C extends ScoreChannel>(params: {
    channel: C
    service_id: string
    out_order_no: string
  }): Promise<ScoreResults[C]>
  async scoreDetail(params: { channel: ScoreChannel; service_id: string; out_order_no: string }) {
    const { channel, ...input } = validateFields(
      'v2.frontend.scoreDetail',
      {
        channel: ['jsapi', 'app', 'miniapp', 'miniapp_legacy'],
        service_id: 'scoreService',
        out_order_no: 'scoreOrder',
      },
      params,
    )
    const fields = {
      mch_id: this.#config.mchId,
      ...input,
      timestamp: String(systemSources.now()),
      nonce_str: systemSources.nonce(),
      sign_type: 'HMAC-SHA256',
    }
    const extraData = { ...fields, sign: sign(fields, this.#config.apiV2Key, 'HMAC-SHA256') }
    const businessType = 'wxpayScoreDetail' as const
    if (channel === 'miniapp_legacy')
      return { appId: 'wxd8f3793ea3b935b8', path: 'pages/record/detail', extraData }
    if (channel === 'miniapp') return { businessType, extraData }
    return channel === 'app'
      ? { businessType, query: query(extraData), extInfo: '{"miniProgramType":0}' as const }
      : { businessType, queryString: query(extraData) }
  }

  /** 普通商户和普通服务商的小程序发券插件。用发券方 APIv2 密钥在本地签名，一次至多 10 张。 */
  async couponPlugin(input: { coupons: readonly V2Coupon[] }) {
    const operation = 'v2.frontend.couponPlugin'
    try {
      checkInput(input)
    } catch {
      throw new RequestValidationError(operation, 'coupons')
    }
    if (!isRecord(input) || Object.keys(input).some((key) => key !== 'coupons'))
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    const { coupons } = input
    if (!Array.isArray(coupons) || !coupons.length || coupons.length > 10)
      throw new RequestValidationError(operation, 'coupons')
    const send_coupon_merchant = couponMerchant(operation, this.#config.mchId)
    const fields: Fields = { send_coupon_merchant }
    const issued = new Set<string>()
    const send_coupon_params = Array.from(coupons, (item, i) => {
      const path = 'coupons.' + i
      const data = validateFields(operation, plugin, item, path)
      if (data.create_coupon_merchant)
        couponMerchant(operation, data.create_coupon_merchant, path + '.create_coupon_merchant')
      const id = JSON.stringify([data.stock_id, data.out_request_no])
      if (issued.has(id))
        throw new RequestValidationError(operation, path + '.out_request_no', 'invalid_combination')
      issued.add(id)
      for (const [key, value] of Object.entries(data)) fields[key + i] = value
      return data as V2Coupon
    })
    return {
      send_coupon_merchant,
      send_coupon_params,
      sign: sign(fields, this.#config.apiV2Key, 'HMAC-SHA256'),
    }
  }

  /** 普通商户和普通服务商的商家券 H5 链接。跳转不返回发券结果，需另查用户券。 */
  async couponUrl(params: V2CouponUrlParams) {
    const operation = 'v2.frontend.couponUrl'
    const { customize_send_time, ...data } = validateFields(operation, url, params)
    const fields: Fields = {
      ...data,
      send_coupon_merchant: couponMerchant(operation, this.#config.mchId),
    }
    fields.sign = sign(fields, this.#config.apiV2Key, 'HMAC-SHA256')
    // H5 签名字段表未包含领取时间，仅在签名完成后加到 URL。插件则按券序号签入。
    if (customize_send_time) fields.customize_send_time0 = customize_send_time
    return (
      'https://action.weixin.qq.com/busifavor/getcouponinfo?' +
      query(fields) +
      '#wechat_pay&wechat_redirect'
    )
  }
}
