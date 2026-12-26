// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type {
  Notification,
  MedicalNotification,
  InvoiceNotification,
} from '../callbacks/envelope.js'
import type { PartnerEcommerceWithdrawalNotificationData } from '../resources/ecommerce-withdrawal-notification.js'
export const events = [
  {
    role: 'merchant',
    scenario: 'payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PaidTransaction',
    state: 'trade_state',
    value: 'SUCCESS',
    title: '支付成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791861',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'SUCCESS',
    title: '退款成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'ABNORMAL',
    title: '退款异常',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'CLOSED',
    title: '退款关闭',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'partner',
    scenario: 'partner_payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerPaidTransaction',
    state: 'trade_state',
    value: 'SUCCESS',
    title: '支付成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085146',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'SUCCESS',
    title: '退款成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'ABNORMAL',
    title: '退款异常',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'CLOSED',
    title: '退款关闭',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
  {
    role: 'merchant',
    scenario: 'combine',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PaidCombineTransaction',
    title: '合单支付成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4013421231.md',
  },
  {
    role: 'partner',
    scenario: 'partner_combine',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerPaidCombineTransaction',
    title: '合单支付成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013462175.md',
  },
  {
    role: 'merchant',
    scenario: 'security',
    event: 'SECURITY_ECHO.SUCCESS',
    original: 'security',
    model: 'SecurityNotificationData',
    title: '签名验签测试回调',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4015164042.md',
  },
  {
    role: 'partner',
    scenario: 'partner_security',
    event: 'SECURITY_ECHO.SUCCESS',
    original: 'security',
    model: 'PartnerSecurityNotificationData',
    title: '签名验签测试回调',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4019605946.md',
  },
  {
    role: 'merchant',
    scenario: 'profitsharing',
    event: 'TRANSACTION.SUCCESS',
    original: 'profitsharing',
    model: 'ProfitSharingNotificationData',
    title: '分账与回退动账通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012289679.md',
  },
  {
    role: 'partner',
    scenario: 'partner_profitsharing',
    event: 'TRANSACTION.SUCCESS',
    original: 'profitsharing',
    model: 'PartnerProfitSharingNotificationData',
    title: '分账与回退动账通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012075216.md',
  },
  {
    role: 'merchant',
    scenario: 'transfer',
    event: 'MCHTRANSFER.BILL.FINISHED',
    original: 'mch_payment',
    model: 'TransferNotificationData',
    title: '商家转账终态通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012712115.md',
  },
  {
    role: 'merchant',
    scenario: 'transfer_authorization',
    event: 'MCHTRANSFER.AUTHORIZATION.CONFIRMED',
    original: 'mch_payment',
    model: 'TransferAuthorizationNotificationData',
    state: 'state',
    value: 'TAKING_EFFECT',
    title: '免确认收款授权生效通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014512908.md',
  },
  {
    role: 'merchant',
    scenario: 'transfer_authorization',
    event: 'MCHTRANSFER.AUTHORIZATION.CLOSED',
    original: 'mch_payment',
    model: 'TransferAuthorizationNotificationData',
    state: 'state',
    value: 'CLOSED',
    title: '免确认收款授权关闭通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4014512908.md',
  },
  {
    role: 'partner',
    scenario: 'partner_merchant_notify',
    event: 'MERCHANT_NOTIFY.NOTIFY',
    original: 'merchant_notify',
    model: 'MerchantSubscriptionData',
    title: '合作伙伴订阅通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016022266.md',
  },
  {
    role: 'merchant',
    scenario: 'complaint',
    event: 'COMPLAINT.CREATE',
    original: 'complaint',
    model: 'ComplaintNotificationData',
    title: '新投诉通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012289719.md',
    state: 'action_type',
    value: 'CREATE_COMPLAINT',
  },
  {
    role: 'merchant',
    scenario: 'complaint',
    event: 'COMPLAINT.STATE_CHANGE',
    original: 'complaint',
    model: 'ComplaintNotificationData',
    title: '投诉状态变化通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012289719.md',
  },
  {
    role: 'partner',
    scenario: 'partner_complaint',
    event: 'COMPLAINT.CREATE',
    original: 'complaint',
    model: 'PartnerComplaintNotificationData',
    title: '新投诉通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012076174.md',
    state: 'action_type',
    value: 'CREATE_COMPLAINT',
  },
  {
    role: 'partner',
    scenario: 'partner_complaint',
    event: 'COMPLAINT.STATE_CHANGE',
    original: 'complaint',
    model: 'PartnerComplaintNotificationData',
    title: '投诉状态变化通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012076174.md',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerEcommercePaidTransaction',
    title: '平台收付通支付成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012090195.md',
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_combine',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerEcommercePaidCombineTransaction',
    title: '平台收付通合单支付成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012237246.md',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_profitsharing',
    event: 'TRANSACTION.SUCCESS',
    original: 'profitsharing',
    model: 'PartnerEcommerceProfitSharingNotificationData',
    title: '平台收付通分账与回退动账通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012116672.md',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'PartnerEcommerceRefundNotificationData',
    title: '平台收付通退款成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012124635.md',
    state: 'refund_status',
    value: 'SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'PartnerEcommerceRefundNotificationData',
    title: '平台收付通退款异常',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012124635.md',
    state: 'refund_status',
    value: 'ABNORMAL',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'PartnerEcommerceRefundNotificationData',
    title: '平台收付通退款关闭',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012124635.md',
    state: 'refund_status',
    value: 'CLOSED',
  },
  {
    role: 'partner',
    scenario: 'partner_ecommerce_withdrawal',
    event: 'MCHWITHDRAW.CHANGE',
    original: 'mch_withdraw',
    model: 'PartnerEcommerceWithdrawalNotificationData',
    title: '商户提现状态变更通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4013049135.md',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4012476672.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012476656.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4013328163.md',
    ],
  },
  {
    role: 'merchant',
    scenario: 'favor_use',
    event: 'COUPON.USE',
    original: 'coupon',
    model: 'MarketingFavorUseData',
    title: '代金券核销通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012285250.md',
  },
  {
    role: 'merchant',
    scenario: 'business_circle_authorization',
    event: 'MALL_AUTH.ACTIVATE_CARD',
    original: 'discount_card',
    model: 'MarketingCircleAuthorizationData',
    title: '商圈会员积分服务授权结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012285836.md',
  },
  {
    role: 'merchant',
    scenario: 'business_circle_payment',
    event: 'MALL_TRANSACTION.SUCCESS',
    original: 'discount_card',
    model: 'MarketingCirclePaymentData',
    title: '商圈会员场内支付结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012285856.md',
  },
  {
    role: 'merchant',
    scenario: 'business_circle_refund',
    event: 'MALL_REFUND.SUCCESS',
    original: 'discount_card',
    model: 'MarketingCircleRefundData',
    title: '商圈会员场内退款结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012285869.md',
    originalAlias: 'mall_refund',
  },
  {
    role: 'partner',
    scenario: 'partner_favor_use',
    event: 'COUPON.USE',
    original: 'coupon',
    model: 'PartnerMarketingFavorUseData',
    title: '代金券核销通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012285807.md',
  },
  {
    role: 'partner',
    scenario: 'partner_business_circle_authorization',
    event: 'MALL_AUTH.ACTIVATE_CARD',
    original: 'discount_card',
    model: 'PartnerMarketingCircleAuthorizationData',
    title: '商圈会员积分服务授权结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012076406.md',
  },
  {
    role: 'partner',
    scenario: 'partner_business_circle_payment',
    event: 'MALL_TRANSACTION.SUCCESS',
    original: 'discount_card',
    model: 'PartnerMarketingCirclePaymentData',
    title: '商圈会员场内支付结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012076414.md',
  },
  {
    role: 'partner',
    scenario: 'partner_business_circle_refund',
    event: 'MALL_REFUND.SUCCESS',
    original: 'discount_card',
    model: 'PartnerMarketingCircleRefundData',
    title: '商圈会员场内退款结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012076419.md',
    originalAlias: 'mall_refund',
  },
  {
    role: 'partner',
    scenario: 'partner_brand_member',
    event: 'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE',
    original: 'user_card',
    model: 'PartnerBrandMemberCardNotificationData',
    title: '用户开通品牌会员卡通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015283692.md',
  },
  {
    role: 'partner',
    scenario: 'partner_brand_member',
    event: 'BRAND_MEMBER_CARD_SP.USER_CARD.DELETE',
    original: 'user_card',
    model: 'PartnerBrandMemberCardNotificationData',
    title: '用户删除品牌会员卡通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015283692.md',
  },
  {
    role: 'partner',
    scenario: 'partner_brand_member',
    event: 'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON',
    original: 'point_coupon',
    model: 'PartnerBrandMemberExchangeNotificationData',
    title: '品牌会员积分兑券通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015878622.md',
  },
  {
    role: 'partner',
    scenario: 'partner_brand_member',
    event: 'BRAND_MEMBER_CARD_SP.SYNC_USER_POINT',
    original: 'sync_user_point',
    model: 'PartnerBrandMemberPointsNotificationData',
    title: '品牌会员积分余额同步通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016096820.md',
  },
  {
    role: 'partner',
    scenario: 'partner_brand_profitsharing',
    event: 'TRANSACTION.SUCCESS',
    original: 'profitsharing',
    model: 'PartnerBrandProfitSharingNotificationData',
    title: '连锁品牌分账与回退动账通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012075400.md',
  },
  {
    role: 'partner',
    scenario: 'partner_delivery_plan',
    event: 'DELIVERY_PLAN.CHANGE',
    original: 'delivery_plan',
    model: 'PartnerDeliveryPlanNotificationData',
    title: '投放计划状态与审核变更通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4016168699.md',
  },
  {
    role: 'partner',
    scenario: 'partner_product_coupon',
    event: 'PRODUCT_COUPON_SP.SEND',
    original: 'transaction',
    model: 'PartnerProductCouponNotificationData',
    title: '商品券逐张领券通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015780862.md',
    originalAlias: 'coupon',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4016435717.md'],
  },
  {
    role: 'partner',
    scenario: 'partner_product_coupon',
    event: 'PRODUCT_COUPON_SP.IMAGE_GENERATION',
    original: 'product_coupon',
    model: 'PartnerProductImageNotificationData',
    title: '商品券图片生成结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4017327744.md',
    originalAlias: 'coupon',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4017327759.md'],
  },
  {
    role: 'partner',
    scenario: 'partner_parking_fee',
    event: 'PARKING_FEE.QUERY_TRANS_INFO',
    original: 'parking_fee',
    model: 'PartnerParkingFeeQueryData',
    title: '商户同步查费请求，须签名返回实时费用',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4024070065.md',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_contract',
    event: 'ENTRUST.SIGN',
    original: 'entrust',
    model: 'TrafficMobileContractNotificationData',
    title: '高速手机免密签约成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070042543.md',
    state: 'change_type',
    value: 'ADD',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_contract',
    event: 'ENTRUST.TERMINATE',
    original: 'entrust',
    model: 'TrafficMobileContractNotificationData',
    title: '高速手机免密解约成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070042543.md',
    state: 'change_type',
    value: 'DELETE',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_contract',
    event: 'HIGHWAY_MOBILE_PLUS.SIGN',
    original: 'highway_mobile_plus',
    model: 'TrafficMobileContractNotificationData',
    title: '高速手机免密签约成功（开发指引）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070001490.md',
    state: 'change_type',
    value: 'ADD',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_contract',
    event: 'HIGHWAY_MOBILE_PLUS.TERMINATE',
    original: 'highway_mobile_plus',
    model: 'TrafficMobileContractNotificationData',
    title: '高速手机免密解约成功（开发指引）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070001490.md',
    state: 'change_type',
    value: 'DELETE',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_payment',
    event: 'TRANSACTION.INDUSTRY_SUCCESS',
    original: 'transaction',
    model: 'TrafficMobilePaymentNotificationData',
    title: '高速手机免密扣费成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070042569.md',
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'merchant',
    scenario: 'mobile_plus_payment',
    event: 'TRANSACTION.INDUSTRY_FAILED',
    original: 'transaction',
    model: 'TrafficMobilePaymentNotificationData',
    title: '高速手机免密扣费失败',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4070042569.md',
    state: 'trade_state',
    value: 'PAY_FAIL',
  },
  {
    role: 'merchant',
    scenario: 'pay_score_order',
    event: 'PAYSCORE.USER_CONFIRM',
    original: 'payscore',
    model: 'TrafficPayScoreNotificationData',
    title: '支付分用户确认',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587953.md',
    state: 'state',
    value: 'DOING',
  },
  {
    role: 'merchant',
    scenario: 'pay_score_order',
    event: 'PAYSCORE.USER_PAID',
    original: 'payscore',
    model: 'TrafficPayScoreNotificationData',
    title: '支付分收款成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587960.md',
    state: 'state',
    value: 'DONE',
  },
  {
    role: 'merchant',
    scenario: 'parking_entry',
    event: 'VEHICLE.ENTRANCE_STATE_CHANGE',
    original: 'transaction',
    model: 'TrafficParkingEntryNotificationData',
    title: '停车入场状态变更',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012284177.md',
    originalAlias: '',
    optionalOriginal: true,
  },
  {
    role: 'merchant',
    scenario: 'parking_entry',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'TrafficParkingEntryNotificationData',
    title: '停车入场状态变更（直连示例）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012284177.md',
    originalAlias: '',
    optionalOriginal: true,
  },
  {
    role: 'merchant',
    scenario: 'parking_payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'TrafficParkingPaymentNotificationData',
    title: '支付分停车扣费成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012284311.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'merchant',
    scenario: 'parking_payment',
    event: 'TRANSACTION.FAIL',
    original: 'transaction',
    model: 'TrafficParkingPaymentNotificationData',
    title: '支付分停车扣费失败',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012284311.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'PAY_FAIL',
  },
  {
    role: 'merchant',
    scenario: 'parking_payment',
    event: 'TRANSACTION.PAY_BACK',
    original: 'transaction',
    model: 'TrafficParkingPaymentNotificationData',
    title: '支付分停车垫资还款',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012284311.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'merchant',
    scenario: 'traffic_refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'TrafficRefundNotificationData',
    title: '支付分及交通退款成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587976.md',
    state: 'refund_status',
    value: 'SUCCESS',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/merchant/4071039297.md',
      'https://pay.weixin.qq.com/doc/v3/merchant/4012083103.md',
    ],
  },
  {
    role: 'merchant',
    scenario: 'traffic_refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'TrafficRefundNotificationData',
    title: '支付分及交通退款异常',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587976.md',
    state: 'refund_status',
    value: 'ABNORMAL',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/merchant/4071039297.md',
      'https://pay.weixin.qq.com/doc/v3/merchant/4012083103.md',
    ],
  },
  {
    role: 'merchant',
    scenario: 'traffic_refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'TrafficRefundNotificationData',
    title: '支付分及交通退款关闭',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012587976.md',
    state: 'refund_status',
    value: 'CLOSED',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/merchant/4071039297.md',
      'https://pay.weixin.qq.com/doc/v3/merchant/4012083103.md',
    ],
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_contract',
    event: 'ENTRUST.SIGN',
    original: 'entrust',
    model: 'PartnerTrafficMobileContractNotificationData',
    title: '高速手机免密签约成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070042606.md',
    state: 'change_type',
    value: 'ADD',
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_contract',
    event: 'ENTRUST.TERMINATE',
    original: 'entrust',
    model: 'PartnerTrafficMobileContractNotificationData',
    title: '高速手机免密解约成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070042606.md',
    state: 'change_type',
    value: 'DELETE',
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_contract',
    event: 'HIGHWAY_MOBILE_PLUS.SIGN',
    original: 'highway_mobile_plus',
    model: 'PartnerTrafficMobileContractNotificationData',
    title: '高速手机免密签约成功（开发指引）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070029516.md',
    state: 'change_type',
    value: 'ADD',
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_contract',
    event: 'HIGHWAY_MOBILE_PLUS.TERMINATE',
    original: 'highway_mobile_plus',
    model: 'PartnerTrafficMobileContractNotificationData',
    title: '高速手机免密解约成功（开发指引）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070029516.md',
    state: 'change_type',
    value: 'DELETE',
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_payment',
    event: 'TRANSACTION.INDUSTRY_SUCCESS',
    original: 'transaction',
    model: 'PartnerTrafficMobilePaymentNotificationData',
    title: '高速手机免密扣费成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070042615.md',
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_mobile_plus_payment',
    event: 'TRANSACTION.INDUSTRY_FAILED',
    original: 'transaction',
    model: 'PartnerTrafficMobilePaymentNotificationData',
    title: '高速手机免密扣费失败',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4070042615.md',
    state: 'trade_state',
    value: 'PAY_FAIL',
  },
  {
    role: 'partner',
    scenario: 'partner_pay_score_order',
    event: 'PAYSCORE.USER_CONFIRM',
    original: 'payscore',
    model: 'PartnerTrafficPayScoreNotificationData',
    title: '支付分用户确认',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012586137.md',
    state: 'state',
    value: 'DOING',
  },
  {
    role: 'partner',
    scenario: 'partner_pay_score_order',
    event: 'PAYSCORE.USER_PAID',
    original: 'payscore',
    model: 'PartnerTrafficPayScoreNotificationData',
    title: '支付分收款成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012586136.md',
    state: 'state',
    value: 'DONE',
  },
  {
    role: 'partner',
    scenario: 'partner_parking_entry',
    event: 'VEHICLE.ENTRANCE_STATE_CHANGE',
    original: 'transaction',
    model: 'PartnerTrafficParkingEntryNotificationData',
    title: '停车入场状态变更',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012085798.md',
    originalAlias: '',
    optionalOriginal: true,
  },
  {
    role: 'partner',
    scenario: 'partner_parking_payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerTrafficParkingPaymentNotificationData',
    title: '支付分停车扣费成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012086059.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_parking_payment',
    event: 'TRANSACTION.FAIL',
    original: 'transaction',
    model: 'PartnerTrafficParkingPaymentNotificationData',
    title: '支付分停车扣费失败',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012086059.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'PAY_FAIL',
  },
  {
    role: 'partner',
    scenario: 'partner_parking_payment',
    event: 'TRANSACTION.PAY_BACK',
    original: 'transaction',
    model: 'PartnerTrafficParkingPaymentNotificationData',
    title: '支付分停车垫资还款',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012086059.md',
    originalAlias: '',
    optionalOriginal: true,
    state: 'trade_state',
    value: 'SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_traffic_refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'PartnerTrafficRefundNotificationData',
    title: '支付分及交通退款成功',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012586138.md',
    state: 'refund_status',
    value: 'SUCCESS',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4071041118.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012086319.md',
    ],
  },
  {
    role: 'partner',
    scenario: 'partner_traffic_refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'PartnerTrafficRefundNotificationData',
    title: '支付分及交通退款异常',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012586138.md',
    state: 'refund_status',
    value: 'ABNORMAL',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4071041118.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012086319.md',
    ],
  },
  {
    role: 'partner',
    scenario: 'partner_traffic_refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'PartnerTrafficRefundNotificationData',
    title: '支付分及交通退款关闭',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012586138.md',
    state: 'refund_status',
    value: 'CLOSED',
    relatedDocs: [
      'https://pay.weixin.qq.com/doc/v3/partner/4071041118.md',
      'https://pay.weixin.qq.com/doc/v3/partner/4012086319.md',
    ],
  },
  {
    role: 'merchant',
    scenario: 'medical_payment',
    event: 'MEDICAL_INSURANCE.SUCCESS',
    original: '',
    optionalOriginal: true,
    model: 'MedicalPaymentNotificationData',
    title: '医保混合收款成功通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4016781554.md',
    state: 'mix_pay_status',
    value: 'MIX_PAY_SUCCESS',
  },
  {
    role: 'partner',
    scenario: 'partner_medical_payment',
    event: 'MEDICAL_INSURANCE.SUCCESS',
    original: '',
    optionalOriginal: true,
    model: 'PartnerMedicalPaymentNotificationData',
    title: '医保混合收款成功通知（服务商及间连）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012165722.md',
    state: 'mix_pay_status',
    value: 'MIX_PAY_SUCCESS',
    relatedDocs: ['https://pay.weixin.qq.com/doc/v3/partner/4018303231.md'],
  },
  {
    role: 'partner',
    scenario: 'partner_invoice_title',
    event: 'FAPIAO.USER_APPLIED',
    original: '',
    optionalOriginal: true,
    model: 'InvoiceTitleNotificationData',
    title: '用户发票抬头填写完成通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792559.md',
  },
  {
    role: 'partner',
    scenario: 'partner_invoice_issue',
    event: 'FAPIAO.ISSUED',
    original: '',
    optionalOriginal: true,
    model: 'InvoiceIssueNotificationData',
    title: '发票开具结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792570.md',
  },
  {
    role: 'partner',
    scenario: 'partner_invoice_reverse',
    event: 'FAPIAO.REVERSED',
    original: '',
    optionalOriginal: true,
    model: 'InvoiceReverseNotificationData',
    title: '发票冲红结果通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792571.md',
  },
  {
    role: 'partner',
    scenario: 'partner_invoice_insert',
    event: 'FAPIAO.CARD_INSERTED',
    original: '',
    optionalOriginal: true,
    model: 'InvoiceInsertNotificationData',
    title: '发票插入用户卡包成功通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792578.md',
  },
  {
    role: 'partner',
    scenario: 'partner_invoice_discard',
    event: 'FAPIAO.CARD_DISCARDED',
    original: '',
    optionalOriginal: true,
    model: 'InvoiceDiscardNotificationData',
    title: '发票卡券作废通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4015792560.md',
  },
  {
    role: 'partner',
    scenario: 'partner_legacy_violation',
    event: 'VIOLATION.PUNISH',
    original: 'violation',
    originalAlias: 'complaint',
    model: 'LegacyViolationData',
    title: '商户平台处置记录处罚通知（存量）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012079216.md',
  },
  {
    role: 'partner',
    scenario: 'partner_legacy_violation',
    event: 'VIOLATION.INTERCEPT',
    original: 'violation',
    originalAlias: 'complaint',
    model: 'LegacyViolationData',
    title: '商户平台处置记录拦截通知（存量）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012079216.md',
  },
  {
    role: 'partner',
    scenario: 'partner_legacy_violation',
    event: 'VIOLATION.APPEAL',
    original: 'violation',
    originalAlias: 'complaint',
    model: 'LegacyViolationData',
    title: '商户平台处置记录申诉通知（存量）',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/partner/4012079216.md',
  },
  {
    role: 'merchant',
    scenario: 'transfer_batch',
    event: 'MCHTRANSFER.BATCH.FINISHED',
    original: 'mch_payment',
    model: 'TransferBatchNotificationData',
    state: 'batch_status',
    value: 'FINISHED',
    title: '存量商家转账到零钱批次终态通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012269028.md',
  },
  {
    role: 'merchant',
    scenario: 'transfer_batch',
    event: 'MCHTRANSFER.BATCH.CLOSED',
    original: 'mch_payment',
    model: 'TransferBatchNotificationData',
    state: 'batch_status',
    value: 'CLOSED',
    title: '存量商家转账到零钱批次终态通知',
    evidence: 'official',
    checked: '2026-12-26',
    url: 'https://pay.weixin.qq.com/doc/v3/merchant/4012269028.md',
  },
] as const
export interface EventMap {
  payment: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PaidTransaction & { trade_state: 'SUCCESS' }
  >
  refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.RefundNotificationData & { refund_status: 'SUCCESS' } & { success_time: string }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.RefundNotificationData & { refund_status: 'ABNORMAL' } & { success_time?: never }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.RefundNotificationData & { refund_status: 'CLOSED' } & { success_time?: never }
      >
  partner_payment: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PartnerPaidTransaction & { trade_state: 'SUCCESS' }
  >
  partner_refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'SUCCESS' } & {
          success_time: string
        }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'ABNORMAL' } & {
          success_time?: never
        }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'CLOSED' } & { success_time?: never }
      >
  combine: Notification<'TRANSACTION.SUCCESS', 'transaction', Types.PaidCombineTransaction>
  partner_combine: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PartnerPaidCombineTransaction
  >
  security: Notification<'SECURITY_ECHO.SUCCESS', 'security', Types.SecurityNotificationData>
  partner_security: Notification<
    'SECURITY_ECHO.SUCCESS',
    'security',
    Types.PartnerSecurityNotificationData
  >
  profitsharing: Notification<
    'TRANSACTION.SUCCESS',
    'profitsharing',
    Types.ProfitSharingNotificationData
  >
  partner_profitsharing: Notification<
    'TRANSACTION.SUCCESS',
    'profitsharing',
    Types.PartnerProfitSharingNotificationData
  >
  transfer: Notification<'MCHTRANSFER.BILL.FINISHED', 'mch_payment', Types.TransferNotificationData>
  transfer_authorization:
    | Notification<
        'MCHTRANSFER.AUTHORIZATION.CONFIRMED',
        'mch_payment',
        Types.TransferAuthorizationNotificationData & { state: 'TAKING_EFFECT' } & {
          close_info?: never
        }
      >
    | Notification<
        'MCHTRANSFER.AUTHORIZATION.CLOSED',
        'mch_payment',
        Types.TransferAuthorizationNotificationData & { state: 'CLOSED' } & {
          close_info: Types.TransferAuthorizationCloseInfo
        }
      >
  partner_merchant_notify: Notification<
    'MERCHANT_NOTIFY.NOTIFY',
    'merchant_notify',
    Types.MerchantSubscriptionData
  >
  complaint:
    | Notification<
        'COMPLAINT.CREATE',
        'complaint',
        Types.ComplaintNotificationData & { action_type: 'CREATE_COMPLAINT' }
      >
    | Notification<'COMPLAINT.STATE_CHANGE', 'complaint', Types.ComplaintNotificationData>
  partner_complaint:
    | Notification<
        'COMPLAINT.CREATE',
        'complaint',
        Types.PartnerComplaintNotificationData & { action_type: 'CREATE_COMPLAINT' }
      >
    | Notification<'COMPLAINT.STATE_CHANGE', 'complaint', Types.PartnerComplaintNotificationData>
  partner_ecommerce_payment: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PartnerEcommercePaidTransaction & { trade_state: 'SUCCESS' }
  >
  partner_ecommerce_combine: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PartnerEcommercePaidCombineTransaction
  >
  partner_ecommerce_profitsharing: Notification<
    'TRANSACTION.SUCCESS',
    'profitsharing',
    Types.PartnerEcommerceProfitSharingNotificationData
  >
  partner_ecommerce_refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.PartnerEcommerceRefundNotificationData & { refund_status: 'SUCCESS' } & {
          success_time: string
        }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.PartnerEcommerceRefundNotificationData & { refund_status: 'ABNORMAL' } & {
          success_time?: never
        }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.PartnerEcommerceRefundNotificationData & { refund_status: 'CLOSED' } & {
          success_time?: never
        }
      >
  partner_ecommerce_withdrawal: Notification<
    'MCHWITHDRAW.CHANGE',
    'mch_withdraw',
    PartnerEcommerceWithdrawalNotificationData
  >
  favor_use: Notification<'COUPON.USE', 'coupon', Types.MarketingFavorUseData>
  business_circle_authorization: Notification<
    'MALL_AUTH.ACTIVATE_CARD',
    'discount_card',
    Types.MarketingCircleAuthorizationData
  >
  business_circle_payment: Notification<
    'MALL_TRANSACTION.SUCCESS',
    'discount_card',
    Types.MarketingCirclePaymentData
  >
  business_circle_refund: Notification<
    'MALL_REFUND.SUCCESS',
    'discount_card' | 'mall_refund',
    Types.MarketingCircleRefundData
  >
  partner_favor_use: Notification<'COUPON.USE', 'coupon', Types.PartnerMarketingFavorUseData>
  partner_business_circle_authorization: Notification<
    'MALL_AUTH.ACTIVATE_CARD',
    'discount_card',
    Types.PartnerMarketingCircleAuthorizationData
  >
  partner_business_circle_payment: Notification<
    'MALL_TRANSACTION.SUCCESS',
    'discount_card',
    Types.PartnerMarketingCirclePaymentData
  >
  partner_business_circle_refund: Notification<
    'MALL_REFUND.SUCCESS',
    'discount_card' | 'mall_refund',
    Types.PartnerMarketingCircleRefundData
  >
  partner_brand_member:
    | Notification<
        'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE',
        'user_card',
        Types.PartnerBrandMemberCardNotificationData
      >
    | Notification<
        'BRAND_MEMBER_CARD_SP.USER_CARD.DELETE',
        'user_card',
        Types.PartnerBrandMemberCardNotificationData
      >
    | Notification<
        'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON',
        'point_coupon',
        Types.PartnerBrandMemberExchangeNotificationData
      >
    | Notification<
        'BRAND_MEMBER_CARD_SP.SYNC_USER_POINT',
        'sync_user_point',
        Types.PartnerBrandMemberPointsNotificationData
      >
  partner_brand_profitsharing: Notification<
    'TRANSACTION.SUCCESS',
    'profitsharing',
    Types.PartnerBrandProfitSharingNotificationData
  >
  partner_delivery_plan: Notification<
    'DELIVERY_PLAN.CHANGE',
    'delivery_plan',
    Types.PartnerDeliveryPlanNotificationData
  >
  partner_product_coupon:
    | Notification<
        'PRODUCT_COUPON_SP.SEND',
        'transaction' | 'coupon',
        Types.PartnerProductCouponNotificationData
      >
    | Notification<
        'PRODUCT_COUPON_SP.IMAGE_GENERATION',
        'product_coupon' | 'coupon',
        Types.PartnerProductImageNotificationData
      >
  partner_parking_fee: Notification<
    'PARKING_FEE.QUERY_TRANS_INFO',
    'parking_fee',
    Types.PartnerParkingFeeQueryData
  >
  mobile_plus_contract:
    | Notification<
        'ENTRUST.SIGN',
        'entrust',
        Types.TrafficMobileContractNotificationData & { change_type: 'ADD' }
      >
    | Notification<
        'ENTRUST.TERMINATE',
        'entrust',
        Types.TrafficMobileContractNotificationData & { change_type: 'DELETE' }
      >
    | Notification<
        'HIGHWAY_MOBILE_PLUS.SIGN',
        'highway_mobile_plus',
        Types.TrafficMobileContractNotificationData & { change_type: 'ADD' }
      >
    | Notification<
        'HIGHWAY_MOBILE_PLUS.TERMINATE',
        'highway_mobile_plus',
        Types.TrafficMobileContractNotificationData & { change_type: 'DELETE' }
      >
  mobile_plus_payment:
    | Notification<
        'TRANSACTION.INDUSTRY_SUCCESS',
        'transaction',
        Types.TrafficMobilePaymentNotificationData & { trade_state: 'SUCCESS' }
      >
    | Notification<
        'TRANSACTION.INDUSTRY_FAILED',
        'transaction',
        Types.TrafficMobilePaymentNotificationData & { trade_state: 'PAY_FAIL' }
      >
  pay_score_order:
    | Notification<
        'PAYSCORE.USER_CONFIRM',
        'payscore',
        Types.TrafficPayScoreNotificationData & { state: 'DOING' }
      >
    | Notification<
        'PAYSCORE.USER_PAID',
        'payscore',
        Types.TrafficPayScoreNotificationData & { state: 'DONE' }
      >
  parking_entry:
    | Notification<
        'VEHICLE.ENTRANCE_STATE_CHANGE',
        'transaction' | '',
        Types.TrafficParkingEntryNotificationData,
        false
      >
    | Notification<
        'TRANSACTION.SUCCESS',
        'transaction' | '',
        Types.TrafficParkingEntryNotificationData,
        false
      >
  parking_payment:
    | Notification<
        'TRANSACTION.SUCCESS',
        'transaction' | '',
        Types.TrafficParkingPaymentNotificationData & { trade_state: 'SUCCESS' },
        false
      >
    | Notification<
        'TRANSACTION.FAIL',
        'transaction' | '',
        Types.TrafficParkingPaymentNotificationData & { trade_state: 'PAY_FAIL' },
        false
      >
    | Notification<
        'TRANSACTION.PAY_BACK',
        'transaction' | '',
        Types.TrafficParkingPaymentNotificationData & { trade_state: 'SUCCESS' } & {
          bank_type: 'BPA'
          user_repaid: 'Y'
        },
        false
      >
  traffic_refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.TrafficRefundNotificationData & { refund_status: 'SUCCESS' }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.TrafficRefundNotificationData & { refund_status: 'ABNORMAL' }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.TrafficRefundNotificationData & { refund_status: 'CLOSED' }
      >
  partner_mobile_plus_contract:
    | Notification<
        'ENTRUST.SIGN',
        'entrust',
        Types.PartnerTrafficMobileContractNotificationData & { change_type: 'ADD' }
      >
    | Notification<
        'ENTRUST.TERMINATE',
        'entrust',
        Types.PartnerTrafficMobileContractNotificationData & { change_type: 'DELETE' }
      >
    | Notification<
        'HIGHWAY_MOBILE_PLUS.SIGN',
        'highway_mobile_plus',
        Types.PartnerTrafficMobileContractNotificationData & { change_type: 'ADD' }
      >
    | Notification<
        'HIGHWAY_MOBILE_PLUS.TERMINATE',
        'highway_mobile_plus',
        Types.PartnerTrafficMobileContractNotificationData & { change_type: 'DELETE' }
      >
  partner_mobile_plus_payment:
    | Notification<
        'TRANSACTION.INDUSTRY_SUCCESS',
        'transaction',
        Types.PartnerTrafficMobilePaymentNotificationData & { trade_state: 'SUCCESS' }
      >
    | Notification<
        'TRANSACTION.INDUSTRY_FAILED',
        'transaction',
        Types.PartnerTrafficMobilePaymentNotificationData & { trade_state: 'PAY_FAIL' }
      >
  partner_pay_score_order:
    | Notification<
        'PAYSCORE.USER_CONFIRM',
        'payscore',
        Types.PartnerTrafficPayScoreNotificationData & { state: 'DOING' }
      >
    | Notification<
        'PAYSCORE.USER_PAID',
        'payscore',
        Types.PartnerTrafficPayScoreNotificationData & { state: 'DONE' }
      >
  partner_parking_entry: Notification<
    'VEHICLE.ENTRANCE_STATE_CHANGE',
    'transaction' | '',
    Types.PartnerTrafficParkingEntryNotificationData,
    false
  >
  partner_parking_payment:
    | Notification<
        'TRANSACTION.SUCCESS',
        'transaction' | '',
        Types.PartnerTrafficParkingPaymentNotificationData & { trade_state: 'SUCCESS' },
        false
      >
    | Notification<
        'TRANSACTION.FAIL',
        'transaction' | '',
        Types.PartnerTrafficParkingPaymentNotificationData & { trade_state: 'PAY_FAIL' },
        false
      >
    | Notification<
        'TRANSACTION.PAY_BACK',
        'transaction' | '',
        Types.PartnerTrafficParkingPaymentNotificationData & { trade_state: 'SUCCESS' } & {
          bank_type: 'BPA'
          user_repaid: 'Y'
        },
        false
      >
  partner_traffic_refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.PartnerTrafficRefundNotificationData & { refund_status: 'SUCCESS' }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.PartnerTrafficRefundNotificationData & { refund_status: 'ABNORMAL' }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.PartnerTrafficRefundNotificationData & { refund_status: 'CLOSED' }
      >
  medical_payment: MedicalNotification<Types.MedicalPaymentNotificationData>
  partner_medical_payment: MedicalNotification<Types.PartnerMedicalPaymentNotificationData>
  partner_invoice_title: InvoiceNotification<
    'FAPIAO.USER_APPLIED',
    Types.InvoiceTitleNotificationData
  >
  partner_invoice_issue: InvoiceNotification<'FAPIAO.ISSUED', Types.InvoiceIssueNotificationData>
  partner_invoice_reverse: InvoiceNotification<
    'FAPIAO.REVERSED',
    Types.InvoiceReverseNotificationData
  >
  partner_invoice_insert: InvoiceNotification<
    'FAPIAO.CARD_INSERTED',
    Types.InvoiceInsertNotificationData
  >
  partner_invoice_discard: InvoiceNotification<
    'FAPIAO.CARD_DISCARDED',
    Types.InvoiceDiscardNotificationData
  >
  partner_legacy_violation:
    | Notification<'VIOLATION.PUNISH', 'violation' | 'complaint', Types.LegacyViolationData>
    | Notification<'VIOLATION.INTERCEPT', 'violation' | 'complaint', Types.LegacyViolationData>
    | Notification<'VIOLATION.APPEAL', 'violation' | 'complaint', Types.LegacyViolationData>
  transfer_batch:
    | Notification<
        'MCHTRANSFER.BATCH.FINISHED',
        'mch_payment',
        Types.TransferBatchNotificationData & { batch_status: 'FINISHED' } & {
          success_amount: number
          success_num: number
          fail_amount: number
          fail_num: number
          close_reason?: never
        }
      >
    | Notification<
        'MCHTRANSFER.BATCH.CLOSED',
        'mch_payment',
        Types.TransferBatchNotificationData & { batch_status: 'CLOSED' } & {
          mchid: string
          close_reason: string
          success_amount?: never
          success_num?: never
          fail_amount?: never
          fail_num?: never
        }
      >
}
