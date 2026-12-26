import type {
  APIPromise,
  ComplaintNotificationAddress,
  ComplaintNotificationAddressParams,
  ComplaintNotificationEmptyParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'
import type {
  ComplaintNotificationData,
  PartnerComplaintNotificationData,
  Notifications,
} from 'wechatpay-next/callbacks'

declare const direct: WeChatPay
declare const partner: PartnerClient
declare const receiver: Notifications
const empty: ComplaintNotificationEmptyParams = {}
const input: ComplaintNotificationAddressParams = { url: 'https://example.test/complaints' }
for (const client of [direct, partner]) {
  const { create, get, update, delete: remove } = client.merchantService.complaintNotifications
  create(input) satisfies APIPromise<ComplaintNotificationAddress>
  get(empty, { maxRetries: 1 }) satisfies APIPromise<ComplaintNotificationAddress>
  const address = await update(input)
  address.mchid satisfies string
  address.url satisfies string
  remove({}) satisfies APIPromise<void>
  // @ts-expect-error 地址归签名主体所有，不得传入子商户号。
  create({ ...input, sub_mchid: '1' })
  // @ts-expect-error 查询不接受自选商户。
  get({ mchid: '1' })
  // @ts-expect-error 更新必须提供地址。
  update({})
  // @ts-expect-error 删除没有请求正文。
  remove(input)
}
const request = { rawBody: new Uint8Array(), headers: {} }
const merchantEvent = await receiver.parse({ ...request, scenario: 'complaint' })
merchantEvent.plaintext satisfies ComplaintNotificationData
merchantEvent.resource.original_type satisfies 'complaint'
merchantEvent.event_type satisfies 'COMPLAINT.CREATE' | 'COMPLAINT.STATE_CHANGE'
if (merchantEvent.event_type === 'COMPLAINT.CREATE') {
  merchantEvent.plaintext.action_type satisfies 'CREATE_COMPLAINT'
}
const partnerEvent = await receiver.parse({ ...request, scenario: 'partner_complaint' })
partnerEvent.plaintext satisfies PartnerComplaintNotificationData
partnerEvent.plaintext.complaint_id satisfies string
partnerEvent.plaintext.action_type satisfies string
// @ts-expect-error 投诉通知明文没有保证返回被诉商户号。
partnerEvent.plaintext.complainted_mchid satisfies string
// @ts-expect-error 直连投诉通知不能指定子商户。
await receiver.parse({ ...request, scenario: 'complaint', subMchId: '1' })
// @ts-expect-error 服务商投诉通知只提供投诉单号和动作，子商户应查单核实。
await receiver.parse({ ...request, scenario: 'partner_complaint', subMchId: '1' })
// @ts-expect-error 绑定的通知入口同样不能接收投诉通知。
await receiver.forSubMerchant('1').parse({ ...request, scenario: 'partner_complaint' })
