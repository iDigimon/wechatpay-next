import { validMerchant } from '../auth/shared.js'
import { TrustStore, type TrustConfig, type SignatureHeaders } from '../auth/platform.js'
import { CallbackError, ConfigurationError } from '../core/errors.js'
import { events, type EventMap } from '../generated/events.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { unwrap } from './envelope.js'

export { CallbackError, ConfigurationError }
export type { EventMap, SignatureHeaders }
export type { EncryptedResource, Notification } from './envelope.js'
export type {
  PaidTransaction,
  RefundNotificationData,
  PartnerPaidTransaction,
  PartnerRefundNotificationData,
} from '../generated/models.js'
export type { PlatformKey } from '../auth/platform.js'
export type Scenario = keyof EventMap
type PartnerScenario = Extract<Scenario, `partner_${string}`>
export interface NotificationConfig extends TrustConfig {
  /** 普通商户号或接收通知的服务商商户号。 */
  mchId: string
  /** 32 字节的 APIv3 密钥，不接受商户私钥。 */
  apiV3Key: string | Uint8Array
}
export type NotificationRequest<S extends Scenario = Scenario> = {
  [K in S]: {
    /** 商户服务端指定的可信场景。 */
    scenario: K
    /** 服务商可按可信路由指定预期子商户号。共用入口须在入账前按本地订单核对。 */
    subMchId?: K extends PartnerScenario ? string : never
    headers: SignatureHeaders
    /** JSON 中间件处理前保留的原始请求体。 */
    rawBody: Uint8Array
  }
}[S]
type Acknowledgement = { status: 204; headers: Record<string, string>; body: null }
type Rejection = { status: 500; headers: Record<string, string>; body: string }
/** 可直接交给 new Response(reply.body, reply)，204 不携带正文。 */
export type NotificationReply = Acknowledgement | Rejection

/** 只接收指定子商户的服务商通知，单次请求不能改绑。 */
export interface SubMerchantNotifications {
  parse<S extends PartnerScenario>(
    request: NotificationRequest<S> & { subMchId?: never },
  ): Promise<EventMap[S]>
  acknowledge(): Acknowledgement
  reject(): Rejection
}

const requestFields = ['scenario', 'headers', 'rawBody', 'subMchId']

function expectedSubMerchant<S extends Scenario>(
  request: NotificationRequest<S>,
  boundId?: string,
) {
  if (!hasOnlyDataFields(request, requestFields)) throw new CallbackError('INPUT')
  const rule = events.find((event) => event.scenario === request.scenario)
  if (!rule) throw new CallbackError('INPUT')
  const supplied = Object.hasOwn(request, 'subMchId')
  if (boundId !== undefined) {
    if (rule.role !== 'partner' || supplied) throw new CallbackError('INPUT')
    return boundId
  }
  if (!supplied) return undefined
  const { subMchId } = request
  if (rule.role !== 'partner' || !validMerchant(subMchId)) throw new CallbackError('INPUT')
  return subMchId
}

/** 独立接收普通商户或服务商 V3 通知，无需出站客户端。 */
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
    this.parse = this.parse.bind(this)
    this.forSubMerchant = this.forSubMerchant.bind(this)
  }
  /** 在启动时绑定可信配置中的子商户号，配置为空或非法时立即报错。 */
  forSubMerchant(subMchId: string): SubMerchantNotifications {
    if (!validMerchant(subMchId)) throw new ConfigurationError('notifications', 'subMchId')
    return {
      parse: (request) => this.#parse(request, subMchId),
      acknowledge: this.acknowledge,
      reject: this.reject,
    }
  }
  /** 先验证原始通知，再解密并核对场景和商户。此方法不会自动应答。 */
  parse<S extends Scenario>(request: NotificationRequest<S>): Promise<EventMap[S]> {
    return this.#parse(request)
  }
  async #parse<S extends Scenario>(
    request: NotificationRequest<S>,
    boundId?: string,
  ): Promise<EventMap[S]> {
    const subMchId = expectedSubMerchant(request, boundId)
    if (
      !(request.rawBody instanceof Uint8Array) ||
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
    return unwrap(request.scenario, raw, this.#mchId, this.#key, subMchId)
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
