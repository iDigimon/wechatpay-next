import {
  Notifications,
  type NotificationConfig,
  type TransferAuthorizationCloseInfo,
  type TransferAuthorizationNotificationData,
  type TransferNotificationData,
} from 'wechatpay-next/callbacks'
import {
  receiveTransfer,
  type ExampleTransferLedger,
} from '../../examples/transfer-notifications.js'

declare const config: NotificationConfig
declare const ledger: ExampleTransferLedger
const service = new Notifications({ ...config, appId: 'wx0000000000000001' })
const raw = { headers: {}, rawBody: new Uint8Array() }
const bill = { ...raw, scenario: 'transfer' } as const
const auth = { ...raw, scenario: 'transfer_authorization' } as const
const result = await service.parse(bill)
result.event_type satisfies 'MCHTRANSFER.BILL.FINISHED'
result.resource.original_type satisfies 'mch_payment'
result.plaintext satisfies TransferNotificationData
result.plaintext.mch_id satisfies string
result.plaintext.transfer_amount satisfies number
result.plaintext.state satisfies 'SUCCESS' | 'CANCELLED' | 'FAIL'

const approval = await service.parse(auth)
approval.plaintext satisfies TransferAuthorizationNotificationData
if (approval.event_type === 'MCHTRANSFER.AUTHORIZATION.CLOSED') {
  approval.plaintext.state satisfies 'CLOSED'
  approval.plaintext.close_info satisfies TransferAuthorizationCloseInfo
  approval.plaintext.close_info.close_reason satisfies string
} else {
  approval.plaintext.state satisfies 'TAKING_EFFECT'
  approval.plaintext.close_info satisfies undefined
}
await receiveTransfer(service, ledger, bill)
await receiveTransfer(service, ledger, auth)
// @ts-expect-error 免确认授权须绑定配置中的应用，不能从请求覆盖
service.parse({ ...auth, appId: 'wxOther' })
// @ts-expect-error 商家转账通知只适用于直连
service.parse({ ...bill, subMchId: '1900000109' })
// @ts-expect-error 固定子商户入口不接受商家转账授权
service.forSubMerchant('1900000109').parse(auth)
// @ts-expect-error 处理中不是转账结果通知的终态
const pending: TransferNotificationData = { ...result.plaintext, state: 'PROCESSING' }
// @ts-expect-error 不能据支付通知确认转账
await ledger.commitOnce(await service.parse({ ...raw, scenario: 'payment' }))
void pending
