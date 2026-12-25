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
  // 即使自定义传输忽略 signal，也要按时结束调用。
  wait<T>(work: Promise<T>): Promise<T> {
    const signal = this.signal
    return new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason)
      if (signal.aborted) abort()
      else signal.addEventListener('abort', abort, { once: true })
      work.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort))
    })
  }
}
