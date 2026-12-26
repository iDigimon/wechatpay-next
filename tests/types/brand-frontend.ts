import {
  brandMemberLaunch,
  brandMemberAttach,
  type WeChatPay,
  type PartnerClient,
  type BrandMemberLaunch,
  type APIPromise,
} from 'wechatpay-next'
declare const partner: PartnerClient
declare const direct: WeChatPay
const pre = partner.brand.partner.cardMember.preAuthTokens.create({
  brand_id: 'B',
  card_id: 'C',
  openid: 'o1',
})
pre.then((authorization) => brandMemberLaunch(authorization) satisfies BrandMemberLaunch)
brandMemberAttach({ cell: '1_400', card_id: 'card', attach: 'old' }) satisfies string
const key = { code: 'id', card_id: 'card', out_request_no: 'R' }
partner.marketing.memberCardOpen.cards.codes.rights({
  ...key,
  add_bonus_value: -4,
}) satisfies APIPromise<void>
direct.marketing.memberCardOpen.cards.codes.rights({ ...key, bonus_value: 90 })
// @ts-expect-error 预授权需要过期时间
brandMemberLaunch({ token: 'k' })
// @ts-expect-error 不能缺少卡模板
brandMemberAttach({ cell: '0' })
// @ts-expect-error 微信会员卡接口不接受名片会员字段
partner.marketing.memberCardOpen.cards.codes.rights({ ...key, brand_id: 'b', bonus_value: 0 })
// @ts-expect-error 必须有权益变更
direct.marketing.memberCardOpen.cards.codes.rights(key)
// @ts-expect-error 咨询人员的头像必填
partner.marketing.memberCardOpen.cards.codes.rights({ ...key, guide: { staff_name: '顾问' } })
