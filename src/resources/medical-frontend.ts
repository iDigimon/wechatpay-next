import { decodeBase64, validAppId } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import type { JsapiPayment, MiniappPayment } from '../frontend/index.js'
import { validPrepayId } from './formats.js'
import { hasOnlyDataFields } from './input.js'

type PaymentPart<P> =
  | { mix_pay_type: 'INSURANCE_ONLY'; payment?: never }
  | {
      mix_pay_type: 'CASH_ONLY' | 'CASH_AND_INSURANCE'
      /** 原自费订单对应的 frontend.payment 签名结果。 */
      payment: P
    }

/** 纯医保不创建自费订单，也不传 payment。 */
export type MedicalPaymentLaunchParams = {
  /** 医保自费混合收款下单返回的混合订单号。 */
  mix_trade_no: string
} & (
  | ({ channel: 'miniapp'; appid?: never } & PaymentPart<MiniappPayment & { appId?: never }>)
  | ({
      channel: 'jsapi'
      /** openid 对应 appid，sub_openid 对应 sub_appid。 */
      appid: string
    } & PaymentPart<JsapiPayment>)
)

type Channel = MedicalPaymentLaunchParams['channel']
type Kind = MedicalPaymentLaunchParams['mix_pay_type']
type Base<C extends Channel> = C extends 'jsapi'
  ? { mixTradeNo: string; appid: string }
  : { mixTradeNo: string }

/** 交给 requestMedicalInsurancePay 的参数。公众号字段名为小写 appid。 */
export type MedicalPaymentLaunchResult<
  C extends Channel = Channel,
  T extends Kind = Kind,
> = T extends 'INSURANCE_ONLY' ? Base<C> : Base<C> & MiniappPayment

const operation = 'medicalPaymentLaunch'
const signedFields = ['timeStamp', 'nonceStr', 'package', 'signType', 'paySign']

// 表格标注 256，对应 RSA-2048 原始字节数。示例及 frontend.payment 均使用完整 Base64。
function validSignature(value: unknown) {
  if (typeof value !== 'string' || value.length !== 344) return false
  try {
    return decodeBase64(value).length === 256
  } catch {
    return false
  }
}

/**
 * 在服务端组装医保自费混合支付参数。自费签名来自同一笔基础支付，混合订单号不参与签名。
 * 仅核对字段和格式，不验证外部签名。用户返回后通过验签的查单或通知确认结果。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781545.md
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4016781549.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012166993.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012809233.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4018300079.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4018300083.md
 */
export function medicalPaymentLaunch<C extends Channel, T extends Kind>(
  params: MedicalPaymentLaunchParams & { channel: C; mix_pay_type: T },
): MedicalPaymentLaunchResult<C, T>
export function medicalPaymentLaunch(
  params: MedicalPaymentLaunchParams,
): MedicalPaymentLaunchResult {
  if (!hasOnlyDataFields(params, ['channel', 'mix_trade_no', 'mix_pay_type', 'appid', 'payment']))
    throw new RequestValidationError(operation, 'params')
  const { channel, mix_trade_no: mixTradeNo, mix_pay_type, appid, payment } = params
  if (channel !== 'miniapp' && channel !== 'jsapi')
    throw new RequestValidationError(operation, 'channel')
  if (typeof mixTradeNo !== 'string' || !/^[!-~]{1,256}$/.test(mixTradeNo))
    throw new RequestValidationError(operation, 'mix_trade_no')
  if (channel === 'jsapi' ? !validAppId(appid) : Object.hasOwn(params, 'appid'))
    throw new RequestValidationError(operation, 'appid')
  const base = channel === 'jsapi' ? { mixTradeNo, appid } : { mixTradeNo }
  if (mix_pay_type === 'INSURANCE_ONLY') {
    if (Object.hasOwn(params, 'payment'))
      throw new RequestValidationError(operation, 'payment', 'invalid_combination')
    return base
  }
  if (mix_pay_type !== 'CASH_AND_INSURANCE' && mix_pay_type !== 'CASH_ONLY')
    throw new RequestValidationError(operation, 'mix_pay_type')
  if (!hasOnlyDataFields(payment, channel === 'jsapi' ? [...signedFields, 'appId'] : signedFields))
    throw new RequestValidationError(operation, 'payment')
  if (channel === 'jsapi' && payment.appId !== appid)
    throw new RequestValidationError(operation, 'payment.appId', 'invalid_combination')
  const { timeStamp, nonceStr, package: pkg, signType, paySign } = payment
  if (typeof timeStamp !== 'string' || !/^[1-9]\d{9}$/.test(timeStamp))
    throw new RequestValidationError(operation, 'payment.timeStamp')
  if (typeof nonceStr !== 'string' || !/^[!-~]{1,32}$/.test(nonceStr))
    throw new RequestValidationError(operation, 'payment.nonceStr')
  if (typeof pkg !== 'string' || !pkg.startsWith('prepay_id=') || !validPrepayId(pkg.slice(10)))
    throw new RequestValidationError(operation, 'payment.package')
  if (signType !== 'RSA') throw new RequestValidationError(operation, 'payment.signType')
  if (!validSignature(paySign)) throw new RequestValidationError(operation, 'payment.paySign')
  return { ...base, timeStamp, nonceStr, package: pkg, signType, paySign }
}
