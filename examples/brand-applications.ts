import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type BrandApplicationCreateParams,
  type BrandApplicationReceipt,
  type PartnerClient,
} from 'wechatpay-next'

type Saved = Pick<BrandApplicationReceipt, 'business_code' | 'applyment_id'>

/**
 * 在服务端持久化原业务编号、服务商、申请资料及提交标记。品牌 Logo 和商标证明使用图片上传取得的 MediaID。
 * 仅首次发送。申请被驳回后允许按原编号人工修订，自动重试可能覆盖原资料。
 */
export async function submitBrandApplication(
  client: PartnerClient,
  input: BrandApplicationCreateParams,
  reserve: (input: BrandApplicationCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('请按原业务编号查询进度')
  const { applyments: applications } = client.brand
  try {
    return await applications.create(request)
  } catch (error) {
    if (
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      error instanceof ResponseValidationError ||
      error instanceof SignatureError ||
      (error instanceof APIError && error.code === 'RESOURCE_ALREADY_EXISTS') ||
      ((error instanceof HTTPError || error instanceof APIError) &&
        (error.status === 429 || error.status >= 500))
    ) {
      // 若补查也失败，保留未决记录，按限频要求稍后继续查询。
      return applications.get({ business_code: request.business_code })
    }
    throw error
  }
}

/** 首次按原业务编号查单。已有申请单号时亦可按单号查，核对两种标识后再绑定品牌。 */
export async function reviewBrandApplication(client: PartnerClient, saved: Saved) {
  const { applyment_id, business_code } = saved
  const state = await client.brand.applyments.get({ applyment_id })
  if (state.business_code !== business_code) throw new Error('品牌申请与业务编号不符')
  // 管理员授权二维码含敏感凭证，按权限展示给该申请的管理员，禁止写入日志。
  return state.applyment_state === 'APPLYMENT_STATE_FINISH'
    ? { status: state.applyment_state, brand_id: state.brand_id }
    : { status: state.applyment_state }
}

/** 仅供业务已决定撤销的申请调用。claim 在同一事务中核对授权和原单，两次调用不能重复提交。 */
export async function cancelBrandApplication(
  client: PartnerClient,
  saved: Saved,
  claim: (saved: Saved) => Promise<boolean>,
) {
  const { applyment_id, business_code } = saved
  const { status } = await reviewBrandApplication(client, { applyment_id, business_code })
  if (
    ![
      'APPLYMENT_STATE_UNSUBMITTED',
      'APPLYMENT_STATE_WAITING_VALIDATE',
      'APPLYMENT_STATE_WAITING_AUDIT',
      'APPLYMENT_STATE_AUDIT_REJECTED',
    ].includes(status)
  )
    throw new Error('当前状态不适合撤销，需复核申请')
  if (!(await claim({ applyment_id, business_code }))) throw new Error('未获得撤销授权或申请已处理')
  const receipt = await client.brand.applyments.cancelApplyment({ business_code })
  if (receipt.applyment_id !== applyment_id) throw new Error('撤销结果与原申请不符')
  return receipt
}
