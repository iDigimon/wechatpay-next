import type {
  PayV2Client,
  V2PapayAppLaunch,
  V2PapayFrontend,
  V2PapayJsapiParams,
  V2PapayLegacyAppLaunch,
  V2PapayMiniappLaunch,
  V2PapayMiniappParams,
  V2Result,
} from 'wechatpay-next/v2'

declare const client: PayV2Client
declare const pre: V2Result<'papay.preEntrustWeb'>
const frontend: V2PapayFrontend = client.frontend.papay
const registration = {
  request_serial: '9223372036854775807',
  contract_code: 'CONTRACT01',
  contract_display_account: '示例用户',
  notify_url: 'https://merchant.example/contract',
}
const jsapi: V2PapayJsapiParams = { ...registration, plan_id: 123, return_web: 1 }
const miniapp: V2PapayMiniappParams = {
  ...registration,
  request_serial: 123,
  plan_id: '123',
  outerid: 'user',
}
const jump: string = await frontend.jsapi(jsapi)
const mini: V2PapayMiniappLaunch = await frontend.miniapp(miniapp)
const target: 'wxbd687630cd02ce1d' = mini.appId
const page: 'pages/index/index' = mini.path
const serial: string | number = mini.extraData.request_serial
const app: V2PapayAppLaunch = await frontend.app(pre)
const release: 0 = app.miniprogramType
const ios: V2PapayLegacyAppLaunch<'ios'> = await frontend.legacyApp(pre, 'ios')
const android: V2PapayLegacyAppLaunch<'android'> = await frontend.legacyApp(pre, 'android')
const key: string = ios.queryInfoDic.pre_entrustweb_id
const business: 12 = android.businessType
// @ts-expect-error 公众号模板 ID 是整数
frontend.jsapi(miniapp)
// @ts-expect-error 小程序模板 ID 是字符串
frontend.miniapp(jsapi)
// @ts-expect-error 公众号返回标记仅支持 1
frontend.jsapi({ ...jsapi, return_web: 0 })
// @ts-expect-error 小程序客户端不能控制签名
frontend.miniapp({ ...miniapp, sign: 'test' })
// @ts-expect-error 不得由调用方覆盖商户号
frontend.jsapi({ ...jsapi, mch_id: '123' })
// @ts-expect-error 预签约结果须含签名与身份
frontend.app({ pre_entrustweb_id: 'PRE' })
// @ts-expect-error 鸿蒙不支持旧接口
frontend.legacyApp(pre, 'harmony')
// @ts-expect-error 老版 Android 使用 queryInfo
void android.queryInfoDic
// @ts-expect-error 新版不传 businessType
void app.businessType
void [jump, target, page, serial, release, key, business]
