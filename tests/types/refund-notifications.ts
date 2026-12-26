import type { EventMap } from 'wechatpay-next/callbacks'

declare const ordinary: EventMap['refund']
declare const delegated: EventMap['partner_refund']
for (const event of [ordinary, delegated]) {
  if (event.event_type === 'REFUND.SUCCESS') {
    event.plaintext.refund_status satisfies 'SUCCESS'
    event.plaintext.success_time satisfies string
    // @ts-expect-error 成功退款会携带退款成功时间
    event.plaintext.success_time satisfies undefined
  } else {
    event.plaintext.refund_status satisfies 'ABNORMAL' | 'CLOSED'
    event.plaintext.success_time satisfies undefined
    // @ts-expect-error 异常或关闭并不意味着到账
    event.plaintext.success_time satisfies string
  }
}
