import type { FieldDecryptor, MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type { SmartGuidePage } from '../generated/models.js'
import { matchesIdentity } from './identity.js'

const maxPageSize = 10
const mobileNumber = /^\+?[0-9]{7,15}$/

function validGuideId(value: string) {
  return value !== '.' && value !== '..' && !/[\s/\\\p{Cc}]/u.test(value)
}

function validLink(value: string) {
  // 员工二维码可以带查询串，企业微信头像也有 HTTP 地址。
  if (!/^https?:\/\/[^/?#\s]+/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return false
  if (!URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password
}

function validName(name: string) {
  return !!name.trim() && !/\p{Cc}/u.test(name)
}

export function validateSmartGuide(operation: string, values: Record<string, unknown>) {
  if (typeof values.guide_id === 'string' && !validGuideId(values.guide_id))
    throw new RequestValidationError(operation, 'guide_id')
  if (typeof values.name === 'string' && !validName(values.name))
    throw new RequestValidationError(operation, 'name')
  if (typeof values.mobile === 'string' && !mobileNumber.test(values.mobile))
    throw new RequestValidationError(operation, 'mobile')
  for (const key of ['qr_code', 'avatar', 'group_qrcode']) {
    const value = values[key]
    if (typeof value === 'string' && !validLink(value))
      throw new RequestValidationError(operation, key)
  }
  if (operation.endsWith('.list')) {
    if (typeof values.limit === 'number' && values.limit > maxPageSize)
      throw new RequestValidationError(operation, 'limit')
    if (['userid', 'work_id', 'mobile'].filter((k) => values[k] !== undefined).length > 1)
      throw new RequestValidationError(operation, 'userid|work_id|mobile', 'invalid_combination')
  }
  if (
    operation.endsWith('.update') &&
    !['name', 'mobile', 'qr_code', 'avatar', 'group_qrcode'].some((k) => values[k] !== undefined)
  )
    throw new RequestValidationError(operation, 'params', 'invalid_combination')
}

export function validSmartGuide(model: string, data: Record<string, unknown>) {
  if (model === 'SmartGuideCreated') return validGuideId(data.guide_id as string)
  const { data: guides = [], limit = maxPageSize } = data as SmartGuidePage
  if (limit > maxPageSize || guides.length > limit) return false
  const ids = new Set<string>()
  for (const guide of guides) {
    const id = guide.guide_id
    if (id === undefined) continue
    if (!validGuideId(id) || ids.has(id)) return false
    ids.add(id)
  }
  return true
}

export function matchesSmartGuide(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  function owns(row: Record<string, unknown>) {
    return (
      row.sub_appid === undefined &&
      (row.sub_mchid === undefined || row.sub_mchid === params.sub_mchid) &&
      matchesIdentity(
        merchant.role,
        row,
        merchant.mchId,
        params.sub_mchid as string | undefined,
        merchant.appId,
      ) &&
      ['store_id', 'userid', 'work_id'].every(
        (k) => row[k] === undefined || params[k] === undefined || row[k] === params[k],
      )
    )
  }
  if (!owns(data)) return false
  if (model === 'SmartGuideCreated') return true
  const { data: guides = [], total_count, limit, offset } = data as SmartGuidePage
  const start = (params.offset as number | undefined) ?? 0
  const max = (params.limit as number | undefined) ?? maxPageSize
  return (
    (offset === undefined || offset === start) &&
    (limit === undefined || params.limit === undefined || limit === max) &&
    guides.length <= max &&
    (total_count === undefined || guides.length <= Math.max(0, total_count - start)) &&
    guides.every(owns)
  )
}

/** 先验签并核对整页归属，再解密返回的个人信息。按手机号码查询时核对筛选值。 */
export function acceptSmartGuide(
  operation: string,
  data: unknown,
  params: Record<string, unknown>,
  merchant: FieldDecryptor,
) {
  for (const guide of (data as SmartGuidePage).data ?? []) {
    if (guide.name !== undefined) {
      guide.name = merchant.decryptText(operation, guide.name)
      if (!validName(guide.name)) throw new ResponseValidationError(operation)
    }
    if (guide.mobile !== undefined) {
      guide.mobile = merchant.decryptText(operation, guide.mobile)
      if (
        !mobileNumber.test(guide.mobile) ||
        (params.mobile !== undefined && guide.mobile !== params.mobile)
      )
        throw new ResponseValidationError(operation)
    }
  }
}
