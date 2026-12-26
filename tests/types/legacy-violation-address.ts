import type {
  PartnerClient,
  WeChatPay,
  APIPromise,
  LegacyViolationAddress,
  PartnerLegacyViolationCallbacksResource,
} from 'wechatpay-next'
import {
  inspectLegacyAddress,
  retireLegacyAddress,
} from '../../examples/legacy-violation-address.js'
declare const client: PartnerClient
declare const merchant: WeChatPay
const addresses = client.legacyViolationCallbacks satisfies PartnerLegacyViolationCallbacksResource
const request = addresses.get({}) satisfies APIPromise<LegacyViolationAddress>
const address = await request
address.notify_url satisfies string | undefined
addresses.remove({}) satisfies APIPromise<void>
const current = await inspectLegacyAddress(client)
if (current.state === 'configured')
  await retireLegacyAddress(client, { expectedUrl: current.url, migrationVerified: true })
// @ts-expect-error 普通商户没有合作伙伴旧处置通知
void merchant.legacyViolationCallbacks
// @ts-expect-error 创建接口已下线
addresses.create({ notify_url: 'https://example.org/old' })
// @ts-expect-error 修改接口已下线
addresses.update({ notify_url: 'https://example.org/old' })
// @ts-expect-error 无请求字段，合作伙伴身份来自客户端
addresses.get({ sub_mchid: '1900000109' })
// @ts-expect-error 平台不支持按指定 URL 条件删除
addresses.remove({ notify_url: 'https://example.org/old' })
// @ts-expect-error 迁移示例要求先确认替代流程
retireLegacyAddress(client, { expectedUrl: 'https://example.org/old' })
