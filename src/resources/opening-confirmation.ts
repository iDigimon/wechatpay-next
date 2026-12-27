import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import { validMerchant } from '../auth/shared.js'
import { validUint64 } from './formats.js'
import { isRecord } from './input.js'

type Fields = Record<string, unknown>
const businessCode = /^[A-Za-z0-9_]{1,128}$/

// 微信支付的申请单号是非零 uint64。大整数必须来自原始十进制词元或字符串。
function validId(id: unknown) {
  return validUint64(id) && id !== 0 && id !== '0'
}

/** 审核查询和撤销至少要有一个编号。保留原请求，双号撤销的第二个编号也参与签名。 */
export function openingLookupFields(
  operation: string,
  params: Fields,
  query: URLSearchParams,
): Fields {
  const { applyment_id, business_code } = params
  if (business_code === undefined && applyment_id === undefined)
    throw new RequestValidationError(operation, 'business_code|applyment_id', 'invalid_combination')
  if (business_code !== undefined && !businessCode.test(business_code as string))
    throw new RequestValidationError(operation, 'business_code')
  if (applyment_id !== undefined && !validId(applyment_id))
    throw new RequestValidationError(operation, 'applyment_id')
  if (operation.endsWith('.get')) return params
  // 专页规定单号占同一个路径段。双号按官方 curl、Java 和 Go 示例编码。
  if (business_code !== undefined && applyment_id !== undefined)
    query.set('applyment_id', String(applyment_id))
  return { business_code: business_code ?? String(applyment_id) }
}

export function validOpeningConfirmation(data: Fields) {
  if (data.applyment_id !== undefined && !validId(data.applyment_id)) return false
  if (
    data.business_code !== undefined &&
    (typeof data.business_code !== 'string' || !businessCode.test(data.business_code))
  )
    return false
  if (data.qrcode_data !== undefined) {
    // 专页示例解码后为小程序路径，不能假设固定图片格式，也不能将其当作可信 URL。
    const code = data.qrcode_data
    if (
      typeof code !== 'string' ||
      !code ||
      code.length > 30000 ||
      Buffer.from(code, 'base64').toString('base64') !== code
    )
      return false
  }
  return true
}

// 专页未承诺回显身份和申请编号。若有扩展字段，须与原申请及请求方一致。
export function matchesOpeningConfirmation(
  data: Fields,
  params: Fields,
  merchant: MerchantIdentity,
) {
  if (data.sub_appid !== undefined || data.mch_id !== undefined || data.sub_mch_id !== undefined)
    return false
  if (
    data.channel_id !== undefined &&
    data.channel_id !== (merchant.partnerType === 'channel' ? merchant.mchId : params.channel_id)
  )
    return false
  if (data.sub_mchid !== undefined) {
    const addition = params.addition_info
    const ids = isRecord(addition) ? addition.confirm_mchid_list : undefined
    if (
      !validMerchant(data.sub_mchid) ||
      data.sub_mchid === merchant.mchId ||
      !(data.sub_mchid === params.sub_mchid || (Array.isArray(ids) && ids.includes(data.sub_mchid)))
    )
      return false
  }
  return (
    (data.applyment_id === undefined ||
      params.applyment_id === undefined ||
      String(data.applyment_id) === String(params.applyment_id)) &&
    (data.business_code === undefined ||
      params.business_code === undefined ||
      data.business_code === params.business_code)
  )
}
