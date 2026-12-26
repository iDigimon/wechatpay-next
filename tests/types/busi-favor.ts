import type {
  BusiFavorAvailability,
  WeChatPay,
  PartnerClient,
  BusiFavorStockCreateParams,
  BusiFavorCoupon,
  BusiFavorCouponPage,
  APIPromise,
} from 'wechatpay-next'
declare const client: WeChatPay
declare const partner: PartnerClient
const { stocks } = client.marketing.busiFavor
const { coupons } = client.marketing.busiFavor.users
const user = { openid: 'openA', appid: 'wxA' }
const coupon_available_time = {
  available_begin_time: '2027-01-01T00:00:00Z',
  available_end_time: '2027-02-01T00:00:00Z',
}
const stock = {
  stock_name: '春茶',
  goods_name: '茶饮',
  stock_type: 'NORMAL',
  coupon_code_mode: 'WECHATPAY_MODE',
  coupon_use_rule: {
    coupon_available_time,
    use_method: 'OFF_LINE',
    fixed_normal_coupon: { discount_amount: 100 },
  },
  stock_send_rule: { max_coupons_per_user: 1 },
  out_request_no: '19000000012026122301',
} satisfies BusiFavorStockCreateParams
stocks.create(stock)
partner.marketing.busiFavor.stocks.create({ ...stock, belong_merchant: '1900000109' })
coupons.appids.get({ ...user, coupon_code: 'code' }) satisfies APIPromise<BusiFavorCoupon>
partner.marketing.busiFavor.users.coupons.list({
  ...user,
  creator_merchant: '123',
}) satisfies APIPromise<BusiFavorCouponPage>
// @ts-expect-error 直连自动注入批次归属
stocks.create({ ...stock, belong_merchant: '123' })
// @ts-expect-error 合作伙伴必须指定归属
partner.marketing.busiFavor.stocks.create(stock)
// @ts-expect-error 折扣券不能填固定面额规则
stocks.create({ ...stock, stock_type: 'DISCOUNT' })
stocks.create({
  ...stock,
  // @ts-expect-error 小程序核销须提供 appid 与路径
  coupon_use_rule: { ...stock.coupon_use_rule, use_method: 'MINI_PROGRAMS' },
})
// @ts-expect-error 查询需说明调用方的商户角色
coupons.list(user)
// @ts-expect-error 商家券以券码查询
coupons.appids.get({ ...user, coupon_id: '001' })
// @ts-expect-error 商家券由前端调起
coupons.send(user)

// @ts-expect-error 等待天数不能独立填写
const missingDays: BusiFavorAvailability = { ...coupon_available_time, wait_days_after_receive: 1 }
// @ts-expect-error 按秒有效期不得同时指定按天有效期
const mixed: BusiFavorAvailability = {
  ...coupon_available_time,
  available_day_after_receive: 1,
  available_second_after_receive: 3600,
}
void missingDays
void mixed
