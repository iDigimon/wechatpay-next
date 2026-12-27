import type { Merchant, MerchantIdentity } from '../auth/merchant.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { Frontend, type AppPlatform } from './index.js'

/** 转账收款或授权申请响应中原始的 package_info。APP 需要指定原生平台。 */
export type TransferLaunchParams = { package_info: string } & (
  { channel: 'jsapi' | 'miniapp'; platform?: never } | { channel: 'app'; platform: AppPlatform }
)
export interface TransferLaunch {
  mchId: string
  appId: string
  package: string
}
export interface TransferAppLaunch {
  businessType: 'requestMerchantTransfer'
  query: string
}

/** 直连商户的客户端调起参数。服务商客户端仅提供支付调起。 */
export class MerchantFrontend extends Frontend {
  readonly #merchant: MerchantIdentity
  constructor(merchant: Merchant) {
    super(merchant)
    this.#merchant = merchant.identity
    this.transfer = this.transfer.bind(this)
  }
  /** 本地生成收款或授权调起参数。APP 的 query 已编码，请勿再次编码。 */
  transfer(input: Extract<TransferLaunchParams, { channel: 'app' }>): TransferAppLaunch
  transfer(input: Extract<TransferLaunchParams, { channel: 'jsapi' | 'miniapp' }>): TransferLaunch
  transfer(input: TransferLaunchParams): TransferAppLaunch | TransferLaunch
  transfer(input: TransferLaunchParams): TransferAppLaunch | TransferLaunch {
    const operation = 'frontend.transfer'
    const { mchId, appId } = this.#merchant
    if (!appId) throw new ConfigurationError(operation, 'appId', 'missing_app_id')
    if (!hasOnlyDataFields(input, ['channel', 'platform', 'package_info']))
      throw new RequestValidationError(operation, 'params', 'unknown_field')
    const { channel, package_info, platform } = input
    if (typeof package_info !== 'string' || !/^[!-~]{1,1024}$/.test(package_info))
      throw new RequestValidationError(operation, 'package_info')
    if (channel === 'app') {
      if (platform !== 'ios' && platform !== 'android' && platform !== 'harmony')
        throw new RequestValidationError(operation, 'platform')
      return {
        businessType: 'requestMerchantTransfer',
        query:
          'mchId=' + mchId + '&appId=' + appId + '&package=' + encodeURIComponent(package_info),
      }
    }
    if (channel !== 'jsapi' && channel !== 'miniapp')
      throw new RequestValidationError(operation, 'channel')
    if (Object.hasOwn(input, 'platform')) throw new RequestValidationError(operation, 'platform')
    return { mchId, appId, package: package_info }
  }
}
