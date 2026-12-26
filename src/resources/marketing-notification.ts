import type {
  MarketingFavorUseData,
  MarketingCirclePaymentData,
  MarketingCircleRefundData,
  PartnerMarketingFavorUseData,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'

function validConsumption(coupon: MarketingFavorUseData | PartnerMarketingFavorUseData) {
  const { consume_information: use, available_begin_time: begin, available_end_time: end } = coupon
  if (
    coupon.stock_creator_mchid.length > 20 ||
    coupon.create_time.length > 32 ||
    begin.length > 32 ||
    end.length > 32 ||
    Date.parse(begin) > Date.parse(end) ||
    (coupon.discount_to !== undefined && coupon.coupon_type !== 'CUT_TO') ||
    (coupon.singleitem_discount_off !== undefined && !coupon.singleitem)
  )
    return false
  if (!use) return true
  if (
    use.consume_mchid.length > 20 ||
    use.consume_time.length > 32 ||
    Date.parse(use.consume_time) < Date.parse(coupon.create_time) ||
    (use.consume_amount !== undefined && coupon.business_type !== 'MULTIUSE')
  )
    return false
  return !use.goods_detail?.some(
    (item) =>
      item.price > 2147483647 ||
      item.discount_amount > 2147483647 ||
      item.discount_amount > item.quantity * item.price,
  )
}

/** 同一原始类型用于商圈开卡、支付和退款。事件专属字段不能混用。 */
export function validMarketingNotification(model: string, data: Record<string, unknown>) {
  if (model.endsWith('FavorUseData')) {
    return (
      data.mchid === undefined &&
      data.appid === undefined &&
      validConsumption(data as MarketingFavorUseData | PartnerMarketingFavorUseData)
    )
  }
  if (data.stock_creator_mchid !== undefined) return false
  if (model.endsWith('CircleRefundData')) {
    const refund = data as MarketingCircleRefundData
    return (
      refund.refund_time.length <= 32 &&
      refund.refund_amount <= refund.pay_amount &&
      refund.amount === undefined &&
      refund.auth_type === undefined
    )
  }
  if (
    ['pay_amount', 'refund_amount', 'refund_id', 'refund_time'].some(
      (key) => data[key] !== undefined,
    )
  )
    return false
  if (model.endsWith('CirclePaymentData')) {
    const payment = data as MarketingCirclePaymentData
    return payment.time_end.length <= 32 && payment.auth_type === undefined
  }
  return data.transaction_id === undefined && data.amount === undefined && data.appid === undefined
}

export function matchesMarketingNotification(
  original: 'coupon' | 'discount_card',
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  // 两种接入方式都没有 sp_mchid。商圈的 mchid 指实际商圈，代管时用可信绑定核对。
  const recipient = subMchId ?? mchId
  if (!matchesIdentity('merchant', data, recipient, undefined, appId)) return false
  // 核销信息中的 consume_mchid 可能是清算机构，不能用于判断通知接收方。
  return original === 'coupon' ? data.stock_creator_mchid === mchId : data.mchid === recipient
}
