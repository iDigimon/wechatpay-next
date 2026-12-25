import type WeChatPay from 'wechatpay-next'
import type PayV2Client from 'wechatpay-next/v2'
import type * as SDK from 'wechatpay-next'
import type * as Callbacks from 'wechatpay-next/callbacks'
import type * as Common from 'wechatpay-next' with { 'resolution-mode': 'require' }
import type * as CommonCallbacks from 'wechatpay-next/callbacks' with {
  'resolution-mode': 'require',
}
import type * as CommonV2 from 'wechatpay-next/v2' with { 'resolution-mode': 'require' }

// 同一安装包中经 require 和 import 创建的实例必须可以双向传递。
type ESM = [
  WeChatPay,
  SDK.PartnerClient,
  PayV2Client,
  SDK.PayV2Client,
  Callbacks.Notifications,
  SDK.APIPromise<SDK.Transaction>,
  SDK.V2Notifications,
]
type CJS = [
  Common.WeChatPay,
  Common.PartnerClient,
  Common.PayV2Client,
  CommonV2.PayV2Client,
  CommonCallbacks.Notifications,
  Common.APIPromise<Common.Transaction>,
  CommonV2.V2Notifications,
]
declare const esm: ESM
declare const cjs: CJS
const imported: ESM = cjs
const required: CJS = esm
void [imported, required]
