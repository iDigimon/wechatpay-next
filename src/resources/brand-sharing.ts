import type { MerchantIdentity } from '../auth/merchant.js'
import { validMerchant } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  BrandSharingAllocation,
  BrandSharingOrder,
  BrandSharingCreated,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'

function key(type: string, account: string) {
  return (type === 'MERCHANT_ID' ? 'm:' : 'u:') + account
}

function validAccount(type: unknown, value: string) {
  return type === 'MERCHANT_ID' ? validMerchant(value) : !/[\s\p{Cc}]/u.test(value)
}

export function validateBrandSharing(
  operation: string,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  // 品牌主可以是收款方。平台服务商不能冒用其签名商户号作为品牌主或原单收款方。
  for (const field of ['sub_mchid', 'brand_mchid'])
    if (params[field] === merchant.mchId)
      throw new RequestValidationError(operation, field, 'invalid_combination')
  for (const field of ['transaction_id', 'order_id']) {
    const id = params[field]
    if (typeof id === 'string' && (id === '.' || id === '..' || /[\s/\\\p{Cc}]/u.test(id)))
      throw new RequestValidationError(operation, field)
  }
  if (typeof params.account === 'string' && !validAccount(params.type, params.account))
    throw new RequestValidationError(operation, 'account')
  const receivers = params.receivers as BrandSharingAllocation[] | undefined
  receivers?.forEach((r, i) => {
    if (!validAccount(r.type, r.account))
      throw new RequestValidationError(operation, 'receivers.' + i + '.account')
  })
}

export function validBrandSharing(model: string, data: Record<string, unknown>) {
  if (model === 'BrandSharingReceiver') return validAccount(data.type, data.account as string)
  if (model === 'BrandSharingRatio') return (data.max_ratio as number) <= 10000
  if (model === 'BrandSharingReturn')
    return data.fail_reason === undefined || data.result === 'FAIL'
  if (model !== 'BrandSharingCreated' && model !== 'BrandSharingOrder') return true
  const { status, receivers } = data as BrandSharingOrder | BrandSharingCreated
  if (
    receivers.length > 50 ||
    (!receivers.length &&
      (model === 'BrandSharingCreated' ||
        (status === 'FINISHED' && data.finish_amount === undefined)))
  )
    return false
  const details = new Set<string>()
  const recipients = new Set<string>()
  let sum = 0
  for (const item of receivers) {
    const id = key(item.type, item.account)
    sum += item.amount
    if (
      !Number.isSafeInteger(sum) ||
      !validAccount(item.type, item.account) ||
      (status === 'FINISHED' && item.result === 'PENDING') ||
      (item.fail_reason !== undefined && item.result !== 'CLOSED') ||
      details.has(item.detail_id) ||
      recipients.has(id)
    )
      return false
    details.add(item.detail_id)
    recipients.add(id)
  }
  return true
}

export function matchesBrandSharing(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  if (
    !matchesIdentity(
      'partner',
      data,
      merchant.mchId,
      params.sub_mchid as string | undefined,
      merchant.appId,
    )
  )
    return false
  for (const field of [
    'brand_mchid',
    'sub_mchid',
    'sub_appid',
    'transaction_id',
    'order_id',
    'out_order_no',
    'out_return_no',
    'return_mchid',
    'amount',
    'type',
    'account',
    'description',
    'relation_type',
  ]) {
    if (
      data[field] !== undefined &&
      params[field] !== data[field] &&
      (params[field] !== undefined || ['sub_mchid', 'sub_appid'].includes(field))
    )
      return false
  }
  if (model !== 'BrandSharingCreated') return true
  // 处理中可能只有部分明细。终态必须覆盖全部接收方，顺序及单笔成败不影响匹配。
  const requested = params.receivers as BrandSharingAllocation[]
  const expected = new Map(requested.map((item) => [key(item.type, item.account), item]))
  const { receivers, status } = data as BrandSharingCreated
  for (const row of receivers) {
    const id = key(row.type, row.account)
    const original = expected.get(id)
    if (
      !original ||
      original.type !== row.type ||
      original.amount !== row.amount ||
      original.description !== row.description
    )
      return false
    expected.delete(id)
  }
  return status !== 'FINISHED' || expected.size === 0
}
