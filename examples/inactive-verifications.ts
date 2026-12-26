import type { PartnerClient } from 'wechatpay-next'

type SavedVerification = { sub_mchid: string; verification_id: string }

/**
 * 使用 new PartnerClient({ ...credentials, partnerType: 'platform' })。
 * reserve 用本地事务按平台、特约商户和本次核实任务去重。断连或保存失败时保留占位，人工核实后再处理。
 */
export async function startVerification(
  platform: PartnerClient,
  sub_mchid: string,
  store: {
    reserve(subMchId: string): Promise<boolean>
    save(row: SavedVerification): Promise<void>
  },
) {
  if (!(await store.reserve(sub_mchid))) throw new Error('已存在核实任务，请先核实受理结果')
  const { verification_id } =
    await platform.compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid })
  await store.save({ sub_mchid, verification_id })
}

/** 在后续任务中按原平台与保存的两个编号补查。仅 SUCCESS 可视为核实成功。 */
export async function checkVerification(platform: PartnerClient, saved: SavedVerification) {
  const result =
    await platform.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get(
      saved,
      { maxRetries: 1 },
    )
  switch (result.state) {
    case 'PROCESSING':
      return 'pending'
    case 'SUCCESS':
      return 'verified'
    case 'FAIL':
      if (result.fail_reason === 'MATERIALS_ABNORMAL') return 'check-materials'
      if (result.fail_reason === 'PROCESS_TIMEOUT') return 'review-before-resubmitting'
  }
  return 'manual-review'
}
