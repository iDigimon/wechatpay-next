import type {
  ChooseWXPayParams,
  PartnerChooseWXPayParams,
  ChooseWXPayPayment,
  WeChatPay,
  PartnerClient,
  JsapiPayment,
} from 'wechatpay-next'
import { chooseWXPayAfterReady } from '../../examples/channels.js'

declare const merchant: WeChatPay
declare const partner: PartnerClient
declare const bridge: JsapiPayment
declare const page: Parameters<typeof chooseWXPayAfterReady>[1]
declare const wx: Parameters<typeof chooseWXPayAfterReady>[0]
const direct: ChooseWXPayParams = { prepay_id: 'wx123' }
const sub: PartnerChooseWXPayParams = { prepay_id: 'wx123', sub_appid: 'wxSub' }
const { chooseWXPay } = merchant.frontend
chooseWXPay(direct) satisfies Promise<ChooseWXPayPayment>
partner.frontend.chooseWXPay(direct) satisfies Promise<ChooseWXPayPayment>
partner.frontend.chooseWXPay(sub).then((result) => {
  result.timestamp satisfies string
  result.signType satisfies 'RSA'
  chooseWXPayAfterReady(wx, page, result, () => {})
  // @ts-expect-error JS-SDK 使用小写 timestamp
  void result.timeStamp
  // @ts-expect-error appId 由 wx.config 提供
  void result.appId
})
// @ts-expect-error 原始 JSAPI 调起参数不能原样交给 JS-SDK
chooseWXPayAfterReady(wx, page, bridge, () => {})
// @ts-expect-error 直连不允许指定子商户公众号
chooseWXPay(sub)
// @ts-expect-error 此方法不接受客户端平台
partner.frontend.chooseWXPay({ ...sub, platform: 'android' })
// @ts-expect-error 公众号调起不可传入 APP 子商户号
partner.frontend.chooseWXPay({ ...sub, sub_mchid: '1234' })
// @ts-expect-error 预支付标识必需
chooseWXPay({})
// @ts-expect-error 不接受外部时间戳
chooseWXPay({ ...direct, timestamp: '123' })
// @ts-expect-error 不允许切换到原始桥接或小程序参数
chooseWXPay({ ...direct, channel: 'miniapp' })
