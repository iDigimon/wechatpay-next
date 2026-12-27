import type { APIPromise } from '../core/api-promise.js'
import { ConfigurationError } from '../core/errors.js'
import type { V2RequestOptions } from './client.js'
import type { V2Executor } from './execute.js'
import type {
  MerchantOperation,
  PartnerOperation,
  MerchantParams,
  PartnerParams,
  MerchantResult,
  PartnerResult,
} from './operations.js'

export type Role = 'merchant' | 'partner'
type Operation<R extends Role> = R extends 'partner' ? PartnerOperation : MerchantOperation
export type V2Request<R extends Role> = <N extends Operation<R>>(
  name: N,
  params: R extends 'partner' ? PartnerParams<N & PartnerOperation> : MerchantParams<N>,
  options?: V2RequestOptions,
) => APIPromise<R extends 'partner' ? PartnerResult<N & PartnerOperation> : MerchantResult<N>>

const sessions = new WeakMap<object, { role: Role; executor: V2Executor }>()

export function register(client: object, role: Role, executor: V2Executor) {
  sessions.set(client, { role, executor })
}

// 仅供生成的固定操作使用，拒绝伪造原型、不同协议和错误角色的实例。
export function bindV2<R extends Role>(client: object, role: R): V2Request<R> {
  const state = sessions.get(client)
  if (!state || state.role !== role) throw new ConfigurationError('v2', 'client')
  return state.executor.entityRequest.bind(state.executor, role) as V2Request<R>
}
