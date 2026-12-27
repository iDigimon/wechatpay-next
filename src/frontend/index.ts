import type { Merchant, MerchantIdentity } from '../auth/merchant.js'
import { systemSources, validAppId, validMerchant, type Sources } from '../auth/shared.js'
import { ConfigurationError, PermissionError, RequestValidationError } from '../core/errors.js'
import { validPrepayId } from '../resources/formats.js'
import { hasOnlyDataFields } from '../resources/input.js'
import type { MedicalOrder, PartnerMedicalOrder } from '../generated/models.js'
import {
  medicalPaymentLaunch,
  type MedicalPaymentLaunchResult,
} from '../resources/medical-frontend.js'
import { medicalGrant } from './medical.js'

export type PaymentChannel = 'jsapi' | 'miniapp' | 'app'
export type AppPlatform = 'ios' | 'android' | 'harmony'
type Launch<C extends PaymentChannel> = {
  channel: C
  /** 下单响应中的预支付标识。 */
  prepay_id: string
}
type NoSubMerchant = { sub_appid?: never; sub_mchid?: never }
type AppIdentity = { sub_appid: string; sub_mchid: string } | NoSubMerchant
type LaunchParams<C extends PaymentChannel, Partner extends boolean> = C extends 'app'
  ? Launch<C> & {
      /** iOS 使用 package，Android 和鸿蒙使用 packageValue。 */
      platform: AppPlatform
    } & (Partner extends true ? AppIdentity : NoSubMerchant)
  : Launch<C> & { platform?: never; sub_mchid?: never } & (Partner extends true
        ? { sub_appid?: string }
        : { sub_appid?: never })
export type PaymentParams<C extends PaymentChannel = PaymentChannel> = LaunchParams<C, false>
/** 子商户 APP 调起时同时提供下单使用的子商户号与应用 ID。 */
export type PartnerPaymentParams<C extends PaymentChannel = PaymentChannel> = LaunchParams<C, true>

export interface MiniappPayment {
  timeStamp: string
  nonceStr: string
  package: string
  signType: 'RSA'
  paySign: string
}
export interface JsapiPayment extends MiniappPayment {
  appId: string
}
type ChooseParams<P extends PartnerPaymentParams> = Pick<P, 'prepay_id' | 'sub_appid'> & {
  channel?: never
  platform?: never
  sub_mchid?: never
}
/** 公众号 JS-SDK 直连调起参数。 */
export type ChooseWXPayParams = ChooseParams<PaymentParams<'jsapi'>>
/** 使用子商户公众号下单时，调起传相同的 sub_appid。 */
export type PartnerChooseWXPayParams = ChooseParams<PartnerPaymentParams<'jsapi'>>
/** 交给 wx.chooseWXPay。该方法从 wx.config 获取 appId，时间戳字段为全小写。 */
export type ChooseWXPayPayment = Omit<MiniappPayment, 'timeStamp'> & { timestamp: string }
/** APP 客户端接收的调起字段。iOS 的 package 与其他平台的 packageValue 值相同。 */
export type AppPayment<A extends AppPlatform = AppPlatform> = {
  appId: string
  partnerId: string
  prepayId: string
  timeStamp: string
  nonceStr: string
  sign: string
} & (A extends 'ios' ? { package: 'Sign=WXPay' } : { packageValue: 'Sign=WXPay' })
export type PaymentResult<
  C extends PaymentChannel,
  A extends AppPlatform = AppPlatform,
> = C extends 'jsapi' ? JsapiPayment : C extends 'app' ? AppPayment<A> : MiniappPayment

export class Frontend<P extends PartnerPaymentParams = PaymentParams> {
  readonly #merchant: MerchantIdentity
  readonly #sign
  readonly #sources
  readonly #legacyMedical: boolean
  constructor(merchant: Merchant, sources: Sources = systemSources, legacyMedical = false) {
    this.#merchant = merchant.identity
    this.#sign = merchant.sign.bind(merchant)
    this.#sources = sources
    this.#legacyMedical = legacyMedical
    this.payment = this.payment.bind(this)
    this.chooseWXPay = this.chooseWXPay.bind(this)
    this.medicalPayment = this.medicalPayment.bind(this)
  }
  /**
   * 生成公众号 JS-SDK 的 wx.chooseWXPay 参数。前端需使用同一应用完成 wx.config，
   * 在 wx.ready 后调用。JS-SDK 页面权限签名由公众号服务端单独提供。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4054250943.md
   * @see https://pay.weixin.qq.com/doc/v3/partner/4054250946.md
   */
  async chooseWXPay(params: ChooseParams<P>): Promise<ChooseWXPayPayment> {
    const operation =
      this.#merchant.role === 'partner' ? 'partner.frontend.chooseWXPay' : 'frontend.chooseWXPay'
    if (!hasOnlyDataFields(params, ['prepay_id', 'sub_appid']))
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    const { timeStamp, nonceStr, pkg, signature } = this.#signed(
      {
        channel: 'jsapi',
        prepay_id: params.prepay_id,
        ...(Object.hasOwn(params, 'sub_appid') ? { sub_appid: params.sub_appid! } : {}),
      },
      operation,
    )
    return { timestamp: timeStamp, nonceStr, package: pkg, signType: 'RSA', paySign: signature }
  }
  /** 在服务端生成调起参数，不发送网络请求。支付结果以验签后的查单或通知为准。 */
  async payment<C extends PaymentChannel, A extends AppPlatform = AppPlatform>(
    params: P & { channel: C; platform?: A },
  ): Promise<PaymentResult<C, A>>
  async payment(params: PartnerPaymentParams): Promise<PaymentResult<PaymentChannel>> {
    const partner = this.#merchant.role === 'partner'
    const operation = partner ? 'partner.frontend.payment' : 'frontend.payment'
    const { channel, platform, appId, partnerId, timeStamp, nonceStr, pkg, signature } =
      this.#signed(params, operation)
    if (channel === 'app') {
      const app = { appId, partnerId, prepayId: pkg, timeStamp, nonceStr, sign: signature }
      return platform === 'ios'
        ? { ...app, package: 'Sign=WXPay' }
        : { ...app, packageValue: 'Sign=WXPay' }
    }
    const common: MiniappPayment = {
      timeStamp,
      nonceStr,
      package: pkg,
      signType: 'RSA',
      paySign: signature,
    }
    return channel === 'jsapi' ? { appId, ...common } : common
  }

  /**
   * 传入本客户端下单返回的原始待支付医保订单。按下单时的用户身份选择应用，
   * 有自费部分时自动签名。整单支付结果仍需通过查单或通知确认。
   */
  async medicalPayment<C extends 'jsapi' | 'miniapp'>(
    order: [P] extends [PaymentParams] ? MedicalOrder : PartnerMedicalOrder,
    options: { channel: C },
  ): Promise<MedicalPaymentLaunchResult<C>>
  async medicalPayment(
    order: MedicalOrder | PartnerMedicalOrder,
    options: { channel: 'jsapi' | 'miniapp' },
  ): Promise<MedicalPaymentLaunchResult> {
    const operation =
      this.#merchant.role === 'partner'
        ? 'partner.frontend.medicalPayment'
        : 'frontend.medicalPayment'
    if (
      !hasOnlyDataFields(options, ['channel']) ||
      (options.channel !== 'jsapi' && options.channel !== 'miniapp')
    )
      throw new RequestValidationError(operation, 'channel')
    const { channel } = options
    const { snapshot, subAppId, prepayId } = medicalGrant(this.#merchant, order, operation)
    const { mix_trade_no, mix_pay_type } = snapshot
    const appid = subAppId ?? snapshot.appid
    if (mix_pay_type === 'INSURANCE_ONLY')
      return channel === 'jsapi'
        ? medicalPaymentLaunch({ channel, appid, mix_trade_no, mix_pay_type })
        : medicalPaymentLaunch({ channel, mix_trade_no, mix_pay_type })
    const { timeStamp, nonceStr, pkg, signature } = this.#signed(
      { channel, prepay_id: prepayId!, ...(subAppId ? { sub_appid: subAppId } : {}) },
      operation,
      true,
    )
    const payment: MiniappPayment = {
      timeStamp,
      nonceStr,
      package: pkg,
      signType: 'RSA',
      paySign: signature,
    }
    return channel === 'jsapi'
      ? medicalPaymentLaunch({
          channel,
          appid,
          mix_trade_no,
          mix_pay_type,
          payment: { appId: appid, ...payment },
        })
      : medicalPaymentLaunch({ channel, mix_trade_no, mix_pay_type, payment })
  }

  #signed(params: PartnerPaymentParams, operation: string, verifiedMedical = false) {
    const partner = this.#merchant.role === 'partner'
    let appId = this.#merchant.appId
    let partnerId = this.#merchant.mchId
    if (!appId) throw new ConfigurationError(operation, 'appId', 'missing_app_id')
    const fields = ['channel', 'prepay_id', 'platform']
    if (partner) fields.push('sub_appid', 'sub_mchid')
    if (!hasOnlyDataFields(params, fields))
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    const { channel, prepay_id, platform } = params
    const legacy =
      this.#legacyMedical && operation === 'partner.frontend.payment' && channel !== 'app'
    if (
      partner &&
      !verifiedMedical &&
      !legacy &&
      !['service_provider', 'platform'].includes(this.#merchant.partnerType)
    )
      throw new PermissionError(operation)
    if (channel !== 'app' && channel !== 'jsapi' && channel !== 'miniapp')
      throw new RequestValidationError(operation, 'channel')
    if (!validPrepayId(prepay_id)) throw new RequestValidationError(operation, 'prepay_id')
    const hasSubApp = Object.hasOwn(params, 'sub_appid')
    const hasSubMerchant = Object.hasOwn(params, 'sub_mchid')
    if (channel === 'app') {
      if (platform !== 'ios' && platform !== 'android' && platform !== 'harmony')
        throw new RequestValidationError(operation, 'platform')
      if (hasSubMerchant || hasSubApp) {
        if (!validMerchant(params.sub_mchid))
          throw new RequestValidationError(operation, 'sub_mchid')
        if (params.sub_mchid === this.#merchant.mchId)
          throw new RequestValidationError(operation, 'sub_mchid', 'invalid_combination')
        if (!hasSubApp) throw new RequestValidationError(operation, 'sub_appid')
        partnerId = params.sub_mchid
      }
    } else if (Object.hasOwn(params, 'platform') || hasSubMerchant) {
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    }
    if (hasSubApp) {
      if (!validAppId(params.sub_appid)) throw new RequestValidationError(operation, 'sub_appid')
      appId = params.sub_appid
    }
    const timeStamp = String(this.#sources.now()),
      nonceStr = this.#sources.nonce(),
      pkg = channel === 'app' ? prepay_id : 'prepay_id=' + prepay_id
    const signature = this.#sign(
      operation,
      Buffer.from(`${appId}\n${timeStamp}\n${nonceStr}\n${pkg}\n`),
    )
    return { channel, platform, appId, partnerId, timeStamp, nonceStr, pkg, signature }
  }
}
