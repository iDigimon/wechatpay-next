import { RequestValidationError } from '../core/errors.js'
import type { ProductUserPreSendToken } from '../generated/models.js'
import { checkInput, hasOnlyDataFields, isRecord } from './input.js'

export interface ProductCouponReceiveLaunch {
  businessType: 'wxpayCouponUse'
  extraData: {
    action: 'receiveCoupon'
    /** 五分钟内使用的预发券凭据，勿记录或与其他用户共享。 */
    token: string
  }
}

export interface ProductCouponUseLaunchParams {
  /** 已与当前用户和批次核对的券码。 */
  couponCode: string
  /** 本张券对应的实际批次号，多次优惠也要逐张核对。 */
  stockId: string
  /** 已核对为领券账号、已登录其他账号或尚未登录。 */
  authState: 'verified' | 'invalidCredentials' | 'unauthenticated'
}

export interface ProductCouponUseLaunch {
  businessType: 'wxpayCouponUse'
  extraData: ProductCouponUseLaunchParams
}

export function validProductToken(value: unknown): value is string {
  return typeof value === 'string' && /^[!-~]{1,1024}$/.test(value)
}

export function validProductCode(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9A-Za-z_-]{1,40}$/.test(value)
}

/**
 * 将单券或券组的预发券结果组装为小程序 wx.openBusinessView 领券参数。
 * 预发券接口未返回到期时间，请在原用户会话中立即使用，不要缓存。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4016434346.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4016435568.md
 */
export function productCouponReceiveLaunch(
  input: ProductUserPreSendToken,
): ProductCouponReceiveLaunch {
  const operation = 'productCouponReceiveLaunch'
  try {
    checkInput(input)
  } catch {
    throw new RequestValidationError(operation, 'token')
  }
  if (!isRecord(input) || !validProductToken(input.token))
    throw new RequestValidationError(operation, 'token')
  return {
    businessType: 'wxpayCouponUse',
    extraData: { action: 'receiveCoupon', token: input.token },
  }
}

/**
 * 生成小程序 wx.openBusinessView 核销组件参数，必须由服务端判断登录状态。
 * 组件只引导选品，实际核销结果以服务端核销接口和查券为准。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4016110739.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4016435640.md
 */
export function productCouponUseLaunch(
  params: ProductCouponUseLaunchParams,
): ProductCouponUseLaunch {
  const operation = 'productCouponUseLaunch'
  if (!hasOnlyDataFields(params, ['couponCode', 'stockId', 'authState']))
    throw new RequestValidationError(operation, 'params')
  const { couponCode, stockId, authState } = params
  if (!validProductCode(couponCode)) throw new RequestValidationError(operation, 'couponCode')
  if (typeof stockId !== 'string' || !/^[0-9A-Za-z_-]{1,40}$/.test(stockId))
    throw new RequestValidationError(operation, 'stockId')
  if (!['verified', 'invalidCredentials', 'unauthenticated'].includes(authState))
    throw new RequestValidationError(operation, 'authState')
  return { businessType: 'wxpayCouponUse', extraData: { couponCode, stockId, authState } }
}
