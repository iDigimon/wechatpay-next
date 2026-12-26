// 对应 product-stock.ts 的跨字段约束。批次所属商品券的实际类型与额度仍需查询原单。
export function refineProductStockType(name, result) {
  if (name === 'ProductStockBudgetParams' || name === 'ProductStockBundleBudgetParams')
    return (
      result +
      ` & (
      {update_mode:'MAX_COUNT';current_max_count:number;target_max_count:number;current_max_count_per_day?:never;target_max_count_per_day?:never} |
      {update_mode:'MAX_COUNT_PER_DAY';current_max_count_per_day:number;target_max_count_per_day:number;current_max_count?:never;target_max_count?:never}
    )`
    )
  if (name === 'ProductStockUpdateParams' || name === 'ProductStockBundleUpdateParams')
    return (
      result +
      ` & (
      {remark:string} | {usage_rule_display_info:ProductStockUsage} | {coupon_display_info:ProductStockDisplay} |
      {notify_config:ProductStockNotify} | {store_scope:'NONE'|'ALL'|'SPECIFIC'}
    )`
    )
  if (name === 'ProductStockPeriod')
    return (
      result +
      ` & (
      {available_seconds:number;irregular_available_period_list?:never;available_days?:never;wait_days_after_receive?:never;weekly_available_period?:never} |
      {irregular_available_period_list:ProductStockInterval[];available_seconds?:never;available_days?:never;wait_days_after_receive?:never;weekly_available_period?:never} |
      ({available_seconds?:never;irregular_available_period_list?:never} & ({available_days:number}|{wait_days_after_receive?:never}))
    )`
    )
  if (name === 'ProductStockSingleRule')
    return (
      result +
      ` & (
      {normal_coupon?:ProductStockNormal;discount_coupon?:never;exchange_coupon?:never} |
      {normal_coupon?:never;discount_coupon:ProductStockDiscount;exchange_coupon?:never} |
      {normal_coupon?:never;discount_coupon?:never;exchange_coupon:ProductStockExchange}
    )`
    )
  if (name === 'ProductStockStoreDisplay')
    return (
      result +
      ' & ({mini_program_appid:string;mini_program_path:string}|{mini_program_appid?:never;mini_program_path?:never})'
    )
  if (name === 'ProductStockUsage')
    return (
      result +
      ` & (
      {mini_program_appid:string;mini_program_path:string} |
      {coupon_usage_method_list:Array<'OFFLINE'|'APP'|'PAYMENT_CODE'>;mini_program_appid?:never;mini_program_path?:never}
    ) & (
      {coupon_usage_method_list:Array<'OFFLINE'|'MINI_PROGRAM'|'PAYMENT_CODE'>;app_jump_type?:never;app_path?:never;passcode_link?:never} |
      {app_jump_type:'USAGE_GUIDE';app_path?:never;passcode_link?:never} |
      {app_jump_type:'H5';app_path:string;passcode_link?:never} |
      {app_jump_type:'PASSCODE_LINK';app_path?:never;passcode_link:string}
    )`
    )
  return result
}
