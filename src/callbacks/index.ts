import { validMerchant } from '../auth/merchant.js'
import { TrustStore, type TrustConfig, type SignatureHeaders } from '../auth/platform.js'
import { CallbackError, ConfigurationError } from '../core/errors.js'
import type { EventMap } from '../generated/events.js'
import { unwrap } from './envelope.js'

export { CallbackError, ConfigurationError }
export type { EventMap, SignatureHeaders }
export type { EncryptedResource, Notification } from './envelope.js'
export type { PaidTransaction, RefundNotificationData } from '../generated/models.js'
export type { PlatformKey } from '../auth/platform.js'
export type Scenario = keyof EventMap
export interface NotificationConfig extends TrustConfig {
  mchId: string
  /** 32 字节的 APIv3 密钥，不接受商户私钥。 */
  apiV3Key: string | Uint8Array
}
export interface NotificationRequest<S extends Scenario = Scenario> {
  /** 商户服务端指定的可信场景。 */
  scenario: S
  headers: SignatureHeaders
  /** JSON 中间件处理前保留的原始请求体。 */
  rawBody: Uint8Array
}
type Acknowledgement = { status: 204; headers: Record<string, string>; body: null }
type Rejection = { status: 500; headers: Record<string, string>; body: string }
/** 可直接交给 new Response(reply.body, reply)，204 不携带正文。 */
export type NotificationReply = Acknowledgement | Rejection
/** 独立接收普通商户 V3 通知，无需出站客户端。 */
export class Notifications {
  readonly #mchId: string
  readonly #trust: TrustStore
  readonly #key: Buffer
  constructor(config: NotificationConfig) {
    if (!validMerchant(config?.mchId)) throw new ConfigurationError('notifications', 'mchId')
    if (Object.keys(config).some((key) => !['mchId', 'platformKeys', 'apiV3Key'].includes(key)))
      throw new ConfigurationError('notifications', 'options', 'unknown_field')
    if (typeof config.apiV3Key !== 'string' && !(config.apiV3Key instanceof Uint8Array))
      throw new ConfigurationError('notifications', 'apiV3Key', 'invalid_key')
    this.#mchId = config.mchId
    this.#key = Buffer.from(config.apiV3Key)
    if (this.#key.length !== 32)
      throw new ConfigurationError('notifications', 'apiV3Key', 'invalid_key')
    this.#trust = new TrustStore(config, Math.floor(Date.now() / 1000))
  }
  /** 先验证原始通知，再解密并核对场景和商户。此方法不会自动应答。 */
  async parse<S extends Scenario>(request: NotificationRequest<S>): Promise<EventMap[S]> {
    if (
      !(request?.rawBody instanceof Uint8Array) ||
      !request.rawBody.length ||
      request.rawBody.length > 2 * 1024 * 1024
    )
      throw new CallbackError('INPUT')
    const raw = Buffer.from(request.rawBody)
    try {
      this.#trust.verify('notifications.parse', request.headers, raw, Math.floor(Date.now() / 1000))
    } catch {
      throw new CallbackError('SIGNATURE')
    }
    return unwrap(request.scenario, raw, this.#mchId, this.#key)
  }
  /** 在可靠持久化或确认已处理后才应答成功。 */
  acknowledge(): Acknowledgement {
    return { status: 204, headers: {}, body: null }
  }
  /** 返回统一失败信息，不包含业务数据。 */
  reject(): Rejection {
    return {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FAIL', message: '处理失败' }),
    }
  }
}
