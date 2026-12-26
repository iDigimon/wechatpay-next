// 从同一套类型分支表达创建请求与回包的条件。批次、套餐数量及价格仍在运行时检查。
const offers = { NORMAL: 'normal_coupon', DISCOUNT: 'discount_coupon', EXCHANGE: 'exchange_coupon' }
function terms(input, created) {
  const variants = []
  for (const [type, field] of Object.entries(offers)) {
    const kind = 'ProductStock' + type[0] + type.slice(1).toLowerCase()
    const item = input
      ? 'display_info:{combo_package_list:ProductCouponPackage[]}'
      : 'display_info:{combo_package_list:ProductCouponPackageInfo[]}'
    const itemScope = "{scope:'SINGLE';" + item + '}'
    const otherScope = "({scope:'ALL';available_product_no_list?:never}|{scope:'CATEGORY'})"
    const scope = type === 'EXCHANGE' ? itemScope : '(' + itemScope + '|' + otherScope + ')'
    const grouped = input
      ? 'stock?:never;stock_bundle:{progressive_bundle_usage_rule:{' +
        field +
        '_list:' +
        kind +
        '[]}}'
      : created
        ? 'stock?:never;stock_bundle:ProductStockBundle'
        : ''
    const info = input ? 'ProductCouponProgressive' : 'ProductCouponProgressiveInfo'
    variants.push(
      "({usage_mode:'PROGRESSIVE_BUNDLE';type:'" +
        type +
        "';single_usage_info?:never;progressive_bundle_usage_info:" +
        info +
        ';' +
        grouped +
        '} & ' +
        scope +
        ')',
    )
    const single = "usage_mode:'SINGLE';type:'" + type + "';progressive_bundle_usage_info?:never;"
    const stock = (rule) =>
      input
        ? 'stock_bundle?:never;stock:{single_usage_rule:{' + rule + '}}'
        : created
          ? 'stock:ProductStock;stock_bundle?:never'
          : ''
    variants.push(
      '({' +
        single +
        'single_usage_info?:never;' +
        stock(field + ':' + kind) +
        '} & ' +
        itemScope +
        ')',
    )
    if (type === 'EXCHANGE') continue
    const empty = Object.values(offers)
      .map((k) => k + '?:never')
      .join(';')
    variants.push(
      '({' +
        single +
        'single_usage_info:{' +
        field +
        ':' +
        kind +
        (input ? '' : 'Info') +
        '};' +
        stock(empty) +
        '} & ' +
        otherScope +
        ')',
    )
  }
  return ' & (' + variants.join(' | ') + ')'
}

export function refineProductCouponType(name, result) {
  switch (name) {
    case 'ProductCouponChoice':
    case 'ProductCouponChoiceInfo':
      return (
        result +
        ' & ({mini_program_appid:string;mini_program_path:string}|{mini_program_appid?:never;mini_program_path?:never})'
      )
    case 'ProductCouponCreateParams':
    case 'ProductCoupon':
    case 'ProductCouponCreated':
      return result + terms(name === 'ProductCouponCreateParams', name === 'ProductCouponCreated')
    case 'ProductCouponSingle':
    case 'ProductCouponSingleInfo':
      return (
        result +
        ' & ({normal_coupon?:never;discount_coupon:ProductStockDiscount' +
        (name.endsWith('Info') ? 'Info' : '') +
        '}|{normal_coupon:ProductStockNormal' +
        (name.endsWith('Info') ? 'Info' : '') +
        ';discount_coupon?:never})'
      )
    case 'ProductCouponCombine':
      return result + " & ({scope:'SINGLE'}|{scope:'ALL'|'CATEGORY';type:'NORMAL'|'DISCOUNT'})"
    case 'ProductCouponImageTask':
      return (
        result +
        ` & (
 {task_state:'PROCESSING'|'FAIL';combine_image_result?:never;cut_out_result?:never} |
 {task_state:'SUCCESS';image_generation_type:'COMBINE_IMAGE';combine_image_result:ProductCouponImageResult;cut_out_result?:never} |
 {task_state:'SUCCESS';image_generation_type:'CUT_OUT';cut_out_result:ProductCouponImageResult;combine_image_result?:never}
 )`
      )
    case 'ProductCouponUpdateParams':
      return (
        result +
        ' & ({display_info:ProductCouponDisplayUpdate}|{available_product_no_list:string[]})'
      )
    case 'DeliveryPlan':
    case 'DeliveryPlanCreateParams': {
      const create = name === 'DeliveryPlanCreateParams'
      const stock =
        ' & ({usage_mode' +
        (create ? '?' : '') +
        ":'SINGLE';stock_id:string;stock_bundle_id?:never}|{usage_mode:'PROGRESSIVE_BUNDLE';stock_bundle_id:string;stock_id?:never;reuse_coupon_config:false})"
      return (
        result +
        stock +
        (create
          ? ` & (
 {reuse_coupon_config:true;usage_mode?:'SINGLE';plan_name?:never;total_count?:never;daily_limit?:never;user_limit?:never;delivery_start_time?:never;delivery_end_time?:never} |
 {reuse_coupon_config:false;plan_name:string;total_count:number;daily_limit:number;user_limit:number;delivery_start_time:string;delivery_end_time:string}
 )`
          : '')
      )
    }
    case 'DeliveryPlanChanges':
      return (
        result +
        ' & ({plan_name:string}|{total_count:number}|{daily_limit:number}|{user_limit:number}|{delivery_end_time:string}|{recommend_word:string})'
      )
    default:
      return result
  }
}
