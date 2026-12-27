export { WeChatPay as default, WeChatPay, PartnerClient } from './clients/index.js'
export * from './core/errors.js'
export { APIPromise, type ResponseInfo, type WithResponse } from './core/api-promise.js'
export type { ClientOptions } from './core/execute.js'
export type { RequestDetails } from './core/request-options.js'
export type { RequestOptions, PartnerType } from './core/operation.js'
export type { PlatformKey } from './auth/platform.js'
// 封装库导出客户端资源时，声明文件需要能通过公开入口引用其类型。
export type * from './generated/resource-types.js'
export type { MerchantFrontend } from './v3/client.js'
export type {
  TransferLaunchParams,
  TransferLaunch,
  TransferAppLaunch,
} from './frontend/transfer.js'
export type { FrontendResource, PartnerClientOptions } from './clients/index.js'
export type {
  AppPayment,
  AppPlatform,
  PaymentChannel,
  PaymentParams,
  PartnerPaymentParams,
  PaymentResult,
  ChooseWXPayParams,
  PartnerChooseWXPayParams,
  ChooseWXPayPayment,
  JsapiPayment,
  MiniappPayment,
} from './frontend/index.js'
export type { Transport, TransportRequest } from './transport/requests.js'
export type * from './generated/models.js'
export type { PartnerEcommerceWithdrawalNotificationData } from './resources/ecommerce-withdrawal-notification.js'
export type { InvoiceDownloadOptions, InvoiceDownloadParams } from './resources/invoice-download.js'
export type { BillDownloadOptions } from './resources/bill-download.js'
export {
  medicalPaymentLaunch,
  type MedicalPaymentLaunchParams,
  type MedicalPaymentLaunchResult,
} from './resources/medical-frontend.js'
export { medicalIdDigest } from './resources/medical.js'
export { decryptPlatformCertificates, decryptSecurityEcho } from './resources/security.js'
export { complaintImageId } from './resources/complaint-images.js'
export * from './resources/status.js'
export {
  PayV2Client,
  V2APIError,
  V2Notifications,
  findV2Refund,
  V2SandboxClient,
  parseV2Promotions,
  parseV2SharingReceivers,
  validateV2Bill,
} from './v2/index.js'
export type {
  V2ClientOptions,
  V2PayResource,
  V2RiskResource,
  V2MmpaysptransResource,
  V2FrontendResource,
  V2PapayResource,
  V2RequestOptions,
  V2NotificationRequest,
  V2PapayContractNotification,
  V2PapayPaymentNotification,
  V2PaymentNotification,
  V2RefundNotification,
  V2SandboxOptions,
  V2SandboxNegativeTest,
  V2SandboxResult,
  V2Result,
  V2PaymentScene,
  V2StoreInfo,
  V2ItemDetail,
  V2Promotion,
  V2Credentials,
  V2SignType,
  V2Operation,
  V2Certificate,
  V2Transport,
  V2TransportRequest,
  V2RedPacketLaunch,
  V2BankCode,
  V2SharingAllocation,
  V2SharingReceiver,
  V2SharingAccount,
  V2SharingDetail,
  V2RefundRow,
  V2Params,
  V2H5Scene,
  V2ReportTrade,
  V2PapayFrontend,
  V2PapayJsapiParams,
  V2PapayMiniappParams,
  V2PapayMiniappLaunch,
  V2PapayAppLaunch,
  V2PapayLegacyAppLaunch,
  V2Coupon,
  V2CouponUrlParams,
  V2PaymentParams,
  V2PaymentResult,
  V2ContractPaymentParams,
  V2ContractPaymentResult,
} from './v2/index.js'
export {
  brandMemberAttach,
  brandMemberLaunch,
  type BrandMemberAttachParams,
  type BrandMemberLaunch,
} from './resources/brand-frontend.js'
export {
  productCouponReceiveLaunch,
  productCouponUseLaunch,
  type ProductCouponReceiveLaunch,
  type ProductCouponUseLaunch,
  type ProductCouponUseLaunchParams,
} from './resources/product-frontend.js'

export {
  payScoreConfirmLaunch,
  type PayScoreConfirmLaunchParams,
  type PayScoreConfirmLaunchResult,
} from './resources/pay-score-frontend.js'
export {
  mobilePlusSignLaunch,
  parkingServiceLaunch,
  parkingRepaymentLaunch,
  isParkingRepaymentDue,
  type MobilePlusSignLaunchParams,
  type MobilePlusSignLaunch,
  type ParkingServiceLaunchParams,
  type ParkingServiceLaunch,
  type ParkingRepaymentLaunchParams,
  type ParkingRepaymentLaunch,
} from './resources/traffic-frontend.js'
