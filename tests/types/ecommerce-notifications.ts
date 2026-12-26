import type {
  EventMap,
  Notifications,
  PartnerEcommercePaidTransaction,
  PartnerEcommercePaidCombineTransaction,
  PartnerEcommercePaidCombineOrder,
  PartnerEcommerceProfitSharingNotificationData,
  PartnerEcommerceRefundNotificationData,
} from 'wechatpay-next/callbacks'
import type { ExampleOrders } from '../../examples/notifications.js'
import type { ExampleCombineOrder } from '../../examples/combine.js'
import type { ExampleSharingLedger } from '../../examples/sharing-notifications.js'
import { ecommerceNotificationHandler } from '../../examples/ecommerce-notifications.js'

declare const receiver: Notifications
declare const orders: ExampleOrders
declare const combine: ExampleCombineOrder
declare const ledger: ExampleSharingLedger
const sub = '1900000109'
const bound = receiver.forSubMerchant(sub)
const raw = { rawBody: new Uint8Array(), headers: {} }
const payment = await bound.parse({ scenario: 'partner_ecommerce_payment', ...raw })
const paid: PartnerEcommercePaidTransaction = payment.plaintext
paid.sp_appid satisfies string
paid.sub_mchid satisfies string
paid.trade_state satisfies 'SUCCESS'
const basket: PartnerEcommercePaidCombineTransaction = (
  await receiver.parse({
    scenario: 'partner_ecommerce_combine',
    ...raw,
  })
).plaintext
const item: PartnerEcommercePaidCombineOrder = basket.sub_orders[0]!
item.attach satisfies string
item.sub_mchid satisfies string
// @ts-expect-error 平台收付通支付通知的商品单必须保留附加数据
const invalid: PartnerEcommercePaidCombineOrder = { ...item, attach: undefined }
void invalid

const sharing: EventMap['partner_ecommerce_profitsharing'] = await bound.parse({
  scenario: 'partner_ecommerce_profitsharing',
  ...raw,
})
const credit: PartnerEcommerceProfitSharingNotificationData = sharing.plaintext
credit.receiver.type satisfies 'MERCHANT_ID'
credit.receiver.amount satisfies number
// @ts-expect-error 分账和支付的事件名相同，原始类型不同
const badEvent: typeof payment = sharing
void badEvent
const refund = await receiver.parse({ scenario: 'partner_ecommerce_refund', subMchId: sub, ...raw })
const refundData: PartnerEcommerceRefundNotificationData = refund.plaintext
refundData.refund_account satisfies
  'REFUND_SOURCE_PARTNER_ADVANCE' | 'REFUND_SOURCE_SUB_MERCHANT' | undefined
if (refund.event_type === 'REFUND.SUCCESS') {
  refund.plaintext.refund_status satisfies 'SUCCESS'
  refund.plaintext.success_time satisfies string
} else {
  refund.plaintext.refund_status satisfies 'ABNORMAL' | 'CLOSED'
  refund.plaintext.success_time satisfies undefined
}
// @ts-expect-error 绑定入口不允许改绑
bound.parse({ scenario: 'partner_ecommerce_refund', subMchId: sub, ...raw })
ecommerceNotificationHandler(receiver, 'partner_ecommerce_refund', orders, sub)
ecommerceNotificationHandler(receiver, 'partner_ecommerce_payment', orders, sub)
ecommerceNotificationHandler(receiver, 'partner_ecommerce_profitsharing', ledger, sub)
const receive = ecommerceNotificationHandler(receiver, 'partner_ecommerce_combine', combine)
await receive(raw)
// @ts-expect-error 路由固定后不得用请求字段覆盖场景
await receive({ ...raw, scenario: 'partner_ecommerce_payment' })
// @ts-expect-error 不能误接普通服务商通知
ecommerceNotificationHandler(receiver, 'partner_payment', orders)
// @ts-expect-error 不能把合单通知交给分账账本
ecommerceNotificationHandler(receiver, 'partner_ecommerce_combine', ledger)
