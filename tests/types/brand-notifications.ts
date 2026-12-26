import type {
  Notifications,
  NotificationReply,
  EventMap,
  PartnerBrandMemberCardNotificationData,
  PartnerBrandMemberExchangeNotificationData,
  PartnerBrandMemberPointsNotificationData,
  PartnerBrandProfitSharingNotificationData,
} from 'wechatpay-next/callbacks'
import type { BrandMemberNoticeValidity } from 'wechatpay-next'
import { receiveBrandMember, receiveBrandSharing } from '../../examples/brand-notifications.js'
declare const receiver: Notifications
const subMchId = '1900000109'
const bound = receiver.forSubMerchant(subMchId)
const delivery = { headers: {}, rawBody: new Uint8Array() }
const event = await receiver.parse({ scenario: 'partner_brand_member', ...delivery })
event satisfies EventMap['partner_brand_member']
switch (event.event_type) {
  case 'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE':
  case 'BRAND_MEMBER_CARD_SP.USER_CARD.DELETE': {
    event.resource.original_type satisfies 'user_card'
    const card: PartnerBrandMemberCardNotificationData = event.plaintext
    card.user_card_code satisfies string | undefined
    card.valid_date_information satisfies BrandMemberNoticeValidity
    card.user_information?.custom_field_list?.[0]?.user_chosen_values satisfies string[] | undefined
    // @ts-expect-error 商户自行分配卡码时可能无卡码
    card.user_card_code satisfies string
    break
  }
  case 'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON': {
    event.resource.original_type satisfies 'point_coupon'
    const record: PartnerBrandMemberExchangeNotificationData = event.plaintext
    record.deduct_points satisfies number | string
    record.record_id satisfies string
    // @ts-expect-error 超过安全整数时只保留十进制字符串
    record.deduct_points satisfies number
    break
  }
  case 'BRAND_MEMBER_CARD_SP.SYNC_USER_POINT': {
    event.resource.original_type satisfies 'sync_user_point'
    const points: PartnerBrandMemberPointsNotificationData = event.plaintext
    points.user_card_code satisfies string
    // @ts-expect-error 余额事件不能用作兑券事件
    points satisfies PartnerBrandMemberExchangeNotificationData
    break
  }
  default:
    event satisfies never
}
const movement = await bound.parse({ scenario: 'partner_brand_profitsharing', ...delivery })
movement.event_type satisfies 'TRANSACTION.SUCCESS'
movement.resource.original_type satisfies 'profitsharing'
const share: PartnerBrandProfitSharingNotificationData = movement.plaintext
share.receiver.type satisfies 'MERCHANT_ID'
share.receiver.amount satisfies number
// @ts-expect-error 会员与积分回调不包含子商户身份
await receiver.parse({ scenario: 'partner_brand_member', subMchId, ...delivery })
// @ts-expect-error 固定子商户入口不能用于会员通知
await bound.parse({ scenario: 'partner_brand_member', ...delivery })
// @ts-expect-error 出资方绑定后禁止再次传入
await bound.parse({ scenario: 'partner_brand_profitsharing', subMchId, ...delivery })
// @ts-expect-error 只有商户号接收方收到分账动账通知
share.receiver.type satisfies 'PERSONAL_OPENID'
const member: NotificationReply = await receiveBrandMember(
  receiver,
  { brand_id: '71', card_id: 'C1', appid: 'wxA', code_mode: 'MERCHANT_ALLOCATE' },
  delivery,
  async () => 'created',
)
const response: NotificationReply = await receiveBrandSharing(
  receiver,
  subMchId,
  { async commitOnce() {} },
  delivery,
)
void member
void response
