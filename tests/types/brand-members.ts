import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  BrandMemberCard,
  BrandMemberCardCreateParams,
  BrandMemberCardUpdateParams,
  BrandMemberCardPage,
  BrandMemberUserCard,
  BrandMemberUserCardPage,
  BrandMemberPreAuthToken,
  BrandMemberDiscountActivityCreateParams,
  BrandMemberValidity,
  BrandMemberValidityInfo,
  BrandMemberExchangeConfirmParams,
  BrandMemberUserCardImportParams,
  BrandMemberUserCardUpdateParams,
} from 'wechatpay-next'
declare const partner: PartnerClient
declare const direct: WeChatPay
const {
  cards,
  userCards,
  preAuthTokens,
  userFeeds: feeds,
  userPoints: points,
  memberDiscountActivities: discountActivities,
} = partner.brand.partner.cardMember
const key = { brand_id: '1004', card_id: 'C01' }
const user = { ...key, openid: 'oU01' }
const holder = { ...user, user_card_code: 'MB01' }
const basic = {
  brand_id: key.brand_id,
  card_type: 'NORMAL',
  card_title: '茶社',
  appid: 'wxABC',
  out_request_no: 'R_01',
  member_information: { jump_appid: 'wxABC', jump_path: 'pages/home' },
} as const
const active = {
  ...basic,
  benefits: '茶点折扣',
  notify_url: 'https://example.org/join',
  legal_agreement: '入会条款',
} as const
const permanent = { type: 'PERMANENT' } as const
const term = { type: 'FIX_TERM', available_day_after_receive: 30 } as const
const fixed = {
  type: 'FIX_TIME_RANGE',
  available_begin_time: '2027-01-01T00:00:00Z',
  available_end_time: '2028-01-01T00:00:00Z',
} as const
cards.create(active) satisfies APIPromise<BrandMemberCard>
cards.create({
  ...basic,
  support_user_active_join: false,
  code_type: 'JUMP_MINI_PROGRAM',
  code_jump_information: basic.member_information,
  need_display_level: true,
  init_level: '普通',
  valid_date_information: fixed,
})
cards.get(key) satisfies APIPromise<BrandMemberCard>
cards.list({
  brand_id: key.brand_id,
  offset: 0,
  limit: 20,
  state: 'CARD_EFFECTIVE',
}) satisfies APIPromise<BrandMemberCardPage>
cards.update({ ...key, valid_date_information: permanent })
cards.invalidate(key)
preAuthTokens.create(user) satisfies APIPromise<BrandMemberPreAuthToken>
userCards.importByOpenid({
  ...holder,
  pickup_time: fixed.available_begin_time,
  valid_date_information: term,
}) satisfies APIPromise<BrandMemberUserCard>
userCards.get(holder) satisfies APIPromise<BrandMemberUserCard>
userCards.list({
  brand_id: key.brand_id,
  openid: user.openid,
  offset: 0,
  limit: 10,
}) satisfies APIPromise<BrandMemberUserCardPage>
userCards.update({
  ...holder,
  phone_number: '13800000001',
  user_information: { common_field_list: [{ name: 'USER_FORM_FLAG_NAME', value: '茶友' }] },
})
userCards.confirm({ ...holder, user_card_confirm_state: 'CREATE_CARD_SUCCESS' })
userCards.confirm({ ...holder, user_card_confirm_state: 'CREATE_CARD_ALREADY_EXISTS' })
userCards.confirm({ ...holder, user_card_confirm_state: 'CREATE_CARD_FAIL' })
userCards.invalidate({ ...holder, invalid_reason: '撤销会员' })
points.sync({ ...holder, out_request_no: 'R02', point_balance: 0 })
const exchange = { ...holder, record_id: 'EX', exchange_coupon_template_id: 'ET' }
points.exchangeCoupon.confirm({
  ...exchange,
  result: 'POINT_EXCHANGE_COUPON_REJECT',
  reject_reason: '不足',
})
points.exchangeCoupon
  .confirm({ ...exchange, result: 'POINT_EXCHANGE_COUPON_ALLOW' })
  .then((receipt) => {
    if (receipt.state === 'POINT_EXCHANGE_COUPON_SUCCESS') receipt.coupon_code satisfies string
  })
feeds.create({ ...holder, out_request_no: 'F01', cell: '15_1200_1' })
const activity = {
  ...key,
  out_request_no: 'Ac01',
  name: '会员日',
  begin_time: fixed.available_begin_time,
  end_time: fixed.available_end_time,
  quota: 3,
  scene: 'UNLIMITED',
} as const
const stock = { stock_id: 'S01', product_coupon_id: 'P01' }
const gift = {
  ...activity,
  scene: 'MERCHANT_OWNED',
  activity_type: 'MEMBER_GIFT',
  gift_coupon_type: 'PRODUCT_COUPON',
  activity_gift_rule: 'MEMBER_ONLY',
  member_gift_rule: {
    stock_list: [stock, { ...stock, stock_id: 'S02' }],
    image: 'https://example.org/bg.png',
    promotion_name: '会员有礼',
  },
} satisfies BrandMemberDiscountActivityCreateParams
discountActivities.create(gift)
discountActivities.create({
  ...activity,
  activity_type: 'SINGLE_COUPON',
  gift_coupon_type: 'PRODUCT_COUPON',
  single_coupon_rule: stock,
})
discountActivities.create({
  ...activity,
  activity_type: 'SINGLE_COUPON',
  gift_coupon_type: 'BUSI_FAVOR',
  single_coupon_rule: { stock_id: 'B01' },
})
discountActivities.create({
  ...activity,
  activity_type: 'MULTI_COUPON',
  gift_coupon_type: 'PRODUCT_COUPON',
  multi_coupon_rule: { product_coupon_id: 'P01', stock_bundle_id: 'SB01' },
})
discountActivities.create({
  ...activity,
  activity_type: 'MULTI_COUPON',
  gift_coupon_type: 'BUSI_FAVOR',
  multi_coupon_rule: { stock_id: 'B01' },
})
const extraTime: BrandMemberValidityInfo = { type: 'PERMANENT', available_day_after_receive: 30 }
void extraTime
// @ts-expect-error 会员卡仅开放给普通服务商
void direct.brand.partner.cardMember
// @ts-expect-error 默认支持主动入会时须给出权益、协议和回调地址
cards.create(basic)
// @ts-expect-error 模板创建暂不支持储值卡
cards.create({ ...active, card_type: 'BALANCE' })
// @ts-expect-error 开启等级展示须提供初始等级
const noLevel: BrandMemberCardCreateParams = { ...active, need_display_level: true }
// @ts-expect-error 关闭等级展示不可再填写初始等级
const unusedLevel: BrandMemberCardCreateParams = {
  ...active,
  need_display_level: false,
  init_level: '普通',
}
// @ts-expect-error 跳转到小程序需要同时提供跳转信息
const noJump: BrandMemberCardCreateParams = { ...active, code_type: 'JUMP_MINI_PROGRAM' }
// @ts-expect-error 永久有效时禁止传入天数
const badPeriod: BrandMemberValidity = { ...permanent, available_day_after_receive: 1 }
// @ts-expect-error 固定日期必须给出起止时间
const noDate: BrandMemberValidity = { type: 'FIX_TIME_RANGE' }
// @ts-expect-error 相对有效期导入必须给领取时间
const noPickup: BrandMemberUserCardImportParams = { ...holder, valid_date_information: term }
// @ts-expect-error 空补丁无效
const emptyTemplate: BrandMemberCardUpdateParams = key
// @ts-expect-error 用户卡也必须提交变更字段
const emptyCard: BrandMemberUserCardUpdateParams = holder
// @ts-expect-error 确认拒绝兑券须提供原因
const noReason: BrandMemberExchangeConfirmParams = {
  ...exchange,
  result: 'POINT_EXCHANGE_COUPON_REJECT',
}
// @ts-expect-error 允许兑券时不传拒绝原因
const staleReason: BrandMemberExchangeConfirmParams = {
  ...exchange,
  result: 'POINT_EXCHANGE_COUPON_ALLOW',
  reject_reason: '失败',
}
// @ts-expect-error 会员有礼仅支持私域
const wrongScene: BrandMemberDiscountActivityCreateParams = { ...gift, scene: 'UNLIMITED' }
const wrongBundle: BrandMemberDiscountActivityCreateParams = {
  ...activity,
  activity_type: 'MULTI_COUPON',
  gift_coupon_type: 'PRODUCT_COUPON',
  // @ts-expect-error 多次优惠商品券使用批次组
  multi_coupon_rule: stock,
}
// @ts-expect-error 不可混用不同玩法
const mixed: BrandMemberDiscountActivityCreateParams = { ...gift, single_coupon_rule: stock }
// @ts-expect-error 不可指定其他服务商身份
cards.get({ ...key, sp_mchid: '12' })
// @ts-expect-error 查询用户卡要求完整的会员卡号
userCards.get(user)
void [
  noLevel,
  unusedLevel,
  noJump,
  badPeriod,
  noDate,
  noPickup,
  emptyTemplate,
  emptyCard,
  noReason,
  staleReason,
  wrongScene,
  wrongBundle,
  mixed,
]
