import {
  type APIPromise,
  type PartnerClient,
  type SubMerchantLimitations,
  type SubMerchantLimitationsParams,
  type SubMerchantRecoverySpecification,
  type WeChatPay,
} from 'wechatpay-next'
import {
  type Notifications,
  type MerchantSubscriptionData,
  type MerchantSubscriptionContent,
  type MerchantSubscriptionTopic,
} from 'wechatpay-next/callbacks'

declare const client: PartnerClient
declare const direct: WeChatPay
declare const notifications: Notifications
const params: SubMerchantLimitationsParams = { sub_mchid: '1900000109' }
const call = client.mchOperationManage.merchantLimitations.get(params, { maxRetries: 1 })
call satisfies APIPromise<SubMerchantLimitations>
const { data } = await call.withResponse()
data.mchid satisfies string
data.limited_functions satisfies string[] | undefined
data.recovery_specifications?.[0] satisfies SubMerchantRecoverySpecification | undefined

const input = {
  headers: {},
  rawBody: new Uint8Array(),
  scenario: 'partner_merchant_notify',
} as const
const bound = notifications.forSubMerchant(params.sub_mchid)
const event = await bound.parse(input)
event.event_type satisfies 'MERCHANT_NOTIFY.NOTIFY'
event.resource.original_type satisfies 'merchant_notify'
event.plaintext satisfies MerchantSubscriptionData
event.plaintext.topic_name satisfies MerchantSubscriptionTopic
event.plaintext.message_content satisfies MerchantSubscriptionContent
event.plaintext.message_content.merchant_code satisfies string | undefined
await notifications.parse({ ...input, subMchId: params.sub_mchid })

// @ts-expect-error 直连不能操作特约商户资源。
direct.mchOperationManage.merchantLimitations.get(params)
// @ts-expect-error 请求使用 sub_mchid，mchid 只在响应出现。
client.mchOperationManage.merchantLimitations.get({ mchid: '1900000109' })
// @ts-expect-error 签名服务商来自客户端配置。
client.mchOperationManage.merchantLimitations.get({ ...params, sp_mchid: '999' })
// @ts-expect-error 固定入口不能通过请求重新绑定。
await bound.parse({ ...input, subMchId: '999' })
// @ts-expect-error 无对应的直连订阅场景。
await notifications.parse({ ...input, scenario: 'merchant_notify' })
// @ts-expect-error 通用主题未必有商户号。
event.plaintext.message_content.merchant_code satisfies string
