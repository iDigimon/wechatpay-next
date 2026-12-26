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
import { DeveloperSigner, type X402Credentials } from './auth.js'
import { preorderBody, type X402PreorderParams } from './preorder.js'
import {
  Deliveries,
  paymentCode,
  type X402DeliveryOptions,
  type X402PreorderResult,
} from './response.js'
import {
  X402RequestsTransport,
  type X402Transport,
  type X402TransportRequest,
} from './transport.js'

export type X402RequestOptions = Pick<RequestOptions, 'timeout' | 'signal'>
export type X402RequestDetails = RequestDetails<'x402'>

export interface X402ClientOptions extends X402Credentials {
  /** 请求总时限，单位毫秒，默认 10000。 */
  timeout?: number
  /** 每次请求完成后给出脱敏元数据，不会触发重试。 */
  onRequest?: RequestObserver<'x402'>
  /** 自定义传输可接触订单和签名，须自行保证 HTTPS、响应来源与禁止重放。 */
  transport?: X402Transport
}

/** 单一 SKILLHUB 服务开发者的 AI 支付客户端，不接收商户凭据。 */
export class X402Client {
  readonly #signer: DeveloperSigner
  readonly #transport: X402Transport
  readonly #defaults
  readonly #deliveries = new Deliveries()

  constructor(config: X402ClientOptions) {
    if (
      !hasOnlyDataFields(config, [
        'developerPlatform',
        'developerId',
        'pubKeyId',
        'developerPrivateKey',
        'timeout',
        'onRequest',
        'transport',
      ])
    )
      throw new ConfigurationError('x402', 'options', 'unknown_field')
    this.#signer = new DeveloperSigner(config)
    this.#defaults = requestDefaults<'x402'>('x402', config)
    if (config.transport !== undefined && typeof config.transport?.send !== 'function')
      throw new ConfigurationError('x402', 'transport', 'invalid_transport')
    this.#transport = config.transport ?? new X402RequestsTransport()
  }

  /**
   * x402 预下单。先完成普通下单，再用原单支付信息换取一次性凭证。失败不自动重发。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md
   */
  readonly preorder = (
    params: X402PreorderParams,
    options: X402RequestOptions = {},
  ): APIPromise<X402PreorderResult> => new APIPromise(this.#execute(params, options))

  /** 将本客户端尚未交付且有效的原始结果转换为带 WeixinPay-Required 的响应。 */
  readonly paymentRequired = (
    result: X402PreorderResult,
    options: X402DeliveryOptions = {},
  ): Response => this.#deliveries.deliver(result, options)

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
