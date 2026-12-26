import type {
  EcommerceWithdrawalDayEndDetail,
  EcommerceWithdrawalDetail,
  EcommerceWithdrawalSubMerchantDetail,
} from '../generated/models.js'
import { validEcommerceWithdrawal } from './ecommerce-withdrawal.js'
import { matchesIdentity } from './identity.js'
import { validOutput } from './validate.js'

type Ordinary = {
  status: 'SUCCESS' | 'FAIL' | 'REFUND' | 'CLOSE'
  total_amount?: never
  success_amount?: never
  fail_amount?: never
  refund_amount?: never
}

/** 同一个事件携带三类查单结果。只接收官方列出的通知状态。 */
export type PartnerEcommerceWithdrawalNotificationData =
  | (EcommerceWithdrawalDetail & Ordinary & { sp_mchid?: never; sub_mchid?: never })
  | (EcommerceWithdrawalSubMerchantDetail & Ordinary)
  | (EcommerceWithdrawalDayEndDetail & { amount?: never } & (
        { status: 'FINISHED' } | { status: 'ABNORMAL' }
      ))

export function validEcommerceWithdrawalNotification(data: Record<string, unknown>) {
  const dayEnd = data.status === 'FINISHED' || data.status === 'ABNORMAL'
  const sub = data.sub_mchid !== undefined
  if (sub !== (data.sp_mchid !== undefined)) return false
  const model = dayEnd
    ? 'EcommerceWithdrawalDayEndDetail'
    : sub
      ? 'EcommerceWithdrawalSubMerchantDetail'
      : 'EcommerceWithdrawalDetail'
  return validOutput(model, data) && validEcommerceWithdrawal(model, data)
}

export function matchesEcommerceWithdrawalNotification(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
) {
  // 平台自身的提现通知不带商户号，仅能由可信路由选择密钥，并由业务核对本地提现单。
  if (subMchId !== undefined && data.sub_mchid !== subMchId) return false
  return matchesIdentity('partner', data, mchId, subMchId)
}
