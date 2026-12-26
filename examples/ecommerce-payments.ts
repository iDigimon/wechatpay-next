import {
  isPaidTransaction,
  type PartnerClient,
  type EcommerceJsapiPrepayParams,
  type EcommerceCombineJsapiPrepayParams,
} from 'wechatpay-next'

/** 调用前持久化唯一订单号、所属平台、二级商户、金额和补差上限。结果不明时直接补查。 */
export async function startEcommerceJsapi(
  platform: PartnerClient,
  order: EcommerceJsapiPrepayParams,
) {
  const subApp = order.payer.sub_openid === undefined ? undefined : order.sub_appid
  const { prepay_id } = await platform.pay.partner.transactions.ecommerce.jsapi(order)
  return platform.frontend.payment({
    channel: 'jsapi',
    prepay_id,
    ...(subApp ? { sub_appid: subApp } : {}),
  })
}

/** 用下单时获取 openid 的应用调起。每笔商品单可以有独立的补差金额。 */
export async function startEcommerceBasket(
  platform: PartnerClient,
  order: EcommerceCombineJsapiPrepayParams,
) {
  const subApp =
    order.combine_payer_info.sub_openid === undefined
      ? undefined
      : order.sub_orders.find((item) => item.sub_appid)?.sub_appid
  const { prepay_id } = await platform.combineTransactions.ecommerce.jsapi(order)
  return platform.frontend.payment({
    channel: 'miniapp',
    prepay_id,
    ...(subApp ? { sub_appid: subApp } : {}),
  })
}

/** 从本地订单加载参数。SDK 另核对服务商、子商户及业务单号。 */
export async function checkEcommercePayment(
  platform: PartnerClient,
  order: Pick<EcommerceJsapiPrepayParams, 'sub_mchid' | 'out_trade_no' | 'amount'>,
) {
  const {
    sub_mchid,
    out_trade_no,
    amount: { total },
  } = order
  const result = await platform.pay.partner.transactions.ecommerce({ sub_mchid, out_trade_no })
  if (result.trade_state !== 'SUCCESS') return
  if (!isPaidTransaction(result) || result.amount.total !== total)
    throw new Error('支付金额或币种不符')
  return result.transaction_id
}

/** 按商品单号匹配，拒绝缺单、混入其他商户或金额不符。逐笔入账须由业务方在同一事务内去重。 */
export async function checkEcommerceBasket(
  platform: PartnerClient,
  order: Pick<EcommerceCombineJsapiPrepayParams, 'combine_out_trade_no' | 'sub_orders'>,
) {
  const expected = new Map(
    order.sub_orders.map((item) => [
      item.out_trade_no,
      { merchant: item.sub_mchid, total: item.amount.total_amount },
    ]),
  )
  if (!expected.size || expected.size !== order.sub_orders.length)
    throw new Error('原商品单缺失或重复')
  const { sub_orders } = await platform.combineTransactions.ecommerce({
    combine_out_trade_no: order.combine_out_trade_no,
  })
  if (!sub_orders || sub_orders.length !== expected.size) throw new Error('合单明细不完整')
  const paid = []
  for (const row of sub_orders) {
    const saved = expected.get(row.out_trade_no)
    if (!saved || row.sub_mchid !== saved.merchant) throw new Error('商品单与二级商户不符')
    if (row.trade_state !== 'SUCCESS') continue
    if (
      !row.transaction_id ||
      row.amount?.currency !== 'CNY' ||
      row.amount.total_amount !== saved.total
    )
      throw new Error('商品单金额或交易号不符')
    paid.push({
      out_trade_no: row.out_trade_no,
      sub_mchid: row.sub_mchid,
      transaction_id: row.transaction_id,
    })
  }
  return paid.length === expected.size ? paid : undefined
}
