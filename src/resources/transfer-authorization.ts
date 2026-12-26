import type { TransferAuthorizationInfo } from '../generated/models.js'

/** 申请时的 package 用于确认授权，查询时仅生效中的授权可返回信息页参数。 */
export function validTransferAuthorization(data: Record<string, unknown>, model: string) {
  const { state, authorization_id, authorize_time, close_info, package_info } = data
  switch (state) {
    case 'WAIT_USER_CONFIRM':
      // 待确认时仅主动申请的响应带调起参数。
      return (
        authorization_id === undefined &&
        authorize_time === undefined &&
        close_info === undefined &&
        (model !== 'TransferAuthorization' || package_info === undefined)
      )
    case 'TAKING_EFFECT':
      return authorization_id !== undefined && close_info === undefined
    case 'CLOSED':
      // 用户超期未确认也会关闭，可能从未生成微信授权单号。
      return close_info !== undefined && package_info === undefined
    default:
      // 新增的状态透传给调用方，业务仅应向 TAKING_EFFECT 的授权账户发起转账。
      return true
  }
}

/** 转账中附带的授权信息只供核对，不能据此判断用户是否已经授权。 */
export function matchesTransferAuthorization(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  const info = params.authorization_info as TransferAuthorizationInfo | undefined
  return (
    (data.out_authorization_no === undefined ||
      data.out_authorization_no === info?.out_authorization_no) &&
    (data.user_display_name === undefined || data.user_display_name === info?.user_display_name)
  )
}
