export interface RequestOptions {
  /** 总超时，单位为毫秒，默认 10000。 */
  timeout?: number
  /** 由调用方中止本次操作。 */
  signal?: AbortSignal
  /** 只读 GET 允许的额外尝试次数，默认 0。 */
  maxRetries?: number
}
export interface Operation {
  id: string
  name: string
  title: string
  role: 'merchant'
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path: string
  inject: Record<string, 'appId' | 'mchId'>
  params: string
  auth: 'merchantV3'
  verify: 'platformSignature'
  status: number
  result: string
  retry: boolean
  evidence: 'official' | 'snapshot' | 'reference'
  checked: string
  url: string
  miniapp?: string
}
export type Rules = Record<
  string,
  { fields: Record<string, string | string[]>; oneOf?: string[]; open: boolean }
>
