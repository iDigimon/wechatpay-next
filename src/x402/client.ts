import { systemSources } from '../auth/shared.js'
import { APIPromise, type WithResponse } from '../core/api-promise.js'
import { Deadline } from '../core/deadline.js'
import {
  ConfigurationError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
} from '../core/errors.js'
import type { RequestOptions } from '../core/operation.js'
import {
  observeRequest,
  requestDefaults,
  requestOptions,
  type RequestObserver,
  type RequestDetails,
} from '../core/request-options.js'
import { x402Route as route } from '../generated/x402.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { discard, readBody } from '../transport/body.js'
import type { DeveloperSigner, X402Credentials } from './auth.js'
import { Credentials, credentialFields, signerFor } from './credentials.js'
import type { OrderAPI } from './order.js'
import { preorderBody, type X402PreorderParams } from './preorder.js'
import { Deliveries, paymentCode, type X402PreorderResult } from './response.js'
import {
  X402RequestsTransport,
  type X402Transport,
  type X402TransportRequest,
} from './transport.js'

export type X402RequestOptions = Pick<RequestOptions, 'timeout' | 'signal'>
export type X402RequestDetails = RequestDetails<'x402'>

interface ConnectionOptions {
  /** 请求总时限，单位毫秒，默认 10000。 */
  timeout?: number
  /** 每次请求完成后给出脱敏元数据，不会触发重试。 */
  onRequest?: RequestObserver<'x402'>
  /** 自定义传输可接触订单和签名，须自行保证 HTTPS、响应来源与禁止重放。 */
  transport?: X402Transport
}

export interface X402ClientOptions extends X402Credentials, ConnectionOptions {}
export interface ClientOptions extends ConnectionOptions {
  credentials: Credentials
}

const connectionFields = ['timeout', 'onRequest', 'transport'] as const
export let bindOrders: (client: Client) => OrderAPI

/** 绑定开发者身份和传输。每个客户端单独管理一次性交付记录。 */
export class Client {
  readonly #signer: DeveloperSigner
  readonly #transport: X402Transport
  readonly #defaults
  readonly #deliveries = new Deliveries()

  constructor(config: ClientOptions) {
    if (!hasOnlyDataFields(config, ['credentials', ...connectionFields]))
      throw new ConfigurationError('x402', 'options', 'unknown_field')
    this.#signer = signerFor(config.credentials)
    this.#defaults = requestDefaults<'x402'>('x402', config)
    if (config.transport !== undefined && typeof config.transport?.send !== 'function')
      throw new ConfigurationError('x402', 'transport', 'invalid_transport')
    this.#transport = config.transport ?? new X402RequestsTransport()
  }

  // 只有真正的 x402 客户端可绑定。多个订单 API 共享当前实例的交付记录。
  static {
    bindOrders = (client) => {
      if (!(client instanceof Client) || !(#deliveries in client))
        throw new ConfigurationError('x402', 'client')
      return {
        preorder: (params, options = {}) => new APIPromise(client.#execute(params, options)),
        paymentRequired: (result, options = {}) => client.#deliveries.deliver(result, options),
      }
    }
  }

  async #execute(
    params: X402PreorderParams,
    options: X402RequestOptions,
  ): Promise<WithResponse<X402PreorderResult>> {
    const { id, origin, method, path: target } = route
    const { timeout, signal } = requestOptions(id, options, this.#defaults)
    const deadline = new Deadline(id, timeout, signal)
    try {
      deadline.check()
      const timestamp = systemSources.now()
      const { body, expires } = preorderBody(params, timestamp)
      const Authorization = this.#signer.authorization(timestamp, systemSources.nonce(), body)
      const headers = {
        Authorization,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }
      deadline.check()
      return await this.#send(
        { origin, target, method, headers, body, signal: deadline.signal },
        deadline,
        expires,
      )
    } finally {
      deadline.close()
    }
  }

  async #send(request: X402TransportRequest, deadline: Deadline, expires: number) {
    const { id } = route
    const start = performance.now()
    let status: number | undefined
    try {
      let response: Response
      try {
        response = await deadline.wait(this.#transport.send(request), discard)
      } catch {
        deadline.check()
        throw new ConnectionError(id)
      }
      if (!(response instanceof Response)) throw new ResponseValidationError(id)
      status = response.status
      if (
        response.redirected ||
        (response.url && response.url !== route.origin + route.path) ||
        response.bodyUsed ||
        response.body?.locked
      ) {
        discard(response)
        throw new ResponseValidationError(id)
      }
      if (status !== route.status && (status < 400 || status >= 600)) {
        discard(response)
        throw new HTTPError(id, status)
      }
      let bytes: Buffer
      try {
        bytes = await readBody(id, response, deadline, 16 * 1024)
      } catch (error) {
        deadline.check()
        if (error instanceof ResponseValidationError) throw new ResponseValidationError(id)
        throw new ConnectionError(id)
      }
      deadline.check()
      const data = this.#deliveries.issue(paymentCode(bytes, status), expires)
      return { data, response: { status, headers: new Headers() } }
    } finally {
      observeRequest(this.#defaults.onRequest, 'x402', id, 1, start, status)
    }
  }
}

/** 单一 SKILLHUB 服务开发者的 AI 支付客户端。保留原有扁平配置和调用方式。 */
export class X402Client extends Client {
  /**
   * x402 预下单。先完成普通下单，再用原单支付信息换取一次性凭证。失败不自动重发。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md
   */
  readonly preorder: OrderAPI['preorder']
  /** 将本客户端尚未交付且有效的原始结果转换为带 WeixinPay-Required 的响应。 */
  readonly paymentRequired: OrderAPI['paymentRequired']

  constructor(config: X402ClientOptions) {
    if (!hasOnlyDataFields(config, [...credentialFields, ...connectionFields]))
      throw new ConfigurationError('x402', 'options', 'unknown_field')
    // 旧入口接受不可枚举的数据属性，拆分配置时也保留原有传输和超时。
    const {
      developerPlatform,
      developerId,
      pubKeyId,
      developerPrivateKey,
      timeout,
      transport,
      onRequest,
    } = config
    super({
      credentials: new Credentials({
        developerPlatform,
        developerId,
        pubKeyId,
        developerPrivateKey,
      }),
      ...(timeout === undefined ? {} : { timeout }),
      ...(transport === undefined ? {} : { transport }),
      ...(onRequest === undefined ? {} : { onRequest }),
    })
    const orders = bindOrders(this)
    this.preorder = orders.preorder
    this.paymentRequired = orders.paymentRequired
  }
}
