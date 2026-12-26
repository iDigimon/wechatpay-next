// 高速手机+和停车共用同一路径，按各自的业务状态收窄字段。
export function refineTrafficType(name, result) {
  if (name === 'PartnerMobilePlusPresignParams')
    return result + ' & ({openid:string}|{sub_appid:string})'
  if (name === 'ParkingEntry')
    return (
      result + " & ({state:'NORMAL';block_reason?:never}|{state:'BLOCKED';block_reason:string})"
    )
  if (/^(Partner)?MobilePlusContract$/.test(name))
    return (
      result +
      " & ({contract_state:'SIGNED';contract_no:string}|{contract_state:'TERMINATED';cancel_time:string}|{contract_state:'NOT_SIGNED'|'UNKNOWN'})"
    )
  if (/^(Partner)?(MobilePlusOrder|ParkingOrder(Acceptance)?)$/.test(name)) {
    const parking = name.includes('Parking')
    const other = parking ? "'ACCEPTED'|'PAY_FAIL'" : "'ACCEPTED'|'PAY_FAIL'|'CLOSED'"
    return (
      result +
      " & ({trade_state:'SUCCESS'|'REFUND';transaction_id:string}|{trade_state:" +
      other +
      '})' +
      (parking ? ' & {parking_info:ParkingInfo}' : '')
    )
  }
  return result
}
