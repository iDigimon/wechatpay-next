import type { X402Client } from 'wechatpay-next/x402'
import {
  APIPromise as RootPromise,
  type PartnerClient,
  type TransactionById,
  type WeChatPay,
} from 'wechatpay-next'
import {
  APIPromise,
  type PayV2Client,
  type ResponseInfo,
  type V2PapayContractNotification,
  type V2PapayPaymentNotification,
  type V2Result,
  type WithResponse,
} from 'wechatpay-next/v2'
import * as resources from './resources.mjs'
import * as legacy from './v2-only.mjs'

// 验包时本文件只与两个封装库的生成声明放在一起，不解析它们的源码。
const query: APIPromise<V2Result<'pay.orderQuery'>> = legacy.query('ORDER123')
APIPromise satisfies typeof RootPromise
query satisfies RootPromise<V2Result<'pay.orderQuery'>>
const bill: WithResponse<Buffer> = await legacy.bill('20261201')
const response: ResponseInfo = bill.response
void [query, response]

resources.preorder satisfies X402Client['preorder']
resources.paymentRequired satisfies X402Client['paymentRequired']
resources.transaction satisfies WeChatPay['transaction']
resources.transactions satisfies WeChatPay['transactions']
resources.transactions({ transaction_id: 'T1' }) satisfies RootPromise<TransactionById>
resources.native satisfies WeChatPay['transaction']['native']
resources.jsapi satisfies WeChatPay['transaction']['jsapi']
resources.refunds satisfies WeChatPay['refunds']
resources.frontend satisfies WeChatPay['frontend']
resources.partnerTransaction satisfies PartnerClient['transaction']
resources.partnerTransactions satisfies PartnerClient['transactions']
resources.partnerTransactions({ sub_mchid: '123', out_trade_no: 'ORDER123' })
resources.partnerNative satisfies PartnerClient['transaction']['native']
resources.partnerJsapi satisfies PartnerClient['transaction']['jsapi']
resources.partnerRefunds satisfies PartnerClient['refunds']
resources.partnerFrontend satisfies PartnerClient['frontend']
resources.payGifts satisfies WeChatPay['marketing']['payGifts']
resources.partnerPayGifts satisfies PartnerClient['marketing']['payGifts']
resources.openingConfirmations satisfies PartnerClient['openingConfirmations']
resources.openingConfirmations
  .get({ applyment_id: '18446744073709551615' })
  .then((x) => x.applyment_state)
resources.legacyCancellations satisfies PartnerClient['ecommerce']['legacyCancellations']
resources.legacyViolationCallbacks satisfies PartnerClient['legacyViolationCallbacks']
resources.v2Frontend satisfies PayV2Client['frontend']
legacy.frontend satisfies PayV2Client['frontend']
legacy.pay satisfies PayV2Client['pay']
legacy.secapi satisfies PayV2Client['secapi']
legacy.risk satisfies PayV2Client['risk']
legacy.mmpaysptrans satisfies PayV2Client['mmpaysptrans']
legacy.mmpaymkttransfers satisfies PayV2Client['mmpaymkttransfers']
legacy.redPacketLaunch satisfies PayV2Client['frontend']['redPacket']
legacy.papay satisfies PayV2Client['papay']
legacy.papayFrontend satisfies PayV2Client['frontend']['papay']
legacy.parseContract(Buffer.alloc(0)) satisfies Promise<V2PapayContractNotification>
legacy.parsePayment(Buffer.alloc(0)) satisfies Promise<V2PapayPaymentNotification>
resources.papay satisfies WeChatPay['papay']
resources.papay.notify({
  contract_id: '123',
  estimated_amount: { amount: 75 },
}) satisfies RootPromise<void>
// @ts-expect-error 预扣费通知只对直连商户开放。
resources.papay satisfies PartnerClient['papay']
legacy.shorten('weixin://wxpay/bizpayurl?sr=1') satisfies APIPromise<V2Result<'tools.shortUrl'>>

// 同样的方法签名不足以代替客户端绑定的资源实例。
// @ts-expect-error 缺少实际客户端绑定。
const fake: WeChatPay['frontend'] = {
  payment: resources.frontend.payment,
  transfer: resources.frontend.transfer,
}
void fake
resources.transactionApp satisfies WeChatPay['transaction']['app']
resources.transactionH5 satisfies WeChatPay['transaction']['h5']
resources.combineTransaction satisfies WeChatPay['combineTransaction']
resources.combineTransactions satisfies WeChatPay['combineTransactions']
resources.combineTransactions({ combine_out_trade_no: 'C1' })
resources.combineTransactionApp satisfies WeChatPay['combineTransaction']['app']
resources.combineTransactionH5 satisfies WeChatPay['combineTransaction']['h5']
resources.combineTransactionNative satisfies WeChatPay['combineTransaction']['native']
resources.combineTransactionJsapi satisfies WeChatPay['combineTransaction']['jsapi']
resources.bills satisfies WeChatPay['bills']
resources.certificates satisfies WeChatPay['certificates']
resources.security satisfies WeChatPay['security']
resources.partnerTransactionApp satisfies PartnerClient['transaction']['app']
resources.partnerTransactionH5 satisfies PartnerClient['transaction']['h5']
resources.partnerCombineTransaction satisfies PartnerClient['combineTransaction']
resources.partnerCombineTransactions satisfies PartnerClient['combineTransactions']
resources.partnerCombineTransactionApp satisfies PartnerClient['combineTransaction']['app']
resources.partnerCombineTransactionH5 satisfies PartnerClient['combineTransaction']['h5']
resources.partnerCombineTransactionNative satisfies PartnerClient['combineTransaction']['native']
resources.partnerCombineTransactionJsapi satisfies PartnerClient['combineTransaction']['jsapi']
resources.partnerBills satisfies PartnerClient['bills']
resources.partnerCertificates satisfies PartnerClient['certificates']
resources.partnerSecurity satisfies PartnerClient['security']
resources.complaints satisfies WeChatPay['complaints']
resources.complaintImages satisfies WeChatPay['complaints']['images']
resources.complaintNotifications satisfies WeChatPay['complaints']['notifications']
resources.partnerComplaints satisfies PartnerClient['complaints']
resources.partnerComplaintImages satisfies PartnerClient['complaints']['images']
resources.partnerComplaintNotifications satisfies PartnerClient['complaints']['notifications']
resources.partnerComplaintImages.download({ media_id: 'test' }) satisfies RootPromise<Buffer>
resources.complaintNotifications.delete({}) satisfies RootPromise<void>
// @ts-expect-error 直连与合作伙伴投诉详情的商户归属不同。
resources.complaints satisfies PartnerClient['complaints']
resources.partnerMedia satisfies PartnerClient['media']
resources.partnerBanks satisfies PartnerClient['banks']
resources.subMerchants satisfies PartnerClient['subMerchants']
resources.subApplications satisfies PartnerClient['subMerchants']['applications']
resources.subSettlement satisfies PartnerClient['subMerchants']['settlement']
resources.subLimitations satisfies PartnerClient['subMerchants']['limitations']
resources.subVerifications satisfies PartnerClient['subMerchants']['verifications']
// @ts-expect-error 服务商查询管控必须指定子商户号。
resources.subLimitations.get({ mchid: '1900000109' })
resources.profitSharing satisfies WeChatPay['profitSharing']
resources.profitSharingReceivers satisfies WeChatPay['profitSharing']['receivers']
resources.profitSharingReturns satisfies WeChatPay['profitSharing']['returns']
resources.profitSharingBill satisfies WeChatPay['bills']['profitSharing']
resources.partnerProfitSharing satisfies PartnerClient['profitSharing']
resources.partnerProfitSharingReceivers satisfies PartnerClient['profitSharing']['receivers']
resources.partnerProfitSharingReturns satisfies PartnerClient['profitSharing']['returns']
resources.partnerProfitSharingBill satisfies PartnerClient['bills']['profitSharing']
resources.partnerMerchantConfigs satisfies PartnerClient['profitSharing']['merchantConfigs']
resources.transfers satisfies WeChatPay['transfers']
resources.transferAuthorizations satisfies WeChatPay['transfers']['authorizations']
resources.transferReceipts satisfies WeChatPay['transfers']['receipts']
resources.transferFrontend satisfies WeChatPay['frontend']['transfer']
resources.transferFrontend({ channel: 'jsapi', package_info: 'AB+/=' }) satisfies {
  appId: string
  mchId: string
  package: string
}
// @ts-expect-error 直连转账不能通过服务商前端资源发起。
void resources.partnerFrontend.transfer
resources.ecommerce satisfies PartnerClient['ecommerce']
resources.marketing satisfies WeChatPay['marketing']
resources.marketingFavor satisfies WeChatPay['marketing']['favor']
resources.marketingFavorStocks satisfies WeChatPay['marketing']['favor']['stocks']
resources.marketingFavorCoupons satisfies WeChatPay['marketing']['favor']['coupons']
resources.marketingFavorCallbacks satisfies WeChatPay['marketing']['favor']['callbacks']
resources.marketingMedia satisfies WeChatPay['marketing']['media']
resources.marketingFavorFlows satisfies WeChatPay['marketing']['favor']['flows']
resources.marketingPartnerships satisfies WeChatPay['marketing']['partnerships']
resources.marketingBusiFavor satisfies WeChatPay['marketing']['busiFavor']
resources.marketingBusiFavorStocks satisfies WeChatPay['marketing']['busiFavor']['stocks']
resources.marketingBusiFavorCoupons satisfies WeChatPay['marketing']['busiFavor']['coupons']
resources.businessCircle satisfies WeChatPay['businessCircle']
resources.smartGuide satisfies WeChatPay['smartGuide']
resources.smartGuideGuides satisfies WeChatPay['smartGuide']['guides']
resources.partnerMarketing satisfies PartnerClient['marketing']
resources.partnerMarketingFavor satisfies PartnerClient['marketing']['favor']
resources.partnerMarketingFavorStocks satisfies PartnerClient['marketing']['favor']['stocks']
resources.partnerMarketingFavorCoupons satisfies PartnerClient['marketing']['favor']['coupons']
resources.partnerMarketingFavorCallbacks satisfies PartnerClient['marketing']['favor']['callbacks']
resources.partnerMarketingMedia satisfies PartnerClient['marketing']['media']
resources.partnerMarketingFavorFlows satisfies PartnerClient['marketing']['favor']['flows']
resources.partnerMarketingPartnerships satisfies PartnerClient['marketing']['partnerships']
resources.partnerMarketingBusiFavor satisfies PartnerClient['marketing']['busiFavor']
resources.partnerMarketingBusiFavorStocks satisfies PartnerClient['marketing']['busiFavor']['stocks']
resources.partnerMarketingBusiFavorCoupons satisfies PartnerClient['marketing']['busiFavor']['coupons']
resources.partnerBusinessCircle satisfies PartnerClient['businessCircle']
resources.partnerSmartGuide satisfies PartnerClient['smartGuide']
resources.partnerSmartGuideGuides satisfies PartnerClient['smartGuide']['guides']
resources.ecommerceBalances satisfies PartnerClient['ecommerce']['balances']
resources.ecommerceBalancesSubMerchants satisfies PartnerClient['ecommerce']['balances']['subMerchants']
resources.ecommerceWithdrawals satisfies PartnerClient['ecommerce']['withdrawals']
resources.ecommerceWithdrawalsSubMerchants satisfies PartnerClient['ecommerce']['withdrawals']['subMerchants']
resources.ecommerceWithdrawalsDayEnd satisfies PartnerClient['ecommerce']['withdrawals']['dayEnd']
resources.ecommerceBills satisfies PartnerClient['ecommerce']['bills']
resources.ecommerceOverseas satisfies PartnerClient['ecommerce']['overseas']
resources.ecommerceApplications satisfies PartnerClient['ecommerce']['applications']
resources.cancellations satisfies PartnerClient['ecommerce']['cancellations']
resources.subjects satisfies PartnerClient['ecommerce']['subjects']
resources.subjectChanges satisfies PartnerClient['ecommerce']['subjectChanges']
resources.ecommerceApplications.get({ applyment_id: '9223372036854775807' })
resources.subjectChanges.get({ merchant_code: '123', out_request_no: 'A1' })
// @ts-expect-error 查询业务编号必须配合商户号
resources.subjectChanges.get({ out_request_no: 'A1' })
// @ts-expect-error 注销单号是文本
resources.cancellations.get({ applyment_id: 123 })
resources.ecommerceTransaction satisfies PartnerClient['ecommerce']['transaction']
resources.ecommerceTransactions satisfies PartnerClient['ecommerce']['transactions']
resources.ecommerceTransactions({ sub_mchid: '123', transaction_id: 'T1' })
resources.ecommerceCombineTransaction satisfies PartnerClient['ecommerce']['combineTransaction']
resources.ecommerceCombineTransactions satisfies PartnerClient['ecommerce']['combineTransactions']
resources.ecommerceProfitSharing satisfies PartnerClient['ecommerce']['profitSharing']
resources.ecommerceProfitSharingReceivers satisfies PartnerClient['ecommerce']['profitSharing']['receivers']
resources.ecommerceProfitSharingReturns satisfies PartnerClient['ecommerce']['profitSharing']['returns']
resources.ecommerceSubsidies satisfies PartnerClient['ecommerce']['subsidies']
resources.ecommerceRefunds satisfies PartnerClient['ecommerce']['refunds']
resources.ecommerceTransactionNative satisfies PartnerClient['ecommerce']['transaction']['native']
resources.ecommerceTransactionApp satisfies PartnerClient['ecommerce']['transaction']['app']
resources.ecommerceTransactionJsapi satisfies PartnerClient['ecommerce']['transaction']['jsapi']
resources.ecommerceTransactionH5 satisfies PartnerClient['ecommerce']['transaction']['h5']
resources.ecommerceCombineTransactionNative satisfies PartnerClient['ecommerce']['combineTransaction']['native']
resources.ecommerceCombineTransactionApp satisfies PartnerClient['ecommerce']['combineTransaction']['app']
resources.ecommerceCombineTransactionJsapi satisfies PartnerClient['ecommerce']['combineTransaction']['jsapi']
resources.ecommerceCombineTransactionH5 satisfies PartnerClient['ecommerce']['combineTransaction']['h5']
resources.partnerBrand satisfies PartnerClient['brand']
resources.partnerBrandApplications satisfies PartnerClient['brand']['applications']
resources.partnerBrandCards satisfies PartnerClient['brand']['cards']
resources.partnerBrandCardsLinks satisfies PartnerClient['brand']['cards']['links']
resources.partnerBrandStores satisfies PartnerClient['brand']['stores']
resources.partnerBrandAuthorities satisfies PartnerClient['brand']['authorities']
resources.partnerBrandProfitSharing satisfies PartnerClient['brand']['profitSharing']
resources.partnerBrandProfitSharingReturns satisfies PartnerClient['brand']['profitSharing']['returns']
resources.partnerBrandProfitSharingReceivers satisfies PartnerClient['brand']['profitSharing']['receivers']
resources.partnerBrandMembers satisfies PartnerClient['brand']['members']
resources.partnerBrandMembersCards satisfies PartnerClient['brand']['members']['cards']
resources.partnerBrandMembersUserCards satisfies PartnerClient['brand']['members']['userCards']
resources.partnerBrandMembersPreAuthTokens satisfies PartnerClient['brand']['members']['preAuthTokens']
resources.partnerBrandMembersFeeds satisfies PartnerClient['brand']['members']['feeds']
resources.partnerBrandMembersDiscountActivities satisfies PartnerClient['brand']['members']['discountActivities']
resources.partnerBrandMembersPoints satisfies PartnerClient['brand']['members']['points']
resources.marketingMemberCards satisfies WeChatPay['marketing']['memberCards']
resources.partnerMarketingMemberCards satisfies PartnerClient['marketing']['memberCards']
resources.partnerMarketingGoldPlan satisfies PartnerClient['marketing']['goldPlan']
resources.partnerMarketingDeliveryPlans satisfies PartnerClient['marketing']['deliveryPlans']
resources.partnerMarketingDeliveryPlansCallbacks satisfies PartnerClient['marketing']['deliveryPlans']['callbacks']
resources.partnerMarketingProductCoupons satisfies PartnerClient['marketing']['productCoupons']
resources.partnerMarketingProductCouponsMedia satisfies PartnerClient['marketing']['productCoupons']['media']
resources.partnerMarketingProductCouponsCallbacks satisfies PartnerClient['marketing']['productCoupons']['callbacks']
resources.partnerMarketingProductCouponsImageTasks satisfies PartnerClient['marketing']['productCoupons']['imageTasks']
resources.partnerMarketingProductCouponsStocks satisfies PartnerClient['marketing']['productCoupons']['stocks']
resources.partnerMarketingProductCouponsStockBundles satisfies PartnerClient['marketing']['productCoupons']['stockBundles']
resources.partnerMarketingProductCouponsUsers satisfies PartnerClient['marketing']['productCoupons']['users']
resources.partnerMarketingProductCouponsUserBundles satisfies PartnerClient['marketing']['productCoupons']['userBundles']
resources.payScore satisfies WeChatPay['payScore']
resources.payScoreOrders satisfies WeChatPay['payScore']['orders']
resources.partnerPayScore satisfies PartnerClient['payScore']
resources.partnerPayScoreOrders satisfies PartnerClient['payScore']['orders']
resources.mobilePlus satisfies WeChatPay['mobilePlus']
resources.mobilePlusContracts satisfies WeChatPay['mobilePlus']['contracts']
resources.mobilePlusOrders satisfies WeChatPay['mobilePlus']['orders']
resources.parking satisfies WeChatPay['parking']
resources.parkingEntries satisfies WeChatPay['parking']['entries']
resources.parkingServices satisfies WeChatPay['parking']['services']
resources.parkingOrders satisfies WeChatPay['parking']['orders']
resources.partnerMobilePlus satisfies PartnerClient['mobilePlus']
resources.partnerMobilePlusContracts satisfies PartnerClient['mobilePlus']['contracts']
resources.partnerMobilePlusOrders satisfies PartnerClient['mobilePlus']['orders']
resources.partnerParking satisfies PartnerClient['parking']
resources.partnerParkingEntries satisfies PartnerClient['parking']['entries']
resources.partnerParkingServices satisfies PartnerClient['parking']['services']
resources.partnerParkingOrders satisfies PartnerClient['parking']['orders']
resources.partnerParkingReminders satisfies PartnerClient['parking']['reminders']
resources.partnerParkingRemindersApplications satisfies PartnerClient['parking']['reminders']['applications']
resources.payScoreRefunds satisfies WeChatPay['payScore']['refunds']
resources.partnerPayScoreRefunds satisfies PartnerClient['payScore']['refunds']
resources.mobilePlusRefunds satisfies WeChatPay['mobilePlus']['refunds']
resources.partnerMobilePlusRefunds satisfies PartnerClient['mobilePlus']['refunds']
resources.parkingRefunds satisfies WeChatPay['parking']['refunds']
resources.partnerParkingRefunds satisfies PartnerClient['parking']['refunds']
resources.medical satisfies WeChatPay['medical']
resources.medicalOrders satisfies WeChatPay['medical']['orders']
resources.medicalRefunds satisfies WeChatPay['medical']['refunds']
resources.partnerMedical satisfies PartnerClient['medical']
resources.partnerMedicalOrders satisfies PartnerClient['medical']['orders']
resources.partnerMedicalRefunds satisfies PartnerClient['medical']['refunds']
resources.invoice satisfies PartnerClient['invoice']
resources.invoiceMerchants satisfies PartnerClient['invoice']['merchants']
resources.invoiceTitles satisfies PartnerClient['invoice']['titles']
resources.invoiceTemplates satisfies PartnerClient['invoice']['templates']
resources.invoiceApplications satisfies PartnerClient['invoice']['applications']
resources.invoiceFiles satisfies PartnerClient['invoice']['files']
