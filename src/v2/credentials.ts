import { ConfigurationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { credentials, type V2Credentials } from './sign.js'

export interface CredentialsOptions extends V2Credentials {
  /** 仅发放企业红包和向员工付款时需要。 */
  workSecret?: string
}

// 不在实例上公开签名密钥，也不将密钥保存在可枚举或可序列化的成员中。
const snapshots = new WeakMap<Credentials, Readonly<CredentialsOptions>>()

/** V2 商户凭据快照。证书和传输由各客户端独立管理。 */
export class Credentials {
  declare private readonly v2Credentials: void

  constructor(input: CredentialsOptions) {
    if (!hasOnlyDataFields(input, ['appId', 'mchId', 'apiV2Key', 'signType', 'workSecret']))
      throw new ConfigurationError('v2', 'options', 'unknown_field')
    const { appId, mchId, apiV2Key } = credentials(input)
    const { workSecret, signType } = input
    if (
      workSecret !== undefined &&
      (typeof workSecret !== 'string' || !workSecret.trim() || !workSecret.isWellFormed())
    )
      throw new ConfigurationError('v2', 'workSecret')
    // 不能将缺省 signType 提前改写为 MD5，H5 签约在省略算法时使用 HMAC-SHA256。
    snapshots.set(
      this,
      Object.freeze({
        appId,
        mchId,
        apiV2Key,
        ...(workSecret === undefined ? {} : { workSecret }),
        ...(signType === undefined ? {} : { signType }),
      }),
    )
    Object.freeze(this)
  }
}

export function snapshot(value: Credentials) {
  const config = snapshots.get(value)
  if (!config) throw new ConfigurationError('v2', 'credentials')
  return config
}
