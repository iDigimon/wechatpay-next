import {
  APIError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type PartnerClient,
  type SubApplication,
  type SubApplicationCreateParams,
} from 'wechatpay-next'

export type SavedSubApplication = Pick<SubApplication, 'business_code' | 'sub_mchid'> &
  Partial<Pick<SubApplication, 'applyment_id'>>

function needsLookup(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    (error instanceof APIError && error.code === 'PROCESSING') ||
    ((error instanceof APIError || error instanceof HTTPError) &&
      (error.status === 429 || error.status >= 500))
  )
}

/**
 * 先在数据库中按服务商号和业务申请编号保存归属、锁定提交权。仅首次提交传 firstSubmission。
 * 资料图片、视频须先用 partner.merchant.media.upload 和 videoUpload 上传，仅把 media_id 填入相应字段。
 * 重启后从数据库读出 saved 补查。APPLYMENT_NOT_EXIST 时保留原编号，延迟再查，避免重复进件。
 * persist 需校验编号唯一且不能覆盖其他商户的绑定。签约链接与驳回详情仅供本商户的授权人员查看。
 */
export async function submitOrCheckSubApplication(
  partner: PartnerClient,
  saved: Readonly<SavedSubApplication>,
  persist: (ids: Readonly<SavedSubApplication>) => Promise<void>,
  firstSubmission?: SubApplicationCreateParams,
) {
  const { business_code, sub_mchid } = saved
  let { applyment_id } = saved
  const { create, get } = partner.applyment4sub.applyment
  if (firstSubmission && applyment_id === undefined && sub_mchid === undefined) {
    if (firstSubmission.business_code !== business_code)
      throw new RequestValidationError('partner.subMerchants.applications.create', 'business_code')
    const accepted = await create(firstSubmission).catch((error: unknown) => {
      if (!needsLookup(error)) throw error
      return undefined
    })
    if (accepted) {
      applyment_id = accepted.applyment_id
      await persist({ business_code, applyment_id })
    }
  }

  const row = await get(applyment_id === undefined ? { business_code } : { applyment_id })
  if (
    row.business_code !== business_code ||
    (applyment_id !== undefined && String(row.applyment_id) !== String(applyment_id)) ||
    (sub_mchid !== undefined && row.sub_mchid !== sub_mchid)
  )
    throw new ResponseValidationError('partner.subMerchants.applications.get')
  if (applyment_id === undefined || sub_mchid !== row.sub_mchid)
    await persist({
      business_code,
      applyment_id: row.applyment_id,
      ...(row.sub_mchid && { sub_mchid: row.sub_mchid }),
    })
  // 待签约及开通权限中也可能已分配商户号。被驳回时人工核对 audit_detail 后再按原编号修正。
  return { row, onboarded: row.applyment_state === 'APPLYMENT_STATE_FINISHED' }
}
