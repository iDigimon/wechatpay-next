import { setTimeout as sleep } from 'node:timers/promises'
import { Merchant, systemSources, type MerchantConfig, type Sources } from '../auth/merchant.js'
import { TrustStore, type TrustConfig } from '../auth/platform.js'
import { operations, type RequestMap } from '../generated/routes.js'
import { isRecord, validate } from '../resources/validate.js'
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

export interface RequestDetails {
  operation: string
  attempt: number
  status?: number
  durationMs: number
}
export interface ClientOptions extends MerchantConfig, TrustConfig, Omit<RequestOptions, 'signal'> {
  /** 同时配置多把公钥或证书时显式指定出站材料。 */
  activePlatformId?: string
  /** 仅注入可信的传输实现。 */
  transport?: Transport
  /** 每次 HTTP 尝试完成时收到一次不含请求和正文的事件。 */
  onRequest?: (details: RequestDetails) => void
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

function limits(op: string, timeout = 10_000, maxRetries = 0) {
  const invalid = (field: string) =>
    op === 'client' ? new ConfigurationError(op, field) : new RequestValidationError(op, field)
  if (!Number.isSafeInteger(timeout) || timeout < 1 || timeout > 2147483647)
    throw invalid('options.timeout')
  if (!Number.isSafeInteger(maxRetries) || maxRetries < 0) throw invalid('options.maxRetries')
  return { timeout, maxRetries }
}

function prepare(name: keyof RequestMap, input: unknown, merchant: Merchant, deadline: Deadline) {
  const routes = operations.filter((o) => o.name === name)
  const first = routes[0]
  if (!first || routes.some((op) => op.role !== 'merchant')) throw new PermissionError(name)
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
  const target = path + (query.size ? '?' + query.toString() : '')
  const body = op.method === 'GET' ? undefined : Buffer.from(JSON.stringify(rest))
  return { op, params, target, body }
}

export class Executor {
  readonly #merchant: Merchant
  readonly #defaults
  readonly #trust: TrustStore
  readonly #transport: Transport
  readonly #observe
  readonly #active: string
  readonly #sources: Sources
  constructor(config: ClientOptions, merchant: Merchant, sources: Sources = systemSources) {
    if (Object.keys(config).some((key) => !Object.hasOwn(clientFields, key)))
      throw new ConfigurationError('client', 'options', 'unknown_field')
    this.#merchant = merchant
    this.#sources = sources
    this.#trust = new TrustStore(config, sources.now())
    this.#active = this.#trust.active(config.activePlatformId, sources.now())
    this.#defaults = limits('client', config.timeout, config.maxRetries)
    this.#transport = config.transport === undefined ? new RequestsTransport() : config.transport
    this.#observe = config.onRequest
    if (typeof this.#transport?.send !== 'function')
      throw new ConfigurationError('client', 'transport', 'invalid_transport')
    if (this.#observe !== undefined && typeof this.#observe !== 'function')
      throw new ConfigurationError('client', 'onRequest')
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
    if (!isRecord(options as unknown)) throw new RequestValidationError(name, 'options')
    if (Object.keys(options).some((k) => !['timeout', 'signal', 'maxRetries'].includes(k)))
      throw new RequestValidationError(name, 'options', 'unknown_field')
    if (options.signal !== undefined && !(options.signal instanceof AbortSignal))
      throw new RequestValidationError(name, 'options.signal')
    const { timeout, maxRetries } = limits(
      name,
      options.timeout === undefined ? this.#defaults.timeout : options.timeout,
      options.maxRetries === undefined ? this.#defaults.maxRetries : options.maxRetries,
    )
    const deadline = new Deadline(name, timeout, options.signal)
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
      if (cause instanceof WeChatPayError) throw cause
      if (status === undefined) throw connectionFailure(op.id, cause)
      throw new ResponseValidationError(op.id)
    } finally {
      try {
        const observed = this.#observe?.({
          operation: op.id,
          attempt,
          durationMs: performance.now() - start,
          ...(status === undefined ? {} : { status }),
        })
        void Promise.resolve(observed).catch(() => {})
      } catch {
        /* 观测器不得影响请求结果。 */
      }
    }
  }
}
