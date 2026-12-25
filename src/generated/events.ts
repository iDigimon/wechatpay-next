// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { Notification } from '../callbacks/envelope.js'
export const events = [
  {
    role: 'merchant',
    scenario: 'payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PaidTransaction',
    state: 'trade_state',
    value: 'SUCCESS',
    title: '支付成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791861',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'SUCCESS',
    title: '退款成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'ABNORMAL',
    title: '退款异常',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'merchant',
    scenario: 'refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'RefundNotificationData',
    state: 'refund_status',
    value: 'CLOSED',
    title: '退款关闭',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/merchant/4012791865',
  },
  {
    role: 'partner',
    scenario: 'partner_payment',
    event: 'TRANSACTION.SUCCESS',
    original: 'transaction',
    model: 'PartnerPaidTransaction',
    state: 'trade_state',
    value: 'SUCCESS',
    title: '支付成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085146',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.SUCCESS',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'SUCCESS',
    title: '退款成功',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.ABNORMAL',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'ABNORMAL',
    title: '退款异常',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
  {
    role: 'partner',
    scenario: 'partner_refund',
    event: 'REFUND.CLOSED',
    original: 'refund',
    model: 'PartnerRefundNotificationData',
    state: 'refund_status',
    value: 'CLOSED',
    title: '退款关闭',
    evidence: 'official',
    checked: '2026-12-25',
    url: 'https://pay.wechatpay.cn/doc/v3/partner/4012085298',
  },
] as const
export interface EventMap {
  payment: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PaidTransaction & { trade_state: 'SUCCESS' }
  >
  refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.RefundNotificationData & { refund_status: 'SUCCESS' }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.RefundNotificationData & { refund_status: 'ABNORMAL' }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.RefundNotificationData & { refund_status: 'CLOSED' }
      >
  partner_payment: Notification<
    'TRANSACTION.SUCCESS',
    'transaction',
    Types.PartnerPaidTransaction & { trade_state: 'SUCCESS' }
  >
  partner_refund:
    | Notification<
        'REFUND.SUCCESS',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'SUCCESS' }
      >
    | Notification<
        'REFUND.ABNORMAL',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'ABNORMAL' }
      >
    | Notification<
        'REFUND.CLOSED',
        'refund',
        Types.PartnerRefundNotificationData & { refund_status: 'CLOSED' }
      >
}
