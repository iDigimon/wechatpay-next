import { validAppId, validMerchant } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import type { ParkingOrder, ParkingServiceFindParams } from '../generated/models.js'
import { hasOnlyDataFields } from './input.js'
import { validTrafficPlate, validTrafficToken } from './traffic.js'

export interface MobilePlusSignLaunchParams {
  /** 微信支付预签约接口返回的凭据，须在两小时内使用。 */
  pre_sign_token: string
  /** 交通业务分配的来源标识，限英文字母。 */
  from: string
}
export interface MobilePlusSignLaunch {
  appId: 'wx10529bd59e1364f3'
  path: string
}

/**
 * 组装 wx.navigateToMiniProgram 签约参数。用户返回后须通过通知或查约确认结果。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4071038582.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4071039421.md
 */
export function mobilePlusSignLaunch(params: MobilePlusSignLaunchParams): MobilePlusSignLaunch {
  const operation = 'mobilePlusSignLaunch'
  if (!hasOnlyDataFields(params, ['pre_sign_token', 'from']))
    throw new RequestValidationError(operation, 'params')
  const { pre_sign_token, from } = params
  if (!validTrafficToken(pre_sign_token))
    throw new RequestValidationError(operation, 'pre_sign_token')
  if (typeof from !== 'string' || !/^[a-zA-Z]+$/.test(from))
    throw new RequestValidationError(operation, 'from')
  const query = new URLSearchParams({ pre_sign_token, from, product: 'phoneplus' })
  return { appId: 'wx10529bd59e1364f3', path: 'pages/index/index?' + query }
}

type Direct = { role: 'merchant'; mchid: string; sub_mchid?: never }
type Partner = { role: 'partner'; mchid: string; sub_mchid: string }

export type ParkingServiceLaunchParams = (Direct | Partner) &
  ParkingServiceFindParams & {
    /** 小程序跳转、H5 开放标签或 App 拉起微信小程序。 */
    platform: 'miniapp' | 'h5' | 'app'
  }

const servicePath = '/pages/auth-creditpay/auth-creditpay'
const serviceUser = 'gh_518c42c65952'
type ServiceMini = {
  appId: 'wxbcad394b3d99dac9'
  path: typeof servicePath
  extraData: ParkingServiceFindParams & {
    mchid: string
    sub_mchid?: string
    trade_scene: 'PARKING'
  }
}
type ServiceWeb = { username: typeof serviceUser; path: string }
type ServiceApp = { userName: typeof serviceUser; path: string }
export type ParkingServiceLaunch = ServiceMini | ServiceWeb | ServiceApp

function checkMerchant(operation: string, params: Direct | Partner) {
  const { role, mchid, sub_mchid } = params
  if (!validMerchant(mchid)) throw new RequestValidationError(operation, 'mchid')
  if (role !== 'partner' && role !== 'merchant') throw new RequestValidationError(operation, 'role')
  if (
    role === 'partner' ? !validMerchant(sub_mchid) || sub_mchid === mchid : sub_mchid !== undefined
  )
    throw new RequestValidationError(operation, 'sub_mchid')
}

function account(value: unknown) {
  return typeof value === 'string' && /^[!-~]{1,32}$/.test(value)
}

/**
 * 组装车牌开通参数。H5 交给开放标签，App 交给微信 SDK。跳转前后均应查车牌服务状态。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4012284186.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012085969.md
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4012284235.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012085997.md
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4012284257.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012086028.md
 */
export function parkingServiceLaunch(
  params: ParkingServiceLaunchParams & { platform: 'miniapp' },
): ServiceMini
export function parkingServiceLaunch(
  params: ParkingServiceLaunchParams & { platform: 'h5' },
): ServiceWeb
export function parkingServiceLaunch(
  params: ParkingServiceLaunchParams & { platform: 'app' },
): ServiceApp
export function parkingServiceLaunch(params: ParkingServiceLaunchParams): ParkingServiceLaunch
export function parkingServiceLaunch(params: ParkingServiceLaunchParams): ParkingServiceLaunch {
  const operation = 'parkingServiceLaunch'
  if (
    !hasOnlyDataFields(params, [
      'role',
      'platform',
      'mchid',
      'sub_mchid',
      'openid',
      'plate_number',
      'plate_color',
    ])
  )
    throw new RequestValidationError(operation, 'params')
  checkMerchant(operation, params)
  const { platform, mchid, sub_mchid, openid, plate_number, plate_color } = params
  if (!account(openid)) throw new RequestValidationError(operation, 'openid')
  if (!validTrafficPlate(plate_number)) throw new RequestValidationError(operation, 'plate_number')
  if (!['BLUE', 'YELLOW', 'BLACK', 'WHITE', 'GREEN', 'LIMEGREEN'].includes(plate_color))
    throw new RequestValidationError(operation, 'plate_color')
  const extraData = {
    mchid,
    ...(sub_mchid ? { sub_mchid } : {}),
    openid,
    plate_number,
    plate_color,
    trade_scene: 'PARKING',
  } as const
  if (platform === 'miniapp') return { appId: 'wxbcad394b3d99dac9', path: servicePath, extraData }
  const path = servicePath + '?' + new URLSearchParams(extraData)
  if (platform === 'h5') return { username: serviceUser, path }
  if (platform === 'app') return { userName: serviceUser, path }
  throw new RequestValidationError(operation, 'platform')
}

type Repayer =
  | (Direct & { openid: string; sub_openid?: never; sub_appid?: never })
  | (Partner &
      (
        | { openid: string; sub_openid?: never; sub_appid?: string }
        | { openid?: never; sub_openid: string; sub_appid: string }
      ))
export type ParkingRepaymentLaunchParams = Repayer & {
  /** 每次调起使用新的随机串，最多 32 个字符。 */
  nonce_str: string
} & ({ platform: 'miniapp'; appid?: never } | { platform: 'app'; appid: string })

const repaymentPath = 'pages/invest_list/invest_list'
const repaymentApp = 'wx5e73c65404eee268'
type RepaymentMini = {
  appId: typeof repaymentApp
  path: typeof repaymentPath
  extraData: {
    appid: typeof repaymentApp
    mchid: string
    sub_mch_id?: string
    nonce_str: string
    openid?: string
    sub_appid?: string
    sub_openid?: string
  }
}
type RepaymentApp = { userName: 'gh_5e259b7a73b1'; path: string }
export type ParkingRepaymentLaunch = RepaymentMini | RepaymentApp

/** 已核对归属和金额的停车订单，只有微信垫资且明确未还款时才展示还款入口。 */
export function isParkingRepaymentDue(
  order: Pick<ParkingOrder, 'trade_state' | 'bank_type' | 'user_repaid'>,
) {
  return order.trade_state === 'SUCCESS' && order.bank_type === 'BPA' && order.user_repaid === 'N'
}

/**
 * 组装微信垫资还款参数。小程序使用 navigator 组件，App 使用 WXLaunchMiniProgram。
 * 参数表与展示代码不一致，按字段表发送 mchid、sub_mch_id 和小程序固定 appid。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4012284369.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012086207.md
 */
export function parkingRepaymentLaunch(
  params: ParkingRepaymentLaunchParams & { platform: 'miniapp' },
): RepaymentMini
export function parkingRepaymentLaunch(
  params: ParkingRepaymentLaunchParams & { platform: 'app' },
): RepaymentApp
export function parkingRepaymentLaunch(params: ParkingRepaymentLaunchParams): ParkingRepaymentLaunch
export function parkingRepaymentLaunch(
  params: ParkingRepaymentLaunchParams,
): ParkingRepaymentLaunch {
  const operation = 'parkingRepaymentLaunch'
  if (
    !hasOnlyDataFields(params, [
      'role',
      'platform',
      'mchid',
      'sub_mchid',
      'appid',
      'nonce_str',
      'openid',
      'sub_openid',
      'sub_appid',
    ])
  )
    throw new RequestValidationError(operation, 'params')
  checkMerchant(operation, params)
  const { platform, mchid, sub_mchid, appid, nonce_str, openid, sub_openid, sub_appid } = params
  if (platform !== 'app' && platform !== 'miniapp')
    throw new RequestValidationError(operation, 'platform')
  if (platform === 'app' ? !validAppId(appid) : appid !== undefined)
    throw new RequestValidationError(operation, 'appid')
  if (!account(nonce_str)) throw new RequestValidationError(operation, 'nonce_str')
  if (sub_appid !== undefined && (!sub_mchid || !validAppId(sub_appid)))
    throw new RequestValidationError(operation, 'sub_appid')
  if (
    sub_openid === undefined
      ? !account(openid)
      : !sub_appid || !account(sub_openid) || openid !== undefined
  )
    throw new RequestValidationError(operation, 'openid', 'invalid_combination')
  const data = {
    mchid,
    ...(sub_mchid ? { sub_mch_id: sub_mchid } : {}),
    nonce_str,
    ...(sub_appid ? { sub_appid } : {}),
    ...(sub_openid ? { sub_openid } : { openid: openid! }),
  }
  if (platform === 'miniapp')
    return { appId: repaymentApp, path: repaymentPath, extraData: { appid: repaymentApp, ...data } }
  return {
    userName: 'gh_5e259b7a73b1',
    path: repaymentPath + '?' + new URLSearchParams({ appid, ...data }),
  }
}
