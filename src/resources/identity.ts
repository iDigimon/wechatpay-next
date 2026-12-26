import type { Operation } from '../core/operation.js'

/** 核对响应或通知中已有的身份字段。必填与否由各场景的模型和绑定规则决定。 */
export function matchesIdentity(
  role: Operation['role'],
  value: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  if (
    value.combine_mchid !== undefined ||
    value.combine_appid !== undefined ||
    value.combine_out_trade_no !== undefined ||
    value.sub_orders !== undefined
  )
    return false
  if (role === 'partner') {
    return (
      value.mchid === undefined &&
      value.appid === undefined &&
      (value.sp_mchid === undefined || value.sp_mchid === mchId) &&
      (value.sp_appid === undefined || appId === undefined || value.sp_appid === appId) &&
      (value.sub_mchid === undefined || subMchId === undefined || value.sub_mchid === subMchId)
    )
  }
  return (
    subMchId === undefined &&
    value.sp_mchid === undefined &&
    value.sp_appid === undefined &&
    value.sub_mchid === undefined &&
    value.sub_appid === undefined &&
    (value.mchid === undefined || value.mchid === mchId) &&
    (value.appid === undefined || appId === undefined || value.appid === appId)
  )
}
