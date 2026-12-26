import type { V2PapayContractNotification, V2PapayPaymentNotification } from 'wechatpay-next'
import type { V2Notifications, V2NotificationRequest, PayV2Client } from 'wechatpay-next/v2'

declare const notifications: V2Notifications
declare const pay: PayV2Client
declare const rawBody: Uint8Array
const contract: V2PapayContractNotification = await notifications.parse({
  scenario: 'papay_contract',
  rawBody,
})
const id: string = contract.contract_id
const serial: string = contract.request_serial
// @ts-expect-error int64 以十进制原文返回
const lost: number = contract.request_serial
if (contract.change_type === 'DELETE') {
  const mode: '1' | '2' | '3' | '4' | '5' | '7' | undefined = contract.contract_termination_mode
  // @ts-expect-error 解约通知不能读取签约有效期
  const expiry: string = contract.contract_expired_time
  void [mode, expiry]
} else {
  const expiry: string | undefined = contract.contract_expired_time
  // @ts-expect-error 签约通知没有解约类型
  const mode: string = contract.contract_termination_mode
  void [expiry, mode]
}

const charge: V2PapayPaymentNotification = await pay.notifications.parse({
  scenario: 'papay_payment',
  rawBody,
})
const contractPayment = await pay.notifications.parse({ scenario: 'contract_payment', rawBody })
const paymentFee: string = contractPayment.cash_fee
const paymentState: 'SUCCESS' = contractPayment.result_code
// @ts-expect-error 支付中签约仅限直连商户
notifications.parse({ scenario: 'contract_payment', rawBody, subMchId: '1900000109' })
void [paymentFee, paymentState]
const order: string = charge.out_trade_no
// @ts-expect-error 先根据 result_code 区分扣款成败
const notYet: string = charge.transaction_id
if (charge.result_code === 'SUCCESS') {
  const paid: 'SUCCESS' = charge.trade_state
  const fee: string = charge.total_fee
  const transaction: string = charge.transaction_id
  void [paid, fee, transaction]
} else {
  const code: string | undefined = charge.err_code
  // @ts-expect-error 扣款失败没有支付凭据
  const fee: string = charge.total_fee
  void [code, fee]
}
// @ts-expect-error 本组通知只允许直连身份
const partner: V2NotificationRequest = {
  scenario: 'papay_payment',
  rawBody,
  subMchId: '1900000109',
}
// @ts-expect-error 直连签约不接受子商户号
notifications.parse({ scenario: 'papay_contract', rawBody, subMchId: '1900000109' })
// @ts-expect-error 即便场景泛型被扩宽也不能指定子商户
notifications.parse<V2NotificationRequest['scenario']>({
  scenario: 'papay_payment',
  rawBody,
  subMchId: '123',
})
// @ts-expect-error 委托代扣没有子应用身份
notifications.parse({ scenario: 'papay_payment', rawBody, subAppId: 'wxSub' })
void [id, serial, lost, order, notYet, partner]
