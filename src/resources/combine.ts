import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type {
  CombineCloseOrder,
  CombineTransaction,
  PartnerCombineCloseOrder,
  PartnerCombinePayer,
} from '../generated/models.js'
import { validPromotions } from './promotions.js'

function validCount(orders: readonly unknown[], partner: boolean, partial = false) {
  const min = partial ? 0 : partner ? 1 : 2
  return orders.length >= min && orders.length <= (partner ? 50 : 10)
}

/** 在请求模型校验后处理跨商品单约束。服务商号来自签名配置，不能由子单指定。 */
export function prepareCombine(
  name: string,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  if (
    !params.sub_orders ||
    !/^(?:v3\.)?(?:partner\.(?:ecommerce\.)?)?combineTransactions?\./.test(name)
  )
    return
  const orders = params.sub_orders as (CombineCloseOrder | PartnerCombineCloseOrder)[]
  const partner = merchant.role === 'partner'
  if (
    !validCount(orders, partner) ||
    new Set(orders.map((o) => o.out_trade_no)).size !== orders.length
  )
    throw new RequestValidationError(name, 'sub_orders', 'invalid_combination')
  if (!partner) return
  if (orders.some((order) => 'sub_mchid' in order && order.sub_mchid === merchant.mchId))
    throw new RequestValidationError(name, 'sub_orders.sub_mchid', 'invalid_combination')

  if (params.combine_payer_info) {
    const payer = params.combine_payer_info as PartnerCombinePayer
    const apps = orders.flatMap((o) =>
      'sub_appid' in o && o.sub_appid !== undefined ? [o.sub_appid] : [],
    )
    // 平台 OpenID 不依赖子应用。使用子应用的 OpenID 时须能确定唯一的下单应用。
    if (
      name.includes('.ecommerce.')
        ? payer.sub_openid !== undefined && new Set(apps).size !== 1
        : apps.length > 1 || (payer.sub_openid !== undefined && !apps.length)
    )
      throw new RequestValidationError(name, 'sub_orders.sub_appid', 'invalid_combination')
  }
  params.sub_orders = orders.map((order) => ({ ...order, mchid: merchant.mchId }))
}

/** 在生成模型校验后检查合单查询和支付通知。直连商品单可属于不同参与商户。 */
export function validCombine(model: string, data: Record<string, unknown>) {
  const partner = model.startsWith('Partner')
  const { sub_orders: orders, combine_mchid } = data as CombineTransaction
  // 普通支付与合单支付共享事件名及 original_type，拒绝混用两套身份。
  for (const field of [
    'appid',
    'mchid',
    'mch_id',
    'sp_appid',
    'sp_mchid',
    'sub_mchid',
    'sub_appid',
    'out_trade_no',
    'transaction_id',
  ])
    if (data[field] !== undefined) return false
  // 查单的列表可缺省，官方直连查单示例只返回一笔。通知须包含整单。
  if (!orders) return true
  const query =
    model === 'CombineTransaction' ||
    model === 'PartnerCombineTransaction' ||
    model === 'PartnerEcommerceCombineTransaction'
  if (!validCount(orders, partner, query)) return false
  const orderNos = new Set<string>()
  const transactionIds = new Set<string>()
  for (const order of orders) {
    const {
      mchid,
      sub_mchid,
      sub_appid,
      sub_openid,
      out_trade_no,
      trade_state,
      transaction_id,
      amount,
    } = order
    if (partner) {
      if (
        mchid !== combine_mchid ||
        sub_mchid === combine_mchid ||
        (sub_openid !== undefined && sub_appid === undefined)
      )
        return false
    } else if (sub_mchid !== undefined || sub_appid !== undefined || sub_openid !== undefined)
      return false
    if (orderNos.has(out_trade_no)) return false
    orderNos.add(out_trade_no)
    if (transaction_id !== undefined) {
      if (transactionIds.has(transaction_id)) return false
      transactionIds.add(transaction_id)
    }
    if (trade_state === 'SUCCESS' && (!transaction_id || !amount)) return false
    if (!validPromotions(order.promotion_detail, amount?.total_amount, amount?.payer_amount))
      return false
  }
  return true
}

/** 绑定单一子商户的入口只接收该子商户的全部商品单。多商户合单还须逐笔核对本地订单。 */
export function matchesCombine(
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  const { combine_mchid, combine_appid, sub_orders } = data as CombineTransaction
  return (
    combine_mchid === mchId &&
    (appId === undefined || combine_appid === appId) &&
    (subMchId === undefined ||
      (sub_orders !== undefined && sub_orders.every((o) => o.sub_mchid === subMchId)))
  )
}
