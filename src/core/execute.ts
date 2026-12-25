import { setTimeout as sleep } from 'node:timers/promises'
import pkg from 'wechatpay-next/package.json' with { type: 'json' }
import { Merchant, type MerchantConfig } from '../auth/merchant.js'
import { systemSources, type Sources } from '../auth/shared.js'
import { TrustStore, type TrustConfig } from '../auth/platform.js'
import { operations, type RequestMap } from '../generated/routes.js'
import { validate } from '../resources/validate.js'
import { RequestsTransport, type Transport } from '../transport/requests.js'
import { connectionFailure } from '../transport/failure.js'
import { decode, discard } from '../transport/decode.js'
import { APIPromise, type WithResponse } from './api-promise.js'
import { Deadline } from './deadline.js'
import type { RequestOptions } from './operation.js'
import {
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPayError,
} from './errors.js'
import {
  requestDefaults,
  requestOptions,
  observeRequest,
  type RequestObserver,
} from './request-options.js'

const userAgent = `${pkg.name}/${pkg.version}`

export interface ClientOptions extends MerchantConfig, TrustConfig, Omit<RequestOptions, 'signal'> {
  /** 同时配置多把公钥或证书时显式指定出站材料。 */
  activePlatformId?: string
  /** 仅注入可信的传输实现。 */
  transport?: Transport
  /** 每次 HTTP 尝试完成时收到一次不含请求和正文的事件。 */
  onRequest?: RequestObserver
}
const clientFields = {
  appId: true,
  mchId: true,
  merchantPrivateKey: true,
  merchantSerialNo: true,
  platformKeys: true,
  activePlatformId: true,
  timeout: true,
  maxRetries: true,
  transport: true,
  onRequest: true,
} satisfies Record<keyof ClientOptions, true>

function prepare(name: keyof RequestMap, input: unknown, merchant: Merchant, deadline: Deadline) {
  const routes = operations.filter((o) => o.name === name)
  const first = routes[0]
  if (!first || routes.some((op) => op.role !== merchant.role)) throw new PermissionError(name)
  if (routes.length === 1) deadline.operation = first.id
  deadline.check()
  const params = validate(deadline.operation, first.params, input)
  const op = routes.find((r) =>
    Array.from(r.path.matchAll(/\{(\w+)\}/g)).every((m) => params[m[1]!] !== undefined),
  )
  if (!op) throw new RequestValidationError(name, 'path')
  deadline.operation = op.id
  const rest = { ...params }
  const path = op.path.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = rest[key]
    delete rest[key]
    if (typeof value !== 'string' || !value || value === '.' || value === '..')
      throw new RequestValidationError(op.id, 'path')
    return encodeURIComponent(value)
  })
  const query = new URLSearchParams()
  for (const [dest, from] of Object.entries(op.inject)) {
    const value = merchant[from]
    if (!value) throw new ConfigurationError(op.id, from, 'missing_app_id')
    const [location, key] = dest.split('.')
    if (location === 'query') query.set(key!, value)
    else rest[key!] = value
  }
  // GET 的业务参数在路径替换后进入查询串，与配置注入的字段一起签名。
  if (op.method === 'GET') {
    for (const [key, value] of Object.entries(rest)) {
      if (value === undefined) continue
      if (typeof value !== 'string' || query.has(key)) throw new RequestValidationError(op.id, key)
      query.set(key, value)
    }
  }
  const target = path + (query.size ? '?' + query.toString() : '')
  const body = op.method === 'GET' ? undefined : Buffer.from(JSON.stringify(rest))
  return { op, params, target, body }
}

export class Executor {
  readonly #merchant: Merchant
  readonly #defaults
  readonly #trust: TrustStore
  readonly #transport: Transport
  readonly #active: string
  readonly #sources: Sources
  constructor(config: ClientOptions, merchant: Merchant, sources: Sources = systemSources) {
    if (Object.keys(config).some((key) => !Object.hasOwn(clientFields, key)))
      throw new ConfigurationError('client', 'options', 'unknown_field')
    this.#merchant = merchant
    this.#sources = sources
    this.#trust = new TrustStore(config, sources.now())
    this.#active = this.#trust.active(config.activePlatformId, sources.now())
    const { maxRetries = 0 } = config
    if (!Number.isSafeInteger(maxRetries) || maxRetries < 0)
      throw new ConfigurationError('client', 'options.maxRetries')
    this.#defaults = { ...requestDefaults('client', config), maxRetries }
    this.#transport = config.transport === undefined ? new RequestsTransport() : config.transport
    if (typeof this.#transport?.send !== 'function')
      throw new ConfigurationError('client', 'transport', 'invalid_transport')
  }

  request<N extends keyof RequestMap>(
    name: N,
    input: RequestMap[N]['params'],
    options: RequestOptions = {},
  ): APIPromise<RequestMap[N]['result']> {
    return new APIPromise(this.#run(name, input, options))
  }

  async #run<N extends keyof RequestMap>(
    name: N,
    input: RequestMap[N]['params'],
    options: RequestOptions,
  ) {
    const { timeout, signal, maxRetries } = requestOptions(name, options, this.#defaults)
    const deadline = new Deadline(name, timeout, signal)
    try {
      const request = prepare(name, input, this.#merchant, deadline)
      for (let attempt = 1; ; attempt++) {
        try {
          const result = await this.#attempt(request, deadline, attempt)
          // decode 已按同一份契约验证具体路由的输出。
          return result as WithResponse<RequestMap[N]['result']>
        } catch (error) {
          deadline.check()
          const transient =
            (error instanceof ConnectionError && error.retryable) ||
            (error instanceof HTTPError && [502, 503, 504].includes(error.status))
          if (
            !transient ||
            request.op.method !== 'GET' ||
            !request.op.retry ||
            attempt > maxRetries
          )
            throw error
        }
        await sleep(Math.random() * Math.min(5000, 200 * 2 ** (attempt - 1)), undefined, {
          signal: deadline.signal,
        }).catch(() => deadline.check())
      }
    } finally {
      deadline.close()
    }
  }

  async #attempt(request: ReturnType<typeof prepare>, deadline: Deadline, attempt: number) {
    const { op, target, body, params } = request
    deadline.check()
    const serial = this.#trust.active(this.#active, this.#sources.now())
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': userAgent,
      'Wechatpay-Serial': serial,
      Authorization: this.#merchant.authorize(op.id, op.method, target, body, this.#sources),
    }
    if (body) headers['Content-Type'] = 'application/json'
    deadline.check()
    const start = performance.now()
    let status: number | undefined
    try {
      const work = this.#transport.send({
        method: op.method,
        target,
        headers,
        signal: deadline.signal,
        ...(body ? { body } : {}),
      })
      const response = await deadline.wait(
        work.then((res) => {
          if (deadline.signal.aborted) discard(res)
          return res
        }),
      )
      status = response.status
      const result = await decode(
        op,
        response,
        deadline,
        this.#trust,
        this.#sources.now,
        this.#merchant,
        params,
      )
      deadline.check()
      return result
    } catch (cause) {
      deadline.check()
      if (cause instanceof ConnectionError) throw connectionFailure(op.id, cause)
      if (cause instanceof WeChatPayError) throw cause
      if (status === undefined) throw connectionFailure(op.id, cause)
      throw new ResponseValidationError(op.id)
    } finally {
      observeRequest(this.#defaults.onRequest, 'v3', op.id, attempt, start, status)
    }
  }
}
