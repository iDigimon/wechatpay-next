import { validNativeCodeUrl } from './formats.js'
import { validLegacyCancellation, matchesLegacyCancellation } from './legacy-cancellation.js'
import { validLegacyViolationAddress } from './merchant-subscription.js'
import { validOpeningConfirmation, matchesOpeningConfirmation } from './opening-confirmation.js'
import { validPayGift, matchesPayGift } from './pay-gift.js'
import { validInvoiceNotification } from './invoice-notification.js'
import { validInvoiceFiles, matchesInvoiceFiles } from './invoice-download.js'
import { validInvoice, matchesInvoice } from './invoice.js'
import { validMedical, matchesMedical } from './medical.js'
import { validMedicalNotification } from './medical-notification.js'
import { validPayScore, matchesPayScore } from './pay-score.js'
import { validTraffic, matchesTraffic } from './traffic.js'
import { validTrafficNotification } from './traffic-notification.js'
import {
  validParkingReminder,
  matchesParkingReminder,
  validParkingFeeQuery,
} from './parking-reminder.js'
import { validPromotion, matchesPromotion } from './delivery-plan.js'
import { validCouponResponse, matchesProductCoupon } from './product-coupon.js'
import { validProductUser, matchesProductUser } from './product-user.js'
import { validProductStock, matchesProductStock } from './product-stock.js'
import { validProductNotification } from './product-notification.js'
import { validBrandSharing, matchesBrandSharing } from './brand-sharing.js'
import { validBrandMember, matchesBrandMember } from './brand-member.js'
import { validBrandManagement, matchesBrandManagement } from './brand-management.js'
import { validBrandNotification } from './brand-notification.js'
import { validBusiFavor, matchesBusiFavor } from './busi-favor.js'
import {
  validMarketingImage,
  validFavorFlow,
  validPartnership,
  matchesPartnership,
  marketingIdentity,
} from './marketing.js'
import { validMarketingNotification } from './marketing-notification.js'
import { validSmartGuide, matchesSmartGuide } from './smart-guide.js'
import { validBusinessCircle, matchesBusinessCircle } from './business-circle.js'
import { validFavor, matchesFavor } from './favor.js'
import { validEcommerceWithdrawalNotification } from './ecommerce-withdrawal-notification.js'
import { validEcommerceOverseas, matchesEcommerceOverseas } from './ecommerce-overseas.js'
import { validEcommerceWithdrawal, matchesEcommerceWithdrawal } from './ecommerce-withdrawal.js'
import { validEcommerceBalance, matchesEcommerceBalance } from './ecommerce-balance.js'
import type { MerchantIdentity } from '../auth/merchant.js'
import { validEcommerceApplication, matchesEcommerceApplication } from './ecommerce-application.js'
import {
  validEcommerceSubjectChange,
  matchesEcommerceSubjectChange,
} from './ecommerce-subject-change.js'
import {
  validEcommerceCancellation,
  matchesEcommerceCancellation,
} from './ecommerce-cancellation.js'
import { validSubApplication, matchesSubApplication } from './sub-application.js'
import { matchesSubSettlement } from './sub-settlement.js'
import { matchesLimitations } from './merchant-subscription.js'
import { matchesBankList } from './partner-banks.js'
import { validVerification } from './inactive-verification.js'
import { matchesComplaintQuery } from './complaint-query.js'
import { matchesComplaintAction } from './complaint-actions.js'
import { matchesComplaintAddress } from './complaint-notifications.js'
import { matchesIdentity } from './identity.js'
import type {
  PaidTransaction,
  Refund,
  RefundNotificationAmount,
  RefundRequestAmount,
  Transaction,
} from '../generated/models.js'
import { matchesCombine, validCombine } from './combine.js'
import { validSharingOrder, matchesSharingOrder } from './sharing.js'
import { matchesSharingReturn } from './sharing-returns.js'
import { validLegacyBatch, matchesLegacyBatch } from './legacy-batch.js'
import { validTransferBatchNotification } from './transfer-batch-notification.js'
import { validTransferAuthorization } from './transfer-authorization.js'
import { validTransferReceipt } from './transfer-receipt.js'
import { matchesTransfer } from './transfer.js'
import { validBill } from './bill.js'
import { validSecurity } from './security-validation.js'
import { rules } from '../generated/rules.js'
import { isRecord } from './input.js'
import { isKnownRefundStatus, matchesRefundAmount } from './status.js'
import { validPromotions } from './promotions.js'
import { validOutput } from './validate.js'
import { validRefundSources } from './refund-sources.js'
import { validEcommerceRefund, matchesEcommerceRefund } from './ecommerce-refund.js'
import { validEcommerceSharing, matchesEcommerceSharing } from './ecommerce-sharing.js'
import { validEcommerceSubsidy, matchesEcommerceSubsidy } from './ecommerce-payment.js'

function validTransaction(data: Record<string, unknown>) {
  // 未付款和未来状态可以没有交易号。交易号若存在，模型已要求非空。
  if (data.trade_state === 'SUCCESS' && data.transaction_id === undefined) return false
  const { amount, promotion_detail } = data as Transaction | PaidTransaction
  return validPromotions(promotion_detail, amount?.total, amount?.payer_total)
}

/** 支付订单可全额抵扣。退款通知未必包含结算和优惠明细。 */
function validRefundAmount(amount: RefundNotificationAmount) {
  const { total, refund, payer_total, payer_refund } = amount
  return (
    payer_total <= total && refund <= total && payer_refund <= payer_total && payer_refund <= refund
  )
}

function validRefund({ status, create_time, success_time, amount, promotion_detail }: Refund) {
  return (
    (!isKnownRefundStatus(status) || (status === 'SUCCESS') === (success_time !== undefined)) &&
    (success_time === undefined || Date.parse(success_time) >= Date.parse(create_time)) &&
    validRefundAmount(amount) &&
    validRefundSources(amount) &&
    amount.settlement_total <= amount.total &&
    amount.settlement_refund <= amount.settlement_total &&
    amount.settlement_refund <= amount.refund &&
    amount.discount_refund <= amount.refund - amount.payer_refund &&
    (promotion_detail === undefined ||
      (promotion_detail.every((item) => item.refund_amount <= item.amount) &&
        promotion_detail.reduce((sum, item) => sum + item.refund_amount, 0) <=
          amount.discount_refund))
  )
}

export function validResource(model: string, data: unknown): data is Record<string, unknown> {
  const resource = rules[model]?.resource
  if (!resource || !validOutput(model, data)) return false
  // 普通支付和退款通知使用 mchid 或 sp_mchid，不能混入转账的 mch_id。
  if (
    (resource === 'refundNotification' || model.endsWith('PaidTransaction')) &&
    (data.mch_id !== undefined ||
      (data.sub_mchid !== undefined && data.sub_mchid === data.sp_mchid))
  )
    return false
  switch (resource) {
    case 'openingConfirmation':
      return validOpeningConfirmation(data)
    case 'payGift':
      return validPayGift(model, data)
    case 'legacyCancellation':
      return validLegacyCancellation(model, data)
    case 'legacyViolationAddress':
      return validLegacyViolationAddress(data)
    case 'invoiceNotification':
      return validInvoiceNotification(model, data)
    case 'invoice':
      return model === 'InvoiceFiles' ? validInvoiceFiles(data) : validInvoice(model, data)
    case 'medical':
      return validMedical(model, data)
    case 'medicalNotification':
      return validMedicalNotification(model, data)
    case 'payScore':
      return validPayScore(model, data)
    case 'mobilePlus':
    case 'parking':
      return validTraffic(model, data)
    case 'trafficNotification':
      return validTrafficNotification(model, data)
    case 'parkingReminder':
      return validParkingReminder(model, data)
    case 'parkingFeeQuery':
      return validParkingFeeQuery(data)
    case 'productStock':
      return validProductStock(model, data)
    case 'productUser':
      return validProductUser(model, data)
    case 'goldPlan':
    case 'deliveryPlan':
      return validPromotion(model, data)
    case 'productCoupon':
      return validCouponResponse(model, data)
    case 'brandSharing':
      return validBrandSharing(model, data)
    case 'brandMember':
      return validBrandMember(model, data)
    case 'brandManagement':
      return validBrandManagement(model, data)
    case 'productNotification':
      return validProductNotification(model, data)
    case 'brandNotification':
      return validBrandNotification(model, data)
    case 'busiFavor':
      return validBusiFavor(model, data)
    case 'marketingImage':
      return validMarketingImage(data.media_url)
    case 'favorFlow':
      return validFavorFlow(data)
    case 'marketingPartnership':
      return validPartnership(model, data)
    case 'marketingNotification':
      return validMarketingNotification(model, data)
    case 'smartGuide':
      return validSmartGuide(model, data)
    case 'businessCircle':
      return validBusinessCircle(model, data)
    case 'favor':
      return validFavor(model, data)
    case 'ecommerceSubsidy':
      return validEcommerceSubsidy(model, data)
    case 'ecommerceSharing':
      return validEcommerceSharing(model, data)
    case 'ecommerceBalance':
      return validEcommerceBalance(model, data)
    case 'ecommerceWithdrawal':
      return validEcommerceWithdrawal(model, data)
    case 'ecommerceOverseas':
      return validEcommerceOverseas(model, data)
    case 'ecommerceWithdrawalNotification':
      return validEcommerceWithdrawalNotification(data)
    case 'ecommerceRefund':
      return validEcommerceRefund(model, data)
    case 'ecommerceApplication':
      return validEcommerceApplication(model, data)
    case 'ecommerceCancellation':
      return validEcommerceCancellation(model, data)
    case 'ecommerceSubjectChange':
      return validEcommerceSubjectChange(model, data)
    case 'subApplication':
      return validSubApplication(model, data)
    case 'inactiveVerification':
      return validVerification(model, data)
    case 'complaintAddress':
    case 'complaintNotification':
    case 'complaintQuery':
    case 'complaintAction':
    case 'complaintImage':
    case 'partnerMedia':
    case 'subSettlement':
    case 'bankList':
    case 'subMerchantLimitations':
    case 'legacyViolation':
    case 'merchantSubscription':
      return true
    case 'prepay':
      if (model === 'NativePrepayResponse') return validNativeCodeUrl(data.code_url)
      if (model === 'H5PrepayResponse') {
        const url = data.h5_url
        if (
          typeof url !== 'string' ||
          !/^https:\/\/[^/?#\s]+/i.test(url) ||
          /[\s\\]/.test(url) ||
          !URL.canParse(url)
        )
          return false
        const parsed = new URL(url)
        return !parsed.username && !parsed.password
      }
      return true
    case 'legacyBatch':
      return validLegacyBatch(model, data)
    case 'transferBatchNotification':
      return validTransferBatchNotification(data)
    case 'transferReceipt':
      return validTransferReceipt(data)
    case 'transferAuthorization':
      return validTransferAuthorization(data, model)
    case 'transferCreate':
      return (data.state === 'WAIT_USER_CONFIRM') === (data.package_info !== undefined)
    case 'transfer':
    case 'transferCancel':
    case 'transferReceiptApplication':
    case 'transferNotification':
    case 'transferAuthorizationNotification':
      return true
    case 'profitSharingOrder':
      return validSharingOrder(data)
    case 'profitSharingRatio':
      return typeof data.max_ratio === 'number' && data.max_ratio <= 10000
    case 'profitSharingRemaining':
    case 'profitSharingReceiver':
    case 'profitSharingReturn':
    case 'profitSharingNotification':
      return true
    case 'combine':
      return validCombine(model, data)
    case 'bill':
    case 'subMerchantBill':
      return validBill(resource, data)
    case 'securityEcho':
    case 'securityNotification':
    case 'certificates':
      return validSecurity(resource, data)
    case 'transaction':
      return validTransaction(data)
    case 'partnerTransaction':
      return (
        (!isRecord(data.payer) ||
          data.payer.sub_openid === undefined ||
          data.sub_appid !== undefined) &&
        validTransaction(data)
      )
    case 'refund':
      if (model !== 'Refund') {
        const { refund_id, amount } = data as Refund
        if (model.endsWith('PayScoreRefund') && !/^5[02]\d+$/.test(refund_id)) return false
        if (
          amount.discount_refund !== amount.refund - amount.payer_refund ||
          (amount.refund_fee ?? 0) > amount.refund
        )
          return false
      }
      return validRefund(data as Refund)
    case 'refundNotification':
      return validRefundAmount(data.amount as RefundNotificationAmount)
  }
}

export { matchesIdentity }

export function matchesRequest(
  model: string,
  value: unknown,
  merchant: MerchantIdentity,
  params: Record<string, unknown>,
) {
  if (!validResource(model, value)) return false
  // 开放响应可能扩展业务单号等字段。命中已有请求标识时，在各产品的专有检查前核对。
  if (value.mch_id !== undefined && value.mch_id !== merchant.mchId) return false
  for (const field of [
    'transaction_id',
    'out_trade_no',
    'refund_id',
    'out_refund_no',
    'sub_appid',
    'out_request_no',
    'out_batch_no',
  ]) {
    if (params[field] !== undefined && value[field] !== undefined && value[field] !== params[field])
      return false
  }
  if (rules[model]?.resource === 'combine')
    return (
      matchesCombine(value, merchant.mchId, undefined, merchant.appId) &&
      value.combine_out_trade_no === params.combine_out_trade_no
    )
  const subMchId = typeof params.sub_mchid === 'string' ? params.sub_mchid : undefined
  const resource = rules[model]?.resource
  if (resource === 'legacyBatch') return matchesLegacyBatch(model, value, params, merchant)
  if (resource === 'payGift') return matchesPayGift(model, value, params, merchant)
  if (resource === 'favor') return matchesFavor(model, value, params, merchant)
  if (resource === 'businessCircle') return matchesBusinessCircle(model, value, params, merchant)
  if (resource === 'busiFavor') return matchesBusiFavor(model, value, params, merchant)
  if (resource === 'marketingImage' || resource === 'favorFlow')
    return marketingIdentity(value, merchant)
  if (resource === 'marketingPartnership')
    return marketingIdentity(value, merchant) && matchesPartnership(model, value, params)
  if (resource === 'invoice')
    return model === 'InvoiceFiles'
      ? matchesInvoiceFiles(value, params, merchant)
      : matchesInvoice(model, value, params, merchant)
  if (resource === 'medical') return matchesMedical(value, params, merchant)
  if (resource === 'payScore') return matchesPayScore(model, value, params, merchant)
  if (resource === 'mobilePlus' || resource === 'parking')
    return matchesTraffic(model, value, params, merchant)
  if (resource === 'parkingReminder') return matchesParkingReminder(model, value, params, merchant)
  if (resource === 'productStock') return matchesProductStock(model, value, params, merchant)
  if (resource === 'productUser') return matchesProductUser(model, value, params, merchant)
  if (resource === 'goldPlan' || resource === 'deliveryPlan')
    return matchesPromotion(model, value, params, merchant)
  if (resource === 'productCoupon') return matchesProductCoupon(model, value, params, merchant)
  if (resource === 'brandSharing') return matchesBrandSharing(model, value, params, merchant)
  if (resource === 'brandMember') return matchesBrandMember(model, value, params, merchant)
  if (resource === 'brandManagement') return matchesBrandManagement(model, value, params, merchant)
  if (resource === 'smartGuide') return matchesSmartGuide(model, value, params, merchant)
  if (resource === 'complaintQuery') return matchesComplaintQuery(model, value, params, merchant)
  if (resource === 'complaintAddress') return matchesComplaintAddress(value, params, merchant)
  if (resource === 'complaintAction') return matchesComplaintAction(value, params, merchant)
  if (
    resource === 'complaintImage' &&
    (value.sub_mchid !== undefined || value.complainted_mchid !== undefined)
  )
    return false
  if (resource === 'subMerchantLimitations')
    return (
      merchant.role === 'partner' &&
      matchesLimitations(value, merchant.mchId, subMchId, merchant.appId)
    )
  if (!matchesIdentity(merchant.role, value, merchant.mchId, subMchId, merchant.appId)) return false
  if (resource === 'ecommerceSubsidy') return matchesEcommerceSubsidy(value, params)
  if (resource === 'ecommerceSharing') return matchesEcommerceSharing(model, value, params)
  if (
    (resource === 'bill' || resource === 'subMerchantBill') &&
    value.sub_mchid !== undefined &&
    value.sub_mchid !== subMchId
  )
    return false
  if (resource === 'ecommerceBalance')
    return matchesEcommerceBalance(model, value, params, merchant.mchId)
  if (resource === 'ecommerceWithdrawal')
    return matchesEcommerceWithdrawal(model, value, params, merchant.mchId)
  if (resource === 'ecommerceOverseas')
    return matchesEcommerceOverseas(model, value, params, merchant.mchId)
  if (resource === 'ecommerceRefund')
    return matchesEcommerceRefund(model, value, params, merchant.mchId)
  if (resource === 'ecommerceApplication') return matchesEcommerceApplication(model, value, params)
  if (resource === 'openingConfirmation') return matchesOpeningConfirmation(value, params, merchant)
  if (resource === 'legacyCancellation')
    return matchesLegacyCancellation(value, params, merchant.mchId)
  if (resource === 'legacyViolationAddress')
    return (
      merchant.role === 'partner' && value.sub_mchid === undefined && value.sub_appid === undefined
    )
  if (resource === 'ecommerceCancellation')
    return matchesEcommerceCancellation(model, value, params)
  if (resource === 'ecommerceSubjectChange')
    return matchesEcommerceSubjectChange(model, value, params)
  if (resource === 'subApplication') return matchesSubApplication(value, params)
  if (resource === 'subSettlement') return matchesSubSettlement(model, value, params)
  if (resource === 'bankList') return matchesBankList(model, value, params)
  if (model === 'InactiveVerification')
    return value.verification_id === params.verification_id && value.sub_mchid === subMchId
  if (rules[model]?.resource?.startsWith('transfer'))
    return matchesTransfer(model, value, params, merchant.mchId)
  if (rules[model]?.resource === 'profitSharingReturn') return matchesSharingReturn(value, params)
  if (rules[model]?.resource === 'profitSharingOrder')
    return matchesSharingOrder(value, params, subMchId ?? merchant.mchId)
  if (rules[model]?.resource === 'refund' && params.amount !== undefined) {
    // 服务商支付分退款可缺省 currency。只在核对金额时按人民币解释，保留原签名正文。
    const expected = params.amount as RefundRequestAmount
    return matchesRefundAmount(
      expected.currency === undefined ? { ...expected, currency: 'CNY' } : expected,
      (value as Refund).amount,
    )
  }
  return true
}
