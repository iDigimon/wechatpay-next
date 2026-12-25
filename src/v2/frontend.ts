import { systemSources } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { checkInput, isRecord } from '../resources/input.js'
import { type Input, validateFields } from './fields.js'
import { sign, type V2Credentials, type V2SignType } from './sign.js'
import type { Fields } from './xml.js'

export type V2PaymentParams = { prepay_id: string } & (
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
type ScoreBusiness = { businessType: 'wxpayScoreDetail' }
type ScoreResults = {
  miniapp_legacy: { appId: string; path: string; extraData: Fields }
  miniapp: ScoreBusiness & { extraData: Fields }
  app: ScoreBusiness & { query: string }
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
  constructor(config: Required<V2Credentials>) {
    this.#config = config
    this.payment = this.payment.bind(this)
    this.scoreDetail = this.scoreDetail.bind(this)
    this.couponPlugin = this.couponPlugin.bind(this)
    this.couponUrl = this.couponUrl.bind(this)
  }
  /** 使用与统一下单一致的 APIv2 密钥和算法生成调起参数。 */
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
    if (Object.hasOwn(params, 'sub_appid') && !fields.sub_appid)
      throw new RequestValidationError(operation, 'sub_appid')
    if (hasSubMerchant && (fields.channel !== 'app' || !fields.sub_mch_id))
      throw new RequestValidationError(operation, 'sub_mch_id', 'invalid_combination')
    if (fields.channel === 'app' && fields.sub_appid && !fields.sub_mch_id)
      throw new RequestValidationError(operation, 'sub_mch_id', 'invalid_combination')
    const { mchId, apiV2Key, signType } = this.#config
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
      ? { businessType, query: query(extraData) }
      : { businessType, queryString: query(extraData) }
  }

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
    const send_coupon_merchant = this.#config.mchId
    const fields: Fields = { send_coupon_merchant }
    const send_coupon_params = Array.from(coupons, (item, i) => {
      const data = validateFields(operation, plugin, item, 'coupons.' + i)
      for (const [key, value] of Object.entries(data)) fields[key + i] = value
      return data as V2Coupon
    })
    return {
      send_coupon_merchant,
      send_coupon_params,
      sign: sign(fields, this.#config.apiV2Key, 'HMAC-SHA256'),
    }
  }

  async couponUrl(params: V2CouponUrlParams) {
    const { customize_send_time, ...data } = validateFields('v2.frontend.couponUrl', url, params)
    const fields: Fields = { ...data, send_coupon_merchant: this.#config.mchId }
    fields.sign = sign(fields, this.#config.apiV2Key, 'HMAC-SHA256')
    if (customize_send_time) fields.customize_send_time0 = customize_send_time
    return (
      'https://action.weixin.qq.com/busifavor/getcouponinfo?' +
      query(fields) +
      '#wechat_pay&wechat_redirect'
    )
  }
}
