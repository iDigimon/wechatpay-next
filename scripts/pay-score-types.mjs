// 字段表中全为可选的明细，至少传一个业务字段。时间备注与对应的时间同时提供。
export function refinePayScoreType(name, result) {
  if (name === 'PayScoreOrderPartnerPayment' || name === 'PayScoreOrderAdjustmentDiscount')
    return result + ' & ({name:string}|{amount:number}|{description:string}|{count:number})'
  if (name === 'PayScoreOrderTimeRange')
    return result + ' & ({end_time:string}|{end_time_remark?:never})'
  if (name === 'PayScoreOrderActualTimeRange' || name === 'PayScoreOrderPartnerTimeRange')
    return (
      result +
      ' & ({start_time:string}|{end_time:string}) & ({start_time:string}|{start_time_remark?:never}) & ({end_time:string}|{end_time_remark?:never})'
    )
  if (name === 'PartnerPayScoreOrderDetail')
    return result + ' & ({sub_appid:string; openid?:never} | {sub_appid?:never; sub_openid?:never})'
  return result
}
