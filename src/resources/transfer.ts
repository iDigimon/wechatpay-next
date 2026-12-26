import type { TransferCreateParams, TransferAuthorizationInfo } from '../generated/models.js'
import { RequestValidationError } from '../core/errors.js'
import { matchesTransferAuthorization } from './transfer-authorization.js'

// 与 HTTP 适配器的路径约束一致，避免先提交了无法用原单号查询的申请。
function invalidSegment(value: unknown) {
  return typeof value === 'string' && (value === '.' || value === '..' || /[/\\]/.test(value))
}

/** 三种发起方式遵守同一实名阈值。账户实际额度由平台校验。 */
export function validateTransfer(operation: string, values: Record<string, unknown>) {
  const auth = values.authorization_info as TransferAuthorizationInfo | undefined
  const authNo = auth?.out_authorization_no ?? values.out_authorization_no
  if (invalidSegment(authNo))
    throw new RequestValidationError(
      operation,
      auth ? 'authorization_info.out_authorization_no' : 'out_authorization_no',
    )
  if (invalidSegment(values.transfer_bill_no))
    throw new RequestValidationError(operation, 'transfer_bill_no')
  if (values.transfer_amount === undefined) return
  const {
    transfer_amount,
    user_name,
    user_recv_style,
    transfer_scene_id,
    transfer_scene_report_infos: reports,
    user_recv_perception,
  } = values as TransferCreateParams
  if (transfer_amount >= 200_000 && !user_name)
    throw new RequestValidationError(operation, 'user_name', 'invalid_combination')
  if (user_recv_style?.type === 'RED_PACKET' && transfer_amount > 20_000)
    throw new RequestValidationError(operation, 'transfer_amount', 'invalid_combination')
  // 现金营销有固定的两项报备内容，其他场景按当前商户实际开通的要求传入。
  if (transfer_scene_id === '1000') {
    const labels = new Set(reports?.map((item) => item.info_type))
    if (reports?.length !== 2 || !labels.has('活动名称') || !labels.has('奖励说明'))
      throw new RequestValidationError(
        operation,
        'transfer_scene_report_infos',
        'invalid_combination',
      )
    if (user_recv_perception && !['现金奖励', '活动奖励'].includes(user_recv_perception))
      throw new RequestValidationError(operation, 'user_recv_perception', 'invalid_combination')
  }
}

/** 转账使用 mch_id。查询/回单只传一个单号，两个单号都要和本地记录核对。 */
export function matchesTransfer(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  mchId: string,
) {
  if (data.mch_id !== undefined && data.mch_id !== mchId) return false
  for (const key of [
    'out_bill_no',
    'transfer_bill_no',
    'out_authorization_no',
    'authorization_id',
    'openid',
    'transfer_amount',
    'transfer_remark',
    'user_display_name',
    'transfer_scene_id',
  ]) {
    if (params[key] !== undefined && data[key] !== undefined && data[key] !== params[key])
      return false
  }
  return (
    model !== 'TransferCreateWithAuthorizationResponse' ||
    matchesTransferAuthorization(data, params)
  )
}
