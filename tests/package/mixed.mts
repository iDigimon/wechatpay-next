import type X402Client from 'wechatpay-next/x402'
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

// 同一安装包中经 require 和 import 创建的实例必须可以双向传递。
type ESM = [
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
