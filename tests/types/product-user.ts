import type {
  APIPromise,
  PartnerClient,
  ProductUserBundle,
  ProductUserBundleItem,
  ProductUserConfirmed,
  ProductUserCoupon,
  ProductUserPage,
  ProductUserPreSendToken,
  ProductUserReturned,
  ProductUserUsage,
  WeChatPay,
} from 'wechatpay-next'

declare const client: PartnerClient
declare const direct: WeChatPay
const { users } = client.marketing.partner.productCoupon
const { couponBundles: userBundles } = users
const owner = { brand_id: '113', appid: 'wxA', openid: 'user' }
const product = { ...owner, product_coupon_id: '100000013' }
const single = { ...product, stock_id: '2001' }
const holder = { ...single, coupon_code: 'AAA' }
const multiple = { ...product, stock_bundle_id: '301' }
const send_request_no = 'issue_2026'
const out_request_no = 'verify_2026'
const use = { ...holder, out_request_no, use_time: '2026-12-28T00:00:00Z' }
const order = { transaction_id: 'TX23' }
const service = { order_id: '10002' }
users.coupons.send({ ...single, send_request_no }) satisfies APIPromise<ProductUserCoupon>
users.coupons.send({
  ...holder,
  send_request_no,
  coupon_tag_info: { coupon_tag_list: ['MEMBER_ACTIVITY'] },
})
users.preSendCoupon({ ...holder, send_request_no }) satisfies APIPromise<ProductUserPreSendToken>
users.coupons.confirm({ ...holder, out_request_no }) satisfies APIPromise<ProductUserConfirmed>
users.coupons.use({ ...use, associated_order_info: order, saved_amount: 0 })
users.coupons.use({ ...use, associated_order_info: { ...order, out_trade_no: 'T1', mchid: '1' } })
users.coupons.use({
  ...use,
  associated_order_info: { out_trade_no: 'T1', mchid: '1', sub_mchid: '2' },
})
users.coupons.use({ ...use, associated_pay_score_order_info: service })
users.coupons.use({
  ...use,
  associated_pay_score_order_info: { ...service, out_order_no: 'S1', mchid: '2' },
})
users.coupons.use({
  ...use,
  associated_pay_score_order_info: { out_order_no: 'S1', mchid: '2', sub_mchid: '3' },
})
users.coupons.list({
  ...owner,
  coupon_state: 'EFFECTIVE',
  user_coupon_bundle_id: '1',
  page_size: 1,
}) satisfies APIPromise<ProductUserPage>
users.coupons.get(holder).then((coupon) => {
  coupon.single_usage_detail satisfies ProductUserUsage | undefined
  coupon.progressive_bundle_usage_detail satisfies ProductUserUsage | undefined
  if (coupon.user_product_coupon_bundle_info) {
    coupon.product_coupon.usage_mode satisfies 'PROGRESSIVE_BUNDLE'
    coupon.stock.stock_bundle_info.stock_bundle_id satisfies string
    coupon.stock.coupon_code_mode satisfies 'UPLOAD' | 'WECHATPAY'
    coupon.progressive_bundle_usage_detail satisfies ProductUserUsage
  } else {
    coupon.product_coupon.usage_mode satisfies 'SINGLE'
    coupon.stock.single_usage_rule.coupon_available_period.available_begin_time satisfies string
    coupon.single_usage_detail satisfies ProductUserUsage
  }
})
users.coupons.deactivate({ ...holder, out_request_no, deactivate_reason: '活动结束' })
users.coupons.return({ ...holder, out_request_no }) satisfies APIPromise<ProductUserReturned>
userBundles.send({ ...multiple, send_request_no }).then((group) => {
  group.user_product_coupon_list satisfies ProductUserBundleItem[]
  group.user_product_coupon_list[0]!.user_product_coupon_bundle_info.total_count satisfies number
  group.user_product_coupon_list[0]!.product_coupon.usage_mode satisfies 'PROGRESSIVE_BUNDLE'
})
users.preSendCouponBundle({
  ...multiple,
  send_request_no,
}) satisfies APIPromise<ProductUserPreSendToken>
userBundles.deactivate({
  ...multiple,
  user_coupon_bundle_id: '1',
  out_request_no,
  deactivate_reason: '活动结束',
}) satisfies APIPromise<ProductUserBundle>
// @ts-expect-error 普通商户没有服务商商品券接口
void direct.marketing.partner.productCoupon
// @ts-expect-error 发单券必须有批次 ID
users.coupons.send({ ...multiple, send_request_no })
// @ts-expect-error 券组不接受分配券码
userBundles.send({ ...multiple, send_request_no, coupon_code: 'AAA' })
// @ts-expect-error 发券标签不属于预发券请求
users.preSendCoupon({ ...single, send_request_no, coupon_tag_info: {} })
// @ts-expect-error 券组预发必须提供批次组 ID
users.preSendCouponBundle({ ...single, send_request_no })
// @ts-expect-error 确认发券必须逐张指定券码
users.coupons.confirm({ ...single, out_request_no })
// @ts-expect-error 支付单与支付分服务单必须二选一
users.coupons.use(use)
// @ts-expect-error 支付单和支付分服务单不能并传
users.coupons.use({
  ...use,
  associated_order_info: order,
  associated_pay_score_order_info: service,
})
// @ts-expect-error 支付单中至少一种单号
users.coupons.use({ ...use, associated_order_info: { mchid: '1' } })
// @ts-expect-error 支付分服务单中至少一种单号
users.coupons.use({ ...use, associated_pay_score_order_info: {} })
// @ts-expect-error 商户单号必须配套传入商户号
users.coupons.use({ ...use, associated_order_info: { ...order, out_trade_no: 'T1' } })
// @ts-expect-error 服务商下单不能只传子商户号
users.coupons.use({ ...use, associated_order_info: { ...order, sub_mchid: '1' } })
// @ts-expect-error 商户服务单号必须配套传入商户号
users.coupons.use({ ...use, associated_pay_score_order_info: { out_order_no: 'S1' } })
// @ts-expect-error 退券需指定唯一退券请求单号
users.coupons.return(holder)
// @ts-expect-error 失效券组需指定用户持有的券组号
userBundles.deactivate({ ...multiple, out_request_no, deactivate_reason: '活动结束' })
// @ts-expect-error 失效单张券需给出原因
users.coupons.deactivate({ ...holder, out_request_no })
// @ts-expect-error 查询详情时用户的应用必传
users.coupons.get({
  brand_id: '1',
  openid: 'u',
  coupon_code: '1',
  product_coupon_id: '1',
  stock_id: '1',
})
// @ts-expect-error 不支持按批次状态查询用户券
users.coupons.list({ ...owner, coupon_state: 'SENDING' })
