import type { PaymentPromotion, PayScoreOrderPromotionInfo } from '../generated/models.js'

/** 明细可能不完整，只校验已知金额的上限。出资字段可同时为零，但只能有一方正出资。 */
export function validPromotions(
  promotions: readonly (PaymentPromotion | PayScoreOrderPromotionInfo)[] | undefined,
  total: number | undefined,
  paid = 0,
) {
  if (total !== undefined && paid > total) return false
  let discounts = 0
  for (const promo of promotions ?? []) {
    discounts += promo.amount
    if (total !== undefined && discounts > total - paid) return false
    const contributors = [
      promo.wechatpay_contribute,
      promo.merchant_contribute,
      promo.other_contribute,
    ].filter((x) => x !== undefined && x > 0)
    if (contributors.length > 1 || (contributors[0] ?? 0) > promo.amount) return false
    if (
      (promo.goods_detail ?? []).reduce((n, item) => n + (item.discount_amount ?? 0), 0) >
      promo.amount
    )
      return false
  }
  return true
}
