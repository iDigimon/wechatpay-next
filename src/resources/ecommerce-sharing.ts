import type { MerchantIdentity } from '../auth/merchant.js'
import { validMerchant } from '../auth/shared.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import type {
  EcommerceSharingAllocation,
  EcommerceSharingCreated,
  EcommerceSharingOrder,
} from '../generated/models.js'

export const ecommerceSharingSecrets = ['receivers[].receiver_name'] as const
// 添加接收方正文未标注加密。按电商分账常见问题 4012525463 的姓名加密要求处理。
export const ecommerceSharingReceiverSecrets = ['name'] as const

function recipient(item: { type: string; receiver_account: string }) {
  return item.type + ':' + item.receiver_account
}

function validAccount(type: unknown, value: string) {
  return type === 'MERCHANT_ID' ? validMerchant(value) : !/[\s\p{Cc}]/u.test(value)
}

/** 单次分账每名接收方只能出现一次。订单剩余可分金额和累计回退总额还需在本地台账核对。 */
export function validateEcommerceSharing(operation: string, values: Record<string, unknown>) {
  if (typeof values.account === 'string' && !validAccount(values.type, values.account))
    throw new RequestValidationError(operation, 'account')
  if (typeof values.order_id === 'string' && /[\s\p{Cc}]/u.test(values.order_id))
    throw new RequestValidationError(operation, 'order_id')
  if (!values.receivers) return
  const items = values.receivers as EcommerceSharingAllocation[]
  if (items.length > 50) throw new RequestValidationError(operation, 'receivers')
  const recipients = new Set<string>()
  let amount = 0
  for (const [i, item] of items.entries()) {
    const key = recipient(item)
    if (!validAccount(item.type, item.receiver_account) || recipients.has(key))
      throw new RequestValidationError(operation, 'receivers.' + i + '.receiver_account')
    recipients.add(key)
    amount += item.amount
    if (!Number.isSafeInteger(amount))
      throw new RequestValidationError(operation, 'receivers.' + i + '.amount')
  }
}

/** finish 为真时只能分给平台商户。个人接收方的 OpenID 统一使用平台配置的 AppID。 */
export function prepareEcommerceSharing(
  operation: string,
  fields: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const items = fields.receivers as EcommerceSharingAllocation[] | undefined
  if (
    fields.finish &&
    items?.some(
      (item) =>
        item.type !== 'MERCHANT_ID' ||
        item.receiver_account !== merchant.mchId ||
        item.receiver_account === fields.sub_mchid,
    )
  )
    throw new RequestValidationError(operation, 'finish', 'invalid_combination')
  if (fields.type === 'PERSONAL_OPENID' || items?.some((item) => item.type === 'PERSONAL_OPENID')) {
    if (!merchant.appId) throw new ConfigurationError(operation, 'appId', 'missing_app_id')
    fields.appid = merchant.appId
  }
}

export function validEcommerceSharing(model: string, data: Record<string, unknown>) {
  if (data.sub_appid !== undefined) return false
  if (model === 'EcommerceSharingReceiver')
    return data.sub_mchid === undefined && validAccount(data.type, data.account as string)
  if (model === 'EcommerceSharingRemaining') return data.sub_mchid === undefined
  if (model === 'EcommerceSharingReturn')
    return data.fail_reason === undefined || data.result === 'FAILED'
  if (model === 'EcommerceSharingUnfrozen') return true
  const { receivers, status } = data as EcommerceSharingCreated | EcommerceSharingOrder
  // 解冻查询可没有接收方，分账完成的空明细须有完结金额作为依据。
  if (
    receivers.length > 50 ||
    (!receivers.length && status === 'FINISHED' && data.finish_amount === undefined)
  )
    return false
  const recipients = new Set<string>()
  const details = new Set<string>()
  let total = 0
  for (const item of receivers) {
    const key = recipient(item)
    total += item.amount
    if (
      !validAccount(item.type, item.receiver_account) ||
      !Number.isSafeInteger(total) ||
      (item.result === 'PENDING' && status === 'FINISHED') ||
      (item.fail_reason !== undefined && item.result !== 'CLOSED') ||
      recipients.has(key) ||
      details.has(item.detail_id)
    )
      return false
    recipients.add(key)
    details.add(item.detail_id)
  }
  return true
}

export function matchesEcommerceSharing(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  for (const field of [
    'sub_mchid',
    'transaction_id',
    'order_id',
    'out_order_no',
    'out_return_no',
    'return_mchid',
    'amount',
    'type',
    'account',
  ]) {
    if (params[field] !== undefined && data[field] !== params[field]) return false
  }
  // 回退描述和接收方关系非必返字段，若回显也须与原申请一致。
  for (const field of ['description', 'relation_type']) {
    if (params[field] !== undefined && data[field] !== undefined && params[field] !== data[field])
      return false
  }
  if (model !== 'EcommerceSharingCreated') return true
  // 受理时可能还没返回全部明细。按类型与账户定位，无需依赖响应顺序。
  const expected = new Map(
    (params.receivers as EcommerceSharingAllocation[]).map((item) => [recipient(item), item]),
  )
  const result = data as EcommerceSharingCreated
  for (const item of result.receivers) {
    const key = recipient(item)
    const original = expected.get(key)
    if (!original || original.amount !== item.amount || original.description !== item.description)
      return false
    expected.delete(key)
  }
  return result.status !== 'FINISHED' || !expected.size
}
