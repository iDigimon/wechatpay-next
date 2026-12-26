import type { PayV2Client, V2Coupon } from 'wechatpay-next/v2'

type Claim = Pick<V2Coupon, 'stock_id' | 'out_request_no'>
type PaymentCoupon = Claim & { kind: 'payment'; create_coupon_merchant: string }
type MerchantCoupon = Claim &
  Pick<V2Coupon, 'customize_send_time'> &
  ({ kind: 'specified'; coupon_code: string } | { kind: 'automatic'; coupon_code?: never })

function merchantFields(claim: MerchantCoupon) {
  const { stock_id, out_request_no, customize_send_time } = claim
  const fields = {
    stock_id,
    out_request_no,
    ...(customize_send_time === undefined ? {} : { customize_send_time }),
  }
  return claim.kind === 'specified' ? { ...fields, coupon_code: claim.coupon_code } : fields
}

/**
 * 普通商户和普通服务商均使用发券方的 PayV2Client。只在服务端核验领券资格后签发。
 * 按用户和批次持久化唯一的 out_request_no，重试使用原凭证。批次模式取自本地配置。
 * 将返回的三个字段原样绑定到 send-coupon 插件（建议 latest）。
 * bindsendcoupon 的 errcode 为 OK 时仍需逐张检查 send_coupon_result 的 code。
 */
export function prepareCouponPlugin(
  client: PayV2Client,
  claims: readonly (PaymentCoupon | MerchantCoupon)[],
) {
  const coupons = claims.map((claim) => {
    if (claim.kind !== 'payment') return merchantFields(claim)
    const { stock_id, out_request_no, create_coupon_merchant } = claim
    return { stock_id, out_request_no, create_coupon_merchant }
  })
  return client.frontend.couponPlugin({ coupons })
}

/**
 * 在微信内、小程序外打开商家券领券页。OpenID 取自归属方或发券方已绑定的 AppID。
 * 不记录链接或二次编码。保留末尾的 #wechat_pay&wechat_redirect，用户返回后查询用户券确认结果。
 */
export function prepareCouponPage(client: PayV2Client, open_id: string, claim: MerchantCoupon) {
  return client.frontend.couponUrl({ ...merchantFields(claim), open_id })
}
