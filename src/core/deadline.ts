import { AbortError, TimeoutError } from './errors.js'

export class Deadline {
  readonly signal: AbortSignal
  readonly #controller = new AbortController()
  readonly #end: number
  readonly #timeout: () => void
  readonly close: () => void
  constructor(
    public operation: string,
    timeout: number,
    parent?: AbortSignal,
  ) {
    this.signal = this.#controller.signal
    this.#end = performance.now() + timeout
    const abort = () => this.#controller.abort(new AbortError(this.operation))
    this.#timeout = () => this.#controller.abort(new TimeoutError(this.operation))
    if (parent?.aborted) abort()
    else parent?.addEventListener('abort', abort, { once: true })
    const timer = setTimeout(this.#timeout, timeout)
    this.close = () => {
      clearTimeout(timer)
      parent?.removeEventListener('abort', abort)
    }
  }
  check() {
    if (performance.now() >= this.#end) this.#timeout()
    this.signal.throwIfAborted()
  }
  // 即使传输忽略 signal，也要按时结束调用。已取消的调用不再接收迟到的响应。
  wait<T>(work: Promise<T>, onLate?: (value: T) => void): Promise<T> {
    const signal = this.signal
    return new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason)
      if (signal.aborted) abort()
      else signal.addEventListener('abort', abort, { once: true })
      work
        .then((value) => {
          if (signal.aborted) onLate?.(value)
          else resolve(value)
        }, reject)
        .finally(() => signal.removeEventListener('abort', abort))
    })
  }
}
