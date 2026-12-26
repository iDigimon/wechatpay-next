import type {
  WeChatPay,
  PartnerClient,
  ParkingReminderLot,
  ParkingReminderExitParams,
  ParkingReminderPaymentParams,
  ParkingReminderChargingRule,
  ParkingReminderFee,
  APIPromise,
} from 'wechatpay-next'
import {
  Notifications,
  ParkingFeeResponder,
  type ParkingFeeConfig,
  type ParkingFeeResult,
  type NotificationReply,
  type ParkingFeeReply,
} from 'wechatpay-next/callbacks'
declare const partner: PartnerClient
declare const merchant: WeChatPay
declare const settings: ParkingFeeConfig
declare const lot: ParkingReminderLot
const service = partner.parking.reminders
// @ts-expect-error 直连没有停车缴费提醒入口
void merchant.parking.reminders
service.applications.create({
  parking_lot: {
    ...lot,
    charging_rule: { rule_type: 'CHARGING_RULE_PER_ENTRY', pre_entry_rule: [{ amount: 80 }] },
  },
})
// @ts-expect-error 进件选择固定间隔计费时须提供对应的列表
const noRules: ParkingReminderChargingRule = { rule_type: 'CHARGING_RULE_FIXED_INTERVAL' }
// @ts-expect-error 不能混用两种规则
const mixed: ParkingReminderChargingRule = {
  rule_type: 'CHARGING_RULE_PER_ENTRY',
  pre_entry_rule: [{}],
  fixed_interval_rule: [{}],
}
service.parkingLot({ wx_parking_lot_id: 'W1', out_parking_lot_id: 'L1' })
// @ts-expect-error 至少传一个车场编号
service.parkingLot({})
const base = {
  out_serial_number: 'P1',
  plate_number: '粤B00001',
  parking_id: 'W1',
  plate_color: 'PLATE_COLOR_BLUE',
  exit_timestamp: 1778800010,
} as const
const paid = {
  pay_type: 'PAY_TYPE_WXPAY',
  paid_amount: 100,
  total_amount: 100,
  openid: 'op1',
  wx_trade_no: 'T123',
} as const
service.exit({ ...base, ...paid, pay_state: 'PAY_STATUS_PAID' })
service.exit(base)
service.entry({
  ...base,
  car_type: 'PLATE_TYPE_TEMPORARY',
  enter_timestamp: 123,
  // @ts-expect-error 入场必须传实际车型
  vehicle_type: 'VEHICLE_TYPE_ALL_TYPE',
})
// @ts-expect-error 已支付不能遗漏付款信息
const exit: ParkingReminderExitParams = { ...base, pay_state: 'PAY_STATUS_PAID' }
// @ts-expect-error 不能同时声明未支付并上报交易号
service.exit({ ...base, ...paid, pay_state: 'PAY_STATUS_UNPAID' })
// @ts-expect-error 支付须有交易号
const payment: ParkingReminderPaymentParams = {
  ...base,
  parking_state: 'PARKING_STATUS_PARKING',
  pay_type: 'PAY_TYPE_WXPAY',
  total_amount: 1500,
  paid_amount: 1500,
  openid: 'op',
}
const fee: APIPromise<ParkingReminderFee> = service.parkingFee({
  out_serial_number: 'P1',
  out_parking_id: 'L1',
})
const req = { headers: {}, rawBody: new Uint8Array() }
const result: ParkingFeeReply = await new ParkingFeeResponder(settings).respond(
  req,
  (event, signal) => {
    event.plaintext.out_serial_number satisfies string
    signal satisfies AbortSignal
    return { code: 'FAIL', message: '停车单不存在' }
  },
)
result satisfies NotificationReply
result.headers.Authorization satisfies string
// @ts-expect-error 成功须携带费用及状态
const invalid: ParkingFeeResult = { code: 'SUCCESS', message: '' }
declare const notifications: Notifications
// @ts-expect-error 查费入口按进件主体接收，明文没有子商户身份
notifications.forSubMerchant('1900000002').parse({ ...req, scenario: 'partner_parking_fee' })
// @ts-expect-error 主动查费的状态枚举与应答不同
const invalidState: ParkingFeeResult = { code: 'SUCCESS', message: '', ...(await fee) }
void [noRules, mixed, exit, payment, invalid, invalidState]
