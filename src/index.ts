export { WeChatPay as default, WeChatPay, PartnerClient } from './clients/index.js'
export * from './core/errors.js'
export { APIPromise, type ResponseInfo, type WithResponse } from './core/api-promise.js'
export type { ClientOptions } from './core/execute.js'
export type { RequestDetails } from './core/request-options.js'
export type { RequestOptions } from './core/operation.js'
export type { PlatformKey } from './auth/platform.js'
// 封装库导出客户端资源时，声明文件需要能通过公开入口引用其类型。
export type {
  TransactionsResource,
  TransactionsNativeResource,
  TransactionsJsapiResource,
  RefundsResource,
  PartnerTransactionsResource,
  PartnerTransactionsNativeResource,
  PartnerTransactionsJsapiResource,
  PartnerRefundsResource,
} from './generated/api.js'
export type { FrontendResource } from './clients/index.js'
export type {
  PaymentChannel,
  PaymentParams,
  PartnerPaymentParams,
  PaymentResult,
  JsapiPayment,
  MiniappPayment,
} from './frontend/index.js'
export type { Transport, TransportRequest } from './transport/requests.js'
export type * from './generated/models.js'
export * from './resources/status.js'
export {
  PayV2Client,
  V2APIError,
  V2Notifications,
  findV2Refund,
  validateV2Bill,
} from './v2/index.js'
export type * from './v2/index.js'
