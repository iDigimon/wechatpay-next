import type {
  WeChatPay,
  PartnerClient,
  AppPrepayParams,
  AppPayment,
  H5PrepayParams,
  PartnerAppPrepayParams,
  JsapiPayment,
  MiniappPayment,
} from 'wechatpay-next'
import { app, partnerApp } from '../../examples/channels.js'

declare const direct: WeChatPay
declare const partner: PartnerClient
declare const order: AppPrepayParams
declare const subOrder: PartnerAppPrepayParams
declare const h5: H5PrepayParams
const { prepay_id } = await direct.transactions.app.prepay(order)
const { h5_url } = await partner.transactions.h5.prepay({ ...h5, sub_mchid: '1900000109' })
h5_url satisfies string
const ios = await app(direct, order, 'ios')
ios satisfies AppPayment<'ios'>
ios.package satisfies 'Sign=WXPay'
// @ts-expect-error iOS 使用 package
void ios.packageValue
const android = await partnerApp(partner, subOrder, 'android')
android.packageValue satisfies 'Sign=WXPay'
// @ts-expect-error Android 使用 packageValue
void android.package
const launch = { channel: 'app', platform: 'harmony', prepay_id } as const
const sub = { sub_appid: 'wxSub', sub_mchid: '1900000109' }
const harmony = await partner.frontend.payment({ ...launch, ...sub })
harmony.packageValue satisfies 'Sign=WXPay'
harmony.sign satisfies string
// @ts-expect-error APP 使用 sign
void harmony.paySign
;(await direct.frontend.payment({ channel: 'jsapi', prepay_id })) satisfies JsapiPayment
;(await partner.frontend.payment({ channel: 'miniapp', prepay_id })) satisfies MiniappPayment
// @ts-expect-error 服务商 APP 下单须指定子商户
partner.transactions.app.prepay(order)
// @ts-expect-error H5 必须提供场景
direct.transactions.h5.prepay(order)
// @ts-expect-error H5 场景要求客户端 IP
direct.transactions.h5.prepay({ ...order, scene_info: { h5_info: { type: 'Wap' } } })
direct.transactions.h5.prepay({
  ...order,
  // @ts-expect-error H5 场景枚举区分大小写
  scene_info: { payer_client_ip: '127.0.0.1', h5_info: { type: 'ios' } },
})
// @ts-expect-error APP 不接受 JSAPI 付款人
direct.transactions.app.prepay({ ...order, payer: { openid: 'open' } })
// @ts-expect-error 直连不能用子商户身份调起
direct.frontend.payment({ ...launch, ...sub })
// @ts-expect-error 子商户 APP 调起必须同时指定子商户号
partner.frontend.payment({ ...launch, sub_appid: 'wxSub' })
// @ts-expect-error 子商户 APP 调起必须同时指定子商户应用
partner.frontend.payment({ ...launch, sub_mchid: '1900000109' })
// @ts-expect-error 小程序无需 APP 平台
direct.frontend.payment({ ...launch, channel: 'miniapp' })
