// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type { Operation } from '../core/operation.js'
import type * as Types from './models.js'
export interface RequestMap {
  'pay.transactions': {
    params: Types.TransactionGetParams
    result: Types.Transaction | Types.TransactionById
  }
  'pay.transactions.close': { params: Types.TransactionCloseParams; result: void }
  'pay.transactions.native': {
    params: Types.NativePrepayParams
    result: Types.NativePrepayResponse
  }
  'pay.transactions.jsapi': { params: Types.JsapiPrepayParams; result: Types.JsapiPrepayResponse }
  'pay.transactions.app': { params: Types.AppPrepayParams; result: Types.AppPrepayResponse }
  'pay.transactions.h5': { params: Types.H5PrepayParams; result: Types.H5PrepayResponse }
  'refund.domestic.refunds.create': { params: Types.RefundCreateParams; result: Types.Refund }
  'refund.domestic.refunds.get': { params: Types.RefundGetParams; result: Types.Refund }
  'refund.domestic.refunds.applyAbnormalRefund': {
    params: Types.AbnormalRefundParams
    result: Types.Refund
  }
  'refund.domestic.refunds.payScore.create': {
    params: Types.PayScoreRefundCreateParams
    result: Types.PayScoreRefund
  }
  'refund.domestic.refunds.payScore.get': {
    params: Types.RefundGetParams
    result: Types.PayScoreRefund
  }
  'refund.domestic.refunds.mobilePlus.create': {
    params: Types.RefundCreateParams
    result: Types.TrafficRefund
  }
  'refund.domestic.refunds.mobilePlus.get': {
    params: Types.RefundGetParams
    result: Types.TrafficRefund
  }
  'refund.domestic.refunds.parking.create': {
    params: Types.RefundCreateParams
    result: Types.TrafficRefund
  }
  'refund.domestic.refunds.parking.get': {
    params: Types.RefundGetParams
    result: Types.TrafficRefund
  }
  combineTransactions: {
    params: Types.CombineTransactionGetParams
    result: Types.CombineTransaction
  }
  'combineTransactions.jsapi': {
    params: Types.CombineJsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'combineTransactions.app': {
    params: Types.CombineAppPrepayParams
    result: Types.AppPrepayResponse
  }
  'combineTransactions.native': {
    params: Types.CombineNativePrepayParams
    result: Types.NativePrepayResponse
  }
  'combineTransactions.h5': { params: Types.CombineH5PrepayParams; result: Types.H5PrepayResponse }
  'combineTransactions.close': { params: Types.CombineTransactionCloseParams; result: void }
  'bill.tradeBill': { params: Types.TradeBillParams; result: Types.Bill }
  'bill.fundFlowBill': { params: Types.FundFlowBillParams; result: Types.Bill }
  'security.echo': { params: Types.SecurityEchoParams; result: Types.SecurityEcho }
  'certificates.list': { params: Types.CertificateListParams; result: Types.PlatformCertificates }
  'profitSharing.transactions.amounts': {
    params: Types.ProfitSharingRemainingParams
    result: Types.ProfitSharingRemaining
  }
  'profitSharing.orders.get': {
    params: Types.ProfitSharingGetParams
    result: Types.ProfitSharingOrder
  }
  'profitSharing.orders.create': {
    params: Types.ProfitSharingCreateParams
    result: Types.ProfitSharingOrder
  }
  'profitSharing.orders.unfreeze': {
    params: Types.ProfitSharingUnfreezeParams
    result: Types.ProfitSharingOrder
  }
  'profitSharing.bills': { params: Types.ProfitSharingBillParams; result: Types.ProfitSharingBill }
  'profitSharing.receivers.add': {
    params: Types.ProfitSharingReceiverAddParams
    result: Types.ProfitSharingReceiverAddResponse
  }
  'profitSharing.receivers.delete': {
    params: Types.ProfitSharingReceiverDeleteParams
    result: Types.ProfitSharingReceiverDeleteResponse
  }
  'profitSharing.returnOrders.create': {
    params: Types.ProfitSharingReturnCreateParams
    result: Types.ProfitSharingReturn
  }
  'profitSharing.returnOrders.get': {
    params: Types.ProfitSharingReturnGetParams
    result: Types.ProfitSharingReturn
  }
  'fundApp.mchTransfer.transferBills.get': {
    params: Types.TransferGetParams
    result: Types.Transfer
  }
  'fundApp.mchTransfer.transferBills.create': {
    params: Types.TransferCreateParams
    result: Types.TransferCreateResponse
  }
  'fundApp.mchTransfer.transferBills.cancel': {
    params: Types.TransferCancelParams
    result: Types.TransferCancelResponse
  }
  'fundApp.mchTransfer.transferBills.preTransferWithAuthorization': {
    params: Types.TransferCreateWithAuthorizationParams
    result: Types.TransferCreateWithAuthorizationResponse
  }
  'fundApp.mchTransfer.transferBills.transfer': {
    params: Types.TransferCreateAuthorizedParams
    result: Types.AuthorizedTransfer
  }
  'fundApp.mchTransfer.userConfirmAuthorization.create': {
    params: Types.TransferAuthorizationCreateParams
    result: Types.TransferAuthorizationCreateResponse
  }
  'fundApp.mchTransfer.userConfirmAuthorization.get': {
    params: Types.TransferAuthorizationGetParams
    result: Types.TransferAuthorization
  }
  'fundApp.mchTransfer.userConfirmAuthorization.close': {
    params: Types.TransferAuthorizationCloseParams
    result: Types.ClosedTransferAuthorization
  }
  'fundApp.mchTransfer.elecSign.apply': {
    params: Types.TransferReceiptParams
    result: Types.TransferReceiptApplication
  }
  'fundApp.mchTransfer.elecSign.get': {
    params: Types.TransferReceiptParams
    result: Types.TransferReceipt
  }
  'merchantService.complaintsV2.list': {
    params: Types.ComplaintListParams
    result: Types.ComplaintList
  }
  'merchantService.complaintsV2.get': { params: Types.ComplaintGetParams; result: Types.Complaint }
  'merchantService.complaintsV2.negotiationHistorys': {
    params: Types.ComplaintHistoryParams
    result: Types.ComplaintHistory
  }
  'merchantService.complaintsV2.response': { params: Types.ComplaintRespondParams; result: void }
  'merchantService.complaintsV2.complete': { params: Types.ComplaintCompleteParams; result: void }
  'merchantService.complaintsV2.updateRefundProgress': {
    params: Types.ComplaintUpdateRefundProgressParams
    result: void
  }
  'merchantService.complaintsV2.responseImmediateService': {
    params: Types.ComplaintRespondImmediateParams
    result: Types.ComplaintImmediateResponse
  }
  'merchantService.complaintNotifications.create': {
    params: Types.ComplaintNotificationAddressParams
    result: Types.ComplaintNotificationAddress
  }
  'merchantService.complaintNotifications.get': {
    params: Types.ComplaintNotificationEmptyParams
    result: Types.ComplaintNotificationAddress
  }
  'merchantService.complaintNotifications.update': {
    params: Types.ComplaintNotificationAddressParams
    result: Types.ComplaintNotificationAddress
  }
  'merchantService.complaintNotifications.delete': {
    params: Types.ComplaintNotificationEmptyParams
    result: void
  }
  'merchantService.images.upload': {
    params: Types.ComplaintImageUploadParams
    result: Types.ComplaintImageUploaded
  }
  'merchantService.images.download': { params: Types.ComplaintImageDownloadParams; result: Buffer }
  'papay.contracts.notify': { params: Types.PapayNotifyParams; result: void }
  'marketing.favor.couponStocks': {
    params: Types.FavorStockCreateParams
    result: Types.FavorStockCreated
  }
  'marketing.favor.stocks.start': {
    params: Types.FavorStockParams
    result: Types.FavorStockStarted
  }
  'marketing.favor.stocks.pause': { params: Types.FavorStockParams; result: Types.FavorStockPaused }
  'marketing.favor.stocks.restart': {
    params: Types.FavorStockParams
    result: Types.FavorStockRestarted
  }
  'marketing.favor.stocks.list': {
    params: Types.FavorStockListParams
    result: Types.FavorStockPage
  }
  'marketing.favor.stocks.get': { params: Types.FavorStockParams; result: Types.FavorStock }
  'marketing.favor.stocks.merchants': {
    params: Types.FavorStockScopeParams
    result: Types.FavorStockMerchants
  }
  'marketing.favor.stocks.items': {
    params: Types.FavorStockScopeParams
    result: Types.FavorStockItems
  }
  'marketing.favor.stocks.useFlow': { params: Types.FavorFlowParams; result: Types.FavorFlow }
  'marketing.favor.stocks.refundFlow': { params: Types.FavorFlowParams; result: Types.FavorFlow }
  'marketing.favor.users.coupons.list': {
    params: Types.FavorCouponListParams
    result: Types.FavorCouponPage
  }
  'marketing.favor.users.coupons.send': {
    params: Types.FavorCouponSendParams
    result: Types.FavorCouponSent
  }
  'marketing.favor.users.coupons.get': {
    params: Types.FavorCouponGetParams
    result: Types.FavorCoupon
  }
  'marketing.favor.callbacks.get': {
    params: Types.FavorCallbackGetParams
    result: Types.FavorCallback
  }
  'marketing.favor.callbacks.set': {
    params: Types.FavorCallbackSetParams
    result: Types.FavorCallbackUpdated
  }
  'marketing.favor.media.imageUpload': {
    params: Types.MarketingImageParams
    result: Types.MarketingImage
  }
  'marketing.partnerships.build': {
    params: Types.MarketingPartnershipBuildParams
    result: Types.MarketingPartnership
  }
  'marketing.partnerships.list': {
    params: Types.MarketingPartnershipListParams
    result: Types.MarketingPartnershipPage
  }
  'marketing.busiFavor.stocks.create': {
    params: Types.BusiFavorStockCreateParams
    result: Types.BusiFavorStockCreated
  }
  'marketing.busiFavor.users.coupons.list': {
    params: Types.BusiFavorCouponListParams
    result: Types.BusiFavorCouponPage
  }
  'marketing.busiFavor.users.coupons.appids.get': {
    params: Types.BusiFavorCouponGetParams
    result: Types.BusiFavorCoupon
  }
  'marketing.memberCardOpen.cards.codes.rights': {
    params: Types.MemberCardRightsParams
    result: void
  }
  'marketing.payGiftActivity.uniqueThresholdActivity': {
    params: Types.PayGiftCreateParams
    result: Types.PayGiftCreated
  }
  'marketing.payGiftActivity.activities.get': {
    params: Types.PayGiftGetParams
    result: Types.PayGiftActivity
  }
  'marketing.payGiftActivity.activities.list': {
    params: Types.PayGiftListParams
    result: Types.PayGiftPage
  }
  'marketing.payGiftActivity.activities.terminate': {
    params: Types.PayGiftGetParams
    result: Types.PayGiftTerminated
  }
  'marketing.payGiftActivity.activities.merchants.list': {
    params: Types.PayGiftMembersParams
    result: Types.PayGiftMerchantPage
  }
  'marketing.payGiftActivity.activities.merchants.add': {
    params: Types.PayGiftAddParams
    result: Types.PayGiftMerchantsAdded
  }
  'marketing.payGiftActivity.activities.merchants.delete': {
    params: Types.PayGiftRemoveParams
    result: Types.PayGiftMerchantsRemoved
  }
  'marketing.payGiftActivity.activities.goods.list': {
    params: Types.PayGiftMembersParams
    result: Types.PayGiftGoodsPage
  }
  'businessCircle.points.notify': { params: Types.BusinessCircleNotifyPointsParams; result: void }
  'businessCircle.userAuthorizations': {
    params: Types.BusinessCircleGetAuthorizationParams
    result: Types.BusinessCircleAuthorization
  }
  'businessCircle.users.points.commitStatus': {
    params: Types.BusinessCircleGetPointsStatusParams
    result: Types.BusinessCirclePointsStatus
  }
  'businessCircle.parkings': { params: Types.BusinessCircleSyncParkingParams; result: void }
  'smartGuide.guides.list': { params: Types.SmartGuideListParams; result: Types.SmartGuidePage }
  'smartGuide.guides.create': {
    params: Types.SmartGuideCreateParams
    result: Types.SmartGuideCreated
  }
  'smartGuide.guides.update': { params: Types.SmartGuideUpdateParams; result: void }
  'smartGuide.guides.assign': { params: Types.SmartGuideAssignParams; result: void }
  'payScore.serviceOrder.create': {
    params: Types.PayScoreOrderCreateParams
    result: Types.PayScoreOrderCreated
  }
  'payScore.serviceOrder.get': {
    params: Types.PayScoreOrderGetParams
    result: Types.PayScoreOrderDetail
  }
  'payScore.serviceOrder.cancel': {
    params: Types.PayScoreOrderCancelParams
    result: Types.PayScoreOrderCanceled
  }
  'payScore.serviceOrder.complete': {
    params: Types.PayScoreOrderCompleteParams
    result: Types.PayScoreOrderCompleted
  }
  'payScore.serviceOrder.modify': {
    params: Types.PayScoreOrderModifyParams
    result: Types.PayScoreOrderModified
  }
  'payScore.serviceOrder.sync': {
    params: Types.PayScoreOrderSyncParams
    result: Types.PayScoreOrderSynced
  }
  'mobilePlus.contract.presign': {
    params: Types.MobilePlusPresignParams
    result: Types.MobilePlusPresignToken
  }
  'mobilePlus.contract.queryContractByContractNo': {
    params: Types.MobilePlusContractGetParams
    result: Types.MobilePlusContract
  }
  'mobilePlus.contract.queryContractByOutContractNo': {
    params: Types.MobilePlusContractGetByOutContractNoParams
    result: Types.MobilePlusContract
  }
  'mobilePlus.contract.terminateContract': {
    params: Types.MobilePlusTerminateParams
    result: Types.MobilePlusTermination
  }
  'mobilePlus.orders.create': {
    params: Types.MobilePlusOrderCreateParams
    result: Types.MobilePlusOrderAcceptance
  }
  'mobilePlus.orders.get': { params: Types.MobilePlusOrderGetParams; result: Types.MobilePlusOrder }
  'vehicle.parking.parkings.create': {
    params: Types.ParkingEntryCreateParams
    result: Types.ParkingEntry
  }
  'vehicle.parking.services.find': {
    params: Types.ParkingServiceFindParams
    result: Types.ParkingService
  }
  'vehicle.transactions.get': { params: Types.ParkingOrderGetParams; result: Types.ParkingOrder }
  'vehicle.transactions.parking': {
    params: Types.ParkingOrderCreateParams
    result: Types.ParkingOrderAcceptance
  }
  'medIns.orders.create': { params: Types.MedicalOrderCreateParams; result: Types.MedicalOrder }
  'medIns.orders.get': { params: Types.MedicalOrderGetParams; result: Types.MedicalOrder }
  'medIns.refunds.notify': { params: Types.MedicalRefundNotifyParams; result: void }
  'transfer.batches.create': {
    params: Types.LegacyBatchCreateParams
    result: Types.LegacyBatchCreated
  }
  'transfer.batches.get': { params: Types.LegacyBatchGetParams; result: Types.LegacyBatchQuery }
  'transfer.batches.details.get': {
    params: Types.LegacyBatchDetailParams
    result: Types.LegacyBatchDetail
  }
  'transfer.billReceipt.apply': {
    params: Types.LegacyBatchReceiptParams
    result: Types.LegacyBatchReceipt
  }
  'transfer.billReceipt.get': {
    params: Types.LegacyBatchReceiptParams
    result: Types.LegacyBatchReceipt
  }
  'transferDetail.electronicReceipts.apply': {
    params: Types.LegacyBatchDetailReceiptParams
    result: Types.LegacyDetailReceipt
  }
  'transferDetail.electronicReceipts.get': {
    params: Types.LegacyBatchDetailReceiptParams
    result: Types.LegacyDetailReceipt
  }
  'partner.pay.partner.transactions': {
    params: Types.PartnerTransactionGetParams
    result: Types.PartnerTransaction | Types.PartnerTransactionById
  }
  'partner.pay.partner.transactions.app': {
    params: Types.PartnerAppPrepayParams
    result: Types.AppPrepayResponse
  }
  'partner.pay.partner.transactions.h5': {
    params: Types.PartnerH5PrepayParams
    result: Types.H5PrepayResponse
  }
  'partner.pay.partner.transactions.close': {
    params: Types.PartnerTransactionCloseParams
    result: void
  }
  'partner.pay.partner.transactions.native': {
    params: Types.PartnerNativePrepayParams
    result: Types.NativePrepayResponse
  }
  'partner.pay.partner.transactions.jsapi': {
    params: Types.PartnerJsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'partner.pay.partner.transactions.ecommerce': {
    params: Types.PartnerTransactionGetParams
    result: Types.PartnerTransactionById | Types.PartnerTransaction
  }
  'partner.pay.partner.transactions.ecommerce.jsapi': {
    params: Types.EcommerceJsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'partner.pay.partner.transactions.ecommerce.app': {
    params: Types.EcommerceAppPrepayParams
    result: Types.AppPrepayResponse
  }
  'partner.pay.partner.transactions.ecommerce.h5': {
    params: Types.EcommerceH5PrepayParams
    result: Types.H5PrepayResponse
  }
  'partner.pay.partner.transactions.ecommerce.native': {
    params: Types.EcommerceNativePrepayParams
    result: Types.NativePrepayResponse
  }
  'partner.pay.partner.transactions.ecommerce.close': {
    params: Types.PartnerTransactionCloseParams
    result: void
  }
  'partner.refund.domestic.refunds.create': {
    params: Types.PartnerRefundCreateParams
    result: Types.Refund
  }
  'partner.refund.domestic.refunds.get': {
    params: Types.PartnerRefundGetParams
    result: Types.Refund
  }
  'partner.refund.domestic.refunds.applyAbnormalRefund': {
    params: Types.PartnerAbnormalRefundParams
    result: Types.Refund
  }
  'partner.refund.domestic.refunds.payScore.create': {
    params: Types.PartnerPayScoreRefundCreateParams
    result: Types.PartnerPayScoreRefund
  }
  'partner.refund.domestic.refunds.payScore.get': {
    params: Types.PartnerRefundGetParams
    result: Types.PartnerPayScoreRefund
  }
  'partner.refund.domestic.refunds.mobilePlus.create': {
    params: Types.PartnerRefundCreateParams
    result: Types.TrafficRefund
  }
  'partner.refund.domestic.refunds.mobilePlus.get': {
    params: Types.PartnerRefundGetParams
    result: Types.TrafficRefund
  }
  'partner.refund.domestic.refunds.parking.create': {
    params: Types.PartnerRefundCreateParams
    result: Types.TrafficRefund
  }
  'partner.refund.domestic.refunds.parking.get': {
    params: Types.PartnerRefundGetParams
    result: Types.TrafficRefund
  }
  'partner.combineTransactions': {
    params: Types.CombineTransactionGetParams
    result: Types.PartnerCombineTransaction
  }
  'partner.combineTransactions.jsapi': {
    params: Types.PartnerCombineJsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'partner.combineTransactions.app': {
    params: Types.PartnerCombineAppPrepayParams
    result: Types.AppPrepayResponse
  }
  'partner.combineTransactions.native': {
    params: Types.PartnerCombineNativePrepayParams
    result: Types.NativePrepayResponse
  }
  'partner.combineTransactions.h5': {
    params: Types.PartnerCombineH5PrepayParams
    result: Types.H5PrepayResponse
  }
  'partner.combineTransactions.close': {
    params: Types.PartnerCombineTransactionCloseParams
    result: void
  }
  'partner.combineTransactions.ecommerce': {
    params: Types.CombineTransactionGetParams
    result: Types.PartnerEcommerceCombineTransaction
  }
  'partner.combineTransactions.ecommerce.jsapi': {
    params: Types.EcommerceCombineJsapiPrepayParams
    result: Types.JsapiPrepayResponse
  }
  'partner.combineTransactions.ecommerce.app': {
    params: Types.EcommerceCombineAppPrepayParams
    result: Types.AppPrepayResponse
  }
  'partner.combineTransactions.ecommerce.h5': {
    params: Types.EcommerceCombineH5PrepayParams
    result: Types.H5PrepayResponse
  }
  'partner.combineTransactions.ecommerce.native': {
    params: Types.EcommerceCombineNativePrepayParams
    result: Types.NativePrepayResponse
  }
  'partner.combineTransactions.ecommerce.close': {
    params: Types.PartnerCombineTransactionCloseParams
    result: void
  }
  'partner.bill.tradeBill': { params: Types.PartnerTradeBillParams; result: Types.Bill }
  'partner.bill.tradeBill.ecommerce': { params: Types.PartnerTradeBillParams; result: Types.Bill }
  'partner.bill.fundFlowBill': { params: Types.FundFlowBillParams; result: Types.Bill }
  'partner.bill.fundFlowBill.ecommerce': { params: Types.FundFlowBillParams; result: Types.Bill }
  'partner.bill.subMerchantFundFlowBill': {
    params: Types.SubMerchantFundFlowBillParams
    result: Types.SubMerchantBill
  }
  'partner.security.echo': { params: Types.SecurityEchoParams; result: Types.SecurityEcho }
  'partner.certificates.list': {
    params: Types.CertificateListParams
    result: Types.PlatformCertificates
  }
  'partner.profitSharing.transactions.amounts': {
    params: Types.ProfitSharingRemainingParams
    result: Types.ProfitSharingRemaining
  }
  'partner.profitSharing.merchantConfigs': {
    params: Types.ProfitSharingMaxRatioParams
    result: Types.ProfitSharingMaxRatio
  }
  'partner.profitSharing.orders.get': {
    params: Types.PartnerProfitSharingGetParams
    result: Types.PartnerProfitSharingOrder
  }
  'partner.profitSharing.orders.create': {
    params: Types.PartnerProfitSharingCreateParams
    result: Types.PartnerProfitSharingOrder
  }
  'partner.profitSharing.orders.unfreeze': {
    params: Types.PartnerProfitSharingUnfreezeParams
    result: Types.PartnerProfitSharingOrder
  }
  'partner.profitSharing.bills': {
    params: Types.PartnerProfitSharingBillParams
    result: Types.ProfitSharingBill
  }
  'partner.profitSharing.bills.ecommerce': {
    params: Types.PartnerProfitSharingBillParams
    result: Types.ProfitSharingBill
  }
  'partner.profitSharing.receivers.add': {
    params: Types.PartnerProfitSharingReceiverAddParams
    result: Types.PartnerProfitSharingReceiverAddResponse
  }
  'partner.profitSharing.receivers.delete': {
    params: Types.PartnerProfitSharingReceiverDeleteParams
    result: Types.PartnerProfitSharingReceiverDeleteResponse
  }
  'partner.profitSharing.returnOrders.create': {
    params: Types.PartnerProfitSharingReturnCreateParams
    result: Types.PartnerProfitSharingReturn
  }
  'partner.profitSharing.returnOrders.get': {
    params: Types.PartnerProfitSharingReturnGetParams
    result: Types.PartnerProfitSharingReturn
  }
  'partner.merchant.media.upload': {
    params: Types.PartnerMediaUploadParams
    result: Types.PartnerMedia
  }
  'partner.merchant.media.videoUpload': {
    params: Types.PartnerMediaUploadParams
    result: Types.PartnerMedia
  }
  'partner.merchant.fund.balance.get': {
    params: Types.EcommerceBalanceGetParams
    result: Types.EcommerceBalance
  }
  'partner.merchant.fund.dayEndBalance': {
    params: Types.EcommerceBalanceDayEndParams
    result: Types.EcommerceBalance
  }
  'partner.merchant.fund.withdraw.create': {
    params: Types.EcommerceWithdrawalCreateParams
    result: Types.EcommerceWithdrawalCreated
  }
  'partner.merchant.fund.withdraw.get': {
    params: Types.EcommerceWithdrawalGetParams
    result: Types.EcommerceWithdrawalDetail
  }
  'partner.merchant.fund.withdraw.billType': {
    params: Types.EcommerceExceptionBillParams
    result: Types.Bill
  }
  'partner.compliance.inactiveMerchantIdentityVerification.merchants.create': {
    params: Types.InactiveVerificationCreateParams
    result: Types.InactiveVerificationCreated
  }
  'partner.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get': {
    params: Types.InactiveVerificationGetParams
    result: Types.InactiveVerification
  }
  'partner.capital.capitalLhh.banks.personalBanking': {
    params: Types.BankListParams
    result: Types.BankList
  }
  'partner.capital.capitalLhh.banks.corporateBanking': {
    params: Types.BankListParams
    result: Types.BankList
  }
  'partner.capital.capitalLhh.banks.branches': {
    params: Types.BankBranchListParams
    result: Types.BankBranchList
  }
  'partner.applyment4sub.applyment.create': {
    params: Types.SubApplicationCreateParams
    result: Types.SubApplicationCreated
  }
  'partner.applyment4sub.applyment.get': {
    params: Types.SubApplicationGetParams
    result: Types.SubApplication
  }
  'partner.apply4sub.subMerchants.modifySettlement': {
    params: Types.SubSettlementModifyParams
    result: Types.SubSettlementModifyResponse
  }
  'partner.apply4sub.subMerchants.settlement.get': {
    params: Types.SubSettlementGetParams
    result: Types.SubSettlement
  }
  'partner.apply4sub.subMerchants.application.get': {
    params: Types.SubSettlementGetApplicationParams
    result: Types.SubSettlementApplication
  }
  'partner.mchOperationManage.merchantLimitations.get': {
    params: Types.SubMerchantLimitationsParams
    result: Types.SubMerchantLimitations
  }
  'partner.merchantService.complaintsV2.list': {
    params: Types.ComplaintListParams
    result: Types.PartnerComplaintList
  }
  'partner.merchantService.complaintsV2.get': {
    params: Types.ComplaintGetParams
    result: Types.PartnerComplaint
  }
  'partner.merchantService.complaintsV2.negotiationHistorys': {
    params: Types.ComplaintHistoryParams
    result: Types.ComplaintHistory
  }
  'partner.merchantService.complaintsV2.response': {
    params: Types.ComplaintRespondParams
    result: void
  }
  'partner.merchantService.complaintsV2.complete': {
    params: Types.ComplaintCompleteParams
    result: void
  }
  'partner.merchantService.complaintsV2.updateRefundProgress': {
    params: Types.ComplaintUpdateRefundProgressParams
    result: void
  }
  'partner.merchantService.complaintsV2.responseImmediateService': {
    params: Types.ComplaintRespondImmediateParams
    result: Types.ComplaintImmediateResponse
  }
  'partner.merchantService.complaintNotifications.create': {
    params: Types.ComplaintNotificationAddressParams
    result: Types.ComplaintNotificationAddress
  }
  'partner.merchantService.complaintNotifications.get': {
    params: Types.ComplaintNotificationEmptyParams
    result: Types.ComplaintNotificationAddress
  }
  'partner.merchantService.complaintNotifications.update': {
    params: Types.ComplaintNotificationAddressParams
    result: Types.ComplaintNotificationAddress
  }
  'partner.merchantService.complaintNotifications.delete': {
    params: Types.ComplaintNotificationEmptyParams
    result: void
  }
  'partner.merchantService.images.upload': {
    params: Types.ComplaintImageUploadParams
    result: Types.ComplaintImageUploaded
  }
  'partner.merchantService.images.download': {
    params: Types.ComplaintImageDownloadParams
    result: Buffer
  }
  'partner.ecommerce.applyments.create': {
    params: Types.EcommerceApplicationCreateParams
    result: Types.EcommerceApplicationCreated
  }
  'partner.ecommerce.applyments.get': {
    params: Types.EcommerceApplicationGetParams
    result: Types.EcommerceApplication
  }
  'partner.ecommerce.applyments.revoke': {
    params: Types.EcommerceApplicationRevokeParams
    result: Types.EcommerceApplicationRevoked
  }
  'partner.ecommerce.account.applyCancelWithdraw.validateCancel': {
    params: Types.EcommerceCancellationValidateParams
    result: Types.EcommerceCancellationEligibility
  }
  'partner.ecommerce.account.applyCancelWithdraw.create': {
    params: Types.EcommerceCancellationCreateParams
    result: Types.EcommerceCancellationCreated
  }
  'partner.ecommerce.account.applyCancelWithdraw.get': {
    params: Types.EcommerceCancellationGetParams
    result: Types.EcommerceCancellation
  }
  'partner.ecommerce.account.cancelApplications.create': {
    params: Types.LegacyCancellationCreateParams
    result: Types.LegacyCancellationApplication
  }
  'partner.ecommerce.account.cancelApplications.get': {
    params: Types.LegacyCancellationGetParams
    result: Types.LegacyCancellationApplication
  }
  'partner.ecommerce.account.cancelApplications.media': {
    params: Types.LegacyCancellationUploadParams
    result: Types.LegacyCancellationImage
  }
  'partner.ecommerce.subjectSubMerchants': {
    params: Types.EcommerceSubjectListParams
    result: Types.EcommerceSubjectList
  }
  'partner.ecommerce.profitSharing.orders.create': {
    params: Types.EcommerceSharingCreateParams
    result: Types.EcommerceSharingCreated
  }
  'partner.ecommerce.profitSharing.orders.get': {
    params: Types.EcommerceSharingGetParams
    result: Types.EcommerceSharingOrder
  }
  'partner.ecommerce.profitSharing.orders.amounts': {
    params: Types.EcommerceSharingRemainingParams
    result: Types.EcommerceSharingRemaining
  }
  'partner.ecommerce.profitSharing.returnOrders.create': {
    params: Types.EcommerceSharingReturnCreateParams
    result: Types.EcommerceSharingReturn
  }
  'partner.ecommerce.profitSharing.returnOrders.get': {
    params: Types.EcommerceSharingReturnGetParams
    result: Types.EcommerceSharingReturn
  }
  'partner.ecommerce.profitSharing.finishOrder': {
    params: Types.EcommerceSharingUnfreezeParams
    result: Types.EcommerceSharingUnfrozen
  }
  'partner.ecommerce.profitSharing.receivers.add': {
    params: Types.EcommerceSharingReceiverAddParams
    result: Types.EcommerceSharingReceiver
  }
  'partner.ecommerce.profitSharing.receivers.delete': {
    params: Types.EcommerceSharingReceiverDeleteParams
    result: Types.EcommerceSharingReceiver
  }
  'partner.ecommerce.subsidies.create': {
    params: Types.EcommerceSubsidyCreateParams
    result: Types.EcommerceSubsidy
  }
  'partner.ecommerce.subsidies.return': {
    params: Types.EcommerceSubsidyReturnParams
    result: Types.EcommerceSubsidyReturn
  }
  'partner.ecommerce.subsidies.cancel': {
    params: Types.EcommerceSubsidyCancelParams
    result: Types.EcommerceSubsidyCanceled
  }
  'partner.ecommerce.refunds.apply': {
    params: Types.EcommerceRefundCreateParams
    result: Types.EcommerceRefundCreated
  }
  'partner.ecommerce.refunds.get': {
    params: Types.EcommerceRefundGetParams
    result: Types.EcommerceRefund
  }
  'partner.ecommerce.refunds.returnAdvance.get': {
    params: Types.EcommerceRefundAdvanceParams
    result: Types.EcommerceRefundAdvanceReturn
  }
  'partner.ecommerce.refunds.returnAdvance.create': {
    params: Types.EcommerceRefundAdvanceParams
    result: Types.EcommerceRefundAdvanceReturn
  }
  'partner.ecommerce.refunds.applyAbnormalRefund': {
    params: Types.EcommerceRefundAbnormalParams
    result: Types.EcommerceRefund
  }
  'partner.ecommerce.fund.balance.get': {
    params: Types.EcommerceBalanceSubMerchantGetParams
    result: Types.EcommerceSubMerchantBalance
  }
  'partner.ecommerce.fund.endDayBalance': {
    params: Types.EcommerceBalanceSubMerchantDayEndParams
    result: Types.EcommerceSubMerchantDayEndBalance
  }
  'partner.ecommerce.fund.withdraw.create': {
    params: Types.EcommerceWithdrawalSubMerchantCreateParams
    result: Types.EcommerceWithdrawalSubMerchantCreated
  }
  'partner.ecommerce.fund.withdraw.get': {
    params: Types.EcommerceWithdrawalSubMerchantGetParams
    result: Types.EcommerceWithdrawalSubMerchantDetail
  }
  'partner.ecommerce.bill.fundFlowBill': {
    params: Types.EcommerceFundFlowBillParams
    result: Types.SubMerchantBill
  }
  'partner.mchAlterApply.mchSubjectAlterApplyment.create': {
    params: Types.EcommerceSubjectChangeCreateParams
    result: Types.EcommerceSubjectChangeCreated
  }
  'partner.mchAlterApply.mchSubjectAlterApplyment.revoke': {
    params: Types.EcommerceSubjectChangeRevokeParams
    result: Types.EcommerceSubjectChangeRevoked
  }
  'partner.mchAlterApply.mchSubjectAlterApplyment.get': {
    params: Types.EcommerceSubjectChangeGetParams
    result: Types.EcommerceSubjectChange
  }
  'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create': {
    params: Types.EcommerceWithdrawalDayEndCreateParams
    result: Types.EcommerceWithdrawalDayEndDetail
  }
  'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get': {
    params: Types.EcommerceWithdrawalDayEndGetParams
    result: Types.EcommerceWithdrawalDayEndDetail
  }
  'partner.fundsToOversea.billDownloadUrl': {
    params: Types.EcommerceExchangeBillParams
    result: Types.Bill
  }
  'partner.fundsToOversea.transactions.availableAbroadAmounts': {
    params: Types.EcommerceOverseasRemainingParams
    result: Types.EcommerceOverseasRemaining
  }
  'partner.fundsToOversea.orders.create': {
    params: Types.EcommerceOverseasCreateParams
    result: Types.EcommerceOverseasOrder
  }
  'partner.fundsToOversea.orders.get': {
    params: Types.EcommerceOverseasGetParams
    result: Types.EcommerceOverseasOrder
  }
  'partner.marketing.favor.couponStocks': {
    params: Types.FavorStockCreateParams
    result: Types.FavorStockCreated
  }
  'partner.marketing.favor.stocks.start': {
    params: Types.FavorStockParams
    result: Types.FavorStockStarted
  }
  'partner.marketing.favor.stocks.pause': {
    params: Types.FavorStockParams
    result: Types.FavorStockPaused
  }
  'partner.marketing.favor.stocks.restart': {
    params: Types.FavorStockParams
    result: Types.FavorStockRestarted
  }
  'partner.marketing.favor.stocks.list': {
    params: Types.FavorStockListParams
    result: Types.FavorStockPage
  }
  'partner.marketing.favor.stocks.get': { params: Types.FavorStockParams; result: Types.FavorStock }
  'partner.marketing.favor.stocks.merchants': {
    params: Types.FavorStockScopeParams
    result: Types.FavorStockMerchants
  }
  'partner.marketing.favor.stocks.items': {
    params: Types.FavorStockScopeParams
    result: Types.FavorStockItems
  }
  'partner.marketing.favor.stocks.useFlow': {
    params: Types.FavorFlowParams
    result: Types.FavorFlow
  }
  'partner.marketing.favor.stocks.refundFlow': {
    params: Types.FavorFlowParams
    result: Types.FavorFlow
  }
  'partner.marketing.favor.users.coupons.list': {
    params: Types.FavorCouponListParams
    result: Types.FavorCouponPage
  }
  'partner.marketing.favor.users.coupons.send': {
    params: Types.FavorCouponSendParams
    result: Types.FavorCouponSent
  }
  'partner.marketing.favor.users.coupons.get': {
    params: Types.FavorCouponGetParams
    result: Types.FavorCoupon
  }
  'partner.marketing.favor.callbacks.get': {
    params: Types.FavorCallbackGetParams
    result: Types.FavorCallback
  }
  'partner.marketing.favor.callbacks.set': {
    params: Types.FavorCallbackSetParams
    result: Types.FavorCallbackUpdated
  }
  'partner.marketing.favor.media.imageUpload': {
    params: Types.MarketingImageParams
    result: Types.MarketingImage
  }
  'partner.marketing.partnerships.build': {
    params: Types.MarketingPartnershipBuildParams
    result: Types.MarketingPartnership
  }
  'partner.marketing.partnerships.list': {
    params: Types.MarketingPartnershipListParams
    result: Types.MarketingPartnershipPage
  }
  'partner.marketing.busiFavor.stocks.create': {
    params: Types.PartnerBusiFavorStockCreateParams
    result: Types.BusiFavorStockCreated
  }
  'partner.marketing.busiFavor.users.coupons.list': {
    params: Types.BusiFavorCouponListParams
    result: Types.BusiFavorCouponPage
  }
  'partner.marketing.busiFavor.users.coupons.appids.get': {
    params: Types.BusiFavorCouponGetParams
    result: Types.BusiFavorCoupon
  }
  'partner.marketing.memberCardOpen.cards.codes.rights': {
    params: Types.PartnerMemberCardRightsParams
    result: void
  }
  'partner.marketing.partner.deliveryPlan.deliveryPlans.create': {
    params: Types.DeliveryPlanCreateParams
    result: Types.DeliveryPlanResult
  }
  'partner.marketing.partner.deliveryPlan.deliveryPlans.deliveryPlans': {
    params: Types.DeliveryPlanListParams
    result: Types.DeliveryPlanPage
  }
  'partner.marketing.partner.deliveryPlan.deliveryPlans.update': {
    params: Types.DeliveryPlanUpdateParams
    result: Types.DeliveryPlanResult
  }
  'partner.marketing.partner.deliveryPlan.deliveryPlans.terminate': {
    params: Types.DeliveryPlanTerminateParams
    result: void
  }
  'partner.marketing.partner.deliveryPlan.notifyUrl': {
    params: Types.DeliveryPlanCallbackParams
    result: Types.DeliveryPlanCallback
  }
  'partner.marketing.partner.productCoupon.media.uploadImage': {
    params: Types.ProductCouponUploadParams
    result: Types.ProductCouponImage
  }
  'partner.marketing.partner.productCoupon.productCoupons.create': {
    params: Types.ProductCouponCreateParams
    result: Types.ProductCouponCreated
  }
  'partner.marketing.partner.productCoupon.productCoupons.update': {
    params: Types.ProductCouponUpdateParams
    result: Types.ProductCoupon
  }
  'partner.marketing.partner.productCoupon.productCoupons.get': {
    params: Types.ProductCouponGetParams
    result: Types.ProductCoupon
  }
  'partner.marketing.partner.productCoupon.productCoupons.deactivate': {
    params: Types.ProductCouponDeactivateParams
    result: Types.ProductCoupon
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.create': {
    params: Types.ProductStockCreateParams
    result: Types.ProductStock
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.list': {
    params: Types.ProductStockListParams
    result: Types.ProductStockPage
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.get': {
    params: Types.ProductStockGetParams
    result: Types.ProductStockDetail
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.update': {
    params: Types.ProductStockUpdateParams
    result: Types.ProductStock
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.updateBudget': {
    params: Types.ProductStockBudgetParams
    result: Types.ProductStock
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.deactivate': {
    params: Types.ProductStockDeactivateParams
    result: Types.ProductStock
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.associateStores': {
    params: Types.ProductStockStoresParams
    result: Types.ProductStockStoreResult
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.associatedStores': {
    params: Types.ProductStockStoreListParams
    result: Types.ProductStockStorePage
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.disassociateStores': {
    params: Types.ProductStockStoresParams
    result: Types.ProductStockStoreResult
  }
  'partner.marketing.partner.productCoupon.productCoupons.stocks.uploadCouponCodes': {
    params: Types.ProductStockUploadCodesParams
    result: Types.ProductStockCodeResult
  }
  'partner.marketing.partner.productCoupon.productCoupons.stockBundles.create': {
    params: Types.ProductStockBundleCreateParams
    result: Types.ProductStockBundle
  }
  'partner.marketing.partner.productCoupon.productCoupons.stockBundles.update': {
    params: Types.ProductStockBundleUpdateParams
    result: Types.ProductStockBundle
  }
  'partner.marketing.partner.productCoupon.productCoupons.stockBundles.updateBudget': {
    params: Types.ProductStockBundleBudgetParams
    result: Types.ProductStockBundle
  }
  'partner.marketing.partner.productCoupon.productCoupons.stockBundles.associateStores': {
    params: Types.ProductStockBundleStoresParams
    result: Types.ProductStockStoreResult
  }
  'partner.marketing.partner.productCoupon.productCoupons.stockBundles.disassociateStores': {
    params: Types.ProductStockBundleStoresParams
    result: Types.ProductStockStoreResult
  }
  'partner.marketing.partner.productCoupon.notifyConfigs.get': {
    params: Types.ProductCouponCallbackGetParams
    result: Types.ProductCouponCallback
  }
  'partner.marketing.partner.productCoupon.notifyConfigs.set': {
    params: Types.ProductCouponCallbackSetParams
    result: Types.ProductCouponCallback
  }
  'partner.marketing.partner.productCoupon.imageGenerationTasks.create': {
    params: Types.ProductCouponImageCreateParams
    result: Types.ProductCouponImageReceipt
  }
  'partner.marketing.partner.productCoupon.imageGenerationTasks.get': {
    params: Types.ProductCouponImageTaskParams
    result: Types.ProductCouponImageTask
  }
  'partner.marketing.partner.productCoupon.users.coupons.send': {
    params: Types.ProductUserSendParams
    result: Types.ProductUserCoupon
  }
  'partner.marketing.partner.productCoupon.users.coupons.confirm': {
    params: Types.ProductUserConfirmParams
    result: Types.ProductUserConfirmed
  }
  'partner.marketing.partner.productCoupon.users.coupons.use': {
    params: Types.ProductUserUseParams
    result: Types.ProductUserCoupon
  }
  'partner.marketing.partner.productCoupon.users.coupons.get': {
    params: Types.ProductUserGetParams
    result: Types.ProductUserCoupon
  }
  'partner.marketing.partner.productCoupon.users.coupons.list': {
    params: Types.ProductUserListParams
    result: Types.ProductUserPage
  }
  'partner.marketing.partner.productCoupon.users.coupons.deactivate': {
    params: Types.ProductUserDeactivateParams
    result: Types.ProductUserCoupon
  }
  'partner.marketing.partner.productCoupon.users.coupons.return': {
    params: Types.ProductUserReturnParams
    result: Types.ProductUserReturned
  }
  'partner.marketing.partner.productCoupon.users.preSendCoupon': {
    params: Types.ProductUserPreSendParams
    result: Types.ProductUserPreSendToken
  }
  'partner.marketing.partner.productCoupon.users.couponBundles.send': {
    params: Types.ProductUserBundleSendParams
    result: Types.ProductUserBundle
  }
  'partner.marketing.partner.productCoupon.users.couponBundles.deactivate': {
    params: Types.ProductUserBundleDeactivateParams
    result: Types.ProductUserBundle
  }
  'partner.marketing.partner.productCoupon.users.preSendCouponBundle': {
    params: Types.ProductUserBundlePreSendParams
    result: Types.ProductUserPreSendToken
  }
  'partner.marketing.payGiftActivity.uniqueThresholdActivity': {
    params: Types.PayGiftCreateParams
    result: Types.PayGiftCreated
  }
  'partner.marketing.payGiftActivity.activities.get': {
    params: Types.PayGiftGetParams
    result: Types.PayGiftActivity
  }
  'partner.marketing.payGiftActivity.activities.list': {
    params: Types.PayGiftListParams
    result: Types.PayGiftPage
  }
  'partner.marketing.payGiftActivity.activities.terminate': {
    params: Types.PayGiftGetParams
    result: Types.PayGiftTerminated
  }
  'partner.marketing.payGiftActivity.activities.merchants.list': {
    params: Types.PayGiftMembersParams
    result: Types.PayGiftMerchantPage
  }
  'partner.marketing.payGiftActivity.activities.merchants.add': {
    params: Types.PayGiftAddParams
    result: Types.PayGiftMerchantsAdded
  }
  'partner.marketing.payGiftActivity.activities.merchants.delete': {
    params: Types.PayGiftRemoveParams
    result: Types.PayGiftMerchantsRemoved
  }
  'partner.marketing.payGiftActivity.activities.goods.list': {
    params: Types.PayGiftMembersParams
    result: Types.PayGiftGoodsPage
  }
  'partner.businessCircle.points.notify': {
    params: Types.PartnerBusinessCircleNotifyPointsParams
    result: void
  }
  'partner.businessCircle.userAuthorizations': {
    params: Types.PartnerBusinessCircleGetAuthorizationParams
    result: Types.BusinessCircleAuthorization
  }
  'partner.businessCircle.users.points.commitStatus': {
    params: Types.PartnerBusinessCircleGetPointsStatusParams
    result: Types.BusinessCirclePointsStatus
  }
  'partner.businessCircle.parkings': {
    params: Types.PartnerBusinessCircleSyncParkingParams
    result: void
  }
  'partner.smartGuide.guides.list': {
    params: Types.PartnerSmartGuideListParams
    result: Types.SmartGuidePage
  }
  'partner.smartGuide.guides.create': {
    params: Types.PartnerSmartGuideCreateParams
    result: Types.SmartGuideCreated
  }
  'partner.smartGuide.guides.update': { params: Types.PartnerSmartGuideUpdateParams; result: void }
  'partner.smartGuide.guides.assign': { params: Types.PartnerSmartGuideAssignParams; result: void }
  'partner.brand.applyments.create': {
    params: Types.BrandApplicationCreateParams
    result: Types.BrandApplicationReceipt
  }
  'partner.brand.applyments.get': {
    params: Types.BrandApplicationGetParams
    result: Types.BrandApplication
  }
  'partner.brand.applyments.cancelApplyment': {
    params: Types.BrandApplicationCancelParams
    result: Types.BrandApplicationReceipt
  }
  'partner.brand.card.cardConfigs.create': {
    params: Types.BrandCardCreateParams
    result: Types.BrandCardPreview
  }
  'partner.brand.card.cardConfigs.publish': {
    params: Types.BrandCardPublishParams
    result: Types.BrandCardPublication
  }
  'partner.brand.card.cardConfigs.cancelApplyment': {
    params: Types.BrandCardLookupParams
    result: Types.BrandCardCancellation
  }
  'partner.brand.card.cardConfigs.get': {
    params: Types.BrandCardLookupParams
    result: Types.BrandCardConfiguration
  }
  'partner.brand.card.cardConfigs.previewUrl': {
    params: Types.BrandCardLookupParams
    result: Types.BrandCardPreview
  }
  'partner.brand.card.cardLinks.create': {
    params: Types.BrandCardLinkCreateParams
    result: Types.BrandCardLinkCreated
  }
  'partner.brand.card.cardLinks.unbindCardLink': {
    params: Types.BrandCardLinkUnbindParams
    result: Types.BrandCardLinkUnbound
  }
  'partner.brand.card.cardLinks.cancelApplyment': {
    params: Types.BrandCardLinkGetParams
    result: Types.BrandCardLinkCanceled
  }
  'partner.brand.card.cardLinks.list': {
    params: Types.BrandCardLinkListParams
    result: Types.BrandCardLinkPage
  }
  'partner.brand.card.cardLinks.get': {
    params: Types.BrandCardLinkGetParams
    result: Types.BrandCardLink
  }
  'partner.brand.partner.store.brandStores.create': {
    params: Types.BrandStoreCreateParams
    result: Types.BrandStore
  }
  'partner.brand.partner.store.brandStores.get': {
    params: Types.BrandStoreParams
    result: Types.BrandStore
  }
  'partner.brand.partner.store.brandStores.list': {
    params: Types.BrandStoreListParams
    result: Types.BrandStorePage
  }
  'partner.brand.partner.store.brandStores.update': {
    params: Types.BrandStoreUpdateParams
    result: Types.BrandStore
  }
  'partner.brand.partner.store.brandStores.delete': { params: Types.BrandStoreParams; result: void }
  'partner.brand.partner.store.brandStores.close': {
    params: Types.BrandStoreParams
    result: Types.BrandStoreState
  }
  'partner.brand.partner.store.brandStores.resume': {
    params: Types.BrandStoreParams
    result: Types.BrandStoreState
  }
  'partner.brand.partner.cardMember.cards.create': {
    params: Types.BrandMemberCardCreateParams
    result: Types.BrandMemberCard
  }
  'partner.brand.partner.cardMember.cards.list': {
    params: Types.BrandMemberCardListParams
    result: Types.BrandMemberCardPage
  }
  'partner.brand.partner.cardMember.cards.get': {
    params: Types.BrandMemberCardParams
    result: Types.BrandMemberCard
  }
  'partner.brand.partner.cardMember.cards.update': {
    params: Types.BrandMemberCardUpdateParams
    result: Types.BrandMemberCard
  }
  'partner.brand.partner.cardMember.cards.invalidate': {
    params: Types.BrandMemberCardParams
    result: Types.BrandMemberCard
  }
  'partner.brand.partner.cardMember.userCards.get': {
    params: Types.BrandMemberUserCardParams
    result: Types.BrandMemberUserCard
  }
  'partner.brand.partner.cardMember.userCards.list': {
    params: Types.BrandMemberUserCardListParams
    result: Types.BrandMemberUserCardPage
  }
  'partner.brand.partner.cardMember.userCards.update': {
    params: Types.BrandMemberUserCardUpdateParams
    result: Types.BrandMemberUserCard
  }
  'partner.brand.partner.cardMember.userCards.invalidate': {
    params: Types.BrandMemberUserCardInvalidateParams
    result: Types.BrandMemberUserCard
  }
  'partner.brand.partner.cardMember.userCards.importByOpenid': {
    params: Types.BrandMemberUserCardImportParams
    result: Types.BrandMemberUserCard
  }
  'partner.brand.partner.cardMember.userCards.confirm': {
    params: Types.BrandMemberUserCardConfirmParams
    result: Types.BrandMemberUserCard
  }
  'partner.brand.partner.cardMember.preAuthTokens.create': {
    params: Types.BrandMemberPreAuthTokenParams
    result: Types.BrandMemberPreAuthToken
  }
  'partner.brand.partner.cardMember.userFeeds.create': {
    params: Types.BrandMemberFeedCreateParams
    result: Types.BrandMemberFeed
  }
  'partner.brand.partner.cardMember.memberDiscountActivities.create': {
    params: Types.BrandMemberDiscountActivityCreateParams
    result: Types.BrandMemberDiscountActivity
  }
  'partner.brand.partner.cardMember.userPoints.exchangeCoupon.confirm': {
    params: Types.BrandMemberExchangeConfirmParams
    result: Types.BrandMemberExchange
  }
  'partner.brand.partner.cardMember.userPoints.sync': {
    params: Types.BrandMemberPointsSyncParams
    result: Types.BrandMemberPoints
  }
  'partner.brand.profitSharing.orders.create': {
    params: Types.BrandSharingCreateParams
    result: Types.BrandSharingCreated
  }
  'partner.brand.profitSharing.orders.get': {
    params: Types.BrandSharingGetParams
    result: Types.BrandSharingOrder
  }
  'partner.brand.profitSharing.orders.amounts': {
    params: Types.BrandSharingRemainingParams
    result: Types.BrandSharingRemaining
  }
  'partner.brand.profitSharing.returnOrders.create': {
    params: Types.BrandSharingReturnCreateParams
    result: Types.BrandSharingReturn
  }
  'partner.brand.profitSharing.returnOrders.get': {
    params: Types.BrandSharingReturnGetParams
    result: Types.BrandSharingReturn
  }
  'partner.brand.profitSharing.finishOrder': {
    params: Types.BrandSharingUnfreezeParams
    result: Types.BrandSharingUnfrozen
  }
  'partner.brand.profitSharing.brandConfigs': {
    params: Types.BrandSharingRatioParams
    result: Types.BrandSharingRatio
  }
  'partner.brand.profitSharing.receivers.add': {
    params: Types.BrandSharingReceiverAddParams
    result: Types.BrandSharingReceiver
  }
  'partner.brand.profitSharing.receivers.delete': {
    params: Types.BrandSharingReceiverDeleteParams
    result: Types.BrandSharingReceiver
  }
  'partner.brandBasic.partner.brands.productAuthorities.get': {
    params: Types.BrandAuthorityParams
    result: Types.BrandAuthority
  }
  'partner.goldPlan.merchants.changeGoldPlanStatus': {
    params: Types.GoldPlanChangeParams
    result: Types.GoldPlanMerchant
  }
  'partner.goldPlan.merchants.changeCustomPageStatus': {
    params: Types.GoldPlanReceiptParams
    result: Types.GoldPlanMerchant
  }
  'partner.goldPlan.merchants.setAdvertisingIndustryFilter': {
    params: Types.GoldPlanFilterParams
    result: void
  }
  'partner.goldPlan.merchants.openAdvertisingShow': {
    params: Types.GoldPlanOpenAdsParams
    result: void
  }
  'partner.goldPlan.merchants.closeAdvertisingShow': {
    params: Types.GoldPlanCloseAdsParams
    result: void
  }
  'partner.payScore.partner.serviceOrder.create': {
    params: Types.PartnerPayScoreOrderCreateParams
    result: Types.PartnerPayScoreOrderCreated
  }
  'partner.payScore.partner.serviceOrder.get': {
    params: Types.PartnerPayScoreOrderGetParams
    result: Types.PartnerPayScoreOrderDetail
  }
  'partner.payScore.partner.serviceOrder.cancel': {
    params: Types.PartnerPayScoreOrderCancelParams
    result: void
  }
  'partner.payScore.partner.serviceOrder.complete': {
    params: Types.PartnerPayScoreOrderCompleteParams
    result: void
  }
  'partner.payScore.partner.serviceOrder.modify': {
    params: Types.PartnerPayScoreOrderModifyParams
    result: void
  }
  'partner.payScore.partner.serviceOrder.sync': {
    params: Types.PartnerPayScoreOrderSyncParams
    result: void
  }
  'partner.mobilePlus.contract.presign': {
    params: Types.PartnerMobilePlusPresignParams
    result: Types.MobilePlusPresignToken
  }
  'partner.mobilePlus.contract.queryContractByContractNo': {
    params: Types.MobilePlusContractGetParams
    result: Types.PartnerMobilePlusContract
  }
  'partner.mobilePlus.contract.queryContractByOutContractNo': {
    params: Types.MobilePlusContractGetByOutContractNoParams
    result: Types.PartnerMobilePlusContract
  }
  'partner.mobilePlus.contract.terminateContract': {
    params: Types.PartnerMobilePlusTerminateParams
    result: Types.MobilePlusTermination
  }
  'partner.mobilePlus.orders.create': {
    params: Types.PartnerMobilePlusOrderCreateParams
    result: Types.PartnerMobilePlusOrderAcceptance
  }
  'partner.mobilePlus.orders.get': {
    params: Types.PartnerMobilePlusOrderGetParams
    result: Types.PartnerMobilePlusOrder
  }
  'partner.vehicle.parking.parkings.create': {
    params: Types.PartnerParkingEntryCreateParams
    result: Types.ParkingEntry
  }
  'partner.vehicle.parking.services.find': {
    params: Types.PartnerParkingServiceFindParams
    result: Types.ParkingService
  }
  'partner.vehicle.transactions.get': {
    params: Types.PartnerParkingOrderGetParams
    result: Types.PartnerParkingOrder
  }
  'partner.vehicle.transactions.parking': {
    params: Types.PartnerParkingOrderCreateParams
    result: Types.PartnerParkingOrderAcceptance
  }
  'partner.parking.reminders.application.create': {
    params: Types.ParkingReminderCreateParams
    result: Types.ParkingReminderCreated
  }
  'partner.parking.reminders.application.query': {
    params: Types.ParkingReminderGetParams
    result: Types.ParkingReminderDetail
  }
  'partner.parking.reminders.application.withdraw': {
    params: Types.ParkingReminderWithdrawParams
    result: Types.ParkingReminderAccepted
  }
  'partner.parking.reminders.applications.list': {
    params: Types.ParkingReminderListParams
    result: Types.ParkingReminderPage
  }
  'partner.parking.reminders.entry': {
    params: Types.ParkingReminderEntryParams
    result: Types.ParkingReminderEntered
  }
  'partner.parking.reminders.exit': {
    params: Types.ParkingReminderExitParams
    result: Types.ParkingReminderAccepted
  }
  'partner.parking.reminders.payment': {
    params: Types.ParkingReminderPaymentParams
    result: Types.ParkingReminderAccepted
  }
  'partner.parking.reminders.extPayment': {
    params: Types.ParkingReminderExtPaymentParams
    result: Types.ParkingReminderAccepted
  }
  'partner.parking.reminders.parkingLot': {
    params: Types.ParkingReminderLotGetParams
    result: Types.ParkingReminderLotDetail
  }
  'partner.parking.reminders.parkingFee': {
    params: Types.ParkingReminderFeeParams
    result: Types.ParkingReminderFee
  }
  'partner.medIns.orders.create': {
    params: Types.PartnerMedicalOrderCreateParams
    result: Types.PartnerMedicalOrder
  }
  'partner.medIns.orders.get': {
    params: Types.PartnerMedicalOrderGetParams
    result: Types.PartnerMedicalOrder
  }
  'partner.medIns.refunds.notify': { params: Types.PartnerMedicalRefundNotifyParams; result: void }
  'partner.newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl': {
    params: Types.InvoiceInviteUrlParams
    result: Types.InvoiceInviteUrl
  }
  'partner.newTaxControlFapiao.fapiaoMerchant.listSpInviteMchInfo': {
    params: Types.InvoiceInvitedListParams
    result: Types.InvoiceInvitedPage
  }
  'partner.newTaxControlFapiao.merchant.checkStatus': {
    params: Types.InvoiceMerchantStatusParams
    result: Types.InvoiceMerchantStatus
  }
  'partner.newTaxControlFapiao.merchant.developmentConfig': {
    params: Types.InvoiceConfigureParams
    result: Types.InvoiceConfiguration
  }
  'partner.newTaxControlFapiao.cardTemplate.create': {
    params: Types.InvoiceTemplateCreateParams
    result: Types.InvoiceTemplate
  }
  'partner.newTaxControlFapiao.userTitle.titleUrl': {
    params: Types.InvoiceTitleUrlParams
    result: Types.InvoiceTitleUrl
  }
  'partner.newTaxControlFapiao.userTitle.get': {
    params: Types.InvoiceTitleGetParams
    result: Types.InvoiceTitle
  }
  'partner.newTaxControlFapiao.fapiaoApplications.issueGeneral': {
    params: Types.InvoiceIssueGeneralParams
    result: void
  }
  'partner.newTaxControlFapiao.fapiaoApplications.realEstateLeasing': {
    params: Types.InvoiceIssueRealEstateLeasingParams
    result: void
  }
  'partner.newTaxControlFapiao.fapiaoApplications.issueRefinedOil': {
    params: Types.InvoiceIssueRefinedOilParams
    result: void
  }
  'partner.newTaxControlFapiao.fapiaoApplications.issuePassengerTransport': {
    params: Types.InvoiceIssuePassengerTransportParams
    result: void
  }
  'partner.newTaxControlFapiao.fapiaoApplications.reverse': {
    params: Types.InvoiceReverseParams
    result: void
  }
  'partner.newTaxControlFapiao.fapiaoApplications.get': {
    params: Types.InvoiceApplicationGetParams
    result: Types.InvoiceApplication
  }
  'partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get': {
    params: Types.InvoiceFilesGetParams
    result: Types.InvoiceFiles
  }
  'partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile': {
    params: Types.InvoiceFileUploadParams
    result: Types.InvoiceFileUpload
  }
  'partner.newTaxControlFapiao.fapiaoApplications.insertCards': {
    params: Types.InvoiceInsertParams
    result: void
  }
  'partner.merchantRiskManage.violationNotifications.get': {
    params: Types.LegacyViolationCallbackParams
    result: Types.LegacyViolationAddress
  }
  'partner.merchantRiskManage.violationNotifications.delete': {
    params: Types.LegacyViolationCallbackParams
    result: void
  }
  'partner.mchOperate.risk.withdrawlApply.create': {
    params: Types.LegacyCancellationWithdrawalCreateParams
    result: Types.LegacyCancellationWithdrawalCreated
  }
  'partner.mchOperate.risk.withdrawlApply.get': {
    params: Types.LegacyCancellationWithdrawalGetParams
    result: Types.LegacyCancellationWithdrawal
  }
  'partner.apply4subject.applyment.create': {
    params: Types.OpeningApplicationCreateParams
    result: Types.OpeningApplicationCreated
  }
  'partner.apply4subject.applyment.cancel': {
    params: Types.OpeningApplicationCancelParams
    result: void
  }
  'partner.apply4subject.applyment.get': {
    params: Types.OpeningApplicationGetParams
    result: Types.OpeningApplication
  }
  'partner.apply4subject.applyment.merchants.state': {
    params: Types.OpeningConfirmationStateParams
    result: Types.OpeningConfirmationState
  }
}
export const operations: readonly Operation[] = [
  {
    id: 'v3.transactions.getByOutTradeNo',
    name: 'pay.transactions',
    title: '按商户订单号查单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/pay/transactions/out-trade-no/{out_trade_no}',
    inject: { 'query.mchid': 'mchId' },
    params: 'TransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Transaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791859',
  },
  {
    id: 'v3.transactions.getByTransactionId',
    name: 'pay.transactions',
    title: '按微信支付订单号查单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/pay/transactions/id/{transaction_id}',
    inject: { 'query.mchid': 'mchId' },
    params: 'TransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransactionById',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791858',
  },
  {
    id: 'v3.transactions.close',
    name: 'pay.transactions.close',
    title: '关闭未支付订单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/out-trade-no/{out_trade_no}/close',
    inject: { 'body.mchid': 'mchId' },
    params: 'TransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791860',
  },
  {
    id: 'v3.transaction.native',
    name: 'pay.transactions.native',
    title: 'Native 下单，获取二维码链接',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/native',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'NativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791877',
  },
  {
    id: 'v3.transaction.jsapi',
    name: 'pay.transactions.jsapi',
    title: 'JSAPI 或小程序下单，获取预支付标识',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/jsapi',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'JsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791856',
    miniapp: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791897',
  },
  {
    id: 'v3.refunds.create',
    name: 'refund.domestic.refunds.create',
    title: '申请境内退款，受理后需另行确认最终结果',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'RefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791862',
  },
  {
    id: 'v3.refunds.get',
    name: 'refund.domestic.refunds.get',
    title: '按商户退款单号查询退款',
    role: 'merchant',
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'RefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791863',
  },
  {
    id: 'v3.transaction.app',
    name: 'pay.transactions.app',
    title: 'APP 下单，获取预支付标识',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/app',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'AppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013070347.md',
  },
  {
    id: 'v3.transaction.h5',
    name: 'pay.transactions.h5',
    title: 'H5 下单，获取收银台跳转链接',
    role: 'merchant',
    method: 'POST',
    path: '/v3/pay/transactions/h5',
    inject: { 'body.appid': 'appId', 'body.mchid': 'mchId' },
    params: 'H5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012791834.md',
  },
  {
    id: 'v3.partner.transaction.app',
    name: 'partner.pay.partner.transactions.app',
    title: 'APP 下单，获取预支付标识',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/app',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'PartnerAppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013080231.md',
  },
  {
    id: 'v3.partner.transaction.h5',
    name: 'partner.pay.partner.transactions.h5',
    title: 'H5 下单，获取收银台跳转链接',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/h5',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'PartnerH5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012738604.md',
  },
  {
    id: 'v3.partner.transactions.getByOutTradeNo',
    name: 'partner.pay.partner.transactions',
    title: '按商户订单号查单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/pay/partner/transactions/out-trade-no/{out_trade_no}',
    inject: { 'query.sp_mchid': 'mchId' },
    params: 'PartnerTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerTransaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012739008',
  },
  {
    id: 'v3.partner.transactions.getByTransactionId',
    name: 'partner.pay.partner.transactions',
    title: '按微信支付订单号查单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/pay/partner/transactions/id/{transaction_id}',
    inject: { 'query.sp_mchid': 'mchId' },
    params: 'PartnerTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerTransactionById',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012738964',
  },
  {
    id: 'v3.partner.transactions.close',
    name: 'partner.pay.partner.transactions.close',
    title: '关闭未支付订单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/out-trade-no/{out_trade_no}/close',
    inject: { 'body.sp_mchid': 'mchId' },
    params: 'PartnerTransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012739019',
  },
  {
    id: 'v3.partner.transaction.native',
    name: 'partner.pay.partner.transactions.native',
    title: 'Native 下单，获取二维码链接',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/native',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'PartnerNativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012738659',
  },
  {
    id: 'v3.partner.transaction.jsapi',
    name: 'partner.pay.partner.transactions.jsapi',
    title: 'JSAPI 或小程序下单，获取预支付标识',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/jsapi',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'PartnerJsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012738519',
    miniapp: 'https://pay.wechatpay.cn/doc/v3/partner/4012759974',
  },
  {
    id: 'v3.partner.refunds.create',
    name: 'partner.refund.domestic.refunds.create',
    title: '申请境内退款，受理后需另行确认最终结果',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'PartnerRefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012739034',
  },
  {
    id: 'v3.partner.refunds.get',
    name: 'partner.refund.domestic.refunds.get',
    title: '按商户退款单号查询退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'PartnerRefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012739043',
  },
  {
    id: 'v3.combineTransaction.jsapi',
    name: 'combineTransactions.jsapi',
    title: 'JSAPI 或小程序合单下单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/combine-transactions/jsapi',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'CombineJsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012556926.md',
    miniapp: 'https://pay.weixin.qq.com/doc/v3/merchant/4012556931.md',
  },
  {
    id: 'v3.combineTransaction.app',
    name: 'combineTransactions.app',
    title: 'APP 合单下单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/combine-transactions/app',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'CombineAppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012556944.md',
  },
  {
    id: 'v3.combineTransaction.native',
    name: 'combineTransactions.native',
    title: 'Native 合单下单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/combine-transactions/native',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'CombineNativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012556982.md',
  },
  {
    id: 'v3.combineTransaction.h5',
    name: 'combineTransactions.h5',
    title: 'H5 合单下单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/combine-transactions/h5',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'CombineH5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012556961.md',
  },
  {
    id: 'v3.combineTransactions.get',
    name: 'combineTransactions',
    title: '按合单商户订单号查询合单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}',
    inject: {},
    params: 'CombineTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'CombineTransaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013421222.md',
  },
  {
    id: 'v3.combineTransactions.close',
    name: 'combineTransactions.close',
    title: '关闭整笔未支付合单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}/close',
    inject: { 'body.combine_appid': 'appId' },
    params: 'CombineTransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013421225.md',
  },
  {
    id: 'v3.partner.combineTransaction.jsapi',
    name: 'partner.combineTransactions.jsapi',
    title: 'JSAPI 或小程序合单下单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/combine-transactions/jsapi',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'PartnerCombineJsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012757938.md',
    miniapp: 'https://pay.weixin.qq.com/doc/v3/partner/4012758246.md',
  },
  {
    id: 'v3.partner.combineTransaction.app',
    name: 'partner.combineTransactions.app',
    title: 'APP 合单下单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/combine-transactions/app',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'PartnerCombineAppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012758021.md',
  },
  {
    id: 'v3.partner.combineTransaction.native',
    name: 'partner.combineTransactions.native',
    title: 'Native 合单下单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/combine-transactions/native',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'PartnerCombineNativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012758240.md',
  },
  {
    id: 'v3.partner.combineTransaction.h5',
    name: 'partner.combineTransactions.h5',
    title: 'H5 合单下单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/combine-transactions/h5',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'PartnerCombineH5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012758208.md',
  },
  {
    id: 'v3.partner.combineTransactions.get',
    name: 'partner.combineTransactions',
    title: '按合单商户订单号查询合单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}',
    inject: {},
    params: 'CombineTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerCombineTransaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013462164.md',
  },
  {
    id: 'v3.partner.combineTransactions.close',
    name: 'partner.combineTransactions.close',
    title: '关闭整笔未支付合单',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}/close',
    inject: { 'body.combine_appid': 'appId' },
    params: 'PartnerCombineTransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013462171.md',
  },
  {
    id: 'v3.bills.trade',
    name: 'bill.tradeBill',
    title: '申请交易账单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/bill/tradebill',
    inject: {},
    params: 'TradeBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013071227.md',
  },
  {
    id: 'v3.bills.fundFlow',
    name: 'bill.fundFlowBill',
    title: '申请资金账单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/bill/fundflowbill',
    inject: {},
    params: 'FundFlowBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013071235.md',
  },
  {
    id: 'v3.partner.bills.trade',
    name: 'partner.bill.tradeBill',
    title: '申请全部或指定子商户的交易账单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/bill/tradebill',
    inject: {},
    params: 'PartnerTradeBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013080595.md',
  },
  {
    id: 'v3.partner.bills.fundFlow',
    name: 'partner.bill.fundFlowBill',
    title: '申请服务商自身资金账单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/bill/fundflowbill',
    inject: {},
    params: 'FundFlowBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013080596.md',
  },
  {
    id: 'v3.partner.bills.subMerchantFundFlow',
    name: 'partner.bill.subMerchantFundFlowBill',
    title: '申请单个子商户的加密资金账单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/bill/sub-merchant-fundflowbill',
    inject: {},
    params: 'SubMerchantFundFlowBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SubMerchantBill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760249.md',
  },
  {
    id: 'v3.security.echo',
    name: 'security.echo',
    title: '签名验签与敏感字段加解密测试',
    role: 'merchant',
    method: 'POST',
    path: '/v3/security/echo',
    inject: {},
    params: 'SecurityEchoParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SecurityEcho',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014551946.md',
  },
  {
    id: 'v3.certificates.list',
    name: 'certificates.list',
    title: '下载已加密的平台证书列表',
    role: 'merchant',
    method: 'GET',
    path: '/v3/certificates',
    inject: {},
    params: 'CertificateListParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PlatformCertificates',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012551764.md',
  },
  {
    id: 'v3.refunds.applyAbnormal',
    name: 'refund.domestic.refunds.applyAbnormalRefund',
    title: '对异常退款单申请退至银行卡',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds/{refund_id}/apply-abnormal-refund',
    inject: {},
    params: 'AbnormalRefundParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012791864.md',
  },
  {
    id: 'v3.partner.security.echo',
    name: 'partner.security.echo',
    title: '签名验签与敏感字段加解密测试',
    role: 'partner',
    partnerTypes: [
      'service_provider',
      'platform',
      'channel',
      'bank',
      'payment_institution',
      'clearing',
    ],
    method: 'POST',
    path: '/v3/security/echo',
    inject: {},
    params: 'SecurityEchoParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SecurityEcho',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015139289.md',
  },
  {
    id: 'v3.partner.certificates.list',
    name: 'partner.certificates.list',
    title: '下载已加密的平台证书列表',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/certificates',
    inject: {},
    params: 'CertificateListParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PlatformCertificates',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012715700.md',
  },
  {
    id: 'v3.partner.refunds.applyAbnormal',
    name: 'partner.refund.domestic.refunds.applyAbnormalRefund',
    title: '对异常退款单申请退至银行卡',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/refund/domestic/refunds/{refund_id}/apply-abnormal-refund',
    inject: {},
    params: 'PartnerAbnormalRefundParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Refund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013335389.md',
  },
  {
    id: 'v3.profitSharing.remaining',
    name: 'profitSharing.transactions.amounts',
    title: '查询订单剩余待分金额',
    role: 'merchant',
    method: 'GET',
    path: '/v3/profitsharing/transactions/{transaction_id}/amounts',
    inject: {},
    params: 'ProfitSharingRemainingParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingRemaining',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012457939.md',
  },
  {
    id: 'v3.profitSharing.get',
    name: 'profitSharing.orders.get',
    title: '查询分账或解冻结果',
    role: 'merchant',
    method: 'GET',
    path: '/v3/profitsharing/orders/{out_order_no}',
    inject: {},
    params: 'ProfitSharingGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingOrder',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012525210.md',
  },
  {
    id: 'v3.profitSharing.create',
    name: 'profitSharing.orders.create',
    title: '按接收方明细请求分账',
    role: 'merchant',
    method: 'POST',
    path: '/v3/profitsharing/orders',
    inject: {},
    params: 'ProfitSharingCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingOrder',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012524936.md',
  },
  {
    id: 'v3.profitSharing.unfreeze',
    name: 'profitSharing.orders.unfreeze',
    title: '解冻订单剩余待分资金',
    role: 'merchant',
    method: 'POST',
    path: '/v3/profitsharing/orders/unfreeze',
    inject: {},
    params: 'ProfitSharingUnfreezeParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingOrder',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012526374.md',
  },
  {
    id: 'v3.bills.profitSharing',
    name: 'profitSharing.bills',
    title: '申请分账账单，下载链接 30 秒内有效',
    role: 'merchant',
    method: 'GET',
    path: '/v3/profitsharing/bills',
    inject: {},
    params: 'ProfitSharingBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingBill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012529628.md',
    downloadTTL: 30,
  },
  {
    id: 'v3.partner.profitSharing.remaining',
    name: 'partner.profitSharing.transactions.amounts',
    title: '查询订单剩余待分金额',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/transactions/{transaction_id}/amounts',
    inject: {},
    params: 'ProfitSharingRemainingParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingRemaining',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012457927.md',
  },
  {
    id: 'v3.partner.profitSharing.maxRatio',
    name: 'partner.profitSharing.merchantConfigs',
    title: '查询特约商户最大分账比例',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/merchant-configs/{sub_mchid}',
    inject: {},
    params: 'ProfitSharingMaxRatioParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingMaxRatio',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466864.md',
  },
  {
    id: 'v3.partner.profitSharing.get',
    name: 'partner.profitSharing.orders.get',
    title: '查询分账或解冻结果',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/orders/{out_order_no}',
    inject: {},
    params: 'PartnerProfitSharingGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingOrder',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466850.md',
  },
  {
    id: 'v3.partner.profitSharing.create',
    name: 'partner.profitSharing.orders.create',
    title: '按接收方明细请求分账',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/profitsharing/orders',
    inject: {},
    params: 'PartnerProfitSharingCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingOrder',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012690683.md',
  },
  {
    id: 'v3.partner.profitSharing.unfreeze',
    name: 'partner.profitSharing.orders.unfreeze',
    title: '解冻订单剩余待分资金',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/profitsharing/orders/unfreeze',
    inject: {},
    params: 'PartnerProfitSharingUnfreezeParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingOrder',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466860.md',
  },
  {
    id: 'v3.partner.bills.profitSharing',
    name: 'partner.profitSharing.bills',
    title: '申请分账账单，下载链接 30 秒内有效',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/bills',
    inject: {},
    params: 'PartnerProfitSharingBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingBill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761140.md',
    downloadTTL: 30,
  },
  {
    id: 'v3.profitSharing.receivers.add',
    name: 'profitSharing.receivers.add',
    title: '添加分账接收方',
    role: 'merchant',
    method: 'POST',
    path: '/v3/profitsharing/receivers/add',
    inject: { 'body.appid': 'appId' },
    params: 'ProfitSharingReceiverAddParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingReceiverAddResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012528995.md',
  },
  {
    id: 'v3.profitSharing.receivers.delete',
    name: 'profitSharing.receivers.delete',
    title: '删除分账接收方',
    role: 'merchant',
    method: 'POST',
    path: '/v3/profitsharing/receivers/delete',
    inject: { 'body.appid': 'appId' },
    params: 'ProfitSharingReceiverDeleteParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingReceiverDeleteResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012529590.md',
  },
  {
    id: 'v3.partner.profitSharing.receivers.add',
    name: 'partner.profitSharing.receivers.add',
    title: '为特约商户添加分账接收方',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/profitsharing/receivers/add',
    inject: { 'body.appid': 'appId' },
    params: 'PartnerProfitSharingReceiverAddParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingReceiverAddResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012690944.md',
  },
  {
    id: 'v3.partner.profitSharing.receivers.delete',
    name: 'partner.profitSharing.receivers.delete',
    title: '为特约商户删除分账接收方',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/profitsharing/receivers/delete',
    inject: { 'body.appid': 'appId' },
    params: 'PartnerProfitSharingReceiverDeleteParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingReceiverDeleteResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466868.md',
  },
  {
    id: 'v3.profitSharing.returns.create',
    name: 'profitSharing.returnOrders.create',
    title: '向商户号接收方申请分账回退',
    role: 'merchant',
    method: 'POST',
    path: '/v3/profitsharing/return-orders',
    inject: {},
    params: 'ProfitSharingReturnCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingReturn',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012525287.md',
  },
  {
    id: 'v3.profitSharing.returns.get',
    name: 'profitSharing.returnOrders.get',
    title: '按商户回退单号和商户分账单号查询分账回退结果',
    role: 'merchant',
    method: 'GET',
    path: '/v3/profitsharing/return-orders/{out_return_no}',
    inject: {},
    params: 'ProfitSharingReturnGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingReturn',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012526279.md',
  },
  {
    id: 'v3.partner.profitSharing.returns.create',
    name: 'partner.profitSharing.returnOrders.create',
    title: '代特约商户向商户号接收方申请分账回退',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/profitsharing/return-orders',
    inject: {},
    params: 'PartnerProfitSharingReturnCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingReturn',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466854.md',
  },
  {
    id: 'v3.partner.profitSharing.returns.get',
    name: 'partner.profitSharing.returnOrders.get',
    title: '按特约商户号及原商户单号查询分账回退结果',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/return-orders/{out_return_no}',
    inject: {},
    params: 'PartnerProfitSharingReturnGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerProfitSharingReturn',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466858.md',
  },
  {
    id: 'v3.transfers.getByOutBillNo',
    role: 'merchant',
    method: 'GET',
    path: '/v3/fund-app/mch-transfer/transfer-bills/out-bill-no/{out_bill_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'fundApp.mchTransfer.transferBills.get',
    title: '按商户单号查询转账',
    params: 'TransferGetParams',
    result: 'Transfer',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md',
    authorized: 'https://pay.weixin.qq.com/doc/v3/merchant/4024814206.md',
  },
  {
    id: 'v3.transfers.getByTransferBillNo',
    role: 'merchant',
    method: 'GET',
    path: '/v3/fund-app/mch-transfer/transfer-bills/transfer-bill-no/{transfer_bill_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'fundApp.mchTransfer.transferBills.get',
    title: '按微信转账单号查询转账',
    params: 'TransferGetParams',
    result: 'Transfer',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md',
    authorized: 'https://pay.weixin.qq.com/doc/v3/merchant/4024819515.md',
  },
  {
    id: 'v3.transfers.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/transfer-bills',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'fundApp.mchTransfer.transferBills.create',
    title: '发起用户确认收款的转账',
    params: 'TransferCreateParams',
    result: 'TransferCreateResponse',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md',
  },
  {
    id: 'v3.transfers.cancel',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/transfer-bills/out-bill-no/{out_bill_no}/cancel',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    emptyBody: true,
    name: 'fundApp.mchTransfer.transferBills.cancel',
    title: '撤销待用户确认的转账',
    params: 'TransferCancelParams',
    result: 'TransferCancelResponse',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716458.md',
  },
  {
    id: 'v3.transfers.createWithAuthorization',
    name: 'fundApp.mchTransfer.transferBills.preTransferWithAuthorization',
    title: '发起转账并引导用户授权免确认收款',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/transfer-bills/pre-transfer-with-authorization',
    inject: { 'body.appid': 'appId' },
    params: 'TransferCreateWithAuthorizationParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferCreateWithAuthorizationResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014399293.md',
  },
  {
    id: 'v3.transfers.authorizations.create',
    name: 'fundApp.mchTransfer.userConfirmAuthorization.create',
    title: '单独发起免确认收款授权',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/user-confirm-authorization',
    inject: { 'body.appid': 'appId' },
    params: 'TransferAuthorizationCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferAuthorizationCreateResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4015901167.md',
  },
  {
    id: 'v3.transfers.authorizations.get',
    name: 'fundApp.mchTransfer.userConfirmAuthorization.get',
    title: '按商户侧授权单号查询免确认收款授权',
    role: 'merchant',
    method: 'GET',
    path: '/v3/fund-app/mch-transfer/user-confirm-authorization/out-authorization-no/{out_authorization_no}',
    inject: {},
    params: 'TransferAuthorizationGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferAuthorization',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md',
  },
  {
    id: 'v3.transfers.authorizations.close',
    name: 'fundApp.mchTransfer.userConfirmAuthorization.close',
    title: '解除免确认收款授权',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/user-confirm-authorization/out-authorization-no/{out_authorization_no}/close',
    inject: {},
    params: 'TransferAuthorizationCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ClosedTransferAuthorization',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4015653811.md',
    emptyBody: true,
  },
  {
    id: 'v3.transfers.createAuthorized',
    name: 'fundApp.mchTransfer.transferBills.transfer',
    title: '向已生效的授权账户转账',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/transfer-bills/transfer',
    inject: { 'body.appid': 'appId' },
    params: 'TransferCreateAuthorizedParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AuthorizedTransfer',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md',
  },
  {
    id: 'v3.transfers.receipts.applyByOutBillNo',
    name: 'fundApp.mchTransfer.elecSign.apply',
    title: '按商户转账单号申请电子回单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/elecsign/out-bill-no',
    inject: {},
    params: 'TransferReceiptParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferReceiptApplication',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md',
    selector: 'out_bill_no',
  },
  {
    id: 'v3.transfers.receipts.getByOutBillNo',
    name: 'fundApp.mchTransfer.elecSign.get',
    title: '按商户转账单号查询电子回单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/fund-app/mch-transfer/elecsign/out-bill-no/{out_bill_no}',
    inject: {},
    params: 'TransferReceiptParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferReceipt',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md',
    downloadTTL: 600,
  },
  {
    id: 'v3.transfers.receipts.applyByTransferBillNo',
    name: 'fundApp.mchTransfer.elecSign.apply',
    title: '按微信转账单号申请电子回单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/fund-app/mch-transfer/elecsign/transfer-bill-no',
    inject: {},
    params: 'TransferReceiptParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferReceiptApplication',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md',
    selector: 'transfer_bill_no',
  },
  {
    id: 'v3.transfers.receipts.getByTransferBillNo',
    name: 'fundApp.mchTransfer.elecSign.get',
    title: '按微信转账单号查询电子回单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/fund-app/mch-transfer/elecsign/transfer-bill-no/{transfer_bill_no}',
    inject: {},
    params: 'TransferReceiptParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TransferReceipt',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md',
    downloadTTL: 600,
  },
  {
    id: 'v3.partner.media.upload',
    role: 'partner',
    method: 'POST',
    path: '/v3/merchant/media/upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    upload: 'file',
    name: 'partner.merchant.media.upload',
    title: '上传图片或 PDF',
    params: 'PartnerMediaUploadParams',
    result: 'PartnerMedia',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760490.md',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4016276333.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012760509.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012760432.md',
    ],
  },
  {
    id: 'v3.partner.media.uploadVideo',
    role: 'partner',
    method: 'POST',
    path: '/v3/merchant/media/video_upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    upload: 'video',
    name: 'partner.merchant.media.videoUpload',
    title: '上传视频',
    params: 'PartnerMediaUploadParams',
    result: 'PartnerMedia',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761084.md',
  },
  {
    id: 'v3.partner.subMerchants.verifications.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/compliance/inactive-merchant-identity-verification/merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.compliance.inactiveMerchantIdentityVerification.merchants.create',
    title: '发起不活跃商户身份核实',
    params: 'InactiveVerificationCreateParams',
    result: 'InactiveVerificationCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012471357.md',
  },
  {
    id: 'v3.partner.subMerchants.verifications.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/compliance/inactive-merchant-identity-verification/merchants/{sub_mchid}/verifications/{verification_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get',
    title: '查询不活跃商户身份核实结果',
    params: 'InactiveVerificationGetParams',
    result: 'InactiveVerification',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012471359.md',
  },
  {
    id: 'v3.partner.banks.personal',
    role: 'partner',
    method: 'GET',
    path: '/v3/capital/capitallhh/banks/personal-banking',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.capital.capitalLhh.banks.personalBanking',
    title: '查询对私银行列表',
    params: 'BankListParams',
    result: 'BankList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697583.md',
  },
  {
    id: 'v3.partner.banks.corporate',
    role: 'partner',
    method: 'GET',
    path: '/v3/capital/capitallhh/banks/corporate-banking',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.capital.capitalLhh.banks.corporateBanking',
    title: '查询对公银行列表',
    params: 'BankListParams',
    result: 'BankList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697626.md',
  },
  {
    id: 'v3.partner.banks.branches',
    role: 'partner',
    method: 'GET',
    path: '/v3/capital/capitallhh/banks/{bank_alias_code}/branches',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.capital.capitalLhh.banks.branches',
    title: '查询支行列表',
    params: 'BankBranchListParams',
    result: 'BankBranchList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697673.md',
  },
  {
    id: 'v3.partner.subMerchants.applications.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/applyment4sub/applyment/',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.applyment4sub.applyment.create',
    title: '提交特约商户申请单',
    params: 'SubApplicationCreateParams',
    result: 'SubApplicationCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012719997.md',
  },
  {
    id: 'v3.partner.subMerchants.applications.getByApplymentId',
    role: 'partner',
    method: 'GET',
    path: '/v3/applyment4sub/applyment/applyment_id/{applyment_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.applyment4sub.applyment.get',
    title: '按申请单号查询特约商户申请状态',
    params: 'SubApplicationGetParams',
    result: 'SubApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697052.md',
  },
  {
    id: 'v3.partner.subMerchants.applications.getByBusinessCode',
    role: 'partner',
    method: 'GET',
    path: '/v3/applyment4sub/applyment/business_code/{business_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.applyment4sub.applyment.get',
    title: '按业务申请编号查询特约商户申请状态',
    params: 'SubApplicationGetParams',
    result: 'SubApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697168.md',
  },
  {
    id: 'v3.partner.subMerchants.settlement.modify',
    name: 'partner.apply4sub.subMerchants.modifySettlement',
    title: '修改结算账户',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/apply4sub/sub_merchants/{sub_mchid}/modify-settlement',
    inject: {},
    params: 'SubSettlementModifyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SubSettlementModifyResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761102.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4012761138.md'],
  },
  {
    id: 'v3.partner.subMerchants.settlement.get',
    name: 'partner.apply4sub.subMerchants.settlement.get',
    title: '查询结算账户',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/apply4sub/sub_merchants/{sub_mchid}/settlement',
    inject: {},
    params: 'SubSettlementGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SubSettlement',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761113.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4012761142.md'],
  },
  {
    id: 'v3.partner.subMerchants.settlement.getApplication',
    name: 'partner.apply4sub.subMerchants.application.get',
    title: '查询结算账户修改申请状态',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/apply4sub/sub_merchants/{sub_mchid}/application/{application_no}',
    inject: {},
    params: 'SubSettlementGetApplicationParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SubSettlementApplication',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761120.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4012761169.md'],
  },
  {
    id: 'v3.partner.subMerchants.limitations.get',
    name: 'partner.mchOperationManage.merchantLimitations.get',
    title: '查询子商户管控情况',
    role: 'partner',
    method: 'GET',
    path: '/v3/mch-operation-manage/merchant-limitations/sub-mchid/{sub_mchid}',
    inject: {},
    params: 'SubMerchantLimitationsParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'SubMerchantLimitations',
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012803072.md',
  },
  {
    id: 'v3.complaints.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'merchantService.complaintsV2.list',
    title: '查询投诉单列表',
    params: 'ComplaintListParams',
    result: 'ComplaintList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012533431.md',
  },
  {
    id: 'v3.complaints.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'merchantService.complaintsV2.get',
    title: '查询投诉单详情',
    params: 'ComplaintGetParams',
    result: 'Complaint',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012533436.md',
  },
  {
    id: 'v3.complaints.history',
    role: 'merchant',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/negotiation-historys',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'merchantService.complaintsV2.negotiationHistorys',
    title: '查询投诉单协商历史',
    params: 'ComplaintHistoryParams',
    result: 'ComplaintHistory',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012533439.md',
  },
  {
    id: 'v3.partner.complaints.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    name: 'partner.merchantService.complaintsV2.list',
    title: '查询投诉单列表',
    params: 'ComplaintListParams',
    result: 'PartnerComplaintList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691285.md',
  },
  {
    id: 'v3.partner.complaints.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    name: 'partner.merchantService.complaintsV2.get',
    title: '查询投诉单详情',
    params: 'ComplaintGetParams',
    result: 'PartnerComplaint',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691648.md',
  },
  {
    id: 'v3.partner.complaints.history',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/negotiation-historys',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    name: 'partner.merchantService.complaintsV2.negotiationHistorys',
    title: '查询投诉单协商历史',
    params: 'ComplaintHistoryParams',
    result: 'ComplaintHistory',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691802.md',
  },
  {
    id: 'v3.complaints.notifications.create',
    name: 'merchantService.complaintNotifications.create',
    title: '创建投诉通知回调地址',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationAddressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458679.md',
  },
  {
    id: 'v3.complaints.notifications.get',
    name: 'merchantService.complaintNotifications.get',
    title: '查询投诉通知回调地址',
    role: 'merchant',
    method: 'GET',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationEmptyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012459014.md',
  },
  {
    id: 'v3.complaints.notifications.update',
    name: 'merchantService.complaintNotifications.update',
    title: '更新投诉通知回调地址',
    role: 'merchant',
    method: 'PUT',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationAddressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012459282.md',
  },
  {
    id: 'v3.complaints.notifications.delete',
    name: 'merchantService.complaintNotifications.delete',
    title: '删除投诉通知回调地址',
    role: 'merchant',
    method: 'DELETE',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationEmptyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460452.md',
    emptyBody: true,
  },
  {
    id: 'v3.partner.complaints.notifications.create',
    name: 'partner.merchantService.complaintNotifications.create',
    title: '创建投诉通知回调地址',
    role: 'partner',
    method: 'POST',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationAddressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012458106.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
  },
  {
    id: 'v3.partner.complaints.notifications.get',
    name: 'partner.merchantService.complaintNotifications.get',
    title: '查询投诉通知回调地址',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationEmptyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012459065.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
  },
  {
    id: 'v3.partner.complaints.notifications.update',
    name: 'partner.merchantService.complaintNotifications.update',
    title: '更新投诉通知回调地址',
    role: 'partner',
    method: 'PUT',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationAddressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintNotificationAddress',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012459287.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
  },
  {
    id: 'v3.partner.complaints.notifications.delete',
    name: 'partner.merchantService.complaintNotifications.delete',
    title: '删除投诉通知回调地址',
    role: 'partner',
    method: 'DELETE',
    path: '/v3/merchant-service/complaint-notifications',
    inject: {},
    params: 'ComplaintNotificationEmptyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460474.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    emptyBody: true,
  },
  {
    id: 'v3.complaints.respond',
    name: 'merchantService.complaintsV2.response',
    title: '回复投诉用户',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/response',
    inject: {},
    params: 'ComplaintRespondParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012467254.md',
  },
  {
    id: 'v3.complaints.complete',
    name: 'merchantService.complaintsV2.complete',
    title: '反馈投诉处理完成',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/complete',
    inject: {},
    params: 'ComplaintCompleteParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012467255.md',
  },
  {
    id: 'v3.complaints.updateRefundProgress',
    name: 'merchantService.complaintsV2.updateRefundProgress',
    title: '更新退款审批结果',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/update-refund-progress',
    inject: {},
    params: 'ComplaintUpdateRefundProgressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012467256.md',
  },
  {
    id: 'v3.complaints.respondImmediate',
    name: 'merchantService.complaintsV2.responseImmediateService',
    title: '回复需要即时服务的投诉单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/response-immediate-service',
    inject: {},
    params: 'ComplaintRespondImmediateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintImmediateResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4017151596.md',
  },
  {
    id: 'v3.partner.complaints.respond',
    name: 'partner.merchantService.complaintsV2.response',
    title: '回复投诉用户',
    role: 'partner',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/response',
    inject: {},
    params: 'ComplaintRespondParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467213.md',
  },
  {
    id: 'v3.partner.complaints.complete',
    name: 'partner.merchantService.complaintsV2.complete',
    title: '反馈投诉处理完成',
    role: 'partner',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/complete',
    inject: {},
    params: 'ComplaintCompleteParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467217.md',
  },
  {
    id: 'v3.partner.complaints.updateRefundProgress',
    name: 'partner.merchantService.complaintsV2.updateRefundProgress',
    title: '更新退款审批结果',
    role: 'partner',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/update-refund-progress',
    inject: {},
    params: 'ComplaintUpdateRefundProgressParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467218.md',
  },
  {
    id: 'v3.partner.complaints.respondImmediate',
    name: 'partner.merchantService.complaintsV2.responseImmediateService',
    title: '回复需要即时服务的投诉单',
    role: 'partner',
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    method: 'POST',
    path: '/v3/merchant-service/complaints-v2/{complaint_id}/response-immediate-service',
    inject: {},
    params: 'ComplaintRespondImmediateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ComplaintImmediateResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4017151726.md',
  },
  {
    id: 'v3.complaints.images.upload',
    role: 'merchant',
    method: 'POST',
    path: '/v3/merchant-service/images/upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    upload: 'complaint',
    name: 'merchantService.images.upload',
    title: '上传投诉反馈图片',
    params: 'ComplaintImageUploadParams',
    result: 'ComplaintImageUploaded',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012467250.md',
  },
  {
    id: 'v3.complaints.images.download',
    role: 'merchant',
    method: 'GET',
    path: '/v3/merchant-service/images/{media_id}',
    auth: 'merchantV3',
    verify: 'imageStream',
    status: 200,
    retry: true,
    name: 'merchantService.images.download',
    title: '下载投诉图片凭证',
    params: 'ComplaintImageDownloadParams',
    result: 'Buffer',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012467251.md',
  },
  {
    id: 'v3.partner.complaints.images.upload',
    role: 'partner',
    method: 'POST',
    path: '/v3/merchant-service/images/upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    upload: 'complaint',
    name: 'partner.merchantService.images.upload',
    title: '上传投诉反馈图片',
    params: 'ComplaintImageUploadParams',
    result: 'ComplaintImageUploaded',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467222.md',
  },
  {
    id: 'v3.partner.complaints.images.download',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-service/images/{media_id}',
    auth: 'merchantV3',
    verify: 'imageStream',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'bank', 'payment_institution', 'channel', 'clearing'],
    name: 'partner.merchantService.images.download',
    title: '下载投诉图片凭证',
    params: 'ComplaintImageDownloadParams',
    result: 'Buffer',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467223.md',
  },
  {
    id: 'v3.papay.notify',
    name: 'papay.contracts.notify',
    title: '向用户发送委托代扣预扣费通知，需单独开通权限',
    role: 'merchant',
    method: 'POST',
    path: '/v3/papay/contracts/{contract_id}/notify',
    inject: { 'body.mchid': 'mchId', 'body.appid': 'appId' },
    params: 'PapayNotifyParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md',
  },
  {
    id: 'v3.partner.ecommerce.applications.create',
    name: 'partner.ecommerce.applyments.create',
    title: '提交平台二级商户进件申请',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/applyments/',
    partnerTypes: ['platform'],
    params: 'EcommerceApplicationCreateParams',
    result: 'EcommerceApplicationCreated',
    status: 200,
    retry: false,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012713017.md',
  },
  {
    id: 'v3.partner.ecommerce.applications.getByOutRequestNo',
    name: 'partner.ecommerce.applyments.get',
    title: '按业务申请编号查询二级商户申请状态',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/applyments/out-request-no/{out_request_no}',
    partnerTypes: ['platform'],
    params: 'EcommerceApplicationGetParams',
    result: 'EcommerceApplication',
    status: 200,
    retry: true,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691376.md',
  },
  {
    id: 'v3.partner.ecommerce.applications.getByApplymentId',
    name: 'partner.ecommerce.applyments.get',
    title: '按微信支付申请单号查询二级商户申请状态',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/applyments/{applyment_id}',
    partnerTypes: ['platform'],
    params: 'EcommerceApplicationGetParams',
    result: 'EcommerceApplication',
    status: 200,
    retry: true,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691469.md',
  },
  {
    id: 'v3.partner.ecommerce.applications.revokeByOutRequestNo',
    name: 'partner.ecommerce.applyments.revoke',
    title: '按业务申请编号撤销二级商户进件申请',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/applyments/out-request-no/{out_request_no}/revoke',
    partnerTypes: ['platform'],
    params: 'EcommerceApplicationRevokeParams',
    result: 'EcommerceApplicationRevoked',
    status: 200,
    retry: false,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015616721.md',
    emptyBody: true,
  },
  {
    id: 'v3.partner.ecommerce.applications.revokeByApplymentId',
    name: 'partner.ecommerce.applyments.revoke',
    title: '按微信支付申请单号撤销二级商户进件申请',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/applyments/{applyment_id}/revoke',
    partnerTypes: ['platform'],
    params: 'EcommerceApplicationRevokeParams',
    result: 'EcommerceApplicationRevoked',
    status: 200,
    retry: false,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015616720.md',
    emptyBody: true,
  },
  {
    id: 'v3.partner.ecommerce.cancellations.validate',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/account/apply-cancel-withdraw/validate-cancel/{sub_mchid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.ecommerce.account.applyCancelWithdraw.validateCancel',
    title: '校验二级商户注销资格并查询实时余额',
    params: 'EcommerceCancellationValidateParams',
    result: 'EcommerceCancellationEligibility',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016420099.md',
  },
  {
    id: 'v3.partner.ecommerce.cancellations.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/account/apply-cancel-withdraw',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.account.applyCancelWithdraw.create',
    title: '提交二级商户注销或注销提现申请',
    params: 'EcommerceCancellationCreateParams',
    result: 'EcommerceCancellationCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013892756.md',
  },
  {
    id: 'v3.partner.ecommerce.cancellations.getByOutRequestNo',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/account/apply-cancel-withdraw/out-request-no/{out_request_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.account.applyCancelWithdraw.get',
    title: '按商户申请单号查询注销提现状态',
    params: 'EcommerceCancellationGetParams',
    result: 'EcommerceCancellation',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013892759.md',
  },
  {
    id: 'v3.partner.ecommerce.cancellations.getByApplymentId',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/account/apply-cancel-withdraw/applyment-id/{applyment_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.account.applyCancelWithdraw.get',
    title: '按微信支付申请单号查询注销提现状态',
    params: 'EcommerceCancellationGetParams',
    result: 'EcommerceCancellation',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013892765.md',
  },
  {
    id: 'v3.partner.ecommerce.subjects.listSubMerchants',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/subject-sub-merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.subjectSubMerchants',
    title: '按主体类型和证件号码分页查询子商户列表',
    params: 'EcommerceSubjectListParams',
    result: 'EcommerceSubjectList',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4033742105.md',
  },
  {
    id: 'v3.partner.ecommerce.subjectChanges.create',
    name: 'partner.mchAlterApply.mchSubjectAlterApplyment.create',
    title: '提交商户主体资料变更申请',
    role: 'partner',
    method: 'POST',
    path: '/v3/mchalterapply/mchsubjectalterapplyment',
    inject: {},
    params: 'EcommerceSubjectChangeCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'EcommerceSubjectChangeCreated',
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4014090649.md',
  },
  {
    id: 'v3.partner.ecommerce.subjectChanges.revoke',
    name: 'partner.mchAlterApply.mchSubjectAlterApplyment.revoke',
    title: '撤销编辑中、审核中或已驳回的主体变更申请，检查 result 确认是否成功',
    role: 'partner',
    method: 'POST',
    path: '/v3/mchalterapply/mchsubjectalterapplyment/{apply_id}/revoke',
    inject: {},
    params: 'EcommerceSubjectChangeRevokeParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'EcommerceSubjectChangeRevoked',
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    emptyBody: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4014090672.md',
  },
  {
    id: 'v3.partner.ecommerce.subjectChanges.getByOutRequestNo',
    name: 'partner.mchAlterApply.mchSubjectAlterApplyment.get',
    title: '按商户号和业务申请编号查询主体变更申请',
    role: 'partner',
    method: 'GET',
    path: '/v3/mchalterapply/mchsubjectalterapplyment/merchant/{merchant_code}/out-request-no/{out_request_no}',
    inject: {},
    params: 'EcommerceSubjectChangeGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'EcommerceSubjectChange',
    retry: true,
    partnerTypes: ['service_provider', 'platform'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4014090667.md',
  },
  {
    id: 'v3.partner.ecommerce.subjectChanges.getByApplyId',
    name: 'partner.mchAlterApply.mchSubjectAlterApplyment.get',
    title: '按微信支付申请单号查询主体变更申请',
    role: 'partner',
    method: 'GET',
    path: '/v3/mchalterapply/mchsubjectalterapplyment/{apply_id}',
    inject: {},
    params: 'EcommerceSubjectChangeGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'EcommerceSubjectChange',
    retry: true,
    partnerTypes: ['service_provider', 'platform'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4014090655.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/profitsharing/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.orders.create',
    title: '按平台二级商户和接收方明细请求电商分账',
    params: 'EcommerceSharingCreateParams',
    result: 'EcommerceSharingCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691594.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/profitsharing/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.orders.get',
    title: '查询电商分账或解冻结果，逐笔核对接收方',
    params: 'EcommerceSharingGetParams',
    result: 'EcommerceSharingOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477734.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.returns.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/profitsharing/returnorders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.returnOrders.create',
    title: '对已完成且商户接收成功的明细发起电商分账回退',
    params: 'EcommerceSharingReturnCreateParams',
    result: 'EcommerceSharingReturn',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477737.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.returns.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/profitsharing/returnorders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.returnOrders.get',
    title: '按原分账单与商户回退单号查询电商分账回退',
    params: 'EcommerceSharingReturnGetParams',
    result: 'EcommerceSharingReturn',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477740.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.unfreeze',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/profitsharing/finish-order',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.finishOrder',
    title: '以新的分账单号解冻二级商户剩余待分资金',
    params: 'EcommerceSharingUnfreezeParams',
    result: 'EcommerceSharingUnfrozen',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477745.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.remaining',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/profitsharing/orders/{transaction_id}/amounts',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.orders.amounts',
    title: '查询电商订单剩余待分金额',
    params: 'EcommerceSharingRemainingParams',
    result: 'EcommerceSharingRemaining',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477751.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.receivers.add',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/profitsharing/receivers/add',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.receivers.add',
    title: '为整个平台添加电商分账接收方',
    params: 'EcommerceSharingReceiverAddParams',
    result: 'EcommerceSharingReceiver',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477758.md',
  },
  {
    id: 'v3.partner.ecommerce.profitSharing.receivers.delete',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/profitsharing/receivers/delete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.profitSharing.receivers.delete',
    title: '从平台共享列表删除电商分账接收方',
    params: 'EcommerceSharingReceiverDeleteParams',
    result: 'EcommerceSharingReceiver',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477759.md',
  },
  {
    id: 'v3.partner.ecommerce.subsidies.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/subsidies/create',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.ecommerce.subsidies.create',
    title: '在支付结算后、分账前请求补差',
    params: 'EcommerceSubsidyCreateParams',
    result: 'EcommerceSubsidy',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477631.md',
  },
  {
    id: 'v3.partner.ecommerce.subsidies.return',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/subsidies/return',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.ecommerce.subsidies.return',
    title: '按原补差单请求补差回退',
    params: 'EcommerceSubsidyReturnParams',
    result: 'EcommerceSubsidyReturn',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477636.md',
  },
  {
    id: 'v3.partner.ecommerce.subsidies.cancel',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/subsidies/cancel',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.ecommerce.subsidies.cancel',
    title: '订单发生退款且不再需要补差时取消补差',
    params: 'EcommerceSubsidyCancelParams',
    result: 'EcommerceSubsidyCanceled',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012477639.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/refunds/apply',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.apply',
    title: '申请电商退款，实际出资方和最终状态需查单确认',
    inject: { 'body.sp_appid': 'appId' },
    params: 'EcommerceRefundCreateParams',
    result: 'EcommerceRefundCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476892.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.getByRefundId',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/refunds/id/{refund_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.get',
    title: '按微信支付退款单号查询电商退款',
    inject: {},
    params: 'EcommerceRefundGetParams',
    result: 'EcommerceRefund',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476908.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.getByOutRefundNo',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/refunds/out-refund-no/{out_refund_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.get',
    title: '按商户退款单号查询电商退款',
    inject: {},
    params: 'EcommerceRefundGetParams',
    result: 'EcommerceRefund',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476911.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.getReturnAdvance',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/refunds/{refund_id}/return-advance',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.returnAdvance.get',
    title: '查询原垫付退款的回补结果',
    inject: {},
    params: 'EcommerceRefundAdvanceParams',
    result: 'EcommerceRefundAdvanceReturn',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476916.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.returnAdvance',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/refunds/{refund_id}/return-advance',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.returnAdvance.create',
    title: '从二级商户回补已垫付的退款至平台账户',
    inject: {},
    params: 'EcommerceRefundAdvanceParams',
    result: 'EcommerceRefundAdvanceReturn',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476927.md',
  },
  {
    id: 'v3.partner.ecommerce.refunds.applyAbnormal',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/refunds/{refund_id}/apply-abnormal-refund',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.refunds.applyAbnormalRefund',
    title: '对已确认异常的电商退款申请退至用户或商户银行卡',
    inject: {},
    params: 'EcommerceRefundAbnormalParams',
    result: 'EcommerceRefund',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015181616.md',
  },
  {
    id: 'v3.partner.ecommerce.balances.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant/fund/balance/{account_type}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.merchant.fund.balance.get',
    title: '查询平台账户实时余额',
    inject: {},
    params: 'EcommerceBalanceGetParams',
    result: 'EcommerceBalance',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476700.md',
  },
  {
    id: 'v3.partner.ecommerce.balances.dayEnd',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant/fund/dayendbalance/{account_type}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.merchant.fund.dayEndBalance',
    title: '查询平台账户日终余额',
    inject: {},
    params: 'EcommerceBalanceDayEndParams',
    result: 'EcommerceBalance',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476702.md',
  },
  {
    id: 'v3.partner.ecommerce.balances.subMerchants.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/fund/balance/{sub_mchid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.fund.balance.get',
    title: '查询二级商户账户实时余额',
    inject: {},
    params: 'EcommerceBalanceSubMerchantGetParams',
    result: 'EcommerceSubMerchantBalance',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476690.md',
  },
  {
    id: 'v3.partner.ecommerce.balances.subMerchants.dayEnd',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/fund/enddaybalance/{sub_mchid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.fund.endDayBalance',
    title: '查询二级商户账户日终余额',
    inject: {},
    params: 'EcommerceBalanceSubMerchantDayEndParams',
    result: 'EcommerceSubMerchantDayEndBalance',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476693.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.subMerchants.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/fund/withdraw',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.fund.withdraw.create',
    title: '发起二级商户预约提现并保留原单参数',
    inject: {},
    params: 'EcommerceWithdrawalSubMerchantCreateParams',
    result: 'EcommerceWithdrawalSubMerchantCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476652.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.subMerchants.getByOutRequestNo',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/fund/withdraw/out-request-no/{out_request_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.fund.withdraw.get',
    title: '按商户单号查询二级商户预约提现状态',
    inject: {},
    params: 'EcommerceWithdrawalSubMerchantGetParams',
    result: 'EcommerceWithdrawalSubMerchantDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476656.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.subMerchants.getByWithdrawId',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/fund/withdraw/{withdraw_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.ecommerce.fund.withdraw.get',
    title: '按微信支付单号查询二级商户预约提现状态',
    inject: {},
    params: 'EcommerceWithdrawalSubMerchantGetParams',
    result: 'EcommerceWithdrawalSubMerchantDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476665.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/merchant/fund/withdraw',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.merchant.fund.withdraw.create',
    title: '发起平台预约提现并保留原单参数',
    inject: {},
    params: 'EcommerceWithdrawalCreateParams',
    result: 'EcommerceWithdrawalCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476670.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.getByOutRequestNo',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant/fund/withdraw/out-request-no/{out_request_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.merchant.fund.withdraw.get',
    title: '按商户单号查询平台预约提现状态',
    inject: {},
    params: 'EcommerceWithdrawalGetParams',
    result: 'EcommerceWithdrawalDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476672.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.getByWithdrawId',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant/fund/withdraw/withdraw-id/{withdraw_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.merchant.fund.withdraw.get',
    title: '按微信支付单号查询平台预约提现状态',
    inject: {},
    params: 'EcommerceWithdrawalGetParams',
    result: 'EcommerceWithdrawalDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476674.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.dayEnd.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/platsolution/ecommerce/withdraw/day-end-balance-withdraw',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create',
    title: '发起二级商户按日终余额预约提现并保留原单参数',
    inject: {},
    params: 'EcommerceWithdrawalDayEndCreateParams',
    result: 'EcommerceWithdrawalDayEndDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013328143.md',
  },
  {
    id: 'v3.partner.ecommerce.withdrawals.dayEnd.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/platsolution/ecommerce/withdraw/day-end-balance-withdraw/out-request-no/{out_request_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get',
    title: '按商户单号查询二级商户按日终余额预约提现状态',
    inject: {},
    params: 'EcommerceWithdrawalDayEndGetParams',
    result: 'EcommerceWithdrawalDayEndDetail',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013328163.md',
  },
  {
    id: 'v3.partner.ecommerce.bills.withdrawalExceptions',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant/fund/withdraw/bill-type/{bill_type}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    downloadTTL: 300,
    name: 'partner.merchant.fund.withdraw.billType',
    inject: {},
    params: 'EcommerceExceptionBillParams',
    result: 'Bill',
    evidence: 'official',
    title: '申请平台与二级商户提现异常文件',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476678.md',
    checked: '2026-12-26',
  },
  {
    id: 'v3.partner.ecommerce.bills.subMerchantFundFlow',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/bill/fundflowbill',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    downloadTTL: 300,
    name: 'partner.ecommerce.bill.fundFlowBill',
    inject: {},
    params: 'EcommerceFundFlowBillParams',
    result: 'SubMerchantBill',
    evidence: 'official',
    title: '申请全部二级商户加密资金账单',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760697.md',
    checked: '2026-12-26',
  },
  {
    id: 'v3.partner.ecommerce.bills.overseas',
    role: 'partner',
    method: 'GET',
    path: '/v3/funds-to-oversea/bill-download-url',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    downloadTTL: 300,
    name: 'partner.fundsToOversea.billDownloadUrl',
    inject: {},
    params: 'EcommerceExchangeBillParams',
    result: 'Bill',
    evidence: 'official',
    title: '申请资金出境购付汇账单',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476132.md',
    checked: '2026-12-26',
  },
  {
    id: 'v3.partner.ecommerce.overseas.remaining',
    role: 'partner',
    method: 'GET',
    path: '/v3/funds-to-oversea/transactions/{transaction_id}/available_abroad_amounts',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.fundsToOversea.transactions.availableAbroadAmounts',
    title: '按二级商户和微信支付订单号查询剩余可出境金额',
    params: 'EcommerceOverseasRemainingParams',
    result: 'EcommerceOverseasRemaining',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476109.md',
  },
  {
    id: 'v3.partner.ecommerce.overseas.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/funds-to-oversea/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['platform'],
    name: 'partner.fundsToOversea.orders.create',
    title: '申请资金出境，受理后用原商户出境单号查询结果',
    params: 'EcommerceOverseasCreateParams',
    result: 'EcommerceOverseasOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476113.md',
  },
  {
    id: 'v3.partner.ecommerce.overseas.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/funds-to-oversea/orders/{out_order_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['platform'],
    name: 'partner.fundsToOversea.orders.get',
    title: '按原商户出境单号、二级商户和微信支付订单号查询出境结果',
    params: 'EcommerceOverseasGetParams',
    result: 'EcommerceOverseasOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476127.md',
  },
  {
    id: 'v3.marketing.favor.stocks.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/coupon-stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.couponStocks',
    title: '创建代金券批次',
    inject: { 'body.belong_merchant': 'mchId' },
    params: 'FavorStockCreateParams',
    result: 'FavorStockCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534633.md',
  },
  {
    id: 'v3.marketing.favor.stocks.start',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/start',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.stocks.start',
    title: '激活代金券批次，预充值批次将锁定营销资金',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockStarted',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460137.md',
  },
  {
    id: 'v3.marketing.favor.stocks.pause',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/pause',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.stocks.pause',
    title: '暂停代金券批次',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockPaused',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460305.md',
  },
  {
    id: 'v3.marketing.favor.stocks.restart',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/restart',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.stocks.restart',
    title: '重启代金券批次',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockRestarted',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460411.md',
  },
  {
    id: 'v3.marketing.favor.stocks.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.stocks.list',
    title: '条件查询批次列表',
    inject: {},
    params: 'FavorStockListParams',
    result: 'FavorStockPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460489.md',
  },
  {
    id: 'v3.marketing.favor.stocks.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.stocks.get',
    title: '查询批次详情',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStock',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012460564.md',
  },
  {
    id: 'v3.marketing.favor.stocks.merchants',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.stocks.merchants',
    title: '查询代金券可用商户',
    inject: {},
    params: 'FavorStockScopeParams',
    result: 'FavorStockMerchants',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012463358.md',
  },
  {
    id: 'v3.marketing.favor.stocks.items',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/items',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.stocks.items',
    title: '查询代金券可用单品',
    inject: {},
    params: 'FavorStockScopeParams',
    result: 'FavorStockItems',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012463442.md',
  },
  {
    id: 'v3.marketing.favor.coupons.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.users.coupons.list',
    title: '按创建方或可核销商户查询用户券',
    inject: { 'query.appid': 'appId' },
    params: 'FavorCouponListParams',
    result: 'FavorCouponPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534690.md',
  },
  {
    id: 'v3.marketing.favor.coupons.send',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.users.coupons.send',
    title: '发放指定批次代金券，可由授权发券方跨商户发放',
    inject: { 'body.appid': 'appId' },
    params: 'FavorCouponSendParams',
    result: 'FavorCouponSent',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012463767.md',
  },
  {
    id: 'v3.marketing.favor.coupons.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/users/{openid}/coupons/{coupon_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.users.coupons.get',
    title: '查询代金券详情',
    inject: { 'query.appid': 'appId' },
    params: 'FavorCouponGetParams',
    result: 'FavorCoupon',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012486942.md',
  },
  {
    id: 'v3.marketing.favor.callbacks.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/callbacks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.favor.callbacks.get',
    title: '查询代金券消息通知地址',
    inject: { 'query.mchid': 'mchId' },
    params: 'FavorCallbackGetParams',
    result: 'FavorCallback',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012464070.md',
  },
  {
    id: 'v3.marketing.favor.callbacks.set',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/callbacks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.favor.callbacks.set',
    title: '设置代金券核销通知地址和回传 OpenID 的应用',
    inject: { 'body.mchid': 'mchId' },
    params: 'FavorCallbackSetParams',
    result: 'FavorCallbackUpdated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012464198.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/coupon-stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.couponStocks',
    title: '创建代金券批次',
    inject: { 'body.belong_merchant': 'mchId' },
    params: 'FavorStockCreateParams',
    result: 'FavorStockCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012534537.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.start',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/start',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.start',
    title: '激活代金券批次，预充值批次将锁定营销资金',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockStarted',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460237.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.pause',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/pause',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.pause',
    title: '暂停代金券批次',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockPaused',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460340.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.restart',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/stocks/{stock_id}/restart',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.restart',
    title: '重启代金券批次',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStockRestarted',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460448.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.list',
    title: '条件查询批次列表',
    inject: {},
    params: 'FavorStockListParams',
    result: 'FavorStockPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460518.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.get',
    title: '查询批次详情',
    inject: {},
    params: 'FavorStockParams',
    result: 'FavorStock',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012460606.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.merchants',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.merchants',
    title: '查询代金券可用商户',
    inject: {},
    params: 'FavorStockScopeParams',
    result: 'FavorStockMerchants',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012463409.md',
  },
  {
    id: 'v3.partner.marketing.favor.stocks.items',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/items',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.items',
    title: '查询代金券可用单品',
    inject: {},
    params: 'FavorStockScopeParams',
    result: 'FavorStockItems',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012463475.md',
  },
  {
    id: 'v3.partner.marketing.favor.coupons.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.users.coupons.list',
    title: '按创建方或可核销商户查询用户券',
    inject: { 'query.appid': 'appId' },
    params: 'FavorCouponListParams',
    result: 'FavorCouponPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012494237.md',
  },
  {
    id: 'v3.partner.marketing.favor.coupons.send',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.users.coupons.send',
    title: '发放指定批次代金券，可由授权发券方跨商户发放',
    inject: { 'body.appid': 'appId' },
    params: 'FavorCouponSendParams',
    result: 'FavorCouponSent',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012463807.md',
  },
  {
    id: 'v3.partner.marketing.favor.coupons.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/users/{openid}/coupons/{coupon_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.users.coupons.get',
    title: '查询代金券详情',
    inject: { 'query.appid': 'appId' },
    params: 'FavorCouponGetParams',
    result: 'FavorCoupon',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012492796.md',
  },
  {
    id: 'v3.partner.marketing.favor.callbacks.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/callbacks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.callbacks.get',
    title: '查询代金券消息通知地址',
    inject: { 'query.mchid': 'mchId' },
    params: 'FavorCallbackGetParams',
    result: 'FavorCallback',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012464155.md',
  },
  {
    id: 'v3.partner.marketing.favor.callbacks.set',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/callbacks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.callbacks.set',
    title: '设置代金券核销通知地址和回传 OpenID 的应用',
    inject: { 'body.mchid': 'mchId' },
    params: 'FavorCallbackSetParams',
    result: 'FavorCallbackUpdated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012464176.md',
  },
  {
    id: 'v3.businessCircle.notifyPoints',
    role: 'merchant',
    method: 'POST',
    path: '/v3/businesscircle/points/notify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    name: 'businessCircle.points.notify',
    title: '同步商圈会员积分结果',
    inject: {},
    params: 'BusinessCircleNotifyPointsParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534698.md',
  },
  {
    id: 'v3.businessCircle.getAuthorization',
    role: 'merchant',
    method: 'GET',
    path: '/v3/businesscircle/user-authorizations/{openid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'businessCircle.userAuthorizations',
    title: '查询商圈会员积分服务授权状态',
    inject: {},
    params: 'BusinessCircleGetAuthorizationParams',
    result: 'BusinessCircleAuthorization',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534848.md',
  },
  {
    id: 'v3.businessCircle.getPointsStatus',
    role: 'merchant',
    method: 'GET',
    path: '/v3/businesscircle/users/{openid}/points/commit_status',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'businessCircle.users.points.commitStatus',
    title: '查询商圈会员当日待积分状态',
    inject: {},
    params: 'BusinessCircleGetPointsStatusParams',
    result: 'BusinessCirclePointsStatus',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534994.md',
  },
  {
    id: 'v3.businessCircle.syncParking',
    role: 'merchant',
    method: 'POST',
    path: '/v3/businesscircle/parkings',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    name: 'businessCircle.parkings',
    title: '同步商圈会员车辆进出场状态',
    inject: {},
    params: 'BusinessCircleSyncParkingParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535502.md',
  },
  {
    id: 'v3.smartGuide.guides.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/smartguide/guides',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'smartGuide.guides.list',
    title: '查询门店服务人员并解密姓名、手机号码',
    inject: {},
    params: 'SmartGuideListParams',
    result: 'SmartGuidePage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535123.md',
  },
  {
    id: 'v3.smartGuide.guides.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/smartguide/guides',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'smartGuide.guides.create',
    title: '注册企业微信服务人员',
    inject: {},
    params: 'SmartGuideCreateParams',
    result: 'SmartGuideCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535138.md',
  },
  {
    id: 'v3.smartGuide.guides.update',
    role: 'merchant',
    method: 'PATCH',
    path: '/v3/smartguide/guides/{guide_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    name: 'smartGuide.guides.update',
    title: '更新服务人员资料，至少指定一个修改字段',
    inject: {},
    params: 'SmartGuideUpdateParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535160.md',
  },
  {
    id: 'v3.smartGuide.guides.assign',
    role: 'merchant',
    method: 'POST',
    path: '/v3/smartguide/guides/{guide_id}/assign',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    name: 'smartGuide.guides.assign',
    title: '顾客下单后、支付完成前分配服务人员',
    inject: {},
    params: 'SmartGuideAssignParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535161.md',
  },
  {
    id: 'v3.partner.businessCircle.notifyPoints',
    role: 'partner',
    method: 'POST',
    path: '/v3/businesscircle/points/notify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.businessCircle.points.notify',
    title: '同步商圈会员积分结果',
    inject: {},
    params: 'PartnerBusinessCircleNotifyPointsParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012474133.md',
  },
  {
    id: 'v3.partner.businessCircle.getAuthorization',
    role: 'partner',
    method: 'GET',
    path: '/v3/businesscircle/user-authorizations/{openid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.businessCircle.userAuthorizations',
    title: '查询商圈会员积分服务授权状态',
    inject: {},
    params: 'PartnerBusinessCircleGetAuthorizationParams',
    result: 'BusinessCircleAuthorization',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012474135.md',
  },
  {
    id: 'v3.partner.businessCircle.getPointsStatus',
    role: 'partner',
    method: 'GET',
    path: '/v3/businesscircle/users/{openid}/points/commit_status',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.businessCircle.users.points.commitStatus',
    title: '查询商圈会员当日待积分状态',
    inject: {},
    params: 'PartnerBusinessCircleGetPointsStatusParams',
    result: 'BusinessCirclePointsStatus',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012474129.md',
  },
  {
    id: 'v3.partner.businessCircle.syncParking',
    role: 'partner',
    method: 'POST',
    path: '/v3/businesscircle/parkings',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.businessCircle.parkings',
    title: '同步商圈会员车辆进出场状态',
    inject: {},
    params: 'PartnerBusinessCircleSyncParkingParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012474127.md',
  },
  {
    id: 'v3.partner.smartGuide.guides.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/smartguide/guides',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.smartGuide.guides.list',
    title: '查询门店服务人员并解密姓名、手机号码',
    inject: {},
    params: 'PartnerSmartGuideListParams',
    result: 'SmartGuidePage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012688558.md',
  },
  {
    id: 'v3.partner.smartGuide.guides.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/smartguide/guides',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.smartGuide.guides.create',
    title: '注册企业微信服务人员',
    inject: {},
    params: 'PartnerSmartGuideCreateParams',
    result: 'SmartGuideCreated',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012688564.md',
  },
  {
    id: 'v3.partner.smartGuide.guides.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/smartguide/guides/{guide_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.smartGuide.guides.update',
    title: '更新服务人员资料，至少指定一个修改字段',
    inject: {},
    params: 'PartnerSmartGuideUpdateParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012688570.md',
  },
  {
    id: 'v3.partner.smartGuide.guides.assign',
    role: 'partner',
    method: 'POST',
    path: '/v3/smartguide/guides/{guide_id}/assign',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.smartGuide.guides.assign',
    title: '顾客下单后、支付完成前分配服务人员',
    inject: {},
    params: 'PartnerSmartGuideAssignParams',
    result: 'void',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012474145.md',
  },
  {
    id: 'v3.marketing.media.upload',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/favor/media/image-upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    upload: 'marketing',
    name: 'marketing.favor.media.imageUpload',
    title: '上传营销图片，返回永久媒体地址',
    params: 'MarketingImageParams',
    result: 'MarketingImage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012557233.md',
    checked: '2026-12-26',
    evidence: 'official',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/merchant/4012557248.md'],
  },
  {
    id: 'v3.partner.marketing.media.upload',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/favor/media/image-upload',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    upload: 'marketing',
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.favor.media.imageUpload',
    title: '上传营销图片，返回永久媒体地址',
    params: 'MarketingImageParams',
    result: 'MarketingImage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012759802.md',
    checked: '2026-12-26',
    evidence: 'official',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4012760270.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4015900513.md',
    ],
  },
  {
    id: 'v3.marketing.favor.flows.use',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/use-flow',
    auth: 'merchantV3',
    verify: 'favorFlow',
    status: 200,
    retry: true,
    downloadTTL: 30,
    name: 'marketing.favor.stocks.useFlow',
    title: '申请批次核销明细，下载链接 30 秒有效',
    params: 'FavorFlowParams',
    result: 'FavorFlow',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012463585.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.favor.flows.use',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/use-flow',
    auth: 'merchantV3',
    verify: 'favorFlow',
    status: 200,
    retry: true,
    downloadTTL: 30,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.useFlow',
    title: '申请批次核销明细，下载链接 30 秒有效',
    params: 'FavorFlowParams',
    result: 'FavorFlow',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012463698.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.favor.flows.refund',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/refund-flow',
    auth: 'merchantV3',
    verify: 'favorFlow',
    status: 200,
    retry: true,
    downloadTTL: 30,
    name: 'marketing.favor.stocks.refundFlow',
    title: '申请批次退款明细，下载链接 30 秒有效',
    params: 'FavorFlowParams',
    result: 'FavorFlow',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012463523.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.favor.flows.refund',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/favor/stocks/{stock_id}/refund-flow',
    auth: 'merchantV3',
    verify: 'favorFlow',
    status: 200,
    retry: true,
    downloadTTL: 30,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution', 'clearing'],
    name: 'partner.marketing.favor.stocks.refundFlow',
    title: '申请批次退款明细，下载链接 30 秒有效',
    params: 'FavorFlowParams',
    result: 'FavorFlow',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012463548.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.partnerships.build',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/partnerships/build',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    idempotencyKey: true,
    name: 'marketing.partnerships.build',
    title: '建立营销合作关系，使用唯一的 Idempotency-Key',
    params: 'MarketingPartnershipBuildParams',
    result: 'MarketingPartnership',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012380498.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.partnerships.build',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partnerships/build',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    idempotencyKey: true,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.marketing.partnerships.build',
    title: '建立营销合作关系，使用唯一的 Idempotency-Key',
    params: 'MarketingPartnershipBuildParams',
    result: 'MarketingPartnership',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012381469.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.partnerships.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/partnerships',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.partnerships.list',
    title: '按批次及合作方查询营销合作关系',
    params: 'MarketingPartnershipListParams',
    result: 'MarketingPartnershipPage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012380536.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.partnerships.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partnerships',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.marketing.partnerships.list',
    title: '按批次及合作方查询营销合作关系',
    params: 'MarketingPartnershipListParams',
    result: 'MarketingPartnershipPage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012381479.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.busiFavor.stocks.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/busifavor/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'marketing.busiFavor.stocks.create',
    title: '创建商家券批次，保留商户请求单号',
    params: 'BusiFavorStockCreateParams',
    result: 'BusiFavorStockCreated',
    inject: { 'body.belong_merchant': 'mchId' },
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534855.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.busiFavor.stocks.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/busifavor/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.marketing.busiFavor.stocks.create',
    title: '创建商家券批次，保留商户请求单号',
    params: 'PartnerBusiFavorStockCreateParams',
    result: 'BusiFavorStockCreated',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012692931.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.busiFavor.coupons.list',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/busifavor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.busiFavor.users.coupons.list',
    title: '按商户身份、批次及状态查询用户的商家券',
    params: 'BusiFavorCouponListParams',
    result: 'BusiFavorCouponPage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534963.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.busiFavor.coupons.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/busifavor/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.marketing.busiFavor.users.coupons.list',
    title: '按商户身份、批次及状态查询用户的商家券',
    params: 'BusiFavorCouponListParams',
    result: 'BusiFavorCouponPage',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012693087.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.marketing.busiFavor.coupons.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/busifavor/users/{openid}/coupons/{coupon_code}/appids/{appid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'marketing.busiFavor.users.coupons.appids.get',
    title: '按券码与用户身份查询商家券详情',
    params: 'BusiFavorCouponGetParams',
    result: 'BusiFavorCoupon',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012535011.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.busiFavor.coupons.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/busifavor/users/{openid}/coupons/{coupon_code}/appids/{appid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.marketing.busiFavor.users.coupons.appids.get',
    title: '按券码与用户身份查询商家券详情',
    params: 'BusiFavorCouponGetParams',
    result: 'BusiFavorCoupon',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012693103.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.applications.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/applyments',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.applyments.create',
    title: '提交品牌入驻资料，管理员姓名和证件号由 SDK 加密',
    params: 'BrandApplicationCreateParams',
    result: 'BrandApplicationReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016249989.md',
  },
  {
    id: 'v3.partner.brand.applications.getByBusinessCode',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/applyments/business-code/{business_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.applyments.get',
    title: '按业务申请编号查询品牌入驻状态',
    params: 'BrandApplicationGetParams',
    result: 'BrandApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016257694.md',
  },
  {
    id: 'v3.partner.brand.applications.getByApplymentId',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/applyments/applyment-id/{applyment_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.applyments.get',
    title: '按微信支付申请单号查询品牌入驻状态',
    params: 'BrandApplicationGetParams',
    result: 'BrandApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016257685.md',
  },
  {
    id: 'v3.partner.brand.applications.cancel',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/applyments/cancel-applyment',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.applyments.cancelApplyment',
    title: '撤销品牌入驻申请，提交前先核实状态',
    params: 'BrandApplicationCancelParams',
    result: 'BrandApplicationReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016257700.md',
  },
  {
    id: 'v3.partner.brand.cards.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-configs',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardConfigs.create',
    title: '提交商家名片全量配置并获取预览链接',
    params: 'BrandCardCreateParams',
    result: 'BrandCardPreview',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016468440.md',
  },
  {
    id: 'v3.partner.brand.cards.publish',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-configs/publish',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardConfigs.publish',
    title: '申请立即或定时发布商家名片',
    params: 'BrandCardPublishParams',
    result: 'BrandCardPublication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016475176.md',
  },
  {
    id: 'v3.partner.brand.cards.cancel',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-configs/cancel-applyment',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardConfigs.cancelApplyment',
    title: '撤销尚未发布的商家名片配置申请',
    params: 'BrandCardLookupParams',
    result: 'BrandCardCancellation',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016475172.md',
  },
  {
    id: 'v3.partner.brand.cards.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/card/card-configs',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardConfigs.get',
    title: '查询商家名片配置申请状态',
    params: 'BrandCardLookupParams',
    result: 'BrandCardConfiguration',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016475174.md',
  },
  {
    id: 'v3.partner.brand.cards.preview',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/card/card-configs/preview-url',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardConfigs.previewUrl',
    title: '发布前重新获取商家名片预览二维码链接',
    params: 'BrandCardLookupParams',
    result: 'BrandCardPreview',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016641998.md',
  },
  {
    id: 'v3.partner.brand.cards.links.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-links',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardLinks.create',
    title: '申请按交易场景连接商家名片',
    params: 'BrandCardLinkCreateParams',
    result: 'BrandCardLinkCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016333302.md',
  },
  {
    id: 'v3.partner.brand.cards.links.unbind',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-links/unbind-card-link',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardLinks.unbindCardLink',
    title: '解除已生效的交易连接名片规则',
    params: 'BrandCardLinkUnbindParams',
    result: 'BrandCardLinkUnbound',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016366804.md',
  },
  {
    id: 'v3.partner.brand.cards.links.cancel',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/card/card-links/cancel-applyment',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardLinks.cancelApplyment',
    title: '撤销交易连接名片规则申请',
    params: 'BrandCardLinkGetParams',
    result: 'BrandCardLinkCanceled',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016366797.md',
  },
  {
    id: 'v3.partner.brand.cards.links.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/card/card-links',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardLinks.list',
    title: '分页查询已生效的交易连接名片规则',
    params: 'BrandCardLinkListParams',
    result: 'BrandCardLinkPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016366785.md',
  },
  {
    id: 'v3.partner.brand.cards.links.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/card/card-links/business-code/{business_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.card.cardLinks.get',
    title: '按业务编号查询交易连接名片规则申请状态',
    params: 'BrandCardLinkGetParams',
    result: 'BrandCardLink',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016366816.md',
  },
  {
    id: 'v3.partner.brand.stores.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/partner/store/brandstores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.create',
    title: '创建品牌门店并提交资料审核',
    params: 'BrandStoreCreateParams',
    result: 'BrandStore',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015783183.md',
  },
  {
    id: 'v3.partner.brand.stores.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/partner/store/brandstores/{store_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.get',
    title: '查询品牌门店及审核结果',
    params: 'BrandStoreParams',
    result: 'BrandStore',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015783153.md',
  },
  {
    id: 'v3.partner.brand.stores.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/partner/store/brandstores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.list',
    title: '按品牌及营业状态分页查询门店',
    params: 'BrandStoreListParams',
    result: 'BrandStorePage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016756674.md',
  },
  {
    id: 'v3.partner.brand.stores.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/brand/partner/store/brandstores/{store_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.update',
    title: '部分更新品牌门店资料，修改资料可能触发审核',
    params: 'BrandStoreUpdateParams',
    result: 'BrandStore',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015783158.md',
  },
  {
    id: 'v3.partner.brand.stores.delete',
    role: 'partner',
    method: 'DELETE',
    path: '/v3/brand/partner/store/brandstores/{store_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.delete',
    title: '永久删除品牌门店，删除后无法恢复',
    params: 'BrandStoreParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015783113.md',
  },
  {
    id: 'v3.partner.brand.stores.close',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/partner/store/brandstores/{store_id}/close',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.close',
    title: '暂停品牌门店营业',
    params: 'BrandStoreParams',
    result: 'BrandStoreState',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016756671.md',
  },
  {
    id: 'v3.partner.brand.stores.resume',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/partner/store/brandstores/{store_id}/resume',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.partner.store.brandStores.resume',
    title: '恢复品牌门店营业',
    params: 'BrandStoreParams',
    result: 'BrandStoreState',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016756672.md',
  },
  {
    id: 'v3.partner.brand.authorities.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand-basic/partner/brands/{brand_id}/product-authorities',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brandBasic.partner.brands.productAuthorities.get',
    title: '查询品牌当前生效的产品权限',
    params: 'BrandAuthorityParams',
    result: 'BrandAuthority',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4017410365.md',
  },
  {
    id: 'v3.partner.brand.profitSharing.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/profitsharing/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.orders.create',
    title: '申请品牌连锁分账，接收方姓名由 SDK 加密',
    params: 'BrandSharingCreateParams',
    result: 'BrandSharingCreated',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012692975.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/profitsharing/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.orders.get',
    title: '按收款商户、微信订单号与商户分账单号查询品牌分账或解冻',
    params: 'BrandSharingGetParams',
    result: 'BrandSharingOrder',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467002.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.returns.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/profitsharing/returnorders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.returnOrders.create',
    title: '向商户号接收方申请品牌分账回退',
    params: 'BrandSharingReturnCreateParams',
    result: 'BrandSharingReturn',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467097.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.returns.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/profitsharing/returnorders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.returnOrders.get',
    title: '按原分账单号与商户回退单号查询品牌回退',
    params: 'BrandSharingReturnGetParams',
    result: 'BrandSharingReturn',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467011.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.unfreeze',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/profitsharing/finish-order',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.finishOrder',
    title: '按新的商户分账单号解冻剩余资金',
    params: 'BrandSharingUnfreezeParams',
    result: 'BrandSharingUnfrozen',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467016.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.remaining',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/profitsharing/orders/{transaction_id}/amounts',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.orders.amounts',
    title: '查询品牌订单剩余可分金额，单位分',
    params: 'BrandSharingRemainingParams',
    result: 'BrandSharingRemaining',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467021.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.maxRatio',
    role: 'partner',
    method: 'GET',
    path: '/v3/brand/profitsharing/brand-configs/{brand_mchid}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.brandConfigs',
    title: '查询品牌最大分账比例，单位万分之一',
    params: 'BrandSharingRatioParams',
    result: 'BrandSharingRatio',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467022.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.receivers.add',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/profitsharing/receivers/add',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.receivers.add',
    title: '按品牌添加接收方，名称由 SDK 加密',
    params: 'BrandSharingReceiverAddParams',
    result: 'BrandSharingReceiver',
    inject: { 'body.appid': 'appId' },
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467100.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.profitSharing.receivers.delete',
    role: 'partner',
    method: 'POST',
    path: '/v3/brand/profitsharing/receivers/delete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.brand.profitSharing.receivers.delete',
    title: '从品牌主接收方列表移除接收方',
    params: 'BrandSharingReceiverDeleteParams',
    result: 'BrandSharingReceiver',
    inject: { 'body.appid': 'appId' },
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467103.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.brand.members.cards.create',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/cards',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.cards.create',
    title: '创建普通会员卡模板，主动入会须提供权益、通知地址与协议',
    inject: {},
    params: 'BrandMemberCardCreateParams',
    result: 'BrandMemberCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336970.md',
  },
  {
    id: 'v3.partner.brand.members.cards.list',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/brand/partner/card-member/cards',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'partner.brand.partner.cardMember.cards.list',
    title: '按品牌查询会员卡模板列表',
    inject: {},
    params: 'BrandMemberCardListParams',
    result: 'BrandMemberCardPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336976.md',
  },
  {
    id: 'v3.partner.brand.members.cards.get',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/brand/partner/card-member/cards/{card_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'partner.brand.partner.cardMember.cards.get',
    title: '查询会员卡模板信息',
    inject: {},
    params: 'BrandMemberCardParams',
    result: 'BrandMemberCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336974.md',
  },
  {
    id: 'v3.partner.brand.members.cards.update',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'PATCH',
    path: '/v3/brand/partner/card-member/cards/{card_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.cards.update',
    title: '修改会员卡模板信息，仅提交变更项',
    inject: {},
    params: 'BrandMemberCardUpdateParams',
    result: 'BrandMemberCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336977.md',
  },
  {
    id: 'v3.partner.brand.members.cards.invalidate',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/cards/{card_id}/invalidate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.cards.invalidate',
    title: '作废会员卡模板，停止投放',
    inject: {},
    params: 'BrandMemberCardParams',
    result: 'BrandMemberCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336972.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.get',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/brand/partner/card-member/user-cards/{user_card_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'partner.brand.partner.cardMember.userCards.get',
    title: '查询用户会员卡，自动解密开卡信息',
    inject: {},
    params: 'BrandMemberUserCardParams',
    result: 'BrandMemberUserCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336980.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.list',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/brand/partner/card-member/user-cards',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'partner.brand.partner.cardMember.userCards.list',
    title: '查询用户在品牌下的会员卡',
    inject: {},
    params: 'BrandMemberUserCardListParams',
    result: 'BrandMemberUserCardPage',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336984.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.update',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'PATCH',
    path: '/v3/brand/partner/card-member/user-cards/{user_card_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userCards.update',
    title: '修改已激活的用户会员卡，仅提交变更项',
    inject: {},
    params: 'BrandMemberUserCardUpdateParams',
    result: 'BrandMemberUserCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336985.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.invalidate',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-cards/{user_card_code}/invalidate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userCards.invalidate',
    title: '取得用户同意后作废用户会员卡，操作不可逆',
    inject: {},
    params: 'BrandMemberUserCardInvalidateParams',
    result: 'BrandMemberUserCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336983.md',
  },
  {
    id: 'v3.partner.brand.members.preAuthTokens.create',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/pre-auth-tokens',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.preAuthTokens.create',
    title: '创建一小时有效的入会组件预授权凭证',
    inject: {},
    params: 'BrandMemberPreAuthTokenParams',
    result: 'BrandMemberPreAuthToken',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336986.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.importByOpenid',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-cards/import-by-openid',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userCards.importByOpenid',
    title: '按 OpenID 导入存量会员卡，需提供唯一会员卡号',
    inject: {},
    params: 'BrandMemberUserCardImportParams',
    result: 'BrandMemberUserCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336981.md',
  },
  {
    id: 'v3.partner.brand.members.userCards.confirm',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-cards/{user_card_code}/confirm',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userCards.confirm',
    title: '同步入会组件或商家名片的开卡结果',
    inject: {},
    params: 'BrandMemberUserCardConfirmParams',
    result: 'BrandMemberUserCard',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336979.md',
  },
  {
    id: 'v3.partner.brand.members.feeds.create',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-feeds',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userFeeds.create',
    title: '同步非微信支付渠道的会员动态',
    inject: {},
    params: 'BrandMemberFeedCreateParams',
    result: 'BrandMemberFeed',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015336987.md',
  },
  {
    id: 'v3.partner.brand.members.discountActivities.create',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/member-discount-activities',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.memberDiscountActivities.create',
    title: '创建会员优惠活动，须继续核对活动状态和审核状态',
    inject: {},
    params: 'BrandMemberDiscountActivityCreateParams',
    result: 'BrandMemberDiscountActivity',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4046372594.md',
  },
  {
    id: 'v3.partner.brand.members.points.confirmExchange',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-points/exchange-coupon/confirm',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userPoints.exchangeCoupon.confirm',
    title: '同步积分兑券决策，按平台返回的最终结果处理积分',
    inject: {},
    params: 'BrandMemberExchangeConfirmParams',
    result: 'BrandMemberExchange',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015897268.md',
  },
  {
    id: 'v3.partner.brand.members.points.sync',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/brand/partner/card-member/user-points/sync',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'partner.brand.partner.cardMember.userPoints.sync',
    title: '同步会员积分余额',
    inject: {},
    params: 'BrandMemberPointsSyncParams',
    result: 'BrandMemberPoints',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015897280.md',
  },
  {
    id: 'v3.marketing.memberCards.setRights',
    role: 'merchant',
    method: 'PATCH',
    path: '/v3/marketing/membercard-open/cards/{card_id}/codes/{code}/rights',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    name: 'marketing.memberCardOpen.cards.codes.rights',
    title: '更新微信会员卡积分、专享价、发票或专属咨询信息',
    params: 'MemberCardRightsParams',
    result: 'void',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012551213.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.memberCards.setRights',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/marketing/membercard-open/cards/{card_id}/codes/{code}/rights',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.memberCardOpen.cards.codes.rights',
    title: '更新微信会员卡积分、专享价、发票或专属咨询信息',
    params: 'PartnerMemberCardRightsParams',
    result: 'void',
    inject: {},
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012729622.md',
    checked: '2026-12-26',
    evidence: 'official',
  },
  {
    id: 'v3.partner.marketing.goldPlan.change',
    role: 'partner',
    method: 'POST',
    path: '/v3/goldplan/merchants/changegoldplanstatus',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.goldPlan.merchants.changeGoldPlanStatus',
    title: '按支付场景开通或关闭点金计划，默认 JSAPI',
    params: 'GoldPlanChangeParams',
    result: 'GoldPlanMerchant',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012473796.md',
  },
  {
    id: 'v3.partner.marketing.goldPlan.changeReceipt',
    role: 'partner',
    method: 'POST',
    path: '/v3/goldplan/merchants/changecustompagestatus',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.goldPlan.merchants.changeCustomPageStatus',
    title: '开通或关闭商家自定义小票',
    params: 'GoldPlanReceiptParams',
    result: 'GoldPlanMerchant',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012473788.md',
  },
  {
    id: 'v3.partner.marketing.goldPlan.setIndustryFilters',
    role: 'partner',
    method: 'POST',
    path: '/v3/goldplan/merchants/set-advertising-industry-filter',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.goldPlan.merchants.setAdvertisingIndustryFilter',
    title: '覆盖特约商户的同业过滤标签，最多三项',
    params: 'GoldPlanFilterParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012473784.md',
  },
  {
    id: 'v3.partner.marketing.goldPlan.openAds',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/goldplan/merchants/open-advertising-show',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.goldPlan.merchants.openAdvertisingShow',
    title: '开通广告展示，可同时覆盖同业过滤标签',
    params: 'GoldPlanOpenAdsParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012473794.md',
  },
  {
    id: 'v3.partner.marketing.goldPlan.closeAds',
    role: 'partner',
    method: 'POST',
    path: '/v3/goldplan/merchants/close-advertising-show',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider', 'channel'],
    name: 'partner.goldPlan.merchants.closeAdvertisingShow',
    title: '关闭点金计划广告展示',
    params: 'GoldPlanCloseAdsParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012473781.md',
  },
  {
    id: 'v3.partner.marketing.deliveryPlans.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/delivery-plan/delivery-plans',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.deliveryPlan.deliveryPlans.create',
    title: '按品牌创建单券或多次优惠投放计划',
    params: 'DeliveryPlanCreateParams',
    result: 'DeliveryPlanResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016184554.md',
  },
  {
    id: 'v3.partner.marketing.deliveryPlans.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/delivery-plan/delivery-plans/{brand_id}/delivery-plans',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.deliveryPlan.deliveryPlans.deliveryPlans',
    title: '按品牌、计划和审核状态分页查询投放计划',
    params: 'DeliveryPlanListParams',
    result: 'DeliveryPlanPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016184563.md',
  },
  {
    id: 'v3.partner.marketing.deliveryPlans.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/marketing/partner/delivery-plan/delivery-plans/{plan_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.deliveryPlan.deliveryPlans.update',
    title: '部分更新投放计划，修改名称需重新审核',
    params: 'DeliveryPlanUpdateParams',
    result: 'DeliveryPlanResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016184594.md',
  },
  {
    id: 'v3.partner.marketing.deliveryPlans.terminate',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/delivery-plan/delivery-plans/{plan_id}/terminate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    emptyBody: true,
    name: 'partner.marketing.partner.deliveryPlan.deliveryPlans.terminate',
    title: '终止投放计划，仅对路径签名，无请求正文',
    params: 'DeliveryPlanTerminateParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016184572.md',
  },
  {
    id: 'v3.partner.marketing.deliveryPlans.callbacks.set',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/delivery-plan/{sp_mchid}/notify-url',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.deliveryPlan.notifyUrl',
    title: '配置投放计划通知地址，路径中的服务商号取自签名配置',
    params: 'DeliveryPlanCallbackParams',
    result: 'DeliveryPlanCallback',
    inject: { 'path.sp_mchid': 'mchId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016184598.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.media.upload',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/media/upload-image',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    upload: 'marketing',
    name: 'partner.marketing.partner.productCoupon.media.uploadImage',
    title: '上传商品券专用图片，签名仅覆盖元信息，返回 image_url',
    params: 'ProductCouponUploadParams',
    result: 'ProductCouponImage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781275.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435731.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.create',
    title: '创建商品券及首个批次或批次组，须先设置回调地址',
    params: 'ProductCouponCreateParams',
    result: 'ProductCouponCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781289.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434630.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.update',
    title: '修改商品券展示或商品编码，仅影响新发券',
    params: 'ProductCouponUpdateParams',
    result: 'ProductCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781296.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434633.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.get',
    title: '查询商品券范围、使用模式和生效状态',
    params: 'ProductCouponGetParams',
    result: 'ProductCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781292.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434632.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.deactivate',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/deactivate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.deactivate',
    title: '失效商品券，核对品牌和原请求单号',
    params: 'ProductCouponDeactivateParams',
    result: 'ProductCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781290.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434631.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.callbacks.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/notify-configs',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.notifyConfigs.get',
    title: '查询服务商级商品券事件通知地址',
    params: 'ProductCouponCallbackGetParams',
    result: 'ProductCouponCallback',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781284.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435718.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.callbacks.set',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/notify-configs',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.notifyConfigs.set',
    title: '设置服务商级领券与图片生成通知地址',
    params: 'ProductCouponCallbackSetParams',
    result: 'ProductCouponCallback',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781286.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435719.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.imageTasks.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/image-generation-tasks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.imageGenerationTasks.create',
    title: '提交商品券拼图或抠图任务，任务号在服务商内唯一',
    params: 'ProductCouponImageCreateParams',
    result: 'ProductCouponImageReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4017327735.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4017327752.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.imageTasks.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/image-generation-tasks/{task_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.imageGenerationTasks.get',
    title: '按品牌、任务号和类型查询商品券头图生成结果',
    params: 'ProductCouponImageTaskParams',
    result: 'ProductCouponImageTask',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4017327739.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4017327753.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.create',
    title: '为已生效的单券添加一个批次',
    params: 'ProductStockCreateParams',
    result: 'ProductStock',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781304.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.list',
    title: '分页查询商品券批次，支持按状态及批次组过滤',
    params: 'ProductStockListParams',
    result: 'ProductStockPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781553.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434641.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.get',
    title: '查询单券批次或多次优惠的指定轮次',
    params: 'ProductStockGetParams',
    result: 'ProductStockDetail',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781542.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434649.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.update',
    title: '修改单券批次展示、通知或门店配置',
    params: 'ProductStockUpdateParams',
    result: 'ProductStock',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781556.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.updateBudget',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/update-budget',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.updateBudget',
    title: '修改单券批次总预算或每日预算',
    params: 'ProductStockBudgetParams',
    result: 'ProductStock',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781561.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.deactivate',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/deactivate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.deactivate',
    title: '失效商品券批次，历史发券仍有效',
    params: 'ProductStockDeactivateParams',
    result: 'ProductStock',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781532.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.associateStores',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/associate-stores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.associateStores',
    title: '将品牌门店关联到指定单券批次',
    params: 'ProductStockStoresParams',
    result: 'ProductStockStoreResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781302.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.listStores',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/associated-stores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.associatedStores',
    title: '按批次分页查询已关联门店',
    params: 'ProductStockStoreListParams',
    result: 'ProductStockStorePage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781546.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434665.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.disassociateStores',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/disassociate-stores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.disassociateStores',
    title: '解除指定单券批次与品牌门店的关联',
    params: 'ProductStockStoresParams',
    result: 'ProductStockStoreResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781537.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stocks.uploadCodes',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stocks/{stock_id}/upload-coupon-codes',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stocks.uploadCouponCodes',
    title: '按批次预上传自定义券 Code',
    params: 'ProductStockUploadCodesParams',
    result: 'ProductStockCodeResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781572.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016434668.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.stockBundles.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stockBundles.create',
    title: '添加多次优惠批次组，按优惠顺序批量建批',
    params: 'ProductStockBundleCreateParams',
    result: 'ProductStockBundle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280622.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stockBundles.update',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stockBundles.update',
    title: '批量修改同组所有轮次展示、通知或门店配置',
    params: 'ProductStockBundleUpdateParams',
    result: 'ProductStockBundle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280633.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stockBundles.updateBudget',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/update-budget',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stockBundles.updateBudget',
    title: '修改批次组总预算或首轮每日预算',
    params: 'ProductStockBundleBudgetParams',
    result: 'ProductStockBundle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280642.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stockBundles.associateStores',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/associate-stores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stockBundles.associateStores',
    title: '批量关联门店到批次组内所有批次',
    params: 'ProductStockBundleStoresParams',
    result: 'ProductStockStoreResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280620.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.stockBundles.disassociateStores',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/product-coupons/{product_coupon_id}/stock-bundles/{stock_bundle_id}/disassociate-stores',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.productCoupons.stockBundles.disassociateStores',
    title: '解除批次组内所有批次与门店的关联',
    params: 'ProductStockBundleStoresParams',
    result: 'ProductStockStoreResult',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280629.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.send',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.send',
    title: '向用户发放单券，API_ASSIGN 需自定券码',
    params: 'ProductUserSendParams',
    result: 'ProductUserCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781605.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.confirm',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/confirm',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.confirm',
    title: '按发券事件逐张确认商品券',
    params: 'ProductUserConfirmParams',
    result: 'ProductUserConfirmed',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781575.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435562.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.preSend',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/pre-send-coupon',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.preSendCoupon',
    title: '为单券领券组件获取预发券凭据',
    params: 'ProductUserPreSendParams',
    result: 'ProductUserPreSendToken',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016434365.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.use',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/use',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.use',
    title: '按微信支付单或支付分服务单核销用户商品券',
    params: 'ProductUserUseParams',
    result: 'ProductUserCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781608.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435636.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.get',
    title: '查询用户的单券或多次优惠券详情',
    params: 'ProductUserGetParams',
    result: 'ProductUserCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781582.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435702.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.list',
    title: '按品牌、状态或用户券组翻页查询用户商品券',
    params: 'ProductUserListParams',
    result: 'ProductUserPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781590.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435703.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.deactivate',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/deactivate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.deactivate',
    title: '失效用户持有的单券',
    params: 'ProductUserDeactivateParams',
    result: 'ProductUserCoupon',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781578.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.users.return',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupons/{coupon_code}/return',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.coupons.return',
    title: '退回用户已核销的商品券',
    params: 'ProductUserReturnParams',
    result: 'ProductUserReturned',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015781599.md',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435674.md'],
  },
  {
    id: 'v3.partner.marketing.productCoupons.userBundles.send',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupon-bundles',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.couponBundles.send',
    title: '向用户发放多次优惠券组，首次只发第一张',
    params: 'ProductUserBundleSendParams',
    result: 'ProductUserBundle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280664.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.userBundles.preSend',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/pre-send-coupon-bundle',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.preSendCouponBundle',
    title: '为多次优惠领券组件获取预发券凭据',
    params: 'ProductUserBundlePreSendParams',
    result: 'ProductUserPreSendToken',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280670.md',
  },
  {
    id: 'v3.partner.marketing.productCoupons.userBundles.deactivate',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/partner/product-coupon/users/{openid}/coupon-bundles/{user_coupon_bundle_id}/deactivate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.marketing.partner.productCoupon.users.couponBundles.deactivate',
    title: '按用户券组 ID 失效整组商品券',
    params: 'ProductUserBundleDeactivateParams',
    result: 'ProductUserBundle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016280658.md',
  },
  {
    id: 'v3.payScore.orders.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/payscore/serviceorder',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'payScore.serviceOrder.create',
    title: '创建支付分订单并获取确认页凭证',
    params: 'PayScoreOrderCreateParams',
    result: 'PayScoreOrderCreated',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587900.md',
  },
  {
    id: 'v3.payScore.orders.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/payscore/serviceorder',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'payScore.serviceOrder.get',
    title: '按商户服务订单号或确认页查单 ID 查询支付分订单',
    params: 'PayScoreOrderGetParams',
    result: 'PayScoreOrderDetail',
    inject: { 'query.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587902.md',
  },
  {
    id: 'v3.payScore.orders.cancel',
    role: 'merchant',
    method: 'POST',
    path: '/v3/payscore/serviceorder/{out_order_no}/cancel',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'payScore.serviceOrder.cancel',
    title: '取消未完成的支付分订单',
    params: 'PayScoreOrderCancelParams',
    result: 'PayScoreOrderCanceled',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587905.md',
  },
  {
    id: 'v3.payScore.orders.complete',
    role: 'merchant',
    method: 'POST',
    path: '/v3/payscore/serviceorder/{out_order_no}/complete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'payScore.serviceOrder.complete',
    title: '完结支付分订单并按实际明细收款',
    params: 'PayScoreOrderCompleteParams',
    result: 'PayScoreOrderCompleted',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587955.md',
  },
  {
    id: 'v3.payScore.orders.modify',
    role: 'merchant',
    method: 'POST',
    path: '/v3/payscore/serviceorder/{out_order_no}/modify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'payScore.serviceOrder.modify',
    title: '下调待支付的支付分订单金额',
    params: 'PayScoreOrderModifyParams',
    result: 'PayScoreOrderModified',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587957.md',
  },
  {
    id: 'v3.payScore.orders.sync',
    role: 'merchant',
    method: 'POST',
    path: '/v3/payscore/serviceorder/{out_order_no}/sync',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'payScore.serviceOrder.sync',
    title: '同步已在其他渠道收款的支付分订单',
    params: 'PayScoreOrderSyncParams',
    result: 'PayScoreOrderSynced',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587962.md',
  },
  {
    id: 'v3.partner.payScore.orders.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/payscore/partner/serviceorder',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.create',
    title: '创建支付分订单并获取确认页凭证',
    params: 'PartnerPayScoreOrderCreateParams',
    result: 'PartnerPayScoreOrderCreated',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138534.md',
  },
  {
    id: 'v3.partner.payScore.orders.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/payscore/partner/serviceorder',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.get',
    title: '按商户服务订单号或确认页查单 ID 查询支付分订单',
    params: 'PartnerPayScoreOrderGetParams',
    result: 'PartnerPayScoreOrderDetail',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138559.md',
  },
  {
    id: 'v3.partner.payScore.orders.cancel',
    role: 'partner',
    method: 'POST',
    path: '/v3/payscore/partner/serviceorder/{out_order_no}/cancel',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.cancel',
    title: '取消未完成的支付分订单',
    params: 'PartnerPayScoreOrderCancelParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138589.md',
  },
  {
    id: 'v3.partner.payScore.orders.complete',
    role: 'partner',
    method: 'POST',
    path: '/v3/payscore/partner/serviceorder/{out_order_no}/complete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.complete',
    title: '完结支付分订单并按实际明细收款',
    params: 'PartnerPayScoreOrderCompleteParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138598.md',
  },
  {
    id: 'v3.partner.payScore.orders.modify',
    role: 'partner',
    method: 'POST',
    path: '/v3/payscore/partner/serviceorder/{out_order_no}/modify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.modify',
    title: '下调待支付的支付分订单金额',
    params: 'PartnerPayScoreOrderModifyParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138819.md',
  },
  {
    id: 'v3.partner.payScore.orders.sync',
    role: 'partner',
    method: 'POST',
    path: '/v3/payscore/partner/serviceorder/{out_order_no}/sync',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.payScore.partner.serviceOrder.sync',
    title: '同步已在其他渠道收款的支付分订单',
    params: 'PartnerPayScoreOrderSyncParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138975.md',
  },
  {
    id: 'v3.mobilePlus.contracts.presign',
    role: 'merchant',
    method: 'POST',
    path: '/v3/mobileplus/contract/presign',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'mobilePlus.contract.presign',
    title: '申请高速手机+预签约，仅开放小程序签约',
    params: 'MobilePlusPresignParams',
    result: 'MobilePlusPresignToken',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070039012.md',
  },
  {
    id: 'v3.mobilePlus.contracts.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/mobileplus/contract/querycontractbycontractno',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'mobilePlus.contract.queryContractByContractNo',
    title: '按微信协议号查约，须核对本地签约记录',
    params: 'MobilePlusContractGetParams',
    result: 'MobilePlusContract',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070039016.md',
  },
  {
    id: 'v3.mobilePlus.contracts.getByOutContractNo',
    role: 'merchant',
    method: 'GET',
    path: '/v3/mobileplus/contract/querycontractbyoutcontractno',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'mobilePlus.contract.queryContractByOutContractNo',
    title: '按方案和商户签约号查约，须传签约用户 OpenID',
    params: 'MobilePlusContractGetByOutContractNoParams',
    result: 'MobilePlusContract',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070039034.md',
  },
  {
    id: 'v3.mobilePlus.contracts.terminate',
    role: 'merchant',
    method: 'POST',
    path: '/v3/mobileplus/contract/terminatecontract',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'mobilePlus.contract.terminateContract',
    title: '发起高速手机+解约，解约中须查证，禁止循环重试',
    params: 'MobilePlusTerminateParams',
    result: 'MobilePlusTermination',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070039052.md',
  },
  {
    id: 'v3.mobilePlus.orders.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/mobileplus/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'mobilePlus.orders.create',
    title: '提交高速手机+异步代扣，受理后用原单号查证',
    params: 'MobilePlusOrderCreateParams',
    result: 'MobilePlusOrderAcceptance',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070039068.md',
  },
  {
    id: 'v3.mobilePlus.orders.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/mobileplus/orders/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'mobilePlus.orders.get',
    title: '按商户订单号查询高速手机+代扣结果',
    params: 'MobilePlusOrderGetParams',
    result: 'MobilePlusOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070042584.md',
  },
  {
    id: 'v3.parking.entries.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/vehicle/parking/parkings',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'vehicle.parking.parkings.create',
    title: '创建支付分停车入场，留存返回的入场 ID',
    params: 'ParkingEntryCreateParams',
    result: 'ParkingEntry',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012533937.md',
  },
  {
    id: 'v3.parking.services.find',
    role: 'merchant',
    method: 'GET',
    path: '/v3/vehicle/parking/services/find',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'vehicle.parking.services.find',
    title: '按用户与车牌查询支付分停车开通状态',
    params: 'ParkingServiceFindParams',
    result: 'ParkingService',
    inject: { 'query.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534043.md',
  },
  {
    id: 'v3.parking.orders.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/vehicle/transactions/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'vehicle.transactions.get',
    title: '按商户订单号查停车扣费与垫资还款状态',
    params: 'ParkingOrderGetParams',
    result: 'ParkingOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534308.md',
  },
  {
    id: 'v3.parking.orders.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/vehicle/transactions/parking',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'vehicle.transactions.parking',
    title: '提交异步停车扣费，核对原入场 ID 与受理状态',
    params: 'ParkingOrderCreateParams',
    result: 'ParkingOrderAcceptance',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012534352.md',
  },
  {
    id: 'v3.partner.mobilePlus.contracts.presign',
    role: 'partner',
    method: 'POST',
    path: '/v3/mobileplus/contract/presign',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.contract.presign',
    title: '申请高速手机+预签约，仅开放小程序签约',
    params: 'PartnerMobilePlusPresignParams',
    result: 'MobilePlusPresignToken',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070039293.md',
  },
  {
    id: 'v3.partner.mobilePlus.contracts.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/mobileplus/contract/querycontractbycontractno',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.contract.queryContractByContractNo',
    title: '按微信协议号查约，须核对本地签约记录',
    params: 'MobilePlusContractGetParams',
    result: 'PartnerMobilePlusContract',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070039350.md',
  },
  {
    id: 'v3.partner.mobilePlus.contracts.getByOutContractNo',
    role: 'partner',
    method: 'GET',
    path: '/v3/mobileplus/contract/querycontractbyoutcontractno',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.contract.queryContractByOutContractNo',
    title: '按方案和商户签约号查约，须传签约用户 OpenID',
    params: 'MobilePlusContractGetByOutContractNoParams',
    result: 'PartnerMobilePlusContract',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070039402.md',
  },
  {
    id: 'v3.partner.mobilePlus.contracts.terminate',
    role: 'partner',
    method: 'POST',
    path: '/v3/mobileplus/contract/terminatecontract',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.contract.terminateContract',
    title: '发起高速手机+解约，解约中须查证，禁止循环重试',
    params: 'PartnerMobilePlusTerminateParams',
    result: 'MobilePlusTermination',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070039492.md',
  },
  {
    id: 'v3.partner.mobilePlus.orders.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/mobileplus/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.orders.create',
    title: '提交高速手机+异步代扣，受理后用原单号查证',
    params: 'PartnerMobilePlusOrderCreateParams',
    result: 'PartnerMobilePlusOrderAcceptance',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070039553.md',
  },
  {
    id: 'v3.partner.mobilePlus.orders.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/mobileplus/orders/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.mobilePlus.orders.get',
    title: '按商户订单号查询高速手机+代扣结果',
    params: 'PartnerMobilePlusOrderGetParams',
    result: 'PartnerMobilePlusOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070042620.md',
  },
  {
    id: 'v3.partner.parking.entries.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/vehicle/parking/parkings',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.vehicle.parking.parkings.create',
    title: '创建支付分停车入场，留存返回的入场 ID',
    params: 'PartnerParkingEntryCreateParams',
    result: 'ParkingEntry',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012533994.md',
  },
  {
    id: 'v3.partner.parking.services.find',
    role: 'partner',
    method: 'GET',
    path: '/v3/vehicle/parking/services/find',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.vehicle.parking.services.find',
    title: '按用户与车牌查询支付分停车开通状态',
    params: 'PartnerParkingServiceFindParams',
    result: 'ParkingService',
    inject: { 'query.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012534183.md',
  },
  {
    id: 'v3.partner.parking.orders.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/vehicle/transactions/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider'],
    name: 'partner.vehicle.transactions.get',
    title: '按商户订单号查停车扣费与垫资还款状态',
    params: 'PartnerParkingOrderGetParams',
    result: 'PartnerParkingOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012534441.md',
  },
  {
    id: 'v3.partner.parking.orders.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/vehicle/transactions/parking',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider'],
    name: 'partner.vehicle.transactions.parking',
    title: '提交异步停车扣费，核对原入场 ID 与受理状态',
    params: 'PartnerParkingOrderCreateParams',
    result: 'PartnerParkingOrderAcceptance',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012534427.md',
  },
  {
    id: 'v3.partner.parking.reminders.applications.create',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/application',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.application.create',
    title: '提交停车场进件申请',
    params: 'ParkingReminderCreateParams',
    result: 'ParkingReminderCreated',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557780.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.applications.get',
    role: 'partner',
    method: 'GET',
    path: '/v3/parking/reminders/application/query',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.application.query',
    title: '按审核单号和商户停车场编号查询申请',
    params: 'ParkingReminderGetParams',
    result: 'ParkingReminderDetail',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557794.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.applications.list',
    role: 'partner',
    method: 'GET',
    path: '/v3/parking/reminders/applications',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.applications.list',
    title: '按商户停车场编号查询进件记录',
    params: 'ParkingReminderListParams',
    result: 'ParkingReminderPage',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557811.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.applications.withdraw',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/application/withdraw',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.application.withdraw',
    title: '撤回停车场进件申请',
    params: 'ParkingReminderWithdrawParams',
    result: 'ParkingReminderAccepted',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557799.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.entry',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/entry',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.entry',
    title: '同步车辆入场并获取微信停车单号',
    params: 'ParkingReminderEntryParams',
    result: 'ParkingReminderEntered',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557757.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.exit',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/exit',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.exit',
    title: '同步车辆离场，可一并同步微信支付结果',
    params: 'ParkingReminderExitParams',
    result: 'ParkingReminderAccepted',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557725.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.payment',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/payment',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.payment',
    title: '同步微信支付缴费结果',
    params: 'ParkingReminderPaymentParams',
    result: 'ParkingReminderAccepted',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557765.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.extPayment',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/ext-payment',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.extPayment',
    title: '同步月卡等非临停费用',
    params: 'ParkingReminderExtPaymentParams',
    result: 'ParkingReminderAccepted',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4020338487.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.getLot',
    role: 'partner',
    method: 'GET',
    path: '/v3/parking/reminders/parking-lot',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.parkingLot',
    title: '按商户或微信停车场编号查询启用情况',
    params: 'ParkingReminderLotGetParams',
    result: 'ParkingReminderLotDetail',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4023070758.md',
    evidence: 'official',
  },
  {
    id: 'v3.partner.parking.reminders.queryFee',
    role: 'partner',
    method: 'POST',
    path: '/v3/parking/reminders/parking-fee',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    partnerTypes: ['service_provider', 'platform'],
    name: 'partner.parking.reminders.parkingFee',
    title: '主动查询停车费用和当前状态',
    params: 'ParkingReminderFeeParams',
    result: 'ParkingReminderFee',
    inject: {},
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019557825.md',
    evidence: 'official',
  },
  {
    id: 'v3.medical.orders.create',
    name: 'medIns.orders.create',
    title: '创建医保自费混合订单',
    role: 'merchant',
    method: 'POST',
    path: '/v3/med-ins/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'MedicalOrderCreateParams',
    result: 'MedicalOrder',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4016781466.md',
  },
  {
    id: 'v3.medical.orders.getByMixTradeNo',
    name: 'medIns.orders.get',
    title: '按医保自费混合订单号查单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/med-ins/orders/mix-trade-no/{mix_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'MedicalOrderGetParams',
    result: 'MedicalOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4016781479.md',
  },
  {
    id: 'v3.medical.orders.getByOutTradeNo',
    name: 'medIns.orders.get',
    title: '按下单方订单号查医保混合单',
    role: 'merchant',
    method: 'GET',
    path: '/v3/med-ins/orders/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'MedicalOrderGetParams',
    result: 'MedicalOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4016781490.md',
  },
  {
    id: 'v3.medical.refunds.notify',
    name: 'medIns.refunds.notify',
    title: '医保退款成功后主动同步结果',
    role: 'merchant',
    method: 'POST',
    path: '/v3/med-ins/refunds/notify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    params: 'MedicalRefundNotifyParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4016781561.md',
    queryFields: ['mix_trade_no'],
  },
  {
    id: 'v3.partner.medical.orders.create',
    name: 'partner.medIns.orders.create',
    title: '创建医保自费混合订单',
    role: 'partner',
    method: 'POST',
    path: '/v3/med-ins/orders',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PartnerMedicalOrderCreateParams',
    result: 'PartnerMedicalOrder',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012503131.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution'],
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4018300080.md'],
  },
  {
    id: 'v3.partner.medical.orders.getByMixTradeNo',
    name: 'partner.medIns.orders.get',
    title: '按医保自费混合订单号查单',
    role: 'partner',
    method: 'GET',
    path: '/v3/med-ins/orders/mix-trade-no/{mix_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PartnerMedicalOrderGetParams',
    result: 'PartnerMedicalOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012503155.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution'],
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4018300081.md'],
  },
  {
    id: 'v3.partner.medical.orders.getByOutTradeNo',
    name: 'partner.medIns.orders.get',
    title: '按下单方订单号查医保混合单',
    role: 'partner',
    method: 'GET',
    path: '/v3/med-ins/orders/out-trade-no/{out_trade_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PartnerMedicalOrderGetParams',
    result: 'PartnerMedicalOrder',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012503286.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution'],
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4018300082.md'],
  },
  {
    id: 'v3.partner.medical.refunds.notify',
    name: 'partner.medIns.refunds.notify',
    title: '医保退款成功后主动同步结果',
    role: 'partner',
    method: 'POST',
    path: '/v3/med-ins/refunds/notify',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    retry: false,
    params: 'PartnerMedicalRefundNotifyParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012166534.md',
    partnerTypes: ['service_provider', 'bank', 'payment_institution'],
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4018300085.md'],
    queryFields: ['mix_trade_no'],
  },
  {
    id: 'v3.partner.invoice.merchants.getInviteUrl',
    name: 'partner.newTaxControlFapiao.fapiaoMerchant.getSpInviteUrl',
    title: '获取电子发票开通邀请链接',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/fapiaomerchant/getspinviteurl',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'InvoiceInviteUrlParams',
    result: 'InvoiceInviteUrl',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015941495.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.merchants.listInvited',
    name: 'partner.newTaxControlFapiao.fapiaoMerchant.listSpInviteMchInfo',
    title: '分页查询邀请开通结果',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/fapiaomerchant/listspinvitemchinfo',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceInvitedListParams',
    result: 'InvoiceInvitedPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015941524.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.merchants.checkStatus',
    name: 'partner.newTaxControlFapiao.merchant.checkStatus',
    title: '检查子商户开票功能状态',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/merchant/{sub_mchid}/check-status',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceMerchantStatusParams',
    result: 'InvoiceMerchantStatus',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792561.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.templates.create',
    name: 'partner.newTaxControlFapiao.cardTemplate.create',
    title: '创建电子发票卡券模板',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/card-template',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'InvoiceTemplateCreateParams',
    result: 'InvoiceTemplate',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792562.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.merchants.configure',
    name: 'partner.newTaxControlFapiao.merchant.developmentConfig',
    title: '配置电子发票回调和账单入口',
    role: 'partner',
    method: 'PATCH',
    path: '/v3/new-tax-control-fapiao/merchant/development-config',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'InvoiceConfigureParams',
    result: 'InvoiceConfiguration',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792563.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.titles.getUrl',
    name: 'partner.newTaxControlFapiao.userTitle.titleUrl',
    title: '获取用户抬头填写链接',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/user-title/title-url',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceTitleUrlParams',
    result: 'InvoiceTitleUrl',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015770776.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.titles.get',
    name: 'partner.newTaxControlFapiao.userTitle.get',
    title: '查询用户填写的抬头',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/user-title',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceTitleGetParams',
    result: 'InvoiceTitle',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015784260.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.applications.issueGeneral',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.issueGeneral',
    title: '开具通用行业电子发票',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/issue-general',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    partnerTypes: ['service_provider'],
    params: 'InvoiceIssueGeneralParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792574.md',
  },
  {
    id: 'v3.partner.invoice.applications.issueRealEstateLeasing',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.realEstateLeasing',
    title: '开具不动产租赁行业电子发票',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/real-estate-leasing',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    partnerTypes: ['service_provider'],
    params: 'InvoiceIssueRealEstateLeasingParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015941740.md',
  },
  {
    id: 'v3.partner.invoice.applications.issueRefinedOil',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.issueRefinedOil',
    title: '开具成品油行业电子发票',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/issue-refined-oil',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    partnerTypes: ['service_provider'],
    params: 'InvoiceIssueRefinedOilParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016760559.md',
  },
  {
    id: 'v3.partner.invoice.applications.issuePassengerTransport',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.issuePassengerTransport',
    title: '开具旅客运输行业电子发票',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/issue-passenger-transport',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    partnerTypes: ['service_provider'],
    params: 'InvoiceIssuePassengerTransportParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4025863376.md',
  },
  {
    id: 'v3.partner.invoice.applications.reverse',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.reverse',
    title: '申请冲红电子发票，受理后按申请单回查',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}/reverse',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    params: 'InvoiceReverseParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792575.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.applications.get',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.get',
    title: '按申请单查询开票、冲红和插卡结果',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceApplicationGetParams',
    result: 'InvoiceApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792567.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.invoice.files.get',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.get',
    title: '获取电子发票文件下载信息',
    role: 'partner',
    method: 'GET',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}/fapiao-files',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'InvoiceFilesGetParams',
    result: 'InvoiceFiles',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792576.md',
    partnerTypes: ['service_provider'],
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4015792569.md'],
  },
  {
    id: 'v3.partner.invoice.files.upload',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile',
    title: '上传自行开具的 PDF 电子发票',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/upload-fapiao-file',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'InvoiceFileUploadParams',
    result: 'InvoiceFileUpload',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792580.md',
    partnerTypes: ['service_provider'],
    upload: 'invoice',
  },
  {
    id: 'v3.partner.invoice.applications.insert',
    name: 'partner.newTaxControlFapiao.fapiaoApplications.insertCards',
    title: '将自行开具的发票插入卡包，受理后按申请单回查',
    role: 'partner',
    method: 'POST',
    path: '/v3/new-tax-control-fapiao/fapiao-applications/{fapiao_apply_id}/insert-cards',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 202,
    retry: false,
    params: 'InvoiceInsertParams',
    result: 'void',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792579.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.marketing.payGifts.create',
    name: 'marketing.payGiftActivity.uniqueThresholdActivity',
    title: '创建支付有礼全场满额送，仅限仍有权限的存量接入',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/unique-threshold-activity',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftCreateParams',
    result: 'PayGiftCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012487898.md',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/merchant/4012064295.md',
      'https://pay.weixin.qq.com/doc/v3/merchant/4012064366.md',
    ],
  },
  {
    id: 'v3.marketing.payGifts.get',
    name: 'marketing.payGiftActivity.activities.get',
    title: '查询存量支付有礼活动详情',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftGetParams',
    result: 'PayGiftActivity',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012487971.md',
  },
  {
    id: 'v3.marketing.payGifts.list',
    name: 'marketing.payGiftActivity.activities.list',
    title: '分页查询存量支付有礼活动，页码从零开始',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftListParams',
    result: 'PayGiftPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012489126.md',
  },
  {
    id: 'v3.marketing.payGifts.terminate',
    name: 'marketing.payGiftActivity.activities.terminate',
    title: '终止存量支付有礼活动，签名正文为空',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/terminate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftGetParams',
    result: 'PayGiftTerminated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012466523.md',
    emptyBody: true,
  },
  {
    id: 'v3.marketing.payGifts.merchants.list',
    name: 'marketing.payGiftActivity.activities.merchants.list',
    title: '查询存量支付有礼活动的发券商户',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftMembersParams',
    result: 'PayGiftMerchantPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012466149.md',
  },
  {
    id: 'v3.marketing.payGifts.merchants.add',
    name: 'marketing.payGiftActivity.activities.merchants.add',
    title: '新增存量支付有礼活动的发券商户，须核对失败列表',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants/add',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftAddParams',
    result: 'PayGiftMerchantsAdded',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012466671.md',
  },
  {
    id: 'v3.marketing.payGifts.merchants.remove',
    name: 'marketing.payGiftActivity.activities.merchants.delete',
    title: '移除存量支付有礼活动的发券商户',
    role: 'merchant',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants/delete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftRemoveParams',
    result: 'PayGiftMerchantsRemoved',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012466787.md',
  },
  {
    id: 'v3.marketing.payGifts.goods.list',
    name: 'marketing.payGiftActivity.activities.goods.list',
    title: '查询存量支付有礼活动的指定商品',
    role: 'merchant',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/goods',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftMembersParams',
    result: 'PayGiftGoodsPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012466448.md',
  },
  {
    id: 'v3.partner.marketing.payGifts.create',
    name: 'partner.marketing.payGiftActivity.uniqueThresholdActivity',
    title: '创建支付有礼全场满额送，仅限仍有权限的存量接入',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/unique-threshold-activity',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftCreateParams',
    result: 'PayGiftCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012492900.md',
    partnerTypes: ['service_provider'],
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4012072117.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012072119.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4055251397.md',
    ],
  },
  {
    id: 'v3.partner.marketing.payGifts.get',
    name: 'partner.marketing.payGiftActivity.activities.get',
    title: '查询存量支付有礼活动详情',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftGetParams',
    result: 'PayGiftActivity',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012492967.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.marketing.payGifts.list',
    name: 'partner.marketing.payGiftActivity.activities.list',
    title: '分页查询存量支付有礼活动，页码从零开始',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftListParams',
    result: 'PayGiftPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012493214.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.marketing.payGifts.terminate',
    name: 'partner.marketing.payGiftActivity.activities.terminate',
    title: '终止存量支付有礼活动，签名正文为空',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/terminate',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftGetParams',
    result: 'PayGiftTerminated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466633.md',
    partnerTypes: ['service_provider'],
    emptyBody: true,
  },
  {
    id: 'v3.partner.marketing.payGifts.merchants.list',
    name: 'partner.marketing.payGiftActivity.activities.merchants.list',
    title: '查询存量支付有礼活动的发券商户',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftMembersParams',
    result: 'PayGiftMerchantPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466191.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.marketing.payGifts.merchants.add',
    name: 'partner.marketing.payGiftActivity.activities.merchants.add',
    title: '新增存量支付有礼活动的发券商户，须核对失败列表',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants/add',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftAddParams',
    result: 'PayGiftMerchantsAdded',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466735.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.marketing.payGifts.merchants.remove',
    name: 'partner.marketing.payGiftActivity.activities.merchants.delete',
    title: '移除存量支付有礼活动的发券商户',
    role: 'partner',
    method: 'POST',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/merchants/delete',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'PayGiftRemoveParams',
    result: 'PayGiftMerchantsRemoved',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466827.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.marketing.payGifts.goods.list',
    name: 'partner.marketing.payGiftActivity.activities.goods.list',
    title: '查询存量支付有礼活动的指定商品',
    role: 'partner',
    method: 'GET',
    path: '/v3/marketing/paygiftactivity/activities/{activity_id}/goods',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'PayGiftMembersParams',
    result: 'PayGiftGoodsPage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012466492.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.legacyViolationCallbacks.get',
    name: 'partner.merchantRiskManage.violationNotifications.get',
    title: '查询存量商户违规通知地址',
    role: 'partner',
    method: 'GET',
    path: '/v3/merchant-risk-manage/violation-notifications',
    inject: {},
    params: 'LegacyViolationCallbackParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'LegacyViolationAddress',
    retry: true,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012471327.md',
  },
  {
    id: 'v3.partner.legacyViolationCallbacks.remove',
    name: 'partner.merchantRiskManage.violationNotifications.delete',
    title: '删除存量商户违规通知地址，删除后无法通过旧接口恢复',
    role: 'partner',
    method: 'DELETE',
    path: '/v3/merchant-risk-manage/violation-notifications',
    inject: {},
    params: 'LegacyViolationCallbackParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    partnerTypes: ['service_provider', 'channel', 'bank', 'payment_institution'],
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012471334.md',
    emptyBody: true,
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.create',
    name: 'partner.ecommerce.account.cancelApplications.create',
    title: '旧流程提交二级商户注销申请，新增接入优先使用一体化注销提现',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/account/cancel-applications',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'LegacyCancellationCreateParams',
    result: 'LegacyCancellationApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476217.md',
    partnerTypes: ['platform'],
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.get',
    name: 'partner.ecommerce.account.cancelApplications.get',
    title: '按原商户注销申请单号查旧流程进度，仅普通服务商',
    role: 'partner',
    method: 'GET',
    path: '/v3/ecommerce/account/cancel-applications/out-apply-no/{out_apply_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'LegacyCancellationGetParams',
    result: 'LegacyCancellationApplication',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476223.md',
    partnerTypes: ['service_provider'],
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.upload',
    name: 'partner.ecommerce.account.cancelApplications.media',
    title: '上传旧版注销申请书图片，签名仅覆盖 file_name 和 file_digest',
    role: 'partner',
    method: 'POST',
    path: '/v3/ecommerce/account/cancel-applications/media',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'LegacyCancellationUploadParams',
    result: 'LegacyCancellationImage',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012691710.md',
    partnerTypes: ['service_provider', 'platform'],
    upload: 'legacyCancellation',
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.withdrawals.create',
    name: 'partner.mchOperate.risk.withdrawlApply.create',
    title: '旧流程为已注销二级商户提交余额提现申请，结果不明时先查原单',
    role: 'partner',
    method: 'POST',
    path: '/v3/mch_operate/risk/withdrawl-apply',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    params: 'LegacyCancellationWithdrawalCreateParams',
    result: 'LegacyCancellationWithdrawalCreated',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012488950.md',
    partnerTypes: ['platform'],
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.withdrawals.getByOutRequestNo',
    name: 'partner.mchOperate.risk.withdrawlApply.get',
    title: '按商户提现申请单号查询旧流程出款状态与银行退票',
    role: 'partner',
    method: 'GET',
    path: '/v3/mch_operate/risk/withdrawl-apply/out-request-no/{out_request_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'LegacyCancellationWithdrawalGetParams',
    result: 'LegacyCancellationWithdrawal',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012476164.md',
    partnerTypes: ['platform'],
  },
  {
    id: 'v3.partner.ecommerce.legacyCancellations.withdrawals.getByApplymentId',
    name: 'partner.mchOperate.risk.withdrawlApply.get',
    title: '按微信支付提现申请单号查询旧流程出款状态与银行退票',
    role: 'partner',
    method: 'GET',
    path: '/v3/mch_operate/risk/withdrawl-apply/applyment-id/{applyment_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    params: 'LegacyCancellationWithdrawalGetParams',
    result: 'LegacyCancellationWithdrawal',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012778400.md',
    partnerTypes: ['platform'],
  },
  {
    id: 'v3.partner.openingConfirmations.create',
    name: 'partner.apply4subject.applyment.create',
    title: '提交商户开户意愿确认申请，机构调用须指定渠道商户号',
    role: 'partner',
    method: 'POST',
    path: '/v3/apply4subject/applyment/',
    partnerTypes: ['channel', 'bank', 'payment_institution'],
    params: 'OpeningApplicationCreateParams',
    result: 'OpeningApplicationCreated',
    status: 200,
    retry: false,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012722388.md',
  },
  {
    id: 'v3.partner.openingConfirmations.cancel',
    name: 'partner.apply4subject.applyment.cancel',
    title: '按业务申请编号或微信支付申请单号撤销开户意愿申请，结果不明时先查单',
    role: 'partner',
    method: 'POST',
    path: '/v3/apply4subject/applyment/{business_code}/cancel',
    partnerTypes: ['channel', 'bank', 'payment_institution'],
    params: 'OpeningApplicationCancelParams',
    result: 'void',
    status: 204,
    retry: false,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697627.md',
    emptyBody: true,
  },
  {
    id: 'v3.partner.openingConfirmations.get',
    name: 'partner.apply4subject.applyment.get',
    title: '查询开户意愿申请单审核结果，审核通过后仍须核实授权',
    role: 'partner',
    method: 'GET',
    path: '/v3/apply4subject/applyment',
    partnerTypes: ['channel', 'bank', 'payment_institution'],
    params: 'OpeningApplicationGetParams',
    result: 'OpeningApplication',
    status: 200,
    retry: true,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012697715.md',
  },
  {
    id: 'v3.partner.openingConfirmations.getState',
    name: 'partner.apply4subject.applyment.merchants.state',
    title: '获取特约商户开户意愿确认授权状态',
    role: 'partner',
    method: 'GET',
    path: '/v3/apply4subject/applyment/merchants/{sub_mchid}/state',
    partnerTypes: ['channel', 'bank', 'payment_institution'],
    params: 'OpeningConfirmationStateParams',
    result: 'OpeningConfirmationState',
    status: 200,
    retry: true,
    inject: {},
    auth: 'merchantV3',
    verify: 'platformSignature',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012467549.md',
  },
  {
    id: 'v3.transferBatches.create',
    role: 'merchant',
    method: 'POST',
    path: '/v3/transfer/batches',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    name: 'transfer.batches.create',
    title: '发起存量商家批次转账',
    params: 'LegacyBatchCreateParams',
    result: 'LegacyBatchCreated',
    inject: { 'body.appid': 'appId' },
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md',
  },
  {
    id: 'v3.transferBatches.getByBatchId',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer/batches/batch-id/{batch_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'transfer.batches.get',
    title: '按微信批次单号查询',
    params: 'LegacyBatchGetParams',
    result: 'LegacyBatchQuery',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md',
  },
  {
    id: 'v3.transferBatches.getByOutBatchNo',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer/batches/out-batch-no/{out_batch_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'transfer.batches.get',
    title: '按商家批次单号查询',
    params: 'LegacyBatchGetParams',
    result: 'LegacyBatchQuery',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md',
  },
  {
    id: 'v3.transferBatches.getDetailByBatchId',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer/batches/batch-id/{batch_id}/details/detail-id/{detail_id}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'transfer.batches.details.get',
    title: '按微信批次和明细单号查询',
    params: 'LegacyBatchDetailParams',
    result: 'LegacyBatchDetail',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md',
  },
  {
    id: 'v3.transferBatches.getDetailByOutBatchNo',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer/batches/out-batch-no/{out_batch_no}/details/out-detail-no/{out_detail_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    name: 'transfer.batches.details.get',
    title: '按商家批次和明细单号查询',
    params: 'LegacyBatchDetailParams',
    result: 'LegacyBatchDetail',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md',
  },
  {
    id: 'v3.transferBatches.receipts.apply',
    role: 'merchant',
    method: 'POST',
    path: '/v3/transfer/bill-receipt',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    downloadTTL: 600,
    name: 'transfer.billReceipt.apply',
    title: '申请批次电子回单',
    params: 'LegacyBatchReceiptParams',
    result: 'LegacyBatchReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458946.md',
  },
  {
    id: 'v3.transferBatches.receipts.get',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer/bill-receipt/{out_batch_no}',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    downloadTTL: 600,
    name: 'transfer.billReceipt.get',
    title: '查询批次电子回单',
    params: 'LegacyBatchReceiptParams',
    result: 'LegacyBatchReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458950.md',
  },
  {
    id: 'v3.transferBatches.receipts.applyDetail',
    role: 'merchant',
    method: 'POST',
    path: '/v3/transfer-detail/electronic-receipts',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: false,
    downloadTTL: 600,
    name: 'transferDetail.electronicReceipts.apply',
    title: '申请转账明细电子回单',
    params: 'LegacyBatchDetailReceiptParams',
    result: 'LegacyDetailReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458967.md',
  },
  {
    id: 'v3.transferBatches.receipts.getDetail',
    role: 'merchant',
    method: 'GET',
    path: '/v3/transfer-detail/electronic-receipts',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    retry: true,
    downloadTTL: 600,
    name: 'transferDetail.electronicReceipts.get',
    title: '查询转账明细电子回单',
    params: 'LegacyBatchDetailReceiptParams',
    result: 'LegacyDetailReceipt',
    inject: {},
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012458972.md',
  },
  {
    id: 'v3.partner.ecommerce.transaction.jsapi',
    name: 'partner.pay.partner.transactions.ecommerce.jsapi',
    title: '平台普通支付JSAPI下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/jsapi',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'EcommerceJsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012714678.md',
    miniapp: 'https://pay.weixin.qq.com/doc/v3/partner/4012714911.md',
  },
  {
    id: 'v3.partner.ecommerce.transaction.app',
    name: 'partner.pay.partner.transactions.ecommerce.app',
    title: '平台普通支付APP下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/app',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'EcommerceAppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012714669.md',
  },
  {
    id: 'v3.partner.ecommerce.transaction.h5',
    name: 'partner.pay.partner.transactions.ecommerce.h5',
    title: '平台普通支付H5下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/h5',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'EcommerceH5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012714759.md',
  },
  {
    id: 'v3.partner.ecommerce.transaction.native',
    name: 'partner.pay.partner.transactions.ecommerce.native',
    title: '平台普通支付NATIVE下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/native',
    inject: { 'body.sp_appid': 'appId', 'body.sp_mchid': 'mchId' },
    params: 'EcommerceNativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012714902.md',
  },
  {
    id: 'v3.partner.ecommerce.transactions.getByTransactionId',
    name: 'partner.pay.partner.transactions.ecommerce',
    title: '平台普通支付按微信支付订单号查询',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/pay/partner/transactions/id/{transaction_id}',
    inject: { 'query.sp_mchid': 'mchId' },
    params: 'PartnerTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerTransactionById',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760565.md',
  },
  {
    id: 'v3.partner.ecommerce.transactions.getByOutTradeNo',
    name: 'partner.pay.partner.transactions.ecommerce',
    title: '平台普通支付按商户订单号查询',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/pay/partner/transactions/out-trade-no/{out_trade_no}',
    inject: { 'query.sp_mchid': 'mchId' },
    params: 'PartnerTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerTransaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760568.md',
  },
  {
    id: 'v3.partner.ecommerce.transactions.close',
    name: 'partner.pay.partner.transactions.ecommerce.close',
    title: '平台普通支付关闭订单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/pay/partner/transactions/out-trade-no/{out_trade_no}/close',
    inject: { 'body.sp_mchid': 'mchId' },
    params: 'PartnerTransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760574.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransaction.jsapi',
    name: 'partner.combineTransactions.ecommerce.jsapi',
    title: '平台合单JSAPI下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/combine-transactions/jsapi',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'EcommerceCombineJsapiPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'JsapiPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760615.md',
    miniapp: 'https://pay.weixin.qq.com/doc/v3/partner/4012760633.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransaction.app',
    name: 'partner.combineTransactions.ecommerce.app',
    title: '平台合单APP下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/combine-transactions/app',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'EcommerceCombineAppPrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'AppPrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760622.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransaction.h5',
    name: 'partner.combineTransactions.ecommerce.h5',
    title: '平台合单H5下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/combine-transactions/h5',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'EcommerceCombineH5PrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'H5PrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760626.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransaction.native',
    name: 'partner.combineTransactions.ecommerce.native',
    title: '平台合单NATIVE下单，支持指定补差金额',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/combine-transactions/native',
    inject: { 'body.combine_appid': 'appId', 'body.combine_mchid': 'mchId' },
    params: 'EcommerceCombineNativePrepayParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'NativePrepayResponse',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760629.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransactions.get',
    name: 'partner.combineTransactions.ecommerce',
    title: '平台合单查询整单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}',
    inject: {},
    params: 'CombineTransactionGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerEcommerceCombineTransaction',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761049.md',
  },
  {
    id: 'v3.partner.ecommerce.combineTransactions.close',
    name: 'partner.combineTransactions.ecommerce.close',
    title: '平台合单关闭订单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'POST',
    path: '/v3/combine-transactions/out-trade-no/{combine_out_trade_no}/close',
    inject: { 'body.combine_appid': 'appId' },
    params: 'PartnerCombineTransactionCloseParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 204,
    result: 'void',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761093.md',
  },
  {
    id: 'v3.partner.ecommerce.bills.trade',
    name: 'partner.bill.tradeBill.ecommerce',
    title: '申请平台全部或指定二级商户的交易账单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/bill/tradebill',
    inject: {},
    params: 'PartnerTradeBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760667.md',
  },
  {
    id: 'v3.partner.ecommerce.bills.fundFlow',
    name: 'partner.bill.fundFlowBill.ecommerce',
    title: '申请平台自身资金账单',
    role: 'partner',
    partnerTypes: ['service_provider', 'platform'],
    method: 'GET',
    path: '/v3/bill/fundflowbill',
    inject: {},
    params: 'FundFlowBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'Bill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760672.md',
  },
  {
    id: 'v3.partner.ecommerce.bills.profitSharing',
    name: 'partner.profitSharing.bills.ecommerce',
    title: '申请分账账单，限普通服务商，链接 30 秒内有效',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/profitsharing/bills',
    inject: {},
    params: 'PartnerProfitSharingBillParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'ProfitSharingBill',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012761131.md',
    downloadTTL: 30,
  },
  {
    id: 'v3.payScore.refunds.create',
    name: 'refund.domestic.refunds.payScore.create',
    title: '支付分申请退款，使用收款明细中的扣款单号',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'PayScoreRefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PayScoreRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587971.md',
  },
  {
    id: 'v3.payScore.refunds.get',
    name: 'refund.domestic.refunds.payScore.get',
    title: '支付分按商户退款单号查退款',
    role: 'merchant',
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'RefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PayScoreRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587973.md',
  },
  {
    id: 'v3.partner.payScore.refunds.create',
    name: 'partner.refund.domestic.refunds.payScore.create',
    title: '支付分申请退款，使用收款明细中的扣款单号',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'PartnerPayScoreRefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerPayScoreRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013138987.md',
  },
  {
    id: 'v3.partner.payScore.refunds.get',
    name: 'partner.refund.domestic.refunds.payScore.get',
    title: '支付分按商户退款单号查退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'PartnerRefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'PartnerPayScoreRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013139077.md',
  },
  {
    id: 'v3.mobilePlus.refunds.create',
    name: 'refund.domestic.refunds.mobilePlus.create',
    title: '高速手机免密申请退款',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'RefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4071039135.md',
  },
  {
    id: 'v3.mobilePlus.refunds.get',
    name: 'refund.domestic.refunds.mobilePlus.get',
    title: '高速手机免密按商户退款单号查退款',
    role: 'merchant',
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'RefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4071039243.md',
  },
  {
    id: 'v3.partner.mobilePlus.refunds.create',
    name: 'partner.refund.domestic.refunds.mobilePlus.create',
    title: '高速手机免密申请退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'PartnerRefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4071039590.md',
  },
  {
    id: 'v3.partner.mobilePlus.refunds.get',
    name: 'partner.refund.domestic.refunds.mobilePlus.get',
    title: '高速手机免密按商户退款单号查退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'PartnerRefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4071039633.md',
  },
  {
    id: 'v3.parking.refunds.create',
    name: 'refund.domestic.refunds.parking.create',
    title: '支付分停车申请退款',
    role: 'merchant',
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'RefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012557131.md',
  },
  {
    id: 'v3.parking.refunds.get',
    name: 'refund.domestic.refunds.parking.get',
    title: '支付分停车按商户退款单号查退款',
    role: 'merchant',
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'RefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012557161.md',
  },
  {
    id: 'v3.partner.parking.refunds.create',
    name: 'partner.refund.domestic.refunds.parking.create',
    title: '支付分停车申请退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'POST',
    path: '/v3/refund/domestic/refunds',
    inject: {},
    params: 'PartnerRefundCreateParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: false,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760545.md',
  },
  {
    id: 'v3.partner.parking.refunds.get',
    name: 'partner.refund.domestic.refunds.parking.get',
    title: '支付分停车按商户退款单号查退款',
    role: 'partner',
    partnerTypes: ['service_provider'],
    method: 'GET',
    path: '/v3/refund/domestic/refunds/{out_refund_no}',
    inject: {},
    params: 'PartnerRefundGetParams',
    auth: 'merchantV3',
    verify: 'platformSignature',
    status: 200,
    result: 'TrafficRefund',
    retry: true,
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012760554.md',
  },
]
