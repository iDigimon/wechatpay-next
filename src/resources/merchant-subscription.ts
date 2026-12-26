import type { MerchantSubscriptionData, SubMerchantLimitations } from '../generated/models.js'
import { matchesIdentity } from './identity.js'

/**
 * 只读取原配置，不请求返回的 URL。公网使用 HTTPS，专线存量配置也可为 HTTP。
 * 这里无法从域名认定专线资格。调用方需另行核对本地记录。
 */
export function validLegacyViolationAddress(data: Record<string, unknown>) {
  const url = data.notify_url
  if (url === undefined) return true
  if (typeof url !== 'string' || !/^https?:\/\/[^/?#\\@\s]+(?:\/[^?#\\\s]*)?$/i.test(url))
    return false
  try {
    const parsed = new URL(url)
    return !!parsed.hostname && !parsed.username && !parsed.password
  } catch {
    return false
  }
}

/** 管控查询的 mchid 是被查询的子商户号，不能按签名服务商号核对。 */
export function matchesLimitations(
  value: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  const { mchid, recovery_specifications, ...rest } = value as SubMerchantLimitations
  return (
    mchid === subMchId &&
    matchesIdentity('partner', rest, mchId, subMchId, appId) &&
    // 官方立即管控样例也含预计时间。仅延迟管控要求该字段，实际生效前可以没有 limitation_date。
    !recovery_specifications?.some(
      (entry) =>
        entry.limitation_action_type === 'LIMIT_ACTION_TYPE_DELAY_CONTROL' &&
        entry.limitation_start_date === undefined,
    )
  )
}

/** 明文通常不含服务商号。按可信路由选择 APIv3 密钥，子商户绑定只认主题内容中的 merchant_code。 */
export function matchesMerchantSubscription(
  value: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  const { message_content } = value as MerchantSubscriptionData
  const code = message_content.merchant_code
  return (
    (subMchId === undefined || subMchId === code) &&
    matchesIdentity('partner', value, mchId, code, appId) &&
    matchesIdentity('partner', message_content, mchId, code, appId)
  )
}
