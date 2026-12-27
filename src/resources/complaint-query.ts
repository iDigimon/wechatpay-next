import type { FieldDecryptor, MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'
import type {
  ComplaintEvidence,
  ComplaintHistory,
  ComplaintHistoryAction,
  ComplaintHistoryBlock,
  ComplaintList,
  ComplaintListParams,
  ComplaintSummary,
} from '../generated/models.js'
import { complaintImageId } from './complaint-images.js'
import { paymentDateTime } from './formats.js'
import { matchesIdentity } from './identity.js'

const listLimit = 50
const historyLimit = 300

/** 日期只按日历日做差，避免本地时区或夏令时改变查询跨度。 */
export function validateComplaintQuery(
  operation: string,
  values: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  if (
    typeof values.limit === 'number' &&
    values.limit > (values.complaint_id ? historyLimit : listLimit)
  )
    throw new RequestValidationError(operation, 'limit')
  if (values.begin_date === undefined) return
  const { begin_date, end_date, complainted_mchid } = values as ComplaintListParams
  if (!paymentDateTime(begin_date + 'T00:00:00Z'))
    throw new RequestValidationError(operation, 'begin_date')
  if (!paymentDateTime(end_date + 'T00:00:00Z'))
    throw new RequestValidationError(operation, 'end_date')
  const span = Date.parse(end_date) - Date.parse(begin_date)
  if (span < 0 || span > 30 * 86_400_000)
    throw new RequestValidationError(operation, 'end_date', 'invalid_combination')
  // 特别拒绝误传 undefined 的筛选字段，以免将单个子商户的查询放大为全量查询。
  if (
    Object.hasOwn(values, 'complainted_mchid') &&
    (!complainted_mchid ||
      (merchant.role === 'merchant') !== (complainted_mchid === merchant.mchId))
  )
    throw new RequestValidationError(operation, 'complainted_mchid')
}

function validEvidence({ media_type, media_url }: ComplaintEvidence) {
  // 平台后续可能增加其他资料类型。仅对已知图片检查官方主备域名和原始路径。
  return (
    (media_type !== 'USER_COMPLAINT_IMAGE' && media_type !== 'OPERATION_IMAGE') ||
    (media_url.length > 0 && media_url.every((url) => complaintImageId(url) !== undefined))
  )
}

function validCoordinate(value: string | undefined, limit: number) {
  if (value === undefined) return true
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) return false
  const n = Math.abs(Number(value.split('.')[0]))
  return n < limit || (n === limit && !/\.\d*[1-9]/.test(value))
}

function validSummary(row: ComplaintSummary) {
  const details = row.additional_info
  const power = details?.share_power_info
  const address = power?.return_address_info
  return (
    row.complaint_time.length <= 32 &&
    (row.apply_refund_amount === undefined || row.problem_type === 'REFUND') &&
    (power === undefined || details?.type === 'SHARE_POWER_TYPE') &&
    validCoordinate(address?.longitude, 180) &&
    validCoordinate(address?.latitude, 90) &&
    (row.complaint_media_list?.every(validEvidence) ?? true)
  )
}

// 协商记录中的消息比发送请求允许更多省略字段，只检查明确指定的动作。
function validHistoryAction(action?: ComplaintHistoryAction) {
  switch (action?.action_type) {
    case 'ACTION_TYPE_SEND_MESSAGE':
      return !!action.message_info?.content.trim()
    case 'ACTION_TYPE_JUMP_URL':
      return !!action.jump_url?.trim()
    case 'ACTION_TYPE_JUMP_MINI_PROGRAM':
      return action.mini_program_jump_info !== undefined
    default:
      return true
  }
}

function validHistoryBlock(block: ComplaintHistoryBlock) {
  return (
    validHistoryAction(block.link?.action) &&
    validHistoryAction(block.button?.action) &&
    !block.button_group?.buttons?.some((item) => !validHistoryAction(item.action)) &&
    !block.faq_list?.faqs?.some((item) => !validHistoryAction(item.action))
  )
}

/** 直连没有必返的被诉商户号。伙伴列表在指定子商户时须逐行匹配，详情按请求单号核对。 */
export function matchesComplaintQuery(
  model: string,
  value: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const { role, mchId, appId } = merchant
  const expected = role === 'merchant' ? mchId : params.complainted_mchid
  function owns(row: Record<string, unknown>) {
    const child = row.complainted_mchid
    if (role === 'partner' && child === mchId) return false
    if (child !== undefined && expected !== undefined && child !== expected) return false
    if (
      params.complaint_id !== undefined &&
      row.complaint_id !== undefined &&
      row.complaint_id !== params.complaint_id
    )
      return false
    const sub = child ?? expected
    return matchesIdentity(
      role,
      row,
      mchId,
      role === 'partner' && typeof sub === 'string' ? sub : undefined,
      appId,
    )
  }
  if (!owns(value)) return false
  if (model === 'Complaint' || model === 'PartnerComplaint')
    return validSummary(value as ComplaintSummary)

  const page = value as ComplaintList | ComplaintHistory
  const count = page.data?.length ?? 0
  if (
    page.offset !== (params.offset ?? 0) ||
    (params.limit !== undefined && page.limit !== params.limit) ||
    page.limit > (model === 'ComplaintHistory' ? historyLimit : listLimit) ||
    count > page.limit ||
    (page.total_count !== undefined && count > Math.max(0, page.total_count - page.offset))
  )
    return false
  if (model === 'ComplaintHistory') {
    const entries = (value as ComplaintHistory).data ?? []
    return (
      new Set(entries.map((row) => row.log_id)).size === entries.length &&
      entries.every(
        (row) =>
          owns(row) &&
          (!row.complaint_media_list || validEvidence(row.complaint_media_list)) &&
          (!row.normal_message ||
            (row.operate_type === 'MERCHANT_RESPONSE' &&
              (row.normal_message.blocks?.every(validHistoryBlock) ?? true))) &&
          (!row.click_message || row.operate_type === 'USER_CLICK_RESPONSE'),
      )
    )
  }
  const rows = (value as ComplaintList).data ?? []
  return (
    new Set(rows.map((row) => row.complaint_id)).size === rows.length &&
    rows.every((row) => owns(row) && validSummary(row))
  )
}

/** 只在验签、模型检查和整页归属核验成功后解密。协商历史不含联系方式。 */
export function acceptComplaintQuery(op: Operation, data: unknown, merchant: FieldDecryptor) {
  function decrypt(row: ComplaintSummary) {
    if (row.payer_phone === undefined) return
    const phone = merchant.decryptText(op.id, row.payer_phone)
    if (!phone.trim() || /\p{Cc}/u.test(phone)) throw new ResponseValidationError(op.id)
    row.payer_phone = phone
  }
  if (op.result === 'Complaint' || op.result === 'PartnerComplaint')
    decrypt(data as ComplaintSummary)
  if (op.result === 'ComplaintList' || op.result === 'PartnerComplaintList')
    (data as ComplaintList).data?.forEach(decrypt)
}
