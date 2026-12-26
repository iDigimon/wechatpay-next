// 查询停车场和同步微信支付均允许同时传两个标识。离场也可以不携带支付信息。
export function refineParkingReminderType(name, result) {
  const order = '({wx_trade_no:string}|{out_trade_no:string})'
  if (name === 'ParkingReminderPaymentParams') return result + ' & ' + order
  if (name === 'ParkingReminderLotGetParams')
    return result + ' & ({wx_parking_lot_id:string}|{out_parking_lot_id:string})'
  if (name === 'ParkingReminderExitParams')
    return (
      result +
      " & (({pay_state:'PAY_STATUS_PAID';pay_type:'PAY_TYPE_WXPAY';total_amount:number;paid_amount:number;openid:string} & " +
      order +
      ") | {pay_state?:'PAY_STATUS_UNPAID'|'PAY_STATUS_UNKNOWN';pay_type?:never;paid_amount?:never;out_trade_no?:never;wx_trade_no?:never;pay_time?:never;pay_channel?:never;openid?:never;token?:never})"
    )
  if (name === 'ParkingReminderChargingRule') {
    const modes = {
      FIXED_INTERVAL: 'fixed_interval_rule',
      SEGMENT: 'duration_segment_rule',
      PER_ENTRY: 'pre_entry_rule',
      UNKNOWN: null,
    }
    const cases = Object.entries(modes).map(([mode, field]) => {
      const branch = Object.values(modes)
        .filter(Boolean)
        .map((k) =>
          k === field
            ? k +
              ': ' +
              {
                fixed_interval_rule: 'ParkingReminderInterval',
                duration_segment_rule: 'ParkingReminderSegment',
                pre_entry_rule: 'ParkingReminderPerEntry',
              }[k] +
              '[]'
            : k + '?:never',
        )
      return "{rule_type:'CHARGING_RULE_" + mode + "';" + branch.join(';') + '}'
    })
    return result + ' & (' + cases.join('|') + ')'
  }
  return result
}
