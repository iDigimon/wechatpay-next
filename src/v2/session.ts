import { ConfigurationError } from '../core/errors.js'
import type { RequestObserver } from '../core/request-options.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { register, type Role } from './binding.js'
import { snapshot, type Credentials } from './credentials.js'
import { V2Executor } from './execute.js'
import { V2Frontend, type V2PaymentParams, type V2PaymentResult } from './frontend.js'
import { MiniRedPacketGrants } from './mini-red-packet.js'
import { bindNotifications, type NotificationsFor } from './notifications.js'
import { partnerPapayFrontend, type PartnerPapayFrontend } from './papay-frontend.js'
import { credentials } from './sign.js'
import type { V2TransportOptions } from './transport.js'

export type SessionOptions = V2TransportOptions & {
  credentials: Credentials
  timeout?: number
  onRequest?: RequestObserver
}

type PaymentParams<R extends Role> = R extends 'merchant'
  ? V2PaymentParams & { sub_mch_id?: never; sub_appid?: never }
  : Exclude<V2PaymentParams, { channel: 'app'; sub_mch_id?: never }>

/** 按商户角色限制调起参数，独立导出 payment 时保留渠道与返回类型的对应关系。 */
export interface V2PaymentMethod<R extends Role> {
  <C extends V2PaymentParams['channel']>(
    params: PaymentParams<R> & { channel: C },
  ): Promise<V2PaymentResult<C>>
}

export type MerchantFrontend = Omit<V2Frontend, 'payment'> & {
  payment: V2PaymentMethod<'merchant'>
}
export interface PartnerFrontend {
  payment: V2PaymentMethod<'partner'>
  papay: PartnerPapayFrontend
}

function session<R extends Role>(target: object, role: R, options: SessionOptions) {
  if (
    !hasOnlyDataFields(options, [
      'credentials',
      'transport',
      'certificate',
      'certificateTransport',
      'timeout',
      'onRequest',
    ])
  )
    throw new ConfigurationError('v2', 'options', 'unknown_field')
  const source = snapshot(options.credentials)
  const config = credentials(source)
  const packets = new MiniRedPacketGrants()
  const executor = new V2Executor(options, config, packets, source)
  register(target, role, executor)
  const frontend = new V2Frontend(config, packets, role)
  return { frontend, notifications: bindNotifications(config, role), config }
}

/** V2 普通商户会话。为每个实例分别维护银行卡公钥与小程序红包授权。 */
export class Client {
  declare private readonly merchantSession: void
  readonly frontend: MerchantFrontend
  readonly notifications: NotificationsFor<'merchant'>
  constructor(options: SessionOptions) {
    const { frontend, notifications } = session(this, 'merchant', options)
    this.frontend = frontend as MerchantFrontend
    this.notifications = notifications
  }
}

/** V2 服务商会话。子商户号和子应用在每次操作时传入。 */
export class PartnerClient {
  declare private readonly partnerSession: void
  readonly frontend: PartnerFrontend
  readonly notifications: NotificationsFor<'partner'>
  constructor(options: SessionOptions) {
    const { frontend, notifications, config } = session(this, 'partner', options)
    this.frontend = {
      payment: frontend.payment as PartnerFrontend['payment'],
      papay: partnerPapayFrontend(config),
    }
    this.notifications = notifications
  }
}
