import {
  decryptPlatformCertificates,
  decryptSecurityEcho,
  type APIPromise,
  type PartnerClient,
  type PlatformCertificates,
  type Refund,
  type SecurityEcho,
  type WeChatPay,
} from 'wechatpay-next'
import type { Notifications, EventMap } from 'wechatpay-next/callbacks'
import type { X509Certificate } from 'node:crypto'

declare const direct: WeChatPay
declare const partner: PartnerClient
declare const receiver: Notifications
declare const event: EventMap['partner_security']
const { echo } = partner.security
const check: APIPromise<SecurityEcho> = echo({
  echo_message: 'probe',
  encrypted_echo_message: 'example',
})
const { list } = direct.certificates
const response: APIPromise<PlatformCertificates> = list({}, { maxRetries: 1 })
const certs: Promise<X509Certificate[]> = response.then((data) =>
  decryptPlatformCertificates(data, 'key'),
)
const field: string | undefined = decryptSecurityEcho(event.plaintext, 'private-key')
const kind: 'SECURITY_ECHO.SUCCESS' = event.event_type
const base = { refund_id: '500', out_refund_no: 'R01' }
const user = {
  ...base,
  type: 'USER_BANK_CARD',
  bank_type: 'ICBC_DEBIT',
  bank_account: '1234',
  real_name: 'test',
} as const
const merchant = { ...base, type: 'MERCHANT_BANK_CARD' } as const
const { applyAbnormalRefund } = partner.refund.domestic.refunds
const refund: APIPromise<Refund> = applyAbnormalRefund({ ...user, sub_mchid: '1900000109' })
const other: APIPromise<Refund> = direct.refund.domestic.refunds.applyAbnormalRefund(merchant)
void [check, certs, field, kind, refund, other]
// @ts-expect-error 测试消息必填
direct.security.echo({ notify_url: 'https://example.test/notify' })
// @ts-expect-error 服务商回显与子商户无关
partner.security.echo({ echo_message: 'test', sub_mchid: '1900000109' })
// @ts-expect-error 请求不发送 APIv3 密钥
list({ apiV3Key: 'key' })
// @ts-expect-error 仅可把列表响应交给证书解密函数
decryptPlatformCertificates([{}], 'key')
// @ts-expect-error 用户银行卡退款需要卡号、姓名和银行
direct.refund.domestic.refunds.applyAbnormalRefund({ ...base, type: 'USER_BANK_CARD' })
// @ts-expect-error 商户银行卡退款不能发送用户信息
direct.refund.domestic.refunds.applyAbnormalRefund({ ...merchant, bank_account: '1234' })
// @ts-expect-error 不支持信用卡
direct.refund.domestic.refunds.applyAbnormalRefund({ ...user, bank_type: 'ICBC_CREDIT' })
// @ts-expect-error 服务商异常退款必须带子商户号
applyAbnormalRefund(user)
// @ts-expect-error 直连异常退款不允许混入子商户号
direct.refund.domestic.refunds.applyAbnormalRefund({ ...user, sub_mchid: '123' })
const input = { scenario: 'partner_security', headers: {}, rawBody: new Uint8Array() } as const
// @ts-expect-error 测试回调明文没有子商户号
receiver.parse({ ...input, subMchId: '123' })
// @ts-expect-error 不能按子商户路由处理服务商测试通知
receiver.forSubMerchant('123').parse(input)
