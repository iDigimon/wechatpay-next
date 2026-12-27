import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import { matchesIdentity } from './identity.js'

const plate =
  /^[京津冀晋蒙辽吉黑沪苏浙皖闽赣鲁豫鄂湘粤桂琼渝川贵云藏陕甘青宁新港澳台][A-Z0-9\p{Script=Han}]+$/u

export function validateBusinessCircle(operation: string, values: Record<string, unknown>) {
  const { appid, openid, time, plate_number, earn_points } = values
  // 微信支付积分、停车、待积分查询可用不同绑定的应用，按本次请求的 AppID 检查。
  if (typeof appid === 'string' && !/^[\w-]+$/.test(appid))
    throw new RequestValidationError(operation, 'appid')
  for (const key of ['openid', 'transaction_id']) {
    const id = values[key]
    if (typeof id === 'string' && (id === '.' || id === '..' || /[\s/\\\p{Cc}]/u.test(id)))
      throw new RequestValidationError(operation, key)
  }
  if (typeof time === 'string') {
    if (time.length > 32 || Date.parse(time) > Date.now())
      throw new RequestValidationError(operation, 'time')
    if (!plate.test(plate_number as string))
      throw new RequestValidationError(operation, 'plate_number')
  }
  if (earn_points === undefined) return
  if ((values.points_update_time as string).length > 32)
    throw new RequestValidationError(operation, 'points_update_time')
  if (values.point_type === 'UNIFIED_MCH_POINTS') {
    if (!values.shop_name)
      throw new RequestValidationError(operation, 'shop_name', 'invalid_combination')
  } else if (!appid) throw new RequestValidationError(operation, 'appid', 'invalid_combination')
  if (appid && !openid) throw new RequestValidationError(operation, 'openid', 'invalid_combination')
  if (!earn_points && !values.no_points_remarks)
    throw new RequestValidationError(operation, 'no_points_remarks', 'invalid_combination')
  if (earn_points !== (values.increased_points !== 0))
    throw new RequestValidationError(operation, 'increased_points', 'invalid_combination')
}

export function validBusinessCircle(model: string, data: Record<string, unknown>) {
  // 授权与取消时间都可省略，不能从展示时间推断授权状态。
  return (
    model !== 'BusinessCircleAuthorization' ||
    [data.authorize_time, data.deauthorize_time].every(
      (value) => value === undefined || (typeof value === 'string' && value.length <= 32),
    )
  )
}

export function matchesBusinessCircle(
  _model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  if (
    ['openid', 'appid', 'brandid', 'sub_mchid'].some(
      (key) => data[key] !== undefined && data[key] !== params[key],
    )
  )
    return false
  // 服务商的商圈小程序可与服务商自己的应用不同。
  const { appid: _, ...identity } = data
  return (
    data.sub_appid === undefined &&
    matchesIdentity(
      merchant.role,
      identity,
      merchant.mchId,
      params.sub_mchid as string | undefined,
      merchant.appId,
    )
  )
}
