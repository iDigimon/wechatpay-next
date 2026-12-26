import type {
  EventMap,
  Scenario,
  Notifications,
  BusinessCircleReply,
  NotificationReply,
  MarketingFavorUseData,
  PartnerMarketingFavorUseData,
  MarketingUseConsumption,
  MarketingCirclePaymentData,
  MarketingCircleRefundData,
  MarketingCircleAuthorizationData,
  PartnerMarketingCirclePaymentData,
  PartnerMarketingCircleRefundData,
  PartnerMarketingCircleAuthorizationData,
} from 'wechatpay-next/callbacks'
import type { MarketingUseGoods } from 'wechatpay-next'
import { receiveBusinessCircle, receiveFavorUse } from '../../examples/marketing-notifications.js'

declare const receiver: Notifications
const subMchId = '1900000109'
const bound = receiver.forSubMerchant(subMchId)
const request = { headers: {}, rawBody: new Uint8Array() }
const favor = await receiver.parse({ scenario: 'favor_use', ...request })
favor.event_type satisfies 'COUPON.USE'
favor.resource.original_type satisfies 'coupon'
const coupon: MarketingFavorUseData = favor.plaintext
coupon.status satisfies 'SENDED' | 'USED' | 'EXPIRED'
const info: MarketingUseConsumption | undefined = coupon.consume_information
const item: MarketingUseGoods | undefined = info?.goods_detail?.[0]
item?.discount_amount satisfies number | undefined
const delegated: PartnerMarketingFavorUseData = (
  await receiver.parse({ scenario: 'partner_favor_use', ...request })
).plaintext
delegated.status satisfies typeof coupon.status | 'RECOVER'
// @ts-expect-error 直连券状态不含 RECOVER
const invalid: typeof coupon.status = 'RECOVER'
void invalid
// @ts-expect-error 代金券核销不绑定收款商户号
await bound.parse({ scenario: 'partner_favor_use', ...request })
// @ts-expect-error 核销按批次创建方身份核对
await receiver.parse({ scenario: 'partner_favor_use', subMchId, ...request })

const auth = await receiver.parse({ scenario: 'business_circle_authorization', ...request })
const registered: MarketingCircleAuthorizationData = auth.plaintext
registered.auth_type satisfies 'REGISTERED_MODE' | 'REGISTERED_AND_AUTHORIZATION_MODE'
const activated: PartnerMarketingCircleAuthorizationData = (
  await bound.parse({ scenario: 'partner_business_circle_authorization', ...request })
).plaintext
activated.code satisfies string
const pay = await receiver.parse({ scenario: 'business_circle_payment', ...request })
const paid: MarketingCirclePaymentData = pay.plaintext
pay.resource.original_type satisfies 'discount_card'
paid.amount satisfies number
const member: PartnerMarketingCirclePaymentData = (
  await receiver.parse({ scenario: 'partner_business_circle_payment', subMchId, ...request })
).plaintext
member.commit_tag satisfies string | undefined
const refunded: EventMap['business_circle_refund'] = await receiver.parse({
  scenario: 'business_circle_refund',
  ...request,
})
const refund: MarketingCircleRefundData = refunded.plaintext
refunded.resource.original_type satisfies 'discount_card' | 'mall_refund'
refund.pay_amount satisfies number
const reversal: PartnerMarketingCircleRefundData = (
  await bound.parse({ scenario: 'partner_business_circle_refund', ...request })
).plaintext
reversal.refund_amount satisfies number
// @ts-expect-error 支付事件不能冒充退款通知
const wrong: typeof refunded = pay
void wrong
// @ts-expect-error 已绑定商圈的入口不接收直连通知
await bound.parse({ scenario: 'business_circle_refund', ...request })
// @ts-expect-error 已绑定商圈时不能传另一商户号
await bound.parse({ scenario: 'partner_business_circle_payment', subMchId, ...request })
const circle: BusinessCircleReply = bound.acknowledgeBusinessCircle()
circle.status satisfies 200
circle.body satisfies string
// @ts-expect-error 普通通知 204 无正文，商圈要求 JSON 应答
const mismatch: NotificationReply = circle
void mismatch

const put = async () => 'created' as const
await receiveBusinessCircle(
  receiver,
  { scenario: 'partner_business_circle_payment', subMchId },
  request,
  put,
)
await receiveFavorUse(receiver, 'favor_use', request, put)
// @ts-expect-error 示例要求服务商代管商圈时提供可信商圈号
await receiveBusinessCircle(receiver, { scenario: 'partner_business_circle_payment' }, request, put)
await receiveBusinessCircle(
  receiver,
  // @ts-expect-error 直连商圈不能指定子商户
  { scenario: 'business_circle_payment', subMchId },
  request,
  put,
)
// @ts-expect-error 不能把商圈通知交给核销入口
await receiveFavorUse(receiver, 'business_circle_refund', request, put)

// 可信配置在运行时选择场景时，保留整个通知联合类型。
declare const configured: Scenario
receiver.parse({ ...request, scenario: configured }) satisfies Promise<EventMap[Scenario]>
// @ts-expect-error 未确定为服务商可绑定场景时不能指定子商户号
receiver.parse({ ...request, scenario: configured, subMchId })
