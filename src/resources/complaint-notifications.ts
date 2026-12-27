import type { MerchantIdentity } from '../auth/merchant.js'
import { matchesIdentity } from './identity.js'

/** 两种身份的通知地址都属于签名方。创建或更新时还须核对实际登记的地址。 */
export function matchesComplaintAddress(
  value: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  return (
    value.mchid === merchant.mchId &&
    value.complainted_mchid === undefined &&
    matchesIdentity('merchant', value, merchant.mchId, undefined, merchant.appId) &&
    (params.url === undefined || params.url === value.url)
  )
}

/** 通知只保证提供投诉单号和动作。若出现身份扩展，则拒收明显的错投。 */
export function matchesComplaintNotification(
  role: MerchantIdentity['role'],
  event: string,
  data: Record<string, unknown>,
  mchId: string,
  appId?: string,
) {
  return (
    matchesIdentity(role, data, mchId, undefined, appId) &&
    (role === 'partner' ||
      data.complainted_mchid === undefined ||
      data.complainted_mchid === mchId) &&
    (event === 'COMPLAINT.CREATE') === (data.action_type === 'CREATE_COMPLAINT')
  )
}
