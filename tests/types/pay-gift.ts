import type {
  WeChatPay,
  PartnerClient,
  APIPromise,
  PayGiftBase,
  PayGiftRule,
  PayGiftCreateParams,
  PayGiftActivity,
  PayGiftCreated,
  PayGiftPage,
  PayGiftMerchantPage,
  PayGiftGoodsPage,
  PayGiftMerchantsAdded,
  PayGiftMerchantsRemoved,
  PayGiftTerminated,
} from 'wechatpay-next'
import { findPayGift, updatePayGiftMerchants } from '../../examples/pay-gift.js'

declare const direct: WeChatPay
declare const partner: PartnerClient
const activity_id = '10000123'
const base = {
  activity_name: '秋日回礼',
  activity_second_title: '满额有礼',
  merchant_logo_url: 'https://wx.example/logo.png',
  begin_time: '2025-10-03T09:00:00+08:00',
  end_time: '2025-11-01T23:59:59+08:00',
  out_request_no: '190000000120251001GIFT_001',
  delivery_purpose: 'OFF_LINE_PAY',
} satisfies PayGiftBase
const award = { stock_id: '1234001', original_image_url: 'https://wx.example/award.png' }
const card = { ...award, thumbnail_url: 'https://wx.example/thumbnail.png' }
const rule = {
  transaction_amount_minimum: 1000,
  send_content: 'SINGLE_COUPON',
  award_type: 'BUSIFAVOR',
  award_list: [award],
  merchant_option: 'MANUAL_INPUT_MERCHANT',
  merchant_id_list: ['1900000002'],
} satisfies PayGiftRule
const input = { activity_base_info: base, award_send_rule: rule } satisfies PayGiftCreateParams
const add = {
  activity_id,
  merchant_id_list: rule.merchant_id_list,
  add_request_no: 'GIFTADD2025100201',
}
const remove = {
  activity_id,
  merchant_id_list: rule.merchant_id_list,
  delete_request_no: 'GIFTDELETE2025100201',
}
const owner = { creator_merchant_id: '1900000001', belong_merchant_id: '1900000001' }
for (const client of [direct, partner]) {
  const gifts = client.marketing.payGiftActivity
  gifts.uniqueThresholdActivity(input) satisfies APIPromise<PayGiftCreated>
  gifts.uniqueThresholdActivity({
    activity_base_info: {
      ...base,
      delivery_purpose: 'JUMP_MINI_APP',
      mini_programs_appid: 'wxGift',
      mini_programs_path: 'pages/gift',
    },
    award_send_rule: {
      ...rule,
      send_content: 'GIFT_PACKAGE',
      award_list: [card, card, card, card, card],
    },
    advanced_setting: {
      delivery_user_category: 'DELIVERY_MEMBER_PERSON',
      merchant_member_appid: 'wxGift',
    },
  })
  gifts.activities.get({ activity_id }) satisfies APIPromise<PayGiftActivity>
  gifts.activities.list({
    offset: 0,
    limit: 100,
    award_type: 'BUSIFAVOR',
  }) satisfies APIPromise<PayGiftPage>
  gifts.activities.terminate({ activity_id }) satisfies APIPromise<PayGiftTerminated>
  const page = gifts.activities.goods.list({
    activity_id,
    offset: 0,
  }) satisfies APIPromise<PayGiftGoodsPage>
  page.then(({ data }) =>
    data?.map(
      ({ create_time, update_time }) => [create_time, update_time] satisfies [string, string],
    ),
  )
  // @ts-expect-error 指定商品的创建时间为必填字段
  const missingTime: NonNullable<PayGiftGoodsPage['data']>[number] = {
    goods_id: 'A',
    update_time: '2025-10-01T09:00:00Z',
  }
  void missingTime
  gifts.activities.merchants.list({ activity_id }) satisfies APIPromise<PayGiftMerchantPage>
  gifts.activities.merchants.add(add) satisfies APIPromise<PayGiftMerchantsAdded>
  gifts.activities.merchants.delete(remove) satisfies APIPromise<PayGiftMerchantsRemoved>
  findPayGift(client, owner, input)
  updatePayGiftMerchants(client, { activity_id, ...owner }, add, async () => true)
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 跳转小程序须有 AppID 和页面路径
    activity_base_info: {
      ...base,
      delivery_purpose: 'JUMP_MINI_APP',
      mini_programs_appid: 'wxGift',
    },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 会员投放缺少商家会员 AppID
    advanced_setting: { delivery_user_category: 'DELIVERY_MEMBER_PERSON' },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    advanced_setting: {
      delivery_user_category: 'DELIVERY_ALL_PERSON',
      // @ts-expect-error 全量投放不能传会员 AppID
      merchant_member_appid: 'wxGift',
    },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 商家券支付模式限制暂不开放
    advanced_setting: { payment_mode: { payment_scene_list: ['APP_SCENE'] } },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 商家券仅支持手动发券商户号
    award_send_rule: { ...rule, merchant_option: 'IN_SEVICE_COUPON_MERCHANT' },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 单张券只能填写一个奖品
    award_send_rule: { ...rule, award_list: [award, award] },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 礼包每个奖品均须缩略图
    award_send_rule: { ...rule, send_content: 'GIFT_PACKAGE', award_list: [card, card, award] },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    // @ts-expect-error 礼包至少三件
    award_send_rule: { ...rule, send_content: 'GIFT_PACKAGE', award_list: [card, card] },
  })
  gifts.uniqueThresholdActivity({
    ...input,
    award_send_rule: {
      ...rule,
      send_content: 'GIFT_PACKAGE',
      // @ts-expect-error 礼包最多五件
      award_list: [card, card, card, card, card, card],
    },
  })
  // @ts-expect-error 活动列表要求显式分页
  gifts.activities.list({ limit: 10 })
  // @ts-expect-error 无子商户请求字段
  gifts.activities.get({ activity_id, sub_mchid: '1900000002' })
  // @ts-expect-error 终止活动仅传活动号
  gifts.activities.terminate({ activity_id, terminate_time: base.end_time })
  // @ts-expect-error 不能用删除单号执行添加
  gifts.activities.merchants.add(remove)
  // @ts-expect-error 不能用添加单号执行删除
  gifts.activities.merchants.delete(add)
  // @ts-expect-error 指定商品须提供活动号
  gifts.activities.goods.list({ offset: 0, limit: 10 })
}
