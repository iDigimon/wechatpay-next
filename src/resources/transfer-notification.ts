import { matchesIdentity } from './response.js'

/** 两种转账通知共用 mch_payment。转账以 mch_id 核对，授权明文以本地绑定的 AppID 核对。 */
export function matchesTransferNotification(
  scenario: 'transfer' | 'transfer_authorization',
  data: Record<string, unknown>,
  mchId: string,
  appId?: string,
) {
  if (!matchesIdentity('merchant', data, mchId, undefined, appId)) return false
  if (scenario === 'transfer') return data.mch_id === mchId
  return (
    appId !== undefined &&
    data.appid === appId &&
    (data.mch_id === undefined || data.mch_id === mchId) &&
    (data.state === 'CLOSED') === (data.close_info !== undefined)
  )
}
