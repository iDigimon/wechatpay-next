import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type EcommerceOverseasCreateParams,
  type EcommerceOverseasGetParams,
  type PartnerClient,
} from 'wechatpay-next'

interface Payment {
  transaction_id: string
  sub_mchid: string
  payer: string
  paidAtMs: number
}

type SavedOrder = EcommerceOverseasGetParams & {
  amount: number
  foreign_currency: string
  order_id?: string
}

/** 按原商户出境单号补查。ACCEPT 继续等待，只有 SUCCESS 可入账，FAIL 排查原因后才可换单。 */
export async function checkOverseasOrder(platform: PartnerClient, saved: SavedOrder) {
  const { sub_mchid, transaction_id, out_order_id, order_id, amount, foreign_currency } = saved
  const result = await platform.fundsToOversea.orders.get({
    sub_mchid,
    transaction_id,
    out_order_id,
  })
  if (
    (order_id !== undefined && result.order_id !== order_id) ||
    result.amount !== amount ||
    result.foreign_currency !== foreign_currency
  )
    throw new ResponseValidationError('partner.ecommerce.overseas.get')
  return result
}

/**
 * 从本地支付记录取得当前单及关联定金或尾款单。先核实商户授权和收款人币种。
 * 本例每笔都先查额度，因此二级商户号和微信支付订单号均限 32 位。
 * reserve 在事务中按平台商户号和商户出境单号去重，复核历史定金、累计出境额及在途申请，
 * 保存完整原始请求及发送标记。已占用时返回 false，由后台扫描未决记录补查。
 */
export async function submitOverseasOrder(
  platform: PartnerClient,
  input: EcommerceOverseasCreateParams,
  history: { payment: Payment; related?: Payment; nowMs: number },
  reserve: (request: EcommerceOverseasCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { sub_mchid, transaction_id, presale_info } = request
  const { payment, related, nowMs } = history
  const otherId = presale_info?.deposit_transaction_id ?? presale_info?.balance_transaction_id
  function matches(item: Payment, id: string) {
    return (
      item.sub_mchid === sub_mchid &&
      item.transaction_id === id &&
      Number.isSafeInteger(item.paidAtMs) &&
      item.paidAtMs <= nowMs &&
      nowMs - item.paidAtMs <= 1096 * 86400000
    )
  }
  if (
    !Number.isSafeInteger(nowMs) ||
    !matches(payment, transaction_id) ||
    (otherId !== undefined &&
      (!related || !matches(related, otherId) || !payment.payer || payment.payer !== related.payer))
  )
    throw new Error('请复核原支付单、关联预售单、支付时间及支付人')

  const api = platform.fundsToOversea
  const { available_abroad_amount } = await api.transactions.availableAbroadAmounts({
    sub_mchid,
    transaction_id,
  })
  if (request.amount > available_abroad_amount) throw new Error('订单剩余可出境金额不足')
  if (!(await reserve(structuredClone(request)))) throw new Error('已有申请，请按原单补查')
  let accepted
  try {
    accepted = await api.orders.create(request)
  } catch (error) {
    const uncertain =
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      error instanceof SignatureError ||
      error instanceof ResponseValidationError ||
      ((error instanceof APIError || error instanceof HTTPError) &&
        (error.status === 429 || error.status >= 500))
    if (!uncertain) throw error
  }
  // 受理不代表成功。超时或结果未知时仅补查，查单失败也保留原记录，不再次申请。
  return checkOverseasOrder(
    platform,
    accepted ? { ...request, order_id: accepted.order_id } : request,
  )
}
