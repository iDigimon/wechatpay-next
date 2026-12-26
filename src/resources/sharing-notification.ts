import type {
  PartnerProfitSharingNotificationData,
  ProfitSharingNotificationData,
} from '../generated/models.js'

/** 已校验明文结构。分账动账通知发给接收方，顶层商户号描述分账发起方和出资方。 */
export function matchesSharingNotification(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
) {
  const notification = data as ProfitSharingNotificationData | PartnerProfitSharingNotificationData
  if (notification.receiver.account !== mchId) return false
  if (data.mchid !== undefined)
    return data.sp_mchid === undefined && data.sub_mchid === undefined && subMchId === undefined
  return subMchId === undefined || data.sub_mchid === subMchId
}
