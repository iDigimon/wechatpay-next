import type {
  EventMap,
  Notifications,
  PartnerProfitSharingNotificationData,
  ProfitSharingNotificationData,
  ProfitSharingNotificationReceiver,
} from 'wechatpay-next/callbacks'
import { receiveSharing, type ExampleSharingLedger } from '../../examples/sharing-notifications.js'

declare const service: Notifications
declare const ledger: ExampleSharingLedger
const raw = { headers: {}, rawBody: new Uint8Array() }
const direct = { ...raw, scenario: 'profitsharing' } as const
const partner = { ...raw, scenario: 'partner_profitsharing' } as const
const payment = { ...raw, scenario: 'payment' } as const
const subMchId = '1900000109'
const bound = service.forSubMerchant(subMchId)
const receipt: EventMap['profitsharing'] = await service.parse(direct)
const partnerReceipt: EventMap['partner_profitsharing'] = await bound.parse(partner)
const merchantData: ProfitSharingNotificationData = receipt.plaintext
const partnerData: PartnerProfitSharingNotificationData = partnerReceipt.plaintext
const receiver: ProfitSharingNotificationReceiver = partnerData.receiver
merchantData.mchid satisfies string
partnerData.sp_mchid satisfies string
partnerData.sub_mchid satisfies string
receiver.type satisfies 'MERCHANT_ID'
receiver.amount satisfies number
receipt.event_type satisfies 'TRANSACTION.SUCCESS'
partnerReceipt.resource.original_type satisfies 'profitsharing'
await receiveSharing(service, ledger, direct)
await receiveSharing(service, ledger, { ...partner, subMchId })
// @ts-expect-error 直连动账不接受子商户
service.parse({ ...direct, subMchId })
// @ts-expect-error 固定子商户入口不接受直连动账
bound.parse(direct)
// @ts-expect-error 已绑定子商户的入口不能在单次请求中改绑
bound.parse({ ...partner, subMchId })
// @ts-expect-error 两种通知共用事件名，原始资源类型不同
await ledger.commitOnce(await service.parse(payment))
// @ts-expect-error 只有商户接收方收到动账通知
const personal: ProfitSharingNotificationReceiver = { ...receiver, type: 'PERSONAL_OPENID' }
void personal
