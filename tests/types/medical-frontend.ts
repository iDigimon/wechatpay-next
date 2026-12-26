import {
  medicalPaymentLaunch,
  type JsapiPayment,
  type MedicalPaymentLaunchParams,
  type MedicalPaymentLaunchResult,
  type MiniappPayment,
} from 'wechatpay-next'
declare const mini: MiniappPayment
declare const jsapi: JsapiPayment
const basic = {
  channel: 'miniapp',
  mix_trade_no: 'M12345',
  mix_pay_type: 'INSURANCE_ONLY',
} as const satisfies MedicalPaymentLaunchParams
const covered = medicalPaymentLaunch(basic)
covered.mixTradeNo satisfies string
// @ts-expect-error 纯医保订单没有自费签名
void covered.paySign
// @ts-expect-error 小程序调起不发送应用字段
void covered.appid
const web = { ...basic, channel: 'jsapi', appid: 'wx123' } as const
const insuredWeb = medicalPaymentLaunch(web)
insuredWeb.appid satisfies string
// @ts-expect-error 纯医保 JSAPI 不含预支付参数
void insuredWeb.package
const paid = medicalPaymentLaunch({ ...basic, mix_pay_type: 'CASH_ONLY', payment: mini })
paid satisfies MedicalPaymentLaunchResult<'miniapp', 'CASH_ONLY'>
paid.paySign satisfies string
paid.signType satisfies 'RSA'
const mixed = medicalPaymentLaunch({ ...web, mix_pay_type: 'CASH_AND_INSURANCE', payment: jsapi })
mixed satisfies MedicalPaymentLaunchResult<'jsapi', 'CASH_AND_INSURANCE'>
mixed.appid satisfies string
mixed.timeStamp satisfies string
mixed.package satisfies string
// @ts-expect-error 医保调起使用小写 appid
void mixed.appId
// @ts-expect-error 纯医保不可提交自费签名
medicalPaymentLaunch({ ...basic, payment: mini })
// @ts-expect-error JSAPI 纯医保也需要指定应用
medicalPaymentLaunch({ ...basic, channel: 'jsapi' })
// @ts-expect-error 小程序不指定公众号
medicalPaymentLaunch({ ...basic, appid: 'wx123' })
// @ts-expect-error 自费订单必须有签名
medicalPaymentLaunch({ ...web, mix_pay_type: 'CASH_ONLY' })
// @ts-expect-error 自费小程序参数不能包含公众号 appId
medicalPaymentLaunch({ ...basic, mix_pay_type: 'CASH_ONLY', payment: jsapi })
// @ts-expect-error 混合支付不能使用另一渠道的签名结果
medicalPaymentLaunch({ ...web, mix_pay_type: 'CASH_AND_INSURANCE', payment: mini })
// @ts-expect-error 必须是完整的签名结果
medicalPaymentLaunch({ ...basic, mix_pay_type: 'CASH_ONLY', payment: { paySign: 'x' } })
// @ts-expect-error 必须传混合订单号
medicalPaymentLaunch({ channel: 'miniapp', mix_pay_type: 'INSURANCE_ONLY' })
// @ts-expect-error 医保调起没有原生 App 渠道
medicalPaymentLaunch({ ...basic, channel: 'app' })
// @ts-expect-error 未知的支付类型
medicalPaymentLaunch({ ...basic, mix_pay_type: 'UNKNOWN_MIX_PAY_TYPE' })
