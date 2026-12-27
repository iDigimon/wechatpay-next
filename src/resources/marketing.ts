import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  MarketingPartnerInfo,
  MarketingPartnership,
  MarketingPartnershipEntry,
  MarketingPartnershipPage,
  MarketingStockAuthorization,
} from '../generated/models.js'
import { validDownloadURL } from './bill.js'

/** 营销专用上传返回图片地址，不能替代进件或投诉的 media_id。 */
export function validMarketingImage(url: unknown): url is string {
  if (typeof url !== 'string' || !/^https:\/\/[^/?#@]+\//.test(url) || /[\s\\#\p{Cc}]/u.test(url))
    return false
  try {
    const image = new URL(url)
    return !!image.hostname && !image.username && !image.password && image.pathname !== '/'
  } catch {
    return false
  }
}

function validKey(id: string) {
  return id !== '.' && id !== '..' && !/[\s/\\\p{Cc}]/u.test(id)
}

export function validFavorFlow(data: Record<string, unknown>) {
  return (
    typeof data.hash_value === 'string' &&
    /^[0-9a-f]{40}$/i.test(data.hash_value) &&
    typeof data.url === 'string' &&
    validDownloadURL(data.url, ['/v3/billdownload/file', '/v3/bill/downloadurl'])
  )
}

export function validatePartnership(operation: string, params: Record<string, unknown>) {
  const { idempotency_key: key, partner, authorized_data, limit } = params
  if (typeof key === 'string' && !/^[A-Za-z0-9_|*-]+$/.test(key))
    throw new RequestValidationError(operation, 'idempotency_key')
  if (typeof limit === 'number' && limit > 50) throw new RequestValidationError(operation, 'limit')
  if (!validKey((authorized_data as MarketingStockAuthorization).stock_id))
    throw new RequestValidationError(operation, 'authorized_data.stock_id')
  if (partner && ((partner as MarketingPartnerInfo).merchant_id?.length ?? 0) > 15)
    throw new RequestValidationError(operation, 'partner.merchant_id')
  if (Object.hasOwn(params, 'partner') && partner === undefined)
    throw new RequestValidationError(operation, 'partner')
}

type Entry = MarketingPartnership | MarketingPartnershipEntry
function validEntry(item: Entry) {
  const { partner, authorized_data, build_time, update_time, create_time } = item
  return (
    (partner.type === 'APPID' ? !!partner.appid : !!partner.merchant_id) &&
    (partner.merchant_id?.length ?? 0) <= 15 &&
    validKey(authorized_data.stock_id) &&
    Date.parse(update_time) >= Date.parse(create_time) &&
    Date.parse(update_time) >= Date.parse(build_time)
  )
}
export function validPartnership(model: string, data: Record<string, unknown>) {
  if (model === 'MarketingPartnership') return validEntry(data as MarketingPartnership)
  const { limit, data: items = [], total_count } = data as MarketingPartnershipPage
  return (
    limit <= 50 &&
    items.length <= limit &&
    (total_count === undefined || items.length <= total_count) &&
    items.every(validEntry)
  )
}
export function matchesPartnership(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
) {
  const party = params.partner as MarketingPartnerInfo | undefined
  const auth = params.authorized_data as MarketingStockAuthorization
  function matches(row: Entry) {
    return (
      row.authorized_data.business_type === auth.business_type &&
      row.authorized_data.stock_id === auth.stock_id &&
      (!party ||
        (party.type === row.partner.type &&
          (party.type === 'APPID'
            ? party.appid === row.partner.appid
            : party.merchant_id === row.partner.merchant_id)))
    )
  }
  if (model === 'MarketingPartnership') return matches(data as MarketingPartnership)
  const page = data as MarketingPartnershipPage
  return (
    page.offset === (params.offset ?? 0) &&
    page.limit === (params.limit ?? 20) &&
    (page.data ?? []).every(matches)
  )
}

/** 营销资源只接受本次签名商户。商家券的归属方和 OpenID 所在应用另按原单核对。 */
export function marketingIdentity(
  data: Record<string, unknown>,
  merchant: MerchantIdentity,
  appid?: unknown,
) {
  return (
    data.sub_mchid === undefined &&
    data.sub_appid === undefined &&
    data.combine_mchid === undefined &&
    data.combine_appid === undefined &&
    data.combine_out_trade_no === undefined &&
    data.sub_orders === undefined &&
    (data.mchid === undefined || data.mchid === merchant.mchId) &&
    (data.appid === undefined || data.appid === appid) &&
    data.sp_appid === undefined &&
    (data.sp_mchid === undefined ||
      (merchant.role === 'partner' && data.sp_mchid === merchant.mchId))
  )
}
