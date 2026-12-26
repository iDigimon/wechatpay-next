import { RequestValidationError } from '../core/errors.js'
import { hasOnlyDataFields } from './input.js'

type ConfirmView = { businessType: 'wxpayScoreUse' }
type ConfirmResults = {
  /** 公众号使用 wx.invoke('openBusinessView', ...) 。 */
  jsapi: ConfirmView & { queryString: string }
  /** Android、iOS 和鸿蒙使用原生 OpenSDK。 */
  app: ConfirmView & { query: string; extInfo: '{"miniProgramType":0}' }
  /** 小程序使用 wx.openBusinessView。 */
  miniapp: ConfirmView & { extraData: { package: string } }
  /** 兼容 wx.navigateToMiniProgram 的旧跳转方式。 */
  miniapp_legacy: {
    appId: 'wxd8f3793ea3b935b8'
    path: 'pages/use/use'
    extraData: { package: string }
  }
}

export interface PayScoreConfirmLaunchParams {
  channel: keyof ConfirmResults
  /** 由支付分创单接口返回。请保持原值，仅交给对应用户，不写入日志。 */
  package: string
}

export type PayScoreConfirmLaunchResult<C extends keyof ConfirmResults = keyof ConfirmResults> =
  ConfirmResults[C]

// 各调起页表格中标注 128，正文和创建订单的说明为 300，官方示例也超过 128。
export function validScorePackage(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,300}$/.test(value)
}

/**
 * 组装支付分确认页参数。直连商户和服务商均使用创单返回的 package。
 * 前端可能收不到 query_id，返回商户后应按原 out_order_no 在服务端查单。
 * @see https://pay.weixin.qq.com/doc/v3/merchant/4012587949.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4012607510.md
 */
export function payScoreConfirmLaunch<C extends keyof ConfirmResults>(
  params: PayScoreConfirmLaunchParams & { channel: C },
): PayScoreConfirmLaunchResult<C>
export function payScoreConfirmLaunch(
  params: PayScoreConfirmLaunchParams,
): PayScoreConfirmLaunchResult {
  const operation = 'payScoreConfirmLaunch'
  if (!hasOnlyDataFields(params, ['channel', 'package']))
    throw new RequestValidationError(operation, 'params')
  const { channel, package: token } = params
  if (!validScorePackage(token)) throw new RequestValidationError(operation, 'package')
  const businessType = 'wxpayScoreUse' as const
  const query = 'package=' + encodeURIComponent(token)
  switch (channel) {
    case 'jsapi':
      return { businessType, queryString: query }
    case 'app':
      return { businessType, query, extInfo: '{"miniProgramType":0}' }
    case 'miniapp':
      return { businessType, extraData: { package: token } }
    case 'miniapp_legacy':
      return { appId: 'wxd8f3793ea3b935b8', path: 'pages/use/use', extraData: { package: token } }
    default:
      throw new RequestValidationError(operation, 'channel')
  }
}
