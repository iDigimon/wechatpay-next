import type {
  PartnerClient,
  ParkingReminderEntryParams,
  ParkingReminderGetParams,
  ParkingReminderLot,
  ParkingReminderExtPaymentParams,
  ParkingReminderPaymentParams,
} from 'wechatpay-next'

// 每个车场单独进件并完成验收。需要识别消息来源时，在 payment_path 配置 from 占位符。
export async function applyLot(partner: PartnerClient, parking_lot: ParkingReminderLot) {
  const { applications } = partner.parking.reminders
  const { parking_lot_audit_no } = await applications.create({ parking_lot })
  return { parking_lot_audit_no, out_parking_lot_id: parking_lot.out_parking_lot_id }
}
export async function reviewLot(partner: PartnerClient, key: ParkingReminderGetParams) {
  const { applications, parkingLot } = partner.parking.reminders
  const { application, wx_parking_lot_id } = await applications.get(key)
  if (application.audit_status !== 'AUDIT_STATUS_APPROVED' || !wx_parking_lot_id) return
  const lot = await parkingLot({ wx_parking_lot_id })
  if (
    lot.enabled_state !== 'ENABLED_STATE_ENABLED' ||
    lot.out_parking_lot_id !== key.out_parking_lot_id
  )
    return
  return wx_parking_lot_id
}

// 每笔入场单用本服务商下唯一的 out_serial_number。单独上报支付后离场不再带支付信息。
export function parkingVisit(
  partner: PartnerClient,
  car: ParkingReminderEntryParams,
  out_parking_lot_id: string,
) {
  const service = partner.parking.reminders
  const { out_serial_number, plate_number, parking_id, plate_color } = car
  const original = { out_serial_number, plate_number, parking_id }
  return {
    enter: () => service.entry(car),
    query: () =>
      service.parkingFee({ out_serial_number, plate_number, out_parking_id: out_parking_lot_id }),
    payment: (payment: ParkingReminderPaymentParams) => {
      if (
        payment.out_serial_number !== out_serial_number ||
        payment.plate_number !== plate_number ||
        payment.parking_id !== parking_id
      )
        throw new Error('缴费与入场单不一致')
      return service.payment(payment)
    },
    exit: (exit_timestamp: number) => {
      if (exit_timestamp < car.enter_timestamp) throw new Error('离场早于入场')
      return service.exit({ ...original, plate_color, exit_timestamp })
    },
  }
}

// 月卡等非临停费用单独上报。停车缴费由用户主动付款，不能用此入口发起扣费。
export function syncParkingPass(partner: PartnerClient, input: ParkingReminderExtPaymentParams) {
  return partner.parking.reminders.extPayment(input)
}
