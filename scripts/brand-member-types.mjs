// 这些条件涉及多个字段或嵌套选择，运行时与 brand-member.ts 一起校验。
export function refineBrandMemberType(name, result) {
  // 响应按 type 读取相应字段。示例中还会返回其他有效期类型的字段。
  if (name === 'BrandMemberValidityInfo')
    return (
      result +
      ` & (
      {type:'PERMANENT'} |
      {type:'FIX_TIME_RANGE';available_begin_time:string;available_end_time:string} |
      {type:'FIX_TERM';available_day_after_receive:number}
    )`
    )
  if (name === 'BrandMemberValidity')
    return (
      result +
      ` & (
      {type:'PERMANENT';available_begin_time?:never;available_end_time?:never;available_day_after_receive?:never} |
      {type:'FIX_TIME_RANGE';available_begin_time:string;available_end_time:string;available_day_after_receive?:never} |
      {type:'FIX_TERM';available_day_after_receive:number;available_begin_time?:never;available_end_time?:never}
    )`
    )
  if (name === 'BrandMemberCardCreateParams')
    return (
      result +
      `
      & ({support_user_active_join:false} | {support_user_active_join?:true;benefits:string;notify_url:string;legal_agreement:string})
      & ({need_display_level:true;init_level:string} | {need_display_level?:false;init_level?:never})`
    )
  if (name === 'BrandMemberUserCardImportParams')
    return (
      result +
      ` & (
      {valid_date_information: {type:'FIX_TERM'};pickup_time:string} |
      {valid_date_information?: {type:'PERMANENT'|'FIX_TIME_RANGE'}}
    )`
    )
  if (name === 'BrandMemberExchange')
    return (
      result +
      ` & (
      {state:'POINT_EXCHANGE_COUPON_SUCCESS';coupon_code:string} |
      {state:'POINT_EXCHANGE_COUPON_FAIL'}
    )`
    )
  if (name === 'BrandMemberDiscountActivityCreateParams' || name === 'BrandMemberDiscountActivity')
    return (
      result +
      ` & (
      ({activity_type:'SINGLE_COUPON';multi_coupon_rule?:never;member_gift_rule?:never;activity_gift_rule?:never} & (
        {gift_coupon_type:'BUSI_FAVOR';single_coupon_rule:{stock_id:string;product_coupon_id?:never}} |
        {gift_coupon_type:'PRODUCT_COUPON';single_coupon_rule:{stock_id:string;product_coupon_id:string}}
      )) |
      ({activity_type:'MULTI_COUPON';single_coupon_rule?:never;member_gift_rule?:never;activity_gift_rule?:never} & (
        {gift_coupon_type:'BUSI_FAVOR';multi_coupon_rule:{stock_id:string;product_coupon_id?:never;stock_bundle_id?:never}} |
        {gift_coupon_type:'PRODUCT_COUPON';multi_coupon_rule:{stock_id?:never;product_coupon_id:string;stock_bundle_id:string}}
      )) |
      {activity_type:'MEMBER_GIFT';scene:'MERCHANT_OWNED';gift_coupon_type:'PRODUCT_COUPON';activity_gift_rule:'MEMBER_ONLY'|'NEW_MEMBER_JOIN'|'ALL_USERS';single_coupon_rule?:never;multi_coupon_rule?:never;member_gift_rule:${name.endsWith('Params') ? 'BrandMemberGiftRule' : 'BrandMemberGiftRuleInfo'}}
    )`
    )
  if (name === 'BrandMemberCardUpdateParams' || name === 'BrandMemberUserCardUpdateParams') {
    const optional = Array.from(
      result.matchAll(/^([a-z_]+)\?:\s*(.+)$/gm),
      (m) => '{' + m[1] + ':' + m[2] + '}',
    )
    if (!optional.length) throw new Error(name + ' 缺失待更新字段')
    return result + ' & (' + optional.join(' | ') + ')'
  }
  return result
}
