import type { PartnerClient } from 'wechatpay-next'
import type {
  EventMap,
  LegacyViolationData,
  Notifications,
  NotificationReply,
} from 'wechatpay-next/callbacks'
import {
  receiveLegacyViolation,
  receiveLimitationSubscription,
  reconcileViolations,
  type ViolationSignal,
} from '../../examples/legacy-violation.js'

declare const notifications: Notifications
declare const client: PartnerClient
const request = {
  scenario: 'partner_legacy_violation',
  headers: {},
  rawBody: new Uint8Array(),
} as const
const bound = notifications.forSubMerchant('1900000109')
const legacy = await bound.parse(request)
legacy satisfies EventMap['partner_legacy_violation']
legacy.event_type satisfies 'VIOLATION.PUNISH' | 'VIOLATION.INTERCEPT' | 'VIOLATION.APPEAL'
legacy.resource.original_type satisfies 'violation' | 'complaint'
legacy.summary satisfies string
legacy.plaintext satisfies LegacyViolationData
legacy.plaintext.record_id satisfies string
legacy.plaintext.sub_mchid satisfies string
legacy.plaintext.punish_time satisfies string
legacy.plaintext.punish_plan satisfies string
legacy.plaintext.risk_type satisfies LegacyViolationData['risk_type']
await notifications.parse({ ...request, subMchId: '1900000109' })
const jobs: ViolationSignal[] = []
receiveLegacyViolation(notifications, '1900000109', request, async (signal) => {
  jobs.push(signal)
  return 'created'
}) satisfies Promise<NotificationReply>
receiveLimitationSubscription(
  notifications,
  '1900000109',
  'synthetic',
  request,
  async () => 'duplicate',
) satisfies Promise<NotificationReply>
const result = await reconcileViolations(client, '1900000109', jobs)
result.current.mchid satisfies string
result.review satisfies ViolationSignal[]
// @ts-expect-error 旧记录绑定后不可临时改绑。
await bound.parse({ ...request, subMchId: '999' })
// @ts-expect-error 没有直连旧处置场景。
await notifications.parse({ ...request, scenario: 'legacy_violation' })
// @ts-expect-error 原始类型可与投诉相同，事件名必须分开。
legacy.event_type satisfies 'COMPLAINT.CREATE'
// @ts-expect-error 旧处置不接收未知风险类型。
const risk: LegacyViolationData['risk_type'] = 'FUTURE'
// @ts-expect-error 旧处置通知必须包含处置时间。
const incomplete: LegacyViolationData = { sub_mchid: '1900000109' }
// @ts-expect-error 必须先确认持久化结果。
receiveLegacyViolation(notifications, '1900000109', request, async () => 'error')
void [risk, incomplete]
