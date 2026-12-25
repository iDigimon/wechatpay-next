import { ConnectionError } from '../core/errors.js'

const transient = new Set([
  'ECONNRESET',
  'ECONNREFUSED',
  'EPIPE',
  'ETIMEDOUT',
  'EAI_AGAIN',
  'ERR_STREAM_PREMATURE_CLOSE',
])

/** 只保留重试判定，避免将传输实现的请求详情带入错误对象。 */
export function connectionFailure(operation: string, cause: unknown) {
  if (cause instanceof ConnectionError) return new ConnectionError(operation, cause.retryable)
  const code =
    cause instanceof Error ? Object.getOwnPropertyDescriptor(cause, 'code')?.value : undefined
  return new ConnectionError(operation, typeof code === 'string' && transient.has(code))
}
