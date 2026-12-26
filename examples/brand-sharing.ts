import type {
  BrandSharingCreateParams,
  BrandSharingGetParams,
  BrandSharingOrder,
  BrandSharingReturnCreateParams,
  BrandSharingReturnGetParams,
  BrandSharingUnfreezeParams,
  PartnerClient,
} from 'wechatpay-next'

type Request = BrandSharingCreateParams | BrandSharingUnfreezeParams
// 在本地事务中锁定原交易，核实已支付、分账权限、接收方授权与余额，保存不可变请求。
// 原订单最多发起 50 次分账，分账和解冻使用不同单号。每次最多 50 名接收方。
export async function submitBrandSharing(
  client: PartnerClient,
  input: Request,
  reserve: (request: Request, maxRatio?: number) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { profitSharing } = client.brand
  if ('receivers' in request) {
    const { transaction_id, brand_mchid } = request
    const [{ unsplit_amount }, { max_ratio }] = await Promise.all([
      profitSharing.orders.amounts({ transaction_id }),
      profitSharing.brandConfigs({ brand_mchid }),
    ])
    const amount = request.receivers.reduce((sum, row) => sum + row.amount, 0)
    if (!Number.isSafeInteger(amount) || amount > unsplit_amount)
      throw new Error('超出剩余可分金额')
    // max_ratio 为万分比。还需按原支付总额、累计已分和在途金额复核比例。
    if (!(await reserve(structuredClone(request), max_ratio)))
      throw new Error('分账未获提交权，请查原单')
    return profitSharing.orders.create(request)
  }
  if (!(await reserve(structuredClone(request)))) throw new Error('已发起解冻，请查原单')
  return profitSharing.finishOrder(request)
}
// 受理、处理中、断线和超时均保存原单，用原编号查询。FINISHED 仍须逐条检查 result。
export function checkBrandSharing(
  client: PartnerClient,
  { sub_mchid, transaction_id, out_order_no }: BrandSharingGetParams,
) {
  return client.brand.profitSharing.orders.get({ sub_mchid, transaction_id, out_order_no })
}

// 仅回退已同意回退的商户号接收方。事务内核对原单、次数（最多 50 次）、累计已退及在途金额。
// 未获提交权时仅查询原单，PROCESSING 时继续保留预占，不得换号重发。
export async function returnBrandSharing(
  client: PartnerClient,
  source: BrandSharingOrder,
  input: BrandSharingReturnCreateParams,
  reserve: (request: BrandSharingReturnCreateParams, credited: number) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { sub_mchid, out_return_no, return_mchid, amount } = request
  const original = source.receivers.find(
    (row) => row.type === 'MERCHANT_ID' && row.account === return_mchid,
  )
  if (
    source.status !== 'FINISHED' ||
    source.sub_mchid !== sub_mchid ||
    (request.order_id !== undefined
      ? request.order_id !== source.order_id
      : request.out_order_no !== source.out_order_no) ||
    original?.result !== 'SUCCESS' ||
    !Number.isSafeInteger(amount) ||
    amount < 1 ||
    amount > original.amount
  )
    throw new Error('回退与原分账不一致')
  const { returnOrders: returns } = client.brand.profitSharing
  if (await reserve(structuredClone(request), original.amount)) return returns.create(request)
  const key: BrandSharingReturnGetParams =
    request.order_id !== undefined
      ? { sub_mchid, out_return_no, order_id: request.order_id }
      : { sub_mchid, out_return_no, out_order_no: request.out_order_no }
  const result = await returns.get(key)
  if (
    result.order_id !== source.order_id ||
    result.out_order_no !== source.out_order_no ||
    result.amount !== amount ||
    result.return_mchid !== return_mchid
  )
    throw new Error('原回退记录不一致')
  return result
}
