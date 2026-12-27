import type { MerchantIdentity } from '../auth/merchant.js'
import type { TrustStore } from '../auth/platform.js'
import { validMerchant } from '../auth/shared.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import type {
  PartnerProfitSharingAllocation,
  PartnerProfitSharingOrder,
  ProfitSharingOrder,
} from '../generated/models.js'

function recipient(item: { type: string; account: string }) {
  return item.type + ':' + item.account
}

/** 仅 PERSONAL_OPENID 依赖客户端 AppID。子商户应用由已校验的 sub_appid 指定。 */
export function prepareSharing(
  operation: string,
  fields: Record<string, unknown>,
  merchant: MerchantIdentity,
  trust: TrustStore,
  serial: string,
  now: number,
) {
  const items = fields.receivers as PartnerProfitSharingAllocation[]
  const funder = fields.sub_mchid ?? merchant.mchId
  // 连锁品牌分账使用 finish，普通分账使用 unfreeze_unsplit。
  const finishing = fields.finish ?? fields.unfreeze_unsplit
  if (items.length > 50) throw new RequestValidationError(operation, 'receivers')
  const recipients = new Set<string>()
  let total = 0
  let openIdApp: string | undefined
  for (const [i, item] of items.entries()) {
    const path = 'receivers.' + i
    if (item.type === 'MERCHANT_ID') {
      if (!validMerchant(item.account) || (finishing && item.account === funder))
        throw new RequestValidationError(operation, path + '.account')
    } else {
      const app = item.type === 'PERSONAL_OPENID' ? merchant.appId : (fields.sub_appid as string)
      if (!app) throw new ConfigurationError(operation, 'appId', 'missing_app_id')
      if (openIdApp !== undefined && openIdApp !== app)
        throw new RequestValidationError(operation, path + '.type', 'invalid_combination')
      openIdApp = app
      if (item.type === 'PERSONAL_OPENID') fields.appid = app
    }
    // 同一个应用下，同一个人不能借两种 OpenID 类型被重复分账。
    const id = (item.type === 'MERCHANT_ID' ? 'm:' : 'u:') + item.account
    if (recipients.has(id))
      throw new RequestValidationError(operation, path + '.account', 'invalid_combination')
    recipients.add(id)
    total += item.amount
    if (!Number.isSafeInteger(total)) throw new RequestValidationError(operation, path + '.amount')
  }
  // 不改写原始参数，保留验签后比对金额、账号和描述所需的快照。
  fields.receivers = items.map((item, i) =>
    item.name === undefined
      ? item
      : {
          ...item,
          name: trust.encrypt(operation, serial, now, 'receivers.' + i + '.name', item.name),
        },
  )
}

/** 查询与受理响应共用。完成表示已执行，各笔接收方的结果仍可能不同。 */
export function validSharingOrder(data: Record<string, unknown>) {
  const { state, receivers } = data as ProfitSharingOrder | PartnerProfitSharingOrder
  if (state === 'FINISHED' && !receivers.length) return false
  const details = new Set<string>()
  const recipients = new Set<string>()
  for (const item of receivers) {
    if (item.type === 'MERCHANT_ID' && !validMerchant(item.account)) return false
    if (item.result === 'PENDING' && state === 'FINISHED') return false
    const id = recipient(item)
    if (details.has(item.detail_id) || recipients.has(id)) return false
    details.add(item.detail_id)
    recipients.add(id)
  }
  return true
}

export function matchesSharingOrder(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  funder: string,
) {
  const { transaction_id, out_order_no, state, receivers } = data as
    ProfitSharingOrder | PartnerProfitSharingOrder
  if (transaction_id !== params.transaction_id || out_order_no !== params.out_order_no) return false
  if (
    params.sub_appid !== undefined &&
    data.sub_appid !== undefined &&
    data.sub_appid !== params.sub_appid
  )
    return false
  if (!params.receivers) {
    // 解冻只退给出资商户。查询接口没有接收方入参，由业务方另行比对本地申请。
    return (
      params.description === undefined ||
      receivers.every((item) => item.type === 'MERCHANT_ID' && item.account === funder)
    )
  }
  const expected = new Map(
    (params.receivers as PartnerProfitSharingAllocation[]).map((x) => [recipient(x), x]),
  )
  for (const item of receivers) {
    if (params.unfreeze_unsplit && item.type === 'MERCHANT_ID' && item.account === funder) continue
    const key = recipient(item)
    const original = expected.get(key)
    if (!original || original.amount !== item.amount || original.description !== item.description)
      return false
    expected.delete(key)
  }
  return state !== 'FINISHED' || expected.size === 0
}
