import type {
  EventMap,
  NotificationRequest,
  Notifications,
  Scenario,
} from 'wechatpay-next/callbacks'
import type {
  V2Certificate,
  V2ClientOptions,
  V2Credentials,
  V2NotificationRequest,
  V2Notifications,
  V2Transport,
} from 'wechatpay-next/v2'

declare const receiver: Notifications
declare const rawBody: Uint8Array
const raw = { headers: {}, rawBody }
const direct: NotificationRequest = { ...raw, scenario: 'payment' }
const partner: NotificationRequest = { ...raw, scenario: 'partner_payment', subMchId: '123' }
const payment: Promise<EventMap['payment']> = receiver.parse(direct)
const partnerPayment: Promise<EventMap['partner_payment']> = receiver.parse(partner)
function parse<S extends Scenario>(request: NotificationRequest<S>): Promise<EventMap[S]> {
  return receiver.parse(request)
}
declare const request: NotificationRequest
const event: Promise<EventMap[Scenario]> = parse(request)
// @ts-expect-error 先标注为通用请求时，直连通知仍然不能指定子商户。
const invalid: NotificationRequest = { ...raw, scenario: 'payment', subMchId: '123' }
// @ts-expect-error 显式选择多个场景也不能把子商户字段用于直连通知。
receiver.parse<Scenario>({ ...raw, scenario: 'refund', subMchId: '123' })
void [payment, partnerPayment, event, invalid]

declare const legacy: V2Notifications
const refund = { scenario: 'refund', rawBody } as const
legacy.parse(refund)
legacy.parse({ ...refund, subMchId: '123' })
legacy.parse({ ...refund, subMchId: '123', subAppId: 'wxChild' })
// @ts-expect-error 子应用通知需要指定预期子商户号。
const missing: V2NotificationRequest = { ...refund, subAppId: 'wxChild' }
// @ts-expect-error 内联对象应用相同的子商户规则。
legacy.parse({ ...refund, subAppId: 'wxChild' })

declare const credentials: V2Credentials
declare const certificate: V2Certificate
declare const certificateTransport: V2Transport
const options: V2ClientOptions[] = [
  credentials,
  { ...credentials, certificate },
  { ...credentials, certificateTransport },
]
// @ts-expect-error 商户证书和证书专用传输互斥。
const conflict: V2ClientOptions = { ...credentials, certificate, certificateTransport }
void [missing, options, conflict]
