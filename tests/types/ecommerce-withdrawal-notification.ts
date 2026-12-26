import type {
  EventMap,
  Notifications,
  PartnerEcommerceWithdrawalNotificationData,
} from 'wechatpay-next/callbacks'
import type { PartnerEcommerceWithdrawalNotificationData as RootData } from 'wechatpay-next'
import { receiveWithdrawal } from '../../examples/ecommerce-withdrawal-notification.js'

declare const notifications: Notifications
const sub_mchid = '1900000109'
const bound = notifications.forSubMerchant(sub_mchid)
const raw = { headers: {}, rawBody: new Uint8Array() }
const scenario = 'partner_ecommerce_withdrawal'
const event: EventMap[typeof scenario] = await bound.parse({ scenario, ...raw })
event.event_type satisfies 'MCHWITHDRAW.CHANGE'
event.resource.original_type satisfies 'mch_withdraw'
const change: PartnerEcommerceWithdrawalNotificationData = event.plaintext
change satisfies RootData
declare const fromRoot: RootData
fromRoot satisfies PartnerEcommerceWithdrawalNotificationData
change.status satisfies 'SUCCESS' | 'FAIL' | 'CLOSE' | 'REFUND' | 'FINISHED' | 'ABNORMAL'
if (change.status === 'FINISHED' || change.status === 'ABNORMAL') {
  change.sub_mchid satisfies string
  change.total_amount satisfies number
  change.refund_amount satisfies number | undefined
  change.amount satisfies undefined
} else {
  change.amount satisfies number
  change.total_amount satisfies undefined
  if (change.sub_mchid === undefined) change.solution satisfies string
  else change.sp_mchid satisfies string
}
// @ts-expect-error 处理中不是已通知的提现结果
const processing: typeof change.status = 'PROCESSING'
void processing
// @ts-expect-error 已固定的二级商户号不能再次传入
bound.parse({ scenario, ...raw, subMchId: sub_mchid })
const saved = {
  withdraw_id: '1234',
  out_request_no: 'W01',
  account_type: 'BASIC',
  amount: 100,
} as const
const self = receiveWithdrawal(notifications, { ...saved, kind: 'platform' })
await self.handle(raw)
receiveWithdrawal(notifications, { ...saved, kind: 'dayEnd', sub_mchid })
// @ts-expect-error 不能给平台提现单绑定二级商户号
receiveWithdrawal(notifications, { ...saved, kind: 'platform', sub_mchid })
// @ts-expect-error 不能把二级商户预约绑定到平台自身路由
receiveWithdrawal(notifications, { ...saved, kind: 'subMerchant' })
