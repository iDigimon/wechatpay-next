import { refineOpeningApplicationType } from './opening-application-types.mjs'
import { refineLegacyCancellationType } from './legacy-cancellation-types.mjs'
import { refinePayGiftType } from './pay-gift-types.mjs'
import { refineInvoiceIssueType } from './invoice-issue-types.mjs'
import { refineInvoiceNotificationType } from './invoice-notification-types.mjs'
import { refineInvoiceType } from './invoice-types.mjs'
import { refineMedicalOrderType } from './medical-types.mjs'
import { refineMedicalNotificationType } from './medical-notification-types.mjs'
import { refineTrafficNotificationType } from './traffic-notification-types.mjs'
import { refinePayScoreType } from './pay-score-types.mjs'
import { refineTrafficType } from './traffic-types.mjs'
import { refineParkingReminderType } from './parking-reminder-types.mjs'
import { refineProductCouponType } from './product-coupon-types.mjs'
import { refineProductUserType } from './product-user-types.mjs'
import { refineProductStockType } from './product-stock-types.mjs'
import { refineProductNotificationType } from './product-notification-types.mjs'
import { refineBrandMemberType } from './brand-member-types.mjs'
import { refineBrandManagementType } from './brand-management-types.mjs'
// 商家券规则、商圈积分的条件字段和服务人员的部分更新由资源校验器同时在运行时检查。
export function refineOperationType(name, result) {
  if (name === 'LegacyBatchGetParams')
    return (
      result +
      " & ({need_query_detail:true;detail_status:'ALL'|'SUCCESS'|'FAIL'|'WAIT_PAY'}|{need_query_detail:false;detail_status?:never;offset?:never;limit?:never})"
    )
  if (name === 'OpeningApplicationGetParams' || name === 'OpeningApplicationCancelParams')
    return result + ' & ({business_code:string}|{applyment_id:string|number})'
  if (name.startsWith('Opening')) return refineOpeningApplicationType(name, result)
  if (name.startsWith('LegacyCancellation')) return refineLegacyCancellationType(name, result)
  if (name.startsWith('PayGift')) return refinePayGiftType(name, result)
  if (/^Invoice.*NotificationData$/.test(name)) return refineInvoiceNotificationType(name, result)
  if (name.startsWith('InvoiceIssue')) return refineInvoiceIssueType(name, result)
  if (name.startsWith('Invoice')) return refineInvoiceType(name, result)
  if (/^(?:Partner)?MedicalPaymentNotificationData$/.test(name))
    return refineMedicalNotificationType(name, result)
  if (/^(?:Partner)?MedicalOrder(?:CreateParams)?$/.test(name))
    return refineMedicalOrderType(name, result)
  if (/^(?:Partner)?Traffic/.test(name)) return refineTrafficNotificationType(name, result)
  if (/^(?:Partner)?PayScoreRefundCreateParams$/.test(name))
    return result + ' & {out_trade_no?:never;out_order_no?:never}'
  if (/^(?:Partner)?PayScoreOrder/.test(name)) return refinePayScoreType(name, result)
  if (name.startsWith('ParkingReminder')) return refineParkingReminderType(name, result)
  if (/^(?:Partner)?(?:MobilePlus|Parking)/.test(name)) return refineTrafficType(name, result)
  if (
    name === 'PartnerProductImageNotificationData' ||
    name === 'PartnerProductCouponNotificationData'
  )
    return refineProductNotificationType(name, result)
  if (name.startsWith('ProductStock')) return refineProductStockType(name, result)
  if (name.startsWith('ProductCoupon') || name.startsWith('DeliveryPlan'))
    return refineProductCouponType(name, result)
  if (name.startsWith('ProductUser')) return refineProductUserType(name, result)
  if (name.startsWith('BrandMember')) return refineBrandMemberType(name, result)
  if (name.startsWith('Brand')) return refineBrandManagementType(name, result)
  const model = name.replace(/^Partner/, '')
  if (model === 'MemberCardRightsParams')
    return (
      result +
      ' & ({before_bonus_value:number}|{bonus_value:number}|{add_bonus_value:number}|{member_price_word:string}|{fapiao_jump_word:string}|{guide:NonNullable<' +
      (name.startsWith('Partner') ? 'PartnerMemberCardGuide' : 'MemberCardGuide') +
      '>})'
    )
  if (model === 'BusiFavorAvailability')
    return (
      result +
      ' & ({available_second_after_receive:number; available_day_after_receive?:never; wait_days_after_receive?:never; available_week?:never; irregulary_avaliable_time?:never} | ({available_second_after_receive?:never} & ({wait_days_after_receive?:never}|{available_day_after_receive:number})))'
    )
  if (model === 'BusiFavorStockCreateParams') {
    const kinds = {
      NORMAL: 'fixed_normal_coupon',
      DISCOUNT: 'discount_coupon',
      EXCHANGE: 'exchange_coupon',
    }
    const variants = Object.entries(kinds).map(([kind, selected]) => {
      const rules = Object.values(kinds).map((field) =>
        field === selected
          ? field + ': NonNullable<BusiFavorUseRule["' + field + '"]>'
          : field + '?:never',
      )
      return '{stock_type:"' + kind + '";coupon_use_rule:{' + rules.join(';') + '}}'
    })
    return result + ' & (' + variants.join(' | ') + ')'
  }
  if (model === 'BusiFavorCouponListParams')
    return (
      result + ' & ({creator_merchant:string}|{belong_merchant:string}|{sender_merchant:string})'
    )
  if (model === 'BusinessCircleNotifyPointsParams') {
    return (
      result +
      ` & (
      {point_type?:'WECHATPAY_POINTS';appid:string;openid:string} |
      ({point_type:'UNIFIED_MCH_POINTS';shop_name:string} & ({appid?:never} | {appid:string;openid:string}))
    ) & ({earn_points:true} | {earn_points:false;increased_points:0;no_points_remarks:string})`
    )
  }
  if (model === 'SmartGuideListParams') {
    // 门店分页无需标识。指定个人时可按手机号、个人商家工号或企业微信员工 ID 查询。
    return (
      result +
      ` & (
      {userid?:never;work_id?:never} |
      {userid?:never;mobile?:never} |
      {work_id?:never;mobile?:never}
    )`
    )
  }
  if (model === 'SmartGuideUpdateParams') {
    return (
      result +
      ' & ({name:string}|{mobile:string}|{avatar:string}|{qr_code:string}|{group_qrcode:string})'
    )
  }
  return result
}
