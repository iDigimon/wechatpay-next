// 领券通知按使用模式成对返回券组编号。图片生成通知按任务状态和类型返回结果。
export function refineProductNotificationType(name, result) {
  if (name === 'PartnerProductCouponNotificationData')
    return (
      result +
      ' & ({stock_bundle_id?:never;user_coupon_bundle_id?:never}|{stock_bundle_id:string;user_coupon_bundle_id:string})'
    )
  if (name === 'PartnerProductImageNotificationData')
    return (
      result +
      ` & (
      {task_state:'PROCESSING'|'FAIL';combine_image_result?:never;cut_out_result?:never}
      | {task_state:'SUCCESS';image_generation_type:'COMBINE_IMAGE';combine_image_result:ProductImageNoticeResult;cut_out_result?:never}
      | {task_state:'SUCCESS';image_generation_type:'CUT_OUT';cut_out_result:ProductImageNoticeResult;combine_image_result?:never}
    )`
    )
  return result
}
