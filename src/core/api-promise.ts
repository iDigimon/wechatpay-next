/** 同一次请求的 HTTP 元数据，不包含请求地址。 */
export interface ResponseInfo {
  /** HTTP 状态码。 */
  readonly status: number
  /** 筛选后的响应头，按接口保留请求标识、允许的内容类型和已核对的 V2 资金账单摘要。 */
  readonly headers: Headers
}
/** 业务数据和对应的 HTTP 元数据。 */
export interface WithResponse<T> {
  /** 与直接 await 得到的业务数据相同。 */
  data: T
  /** 状态码和筛选后的响应头。 */
  response: ResponseInfo
}

/** 直接 await 取得业务数据，也可以通过 withResponse() 同时获取响应信息。 */
export class APIPromise<T> extends Promise<T> {
  readonly #result: Promise<WithResponse<T>>
  // 静态组合方法没有 HTTP 元数据，交给原生 Promise 构造。species 只影响实例链。
  static {
    for (const name of [
      'all',
      'allSettled',
      'any',
      'race',
      'resolve',
      'reject',
      'withResolvers',
      'try',
    ]) {
      const method = Object.getOwnPropertyDescriptor(Promise, name)
      if (method)
        Object.defineProperty(this, name, { ...method, value: method.value.bind(Promise) })
    }
  }
  static override get [Symbol.species]() {
    return Promise
  }
  constructor(result: Promise<WithResponse<T>>) {
    super((resolve, reject) => {
      result.then(({ data }) => resolve(data), reject)
    })
    this.#result = result
  }
  /** 同时读取业务数据和 HTTP 元数据，复用原请求。 */
  withResponse(): Promise<WithResponse<T>> {
    // Consume the data promise too so a rejected metadata-only call has one rejection.
    return this.then(() => this.#result)
  }
}
