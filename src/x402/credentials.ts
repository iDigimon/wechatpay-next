import { ConfigurationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { DeveloperSigner, type X402Credentials } from './auth.js'

export const credentialFields = [
  'developerPlatform',
  'developerId',
  'pubKeyId',
  'developerPrivateKey',
] as const satisfies readonly (keyof X402Credentials)[]

// 仅供协议客户端在构造时读取，不向 /x402 入口暴露签名方法。
export let signerFor: (credentials: Credentials) => DeveloperSigner

/** SkillHub 开发者凭据快照。构造时解析私钥，轮换时创建新的凭据。 */
export class Credentials {
  readonly #signer: DeveloperSigner

  constructor(options: X402Credentials) {
    if (!hasOnlyDataFields(options, credentialFields))
      throw new ConfigurationError('x402', 'credentials', 'unknown_field')
    this.#signer = new DeveloperSigner(options)
    Object.freeze(this)
  }

  static {
    signerFor = (credentials) => {
      if (!(credentials instanceof Credentials) || !(#signer in credentials))
        throw new ConfigurationError('x402', 'credentials')
      return credentials.#signer
    }
  }
}
