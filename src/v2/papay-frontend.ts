import { systemSources } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { checkInput, isRecord } from '../resources/input.js'
import { type Input, validateFields } from './fields.js'
import { entrustFields, entrustQuery, validatePapayText } from './papay-fields.js'
import type { V2Result } from './response.js'
import { sign, verify, type V2Credentials, type V2SignType } from './sign.js'
import type { Fields } from './xml.js'

const jsapi = { ...entrustFields, plan_id: 'positiveInt32', 'return_web?': 'one' } as const
const miniapp = { ...entrustFields, 'outerid?': Number.POSITIVE_INFINITY } as const

/** 公众号模板 ID 用正整数，return_web 为 1 时允许返回原网页。 */
export type V2PapayJsapiParams = Input<typeof jsapi>
/** 小程序模板 ID 用数字字符串。outerid 是商户自己的用户标识。 */
export type V2PapayMiniappParams = Input<typeof miniapp>

export interface V2PapayMiniappLaunch {
  appId: 'wxbd687630cd02ce1d'
  path: 'pages/index/index'
  extraData: V2PapayMiniappParams & {
    appid: string
    mch_id: string
    timestamp: number
    sign: string
  }
}

export interface V2PapayAppLaunch {
  userName: string
  path: string
  miniprogramType: 0
}

type PreEntrust = V2Result<'papay.preEntrustWeb'>
type Ticket = { pre_entrustweb_id: string }
type Legacy = {
  ios: { businessType: 12; queryInfoDic: Ticket }
  android: { businessType: 12; queryInfo: Ticket }
}
export type V2PapayLegacyAppLaunch<P extends keyof Legacy> = Legacy[P]

export interface V2PapayFrontend {
  /** 生成公众号纯签约跳转地址。请用 location.href 打开原地址。 */
  jsapi(params: V2PapayJsapiParams): Promise<string>
  /** 生成 wx.navigateToMiniProgram 参数，含已编码一次的 notify_url。 */
  miniapp(params: V2PapayMiniappParams): Promise<V2PapayMiniappLaunch>
  /** 验签并提取 WXLaunchMiniProgram 参数，预签约成功后应立即调起。 */
  app(result: PreEntrust): Promise<V2PapayAppLaunch>
  /** 仅限已有 OpenBusinessWebview 权限的存量模板。 */
  legacyApp<P extends keyof Legacy>(
    result: PreEntrust,
    platform: P,
  ): Promise<V2PapayLegacyAppLaunch<P>>
}

function launchTime(operation: string) {
  const timestamp = systemSources.now()
  if (!/^\d{10}$/.test(String(timestamp))) throw new RequestValidationError(operation, 'timestamp')
  return timestamp
}

// 调起前以同一份快照复核签名与身份，算法由服务端入口指定。
export function checkedPapayResponse(
  operation: string,
  result: unknown,
  config: Required<V2Credentials>,
  algorithm: V2SignType,
  field: 'result' | 'order',
  sub?: Fields,
) {
  const fields: Fields = {}
  try {
    checkInput(result)
    if (!isRecord(result)) throw new Error()
    // 调用方可能将身份字段改为不可枚举，复核时也必须纳入签名与商户匹配。
    for (const key of Object.getOwnPropertyNames(result)) {
      const value = result[key]
      if (typeof value !== 'string' || !value.isWellFormed()) throw new Error()
      fields[key] = value
    }
  } catch {
    throw new RequestValidationError(operation, field)
  }
  verify(operation, fields, config.apiV2Key, algorithm)
  if (
    fields.appid !== config.appId ||
    fields.mch_id !== config.mchId ||
    fields.sub_mch_id !== sub?.sub_mch_id ||
    fields.sub_appid !== sub?.sub_appid ||
    fields.return_code !== 'SUCCESS' ||
    fields.result_code !== 'SUCCESS' ||
    !fields.nonce_str?.trim() ||
    fields.nonce_str.length > 32
  )
    throw new RequestValidationError(operation, field)
  return fields
}

function checkedTicket(
  operation: string,
  result: PreEntrust,
  config: Required<V2Credentials>,
  sub?: Fields,
) {
  const fields = checkedPapayResponse(operation, result, config, config.signType, 'result', sub)
  if (!fields.pre_entrustweb_id?.trim() || fields.pre_entrustweb_id.length > 128)
    throw new RequestValidationError(operation, 'result')
  return fields
}

export function papayFrontend(config: Required<V2Credentials>): V2PapayFrontend {
  const { apiV2Key, appId, mchId } = config
  const identity = { appid: appId, mch_id: mchId }

  return {
    async jsapi(params) {
      const operation = 'v2.frontend.papay.jsapi'
      const input = validateFields(operation, jsapi, params)
      validatePapayText(operation, input)
      const fields = {
        ...identity,
        ...input,
        version: '1.0',
        timestamp: String(launchTime(operation)),
      }
      const query = entrustQuery({ ...fields, sign: sign(fields, apiV2Key, 'MD5') })
      return 'https://api.mch.weixin.qq.com/papay/entrustweb?' + query
    },
    async miniapp(params) {
      const operation = 'v2.frontend.papay.miniapp'
      const input = validateFields(operation, miniapp, params)
      validatePapayText(operation, input)
      const timestamp = launchTime(operation)
      const fields = { ...identity, ...input, timestamp: String(timestamp) }
      // 小程序签名用原值。字段表要求回调地址在传输时编码一次。
      const serial = input.request_serial!
      return {
        appId: 'wxbd687630cd02ce1d',
        path: 'pages/index/index',
        extraData: {
          ...identity,
          plan_id: input.plan_id!,
          contract_code: input.contract_code!,
          contract_display_account: input.contract_display_account!,
          request_serial: Number.isSafeInteger(Number(serial)) ? Number(serial) : serial,
          notify_url: encodeURIComponent(input.notify_url!),
          ...(input.outerid !== undefined ? { outerid: input.outerid } : {}),
          timestamp,
          sign: sign(fields, apiV2Key, 'MD5'),
        },
      }
    },
    app: (result) => launchApp(config, result),
    legacyApp: (result, platform) => launchLegacy(config, result, platform),
  }
}

async function launchLegacy<P extends keyof Legacy>(
  config: Required<V2Credentials>,
  result: PreEntrust,
  platform: P,
  sub?: Fields,
): Promise<Legacy[P]>
async function launchLegacy(
  config: Required<V2Credentials>,
  result: PreEntrust,
  platform: keyof Legacy,
  sub?: Fields,
) {
  const operation = 'v2.frontend.papay.legacyApp'
  if (platform !== 'ios' && platform !== 'android')
    throw new RequestValidationError(operation, 'platform')
  const ticket = checkedTicket(operation, result, config, sub)
  const query = { pre_entrustweb_id: ticket.pre_entrustweb_id! }
  return platform === 'ios'
    ? { businessType: 12 as const, queryInfoDic: query }
    : { businessType: 12 as const, queryInfo: query }
}

async function launchApp(
  config: Required<V2Credentials>,
  result: PreEntrust,
  sub?: Fields,
): Promise<V2PapayAppLaunch> {
  const operation = 'v2.frontend.papay.app'
  const { miniprogram_username: userName, miniprogram_path: path } = checkedTicket(
    operation,
    result,
    config,
    sub,
  )
  if (!userName?.trim() || userName.length > 32 || !path?.trim() || path.length > 256)
    throw new RequestValidationError(operation, 'miniprogram_username|miniprogram_path')
  return { userName, path, miniprogramType: 0 }
}

type SubIdentity = { sub_mch_id: string; sub_appid?: string }
export interface PartnerPapayFrontend {
  app(result: PreEntrust, expected: SubIdentity): Promise<V2PapayAppLaunch>
  legacyApp<P extends keyof Legacy>(
    result: PreEntrust,
    platform: P,
    expected: SubIdentity,
  ): Promise<Legacy[P]>
}
export function partnerPapayFrontend(config: Required<V2Credentials>): PartnerPapayFrontend {
  const identity = (input: SubIdentity) =>
    validateFields('v2.frontend.papay', { sub_mch_id: 'merchant', 'sub_appid?': 'app' }, input)
  return {
    async app(result, expected) {
      return launchApp(config, result, identity(expected))
    },
    async legacyApp(result, platform, expected) {
      return launchLegacy(config, result, platform, identity(expected))
    },
  }
}
