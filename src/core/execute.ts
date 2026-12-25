import { setTimeout as sleep } from 'node:timers/promises'
import { Merchant, systemSources, type MerchantConfig, type Sources } from '../auth/merchant.js'
import { TrustStore, type TrustConfig } from '../auth/platform.js'
import { operations } from '../generated/routes.js'
import { isRecord, validate } from '../resources/validate.js'
import { RequestsTransport, type Transport } from '../transport/requests.js'
import { decode, discard } from '../transport/decode.js'
import { APIPromise, type WithResponse } from './api-promise.js'
import { Deadline } from './deadline.js'
import type { Operation, RequestOptions } from './operation.js'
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
function limits(op: string, timeout = 10_000, maxRetries = 0) {
  if (
    !Number.isSafeInteger(timeout) ||
    timeout < 1 ||
    timeout > 2147483647 ||
    !Number.isSafeInteger(maxRetries) ||
    maxRetries < 0
  )
    throw new RequestValidationError(op, 'options')
  return { timeout, maxRetries }
}
function encode(op: Operation, params: Record<string, unknown>, merchant: Merchant) {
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
    if (!value) throw new ConfigurationError(op.id)
    const [location, key] = dest.split('.')
    if (location === 'query') query.set(key!, value)
    else rest[key!] = value
  }
  const target = path + (query.size ? '?' + query.toString() : '')
  const body = op.method === 'GET' ? undefined : Buffer.from(JSON.stringify(rest))
  return { target, body }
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
    this.#merchant = merchant
    this.#sources = sources
    this.#trust = new TrustStore(config, sources.now())
    this.#active = this.#trust.active(config.activePlatformId, sources.now())
    this.#defaults = limits('client', config.timeout, config.maxRetries)
    this.#transport = config.transport === undefined ? new RequestsTransport() : config.transport
    this.#observe = config.onRequest
    if (
      typeof this.#transport?.send !== 'function' ||
      (this.#observe !== undefined && typeof this.#observe !== 'function')
    )
      throw new ConfigurationError('client')
  }
  request<T>(name: string, input: unknown, options: RequestOptions = {}): APIPromise<T> {
    return new APIPromise(this.#run(name, input, options) as Promise<WithResponse<T>>)
  }
  async #run(name: string, input: unknown, options: RequestOptions) {
    const routes = operations.filter((o) => o.name === name)
    const first = routes[0]
    if (!first || routes.some((op) => op.role !== 'merchant')) throw new PermissionError(name)
    if (
      !isRecord(options as unknown) ||
      Object.keys(options).some((k) => !['timeout', 'signal', 'maxRetries'].includes(k)) ||
      (options.signal !== undefined && !(options.signal instanceof AbortSignal))
    )
      throw new RequestValidationError(name, 'options')
    const { timeout, maxRetries } = limits(
      name,
      options.timeout === undefined ? this.#defaults.timeout : options.timeout,
      options.maxRetries === undefined ? this.#defaults.maxRetries : options.maxRetries,
    )
    const deadline = new Deadline(routes.length === 1 ? first.id : name, timeout, options.signal)
    try {
      deadline.check()
      const params = validate(deadline.operation, first.params, input)
      const op = routes.find((r) =>
        Array.from(r.path.matchAll(/\{(\w+)\}/g)).every((m) => params[m[1]!] !== undefined),
      )
      if (!op) throw new RequestValidationError(name, 'path')
      deadline.operation = op.id
      const { target, body } = encode(op, params, this.#merchant)
      for (let attempt = 1; ; attempt++) {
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
          const error =
            cause instanceof WeChatPayError
              ? cause
              : status === undefined
                ? new ConnectionError(op.id)
                : new ResponseValidationError(op.id)
          const transient =
            error instanceof ConnectionError ||
            (error instanceof HTTPError && [502, 503, 504].includes(error.status))
          if (!transient || op.method !== 'GET' || !op.retry || attempt > maxRetries) throw error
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
        await sleep(Math.random() * Math.min(5000, 200 * 2 ** (attempt - 1)), undefined, {
          signal: deadline.signal,
        }).catch(() => deadline.check())
      }
    } finally {
      deadline.close()
    }
  }
}
