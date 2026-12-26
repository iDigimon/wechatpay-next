import type { EventMap, TransferBatchNotificationData } from 'wechatpay-next/callbacks'

declare const event: EventMap['transfer_batch']
event.plaintext satisfies TransferBatchNotificationData
event.resource.original_type satisfies 'mch_payment'
if (event.event_type === 'MCHTRANSFER.BATCH.FINISHED') {
  event.plaintext.batch_status satisfies 'FINISHED'
  event.plaintext.success_num satisfies number
  event.plaintext.success_amount satisfies number
  event.plaintext.fail_num satisfies number
  event.plaintext.fail_amount satisfies number
  event.plaintext.mchid satisfies string | undefined
  // @ts-expect-error 处理完成并非批次关闭
  event.plaintext.close_reason satisfies string
  // @ts-expect-error 完成表未保证返回商户号
  event.plaintext.mchid satisfies string
} else {
  event.event_type satisfies 'MCHTRANSFER.BATCH.CLOSED'
  event.plaintext.batch_status satisfies 'CLOSED'
  event.plaintext.mchid satisfies string
  event.plaintext.close_reason satisfies string
  // @ts-expect-error 批次关闭通知不带转账成功汇总
  event.plaintext.success_num satisfies number
}
// @ts-expect-error 存量批次事件不能当成单笔商家转账通知消费
event satisfies EventMap['transfer']
