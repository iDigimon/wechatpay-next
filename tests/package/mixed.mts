import type X402Client from 'wechatpay-next/x402'
import type * as X402 from 'wechatpay-next/x402'
import type * as V2 from 'wechatpay-next/v2'
import type * as V3 from 'wechatpay-next/v3'
import type * as Pay from 'wechatpay-next/v3/api/pay'
import type * as CommonPay from 'wechatpay-next/v3/api/pay' with { 'resolution-mode': 'require' }
import type * as CommonV3 from 'wechatpay-next/v3' with { 'resolution-mode': 'require' }
import type * as CommonX402 from 'wechatpay-next/x402' with { 'resolution-mode': 'require' }
import type WeChatPay from 'wechatpay-next'
import type PayV2Client from 'wechatpay-next/v2'
import type * as SDK from 'wechatpay-next'
import type * as Callbacks from 'wechatpay-next/callbacks'
import type * as Common from 'wechatpay-next' with { 'resolution-mode': 'require' }
import type * as CommonCallbacks from 'wechatpay-next/callbacks' with {
  'resolution-mode': 'require',
}
import type * as CommonV2 from 'wechatpay-next/v2' with { 'resolution-mode': 'require' }

// 声明打包不得将仅公开实例类型的内部类误报为可导入的构造函数。
type NoConstructor<K extends never> = K
type _FrontendConstructors = NoConstructor<
  Extract<
    'MerchantFrontend',
    keyof typeof SDK | keyof typeof Common | keyof typeof V3 | keyof typeof CommonV3
  >
>

// 同一安装包中经 require 和 import 创建的实例必须可以双向传递。
type ESM = [
  V3.Client,
  V3.PartnerClient,
  V3.V3Credentials,
  Pay.OrderAPI,
  Pay.PartnerOrderAPI,
  V2.Credentials,
  V2.Client,
  V2.PartnerClient,
  V2.SandboxClient,
  V2.OrderAPI,
  X402.Credentials,
  X402.Client,
  X402.OrderAPI,
  X402Client,
  WeChatPay,
  SDK.PartnerClient,
  PayV2Client,
  SDK.PayV2Client,
  Callbacks.Notifications,
  SDK.APIPromise<SDK.Transaction>,
  SDK.PayTransactionsResource,
  SDK.PartnerPayPartnerTransactionsResource,
  SDK.RefundDomesticRefundsResource,
  SDK.PartnerBillTradeBillResource,
  SDK.V2Notifications,
  SDK.V2PayResource,
  SDK.V2PapayResource,
  SDK.V2PapayFrontend,
  SDK.V2PapayContractNotification,
  SDK.V2PapayPaymentNotification,
  SDK.PapayNotifyParams,
]
type CJS = [
  CommonV3.Client,
  CommonV3.PartnerClient,
  CommonV3.V3Credentials,
  CommonPay.OrderAPI,
  CommonPay.PartnerOrderAPI,
  CommonV2.Credentials,
  CommonV2.Client,
  CommonV2.PartnerClient,
  CommonV2.SandboxClient,
  CommonV2.OrderAPI,
  CommonX402.Credentials,
  CommonX402.Client,
  CommonX402.OrderAPI,
  CommonX402.X402Client,
  Common.WeChatPay,
  Common.PartnerClient,
  Common.PayV2Client,
  CommonV2.PayV2Client,
  CommonCallbacks.Notifications,
  Common.APIPromise<Common.Transaction>,
  Common.PayTransactionsResource,
  Common.PartnerPayPartnerTransactionsResource,
  Common.RefundDomesticRefundsResource,
  Common.PartnerBillTradeBillResource,
  CommonV2.V2Notifications,
  CommonV2.V2PayResource,
  CommonV2.V2PapayResource,
  CommonV2.V2PapayFrontend,
  CommonV2.V2PapayContractNotification,
  CommonV2.V2PapayPaymentNotification,
  Common.PapayNotifyParams,
]
declare const esm: ESM
declare const cjs: CJS
const imported: ESM = cjs
const required: CJS = esm
void [imported, required]
