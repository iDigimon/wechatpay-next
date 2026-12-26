import {
  ConnectionError,
  TimeoutError,
  type WeChatPay,
  type PartnerClient,
  type PartnerPayScoreOrderCreateParams,
  type PayScoreOrderCreateParams,
  type PayScoreOrderCompleteParams,
  type PayScoreOrderModifyParams,
  type PayScoreOrderDetail,
  type PartnerPayScoreOrderDetail,
} from 'wechatpay-next'

type Order = Pick<PayScoreOrderCreateParams, 'service_id' | 'out_order_no'>
type Original = Order & {
  risk_fund: PayScoreOrderCreateParams['risk_fund']
  /** 商户开通服务 ID 时核准的金额上限，单位为分。 */
  serviceLimit: number
}

// 先在业务库中按商户号和 out_order_no 登记唯一请求及所属用户。附加数据请先 URL 编码。
// 直连和服务商分别使用创单时绑定的 appId。超时后优先用原单号查证，避免换号重建。
export async function createScoreOrder(client: WeChatPay, input: PayScoreOrderCreateParams) {
  const { service_id, out_order_no } = input
  try {
    return await client.payScore.serviceOrder.create(input)
  } catch (error) {
    if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
    return client.payScore.serviceOrder.get({ service_id, out_order_no })
  }
}

export async function createPartnerScoreOrder(
  client: PartnerClient,
  input: PartnerPayScoreOrderCreateParams,
) {
  const { service_id, out_order_no, sub_mchid } = input
  try {
    return await client.payScore.partner.serviceOrder.create(input)
  } catch (error) {
    if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
    return checkPartnerOrder(client, { sub_mchid, service_id, out_order_no })
  }
}

// 特约商户号来自服务端授权关系。查询应答中它是可选字段，缺少时先转人工核对，避免跨商户交付。
export async function checkPartnerOrder(client: PartnerClient, key: Order & { sub_mchid: string }) {
  const { sub_mchid, service_id, out_order_no } = key
  const result = await client.payScore.partner.serviceOrder.get({
    sub_mchid,
    service_id,
    out_order_no,
  })
  if (result.sub_mchid !== sub_mchid) throw new Error('未能核实特约商户')
  return result
}

// 用户已确认才能提供服务。服务结束后上传实际明细，行业规范可要求只传计费说明和时长。
// 此处假定业务库已锁定原单，核实用户、服务 ID 风险上限与约定的风险金。
export async function completeScoreOrder(
  client: WeChatPay,
  original: Original,
  bill: Omit<PayScoreOrderCompleteParams, keyof Order>,
) {
  const { service_id, out_order_no, risk_fund, serviceLimit } = original
  const request = { ...structuredClone(bill), service_id, out_order_no }
  const limit =
    risk_fund.name === 'ESTIMATE_ORDER_COST'
      ? serviceLimit
      : Math.min(serviceLimit, risk_fund.amount)
  if (!Number.isSafeInteger(limit) || request.total_amount > limit)
    throw new Error('请核对风险上限')
  const { serviceOrder: orders } = client.payScore
  const current = await orders.get({ service_id, out_order_no })
  if (current.state !== 'DOING' || current.state_description !== 'USER_CONFIRM')
    throw new Error('订单未确认或已完结')
  return orders.complete(request)
}

type Change =
  | { action: 'cancel'; reason: string }
  | { action: 'modify'; bill: Omit<PayScoreOrderModifyParams, keyof Order> }
  | { action: 'sync'; paid_time: string }

// 仅处理待支付订单。修改须下调且不适用于评估未通过后交了押金的订单。
// 同步前从已确认的其他收款流水取真实收款时间，必须晚于完结时间。扣款中请稍后补查。
// 若两个渠道都已扣款，核实资金流水后仅退其中一笔。
export async function adjustPendingScore(
  client: WeChatPay,
  { service_id, out_order_no }: Order,
  change: Change,
) {
  const { serviceOrder: orders } = client.payScore
  const key = { service_id, out_order_no }
  const action = structuredClone(change)
  const current = await orders.get(key)
  if (current.state !== 'DOING' || current.collection?.state !== 'USER_PAYING')
    throw new Error('仅处理待支付订单')
  if (action.action === 'cancel') return orders.cancel({ ...key, reason: action.reason })
  if (action.action === 'sync')
    return orders.sync({ ...key, type: 'Order_Paid', detail: { paid_time: action.paid_time } })
  const before = current.collection.total_amount ?? current.total_amount
  if (before === undefined || action.bill.total_amount >= before)
    throw new Error('只能下调当前收款金额')
  return orders.modify({ ...action.bill, ...key })
}

// 服务商取消、完结、改价和同步均只返回 204。写入超时也应补查原订单，不凭空应答推断收款结果。
export async function cancelPartnerScore(
  client: PartnerClient,
  key: Order & { sub_mchid: string },
  reason: string,
) {
  const { service_id, out_order_no, sub_mchid } = key
  try {
    await client.payScore.partner.serviceOrder.cancel({
      service_id,
      out_order_no,
      sub_mchid,
      reason,
    })
  } catch (error) {
    if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
  }
  return checkPartnerOrder(client, { service_id, out_order_no, sub_mchid })
}

// 支付分退款必须使用微信扣款交易号。外部渠道支付、零元订单或多笔明细须另行处理。
export function scoreTransaction(
  order: PayScoreOrderDetail | PartnerPayScoreOrderDetail,
  expected: number,
) {
  const collection = order.collection
  if (
    order.state !== 'DONE' ||
    collection?.state !== 'USER_PAID' ||
    collection.paid_amount !== expected ||
    expected <= 0
  )
    return
  const rows = collection.details
  if (rows?.length !== 1 || rows[0]?.paid_type !== 'NEWTON' || rows[0].amount !== expected) return
  return rows[0].transaction_id
}
