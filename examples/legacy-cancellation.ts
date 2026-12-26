import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type LegacyCancellationCreateParams,
  type LegacyCancellationUploadParams,
  type LegacyCancellationWithdrawalCreateParams,
  type PartnerClient,
} from 'wechatpay-next'

// 仅在平台已核实旧权限时使用。新业务优先采用 ecommerce-cancellations.ts。
// 传入同一业务主体下有相应权限的客户端，不能在失败时切换到新流程重新申请。
type Cancellation = Pick<LegacyCancellationCreateParams, 'sub_mchid' | 'out_apply_no'>
type Withdrawal = LegacyCancellationWithdrawalCreateParams

/** 注销申请书专用上传。提现证明另用通用图片上传，不要混用两套材料。 */
export async function uploadLegacyForms(
  platform: PartnerClient,
  platformForm: LegacyCancellationUploadParams,
  subMerchantForm: LegacyCancellationUploadParams,
): Promise<LegacyCancellationCreateParams['application_info']> {
  const { media: upload } = platform.ecommerce.account.cancelApplications
  const sp = await upload(platformForm)
  const sub = await upload(subMerchantForm)
  return [
    { application_type: 'SP_CANCEL_ACCOUNT_APPLICATION', application_media_id: sp.media_id },
    { application_type: 'SUB_CANCEL_ACCOUNT_APPLICATION', application_media_id: sub.media_id },
  ]
}

function needsQuery(error: unknown) {
  return (
    error instanceof APIError ||
    error instanceof HTTPError ||
    error instanceof ConnectionError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    error instanceof TimeoutError
  )
}

/** 查原单须用普通服务商身份。未查到或无法核对的单据保留为未决，人工查证。 */
export async function checkLegacyCancellation(provider: PartnerClient, saved: Cancellation) {
  const { out_apply_no, sub_mchid } = saved
  const result = await provider.ecommerce.account.cancelApplications.get({ out_apply_no })
  if (
    result.out_apply_no !== out_apply_no ||
    result.sub_mchid !== sub_mchid ||
    !result.cancel_state
  )
    throw new Error('请核实原注销单及二级商户')
  return result.cancel_state
}

/**
 * 先在事务中核验商户意愿、材料、余额和历史申请。reserve 按平台与二级商户锁定，
 * 保存原注销单与材料后才允许首次提交。普通余额须先按平台指引处理。
 */
export async function submitLegacyCancellation(
  platform: PartnerClient,
  provider: PartnerClient,
  input: LegacyCancellationCreateParams,
  reserve: (request: LegacyCancellationCreateParams) => Promise<boolean>,
) {
  const saved = structuredClone(input)
  if (!(await reserve(structuredClone(saved)))) throw new Error('核实授权并检查已有注销申请')
  try {
    const receipt = await platform.ecommerce.account.cancelApplications.create(saved)
    if (receipt.sub_mchid === saved.sub_mchid && receipt.cancel_state) return receipt.cancel_state
  } catch (error) {
    // ALREADY_EXISTS 或通信异常时只核实原申请，不再次提交注销。
    if (!needsQuery(error)) throw error
  }
  return checkLegacyCancellation(provider, saved)
}

/** 旧版查款不保证回显金额、账户和收款人。按两个单号关联原单，并另外核对账户及银行流水。 */
export async function checkLegacyWithdrawal(
  platform: PartnerClient,
  saved: Pick<Withdrawal, 'sub_mchid' | 'amount' | 'out_account_type' | 'out_request_no'>,
  applyment_id?: string,
) {
  const { sub_mchid, amount, out_account_type, out_request_no } = saved
  const key = applyment_id === undefined ? { out_request_no } : { applyment_id }
  const response = await platform.mchOperate.risk.withdrawlApply.get(key)
  const order = response.withdrawl_apply
  if (
    order.out_request_no !== out_request_no ||
    (applyment_id !== undefined && order.applyment_id !== applyment_id) ||
    [response, order].some(
      (row) =>
        (row.sub_mchid !== undefined && row.sub_mchid !== sub_mchid) ||
        (row.amount !== undefined && row.amount !== amount) ||
        (row.out_account_type !== undefined && row.out_account_type !== out_account_type),
    )
  )
    throw new Error('旧版提现查询与原申请不符')
  // PASSED 仍在付款。PAY_SUCCEED 之后仍需核实银行退票 BANK_REFUNDED。
  return order
}

/**
 * 只适用于受管控、已注销且仍有可用余额的存量商户，不能在注销后自动调用。
 * reserve 在事务中复核授权、收款主体、函件和该子账户的实时可用余额，
 * 按平台和业务唯一键锁单，预留金额并安全持久化完整原单。不得记录账户或证件明文。
 */
export async function submitLegacyWithdrawal(
  platform: PartnerClient,
  provider: PartnerClient,
  cancellation: Cancellation,
  input: Withdrawal,
  reserve: (request: Withdrawal) => Promise<boolean>,
) {
  const saved = structuredClone(input)
  if (
    cancellation.sub_mchid !== saved.sub_mchid ||
    (await checkLegacyCancellation(provider, cancellation)) !== 'CANCEL_SUCCESS'
  )
    throw new Error('请先确认同一二级商户已注销')
  if (!(await reserve(structuredClone(saved)))) throw new Error('请核实余额、授权和已有提现单')
  let applyment_id: string | undefined
  try {
    const receipt = await platform.mchOperate.risk.withdrawlApply.create(saved)
    applyment_id = receipt.applyment_id
  } catch (error) {
    // SYSTEMERROR、RESOURCE_ALREADY_EXISTS 或超时等均先查询原单。
    // 补查失败保持未决和预留，不换单、不自动重放。
    if (!needsQuery(error)) throw error
  }
  return checkLegacyWithdrawal(platform, saved, applyment_id)
}
