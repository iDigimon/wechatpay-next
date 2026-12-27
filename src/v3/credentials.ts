import { MerchantSigner, type MerchantConfig } from '../auth/merchant.js'
import { TrustStore, type OutboundTrustConfig } from '../auth/platform.js'
import { systemSources } from '../auth/shared.js'
import { ConfigurationError } from '../core/errors.js'
import { hasOnlyDataFields } from '../resources/input.js'

export interface V3CredentialsOptions extends MerchantConfig, OutboundTrustConfig {}

export const credentialFields = {
  appId: true,
  mchId: true,
  merchantPrivateKey: true,
  merchantSerialNo: true,
  platformKeys: true,
  activePlatformId: true,
} satisfies Record<keyof V3CredentialsOptions, true>

interface Snapshot {
  readonly signer: MerchantSigner
  readonly trust: TrustStore
  readonly activePlatformId: string
}

// 只在包内读取。私有字段校验也拒绝伪造原型的普通对象。
export let readCredentials: (credentials: V3Credentials) => Snapshot

/**
 * 一个签名商户的 V3 凭据。构造时解析私钥和平台材料，不保留 PEM 原文。
 * 多个客户端可复用同一份凭据。轮换时请创建新凭据和客户端。
 */
export class V3Credentials {
  readonly #snapshot: Snapshot

  constructor(options: V3CredentialsOptions) {
    if (!hasOnlyDataFields(options, Object.keys(credentialFields)))
      throw new ConfigurationError('credentials', 'options', 'unknown_field')
    const signer = new MerchantSigner(options)
    const now = systemSources.now()
    const trust = new TrustStore(options, now)
    const activePlatformId = trust.active(options.activePlatformId, now)
    this.#snapshot = Object.freeze({ signer, trust, activePlatformId })
    Object.freeze(this)
  }

  static {
    readCredentials = (credentials) => {
      if (!(credentials instanceof V3Credentials) || !(#snapshot in credentials))
        throw new ConfigurationError('client', 'credentials')
      credentials.#snapshot.trust.validateCertificates(systemSources.now())
      return credentials.#snapshot
    }
  }
}
