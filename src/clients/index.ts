import type { PartnerType } from '../core/operation.js'
import type { ClientOptions } from '../core/execute.js'
import { MerchantResourcesClient, PartnerResourcesClient } from '../generated/clients.js'
import { legacyOptions } from '../v3/client.js'

export type { FrontendResource } from '../v3/client.js'

/** 使用扁平配置和路径资源的普通商户 V3 客户端。也可直接传给业务 API。 */
export class WeChatPay extends MerchantResourcesClient {
  constructor(options: ClientOptions) {
    super(legacyOptions(options, 'merchant'))
  }
}

export interface PartnerClientOptions extends ClientOptions {
  /** 伙伴类别。默认为普通服务商，实际权限以微信支付开通情况为准。 */
  partnerType?: PartnerType
}

/** 使用扁平配置和路径资源的合作伙伴 V3 客户端。子商户按业务传入。 */
export class PartnerClient extends PartnerResourcesClient {
  constructor(options: PartnerClientOptions) {
    super(legacyOptions(options, 'partner'))
  }
}
