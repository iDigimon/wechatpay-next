import { matchesIdentity } from './identity.js'

/**
 * 存量处置通知仅保证给出 sub_mchid。接收方按可信入口选择密钥，
 * 绑定子商户时须与明文一致，出现服务商身份扩展时也须核对。
 */
export function matchesLegacyViolation(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  return (
    data.sub_mchid !== mchId &&
    data.mch_id === undefined &&
    data.sub_mch_id === undefined &&
    data.sub_appid === undefined &&
    matchesIdentity('partner', data, mchId, subMchId, appId)
  )
}
