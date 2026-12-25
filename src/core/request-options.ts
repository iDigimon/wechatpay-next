import { hasOnlyDataFields, isRecord } from '../resources/input.js'
import { ConfigurationError, RequestValidationError } from './errors.js'
import type { RequestOptions } from './operation.js'

export interface RequestDetails {
  protocol: 'v2' | 'v3'
  operation: string
  attempt: number
  status?: number
  durationMs: number
}

export type RequestObserver = (details: RequestDetails) => void

export function requestDefaults(
  client: 'v2' | 'client',
  { timeout = 10_000, onRequest }: { timeout?: number; onRequest?: RequestObserver },
) {
  if (!validTimeout(timeout))
    throw new ConfigurationError(client, client === 'v2' ? 'timeout' : 'options.timeout')
  if (onRequest !== undefined && typeof onRequest !== 'function')
    throw new ConfigurationError(client, 'onRequest')
  return { timeout, onRequest }
}

function validTimeout(value: number) {
  return Number.isSafeInteger(value) && value > 0 && value <= 2_147_483_647
}

export function requestOptions(
  operation: string,
  options: RequestOptions,
  defaults: { timeout: number; maxRetries?: number },
) {
  if (!isRecord(options as unknown)) throw new RequestValidationError(operation, 'options')
  const fields =
    defaults.maxRetries === undefined ? ['timeout', 'signal'] : ['timeout', 'signal', 'maxRetries']
  if (!hasOnlyDataFields(options, fields))
    throw new RequestValidationError(operation, 'options', 'unknown_field')
  const { timeout = defaults.timeout, signal, maxRetries = defaults.maxRetries ?? 0 } = options
  if (!validTimeout(timeout)) throw new RequestValidationError(operation, 'options.timeout')
  if (signal !== undefined && !(signal instanceof AbortSignal))
    throw new RequestValidationError(operation, 'options.signal')
  if (!Number.isSafeInteger(maxRetries) || maxRetries < 0)
    throw new RequestValidationError(operation, 'options.maxRetries')
  return { timeout, signal, maxRetries }
}

export function observeRequest(
  observer: RequestObserver | undefined,
  protocol: RequestDetails['protocol'],
  operation: string,
  attempt: number,
  start: number,
  status?: number,
) {
  if (!observer) return
  try {
    const result = observer({
      protocol,
      operation,
      attempt,
      durationMs: performance.now() - start,
      ...(status === undefined ? {} : { status }),
    })
    void Promise.resolve(result).catch(() => {})
  } catch {
    // 同步异常和 Promise 拒绝都不能改变支付请求的结果。
  }
}
