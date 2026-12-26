import type {
  APIPromise,
  FavorStockCreateParams,
  FavorCouponSendParams,
  FavorStock,
  FavorCoupon,
  FavorPatternInfo,
  PartnerClient,
  WeChatPay,
  MarketingFavorResource,
  PartnerMarketingFavorResource,
} from 'wechatpay-next'
import { grantFavorCoupon } from '../../examples/favor.js'

declare const client: WeChatPay
declare const partner: PartnerClient
const direct = client.marketing.favor satisfies MarketingFavorResource
const delegated = partner.marketing.favor satisfies PartnerMarketingFavorResource
const scope = { stock_id: '90001', stock_creator_mchid: '1900000001' }
const openid = 'openid1'
const create = {
  stock_name: '春季满减',
  stock_type: 'NORMAL',
  no_cash: false,
  available_begin_time: '2027-01-01T00:00:00+08:00',
  available_end_time: '2027-01-30T00:00:00+08:00',
  stock_use_rule: {
    max_amount: 5000,
    max_coupons: 10,
    max_coupons_per_user: 2,
    natural_person_limit: true,
    prevent_api_abuse: true,
  },
  coupon_use_rule: {
    fixed_normal_coupon: { coupon_amount: 500, transaction_minimum: 1000 },
    trade_type: ['APPPAY', 'MICROAPP'],
    available_merchants: [scope.stock_creator_mchid],
  },
  pattern_info: {
    description: '满十减五',
    jump_target: 'MINI_PROGRAM',
    mini_program_appid: 'wx0001',
    mini_program_path: 'pages/home',
  },
  out_request_no: '19000000012026123001',
} satisfies FavorStockCreateParams
const send = {
  ...scope,
  openid,
  out_request_no: '19000000012026123002',
} satisfies FavorCouponSendParams
const notify_url = 'https://example.org/favor/callback'
for (const { couponStocks, stocks, users, callbacks } of [direct, delegated]) {
  const { coupons } = users
  couponStocks(create).then((row) => row.stock_id satisfies string)
  stocks.start(scope).then((row) => row.start_time satisfies string)
  stocks.pause(scope).then((row) => row.pause_time satisfies string)
  stocks.restart(scope).then((row) => row.restart_time satisfies string)
  stocks
    .list({ offset: 0, limit: 10, stock_creator_mchid: '12', status: 'stoped' })
    .then((page) => page.data satisfies FavorStock[] | undefined)
  stocks.get(scope) satisfies APIPromise<FavorStock>
  stocks
    .merchants({ ...scope, offset: 0, limit: 10 })
    .then((page) => page.total_count satisfies number)
  stocks
    .items({ ...scope, offset: 0, limit: 100 })
    .then((page) => page.data satisfies string[] | undefined)
  coupons
    .list({ openid, creator_mchid: '12', status: 'USED' })
    .then((page) => page.data satisfies FavorCoupon[] | undefined)
  coupons.list({ openid, available_mchid: '12', business_type: 'MULTIUSE' })
  coupons.send(send).then((row) => row.coupon_id satisfies string)
  coupons.get({ openid, coupon_id: '90001' }) satisfies APIPromise<FavorCoupon>
  callbacks.get({}).then((row) => row.mchid satisfies string)
  callbacks
    .set({ notify_url, appid: '', switch: true })
    .then((row) => row.appid satisfies string | undefined)
  // @ts-expect-error 创建方商户号从配置注入
  couponStocks({ ...create, belong_merchant: '123' })
  // @ts-expect-error 只能创建固定面额满减批次
  couponStocks({ ...create, stock_type: 'DISCOUNT_CUT' })
  // @ts-expect-error 固定面额规则必填
  couponStocks({ ...create, coupon_use_rule: { available_merchants: ['123'] } })
  // @ts-expect-error 不是用于创建批次的已开放字段
  couponStocks({ ...create, ext_info: '{}' })
  // @ts-expect-error 批次查询必须携带创建方商户号
  stocks.get({ stock_id: '1' })
  // @ts-expect-error 代金券不能使用商家券批次状态
  stocks.list({ offset: 0, limit: 10, stock_creator_mchid: '12', status: 'RUNNING' })
  // @ts-expect-error 两种商户筛选范围不可混用
  coupons.list({ openid, creator_mchid: '12', available_mchid: '123' })
  // @ts-expect-error 未选择商户筛选范围
  coupons.list({ openid })
  // @ts-expect-error 过期状态仅可在详情中返回
  coupons.list({ openid, creator_mchid: '12', status: 'EXPIRED' })
  // @ts-expect-error 常规发券不能指定面额
  coupons.send({ ...send, coupon_value: 500 })
  // @ts-expect-error appid 来自发放方的客户端配置
  coupons.send({ ...send, appid: 'wx0001' })
  // @ts-expect-error 不能以其他商户号查询回调地址
  callbacks.get({ mchid: '123' })
  // @ts-expect-error 暂不支持通过 API 关闭推送
  callbacks.set({ notify_url, switch: false })
}
// @ts-expect-error 小程序跳转需同时设置页面路径和 AppID
const missingPath: FavorPatternInfo = {
  description: '说明',
  jump_target: 'MINI_PROGRAM',
  mini_program_appid: 'wx0001',
}
// @ts-expect-error 付款码无小程序跳转参数
const extraPath: FavorPatternInfo = {
  description: '说明',
  jump_target: 'PAYMENT_CODE',
  mini_program_path: 'pages/home',
}
void [missingPath, extraPath]
grantFavorCoupon(partner, send, async () => true).then(
  (coupon) => coupon.coupon_id satisfies string,
)
