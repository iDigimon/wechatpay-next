import type { X402Client } from 'wechatpay-next/x402'
import type { PartnerClient, PayV2Client, WeChatPay } from 'wechatpay-next'

declare const developer: X402Client
export const preorder = developer.preorder
export const paymentRequired = developer.paymentRequired
declare const app: WeChatPay
declare const partner: PartnerClient
declare const legacy: PayV2Client

// 模拟应用封装库。验包脚本还会按契约逐层追加所有路径的资源导出。
// 由编译器推断资源类型，不能手工标注来规避声明生成问题。
export const transactions = app.pay.transactions
export const { native, jsapi, close } = transactions
export const partnerTransactions = partner.pay.partner.transactions
export const ecommerceTransactions = partnerTransactions.ecommerce
export const combineTransactions = app.combineTransactions
export const refunds = app.refund.domestic.refunds
export const frontend = app.frontend
export const chooseWXPay = app.frontend.chooseWXPay
export const partnerChooseWXPay = partner.frontend.chooseWXPay
export const transferFrontend = app.frontend.transfer
export const partnerFrontend = partner.frontend
export const v2Frontend = legacy.frontend
export const papay = app.papay
export const complaints = app.merchantService.complaintsV2
export const partnerComplaintImages = partner.merchantService.images
export const complaintNotifications = app.merchantService.complaintNotifications
export const profitSharingBill = app.profitSharing.bills
export const partnerProfitSharingBill = partner.profitSharing.bills
export const partnerMerchantConfigs = partner.profitSharing.merchantConfigs
export const subLimitations = partner.mchOperationManage.merchantLimitations
export const openingConfirmations = partner.apply4subject.applyment
export const ecommerceApplications = partner.ecommerce.applyments
export const cancellations = partner.ecommerce.account.applyCancelWithdraw
export const subjectChanges = partner.mchAlterApply.mchSubjectAlterApplyment
