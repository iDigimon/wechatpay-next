import {
  productCouponReceiveLaunch,
  productCouponUseLaunch,
  type ProductCouponUseLaunch,
  type ProductCouponReceiveLaunch,
  type ProductCouponUseLaunchParams,
  type PartnerClient,
} from 'wechatpay-next'
declare const client: PartnerClient
const { users, userBundles } = client.marketing.productCoupons
const common = {
  brand_id: '1004',
  openid: 'user',
  appid: 'wxA',
  product_coupon_id: '12',
  send_request_no: 'issue201',
}
users
  .preSendCoupon({ ...common, stock_id: '1' })
  .then((token) => productCouponReceiveLaunch(token) satisfies ProductCouponReceiveLaunch)
userBundles
  .preSendCouponBundle({ ...common, stock_bundle_id: '2' })
  .then((token) => productCouponReceiveLaunch(token) satisfies ProductCouponReceiveLaunch)
const receive = productCouponReceiveLaunch({ token: 't' })
receive.businessType satisfies 'wxpayCouponUse'
receive.extraData.action satisfies 'receiveCoupon'
const params = {
  couponCode: 'Code',
  stockId: '123',
  authState: 'verified',
} as const satisfies ProductCouponUseLaunchParams
productCouponUseLaunch(params) satisfies ProductCouponUseLaunch
productCouponUseLaunch({ ...params, authState: 'invalidCredentials' })
productCouponUseLaunch({ ...params, authState: 'unauthenticated' })
// @ts-expect-error 预发券 token 必填
productCouponReceiveLaunch({ appid: 'wxA' })
// @ts-expect-error 登录状态不是布尔值
productCouponUseLaunch({ ...params, authState: true })
// @ts-expect-error 领券参数不可用于核销组件
productCouponUseLaunch(receive.extraData)
// @ts-expect-error 核销组件不可漏传批次号
productCouponUseLaunch({ couponCode: 'Code', authState: 'verified' })
