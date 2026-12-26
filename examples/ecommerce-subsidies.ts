import type {
  PartnerClient,
  EcommerceSubsidyCreateParams,
  EcommerceSubsidyReturnParams,
  EcommerceSubsidyCancelParams,
} from 'wechatpay-next'

/** 已经核实支付成功的单笔交易，合单按每笔商品单分别保存。 */
export interface SubsidyOrder {
  sub_mchid: string
  transaction_id: string
  maximum: number
  settled: boolean
  refunded: boolean
  sharingStarted: boolean
  unfrozen: boolean
}

// 在数据库事务内锁定交易，复核状态、可用余额和在途金额，保存原始请求并预占。
// 同一交易的补差与取消互斥，同一退款单只能回退一次。未决请求不能释放预占。
type Reserve = (
  request: Readonly<
    EcommerceSubsidyCreateParams | EcommerceSubsidyCancelParams | EcommerceSubsidyReturnParams
  >,
) => Promise<boolean>

/** 首次补差要求稳定的商户补差号。没有补差需求时，仅在退款后且尚未补差时取消。 */
export async function decideSubsidy(
  provider: PartnerClient,
  order: SubsidyOrder,
  action:
    | { amount: number; out_subsidy_no: string; description: string }
    | { cancel: true; description: string },
  reserve: Reserve,
) {
  if (
    !order.settled ||
    order.sharingStarted ||
    order.unfrozen ||
    !Number.isSafeInteger(order.maximum) ||
    order.maximum <= 0 ||
    order.maximum > 500000
  )
    throw new Error('请先核实结算、分账与补差状态')
  const common = {
    sub_mchid: order.sub_mchid,
    transaction_id: order.transaction_id,
    description: action.description,
  }
  const subsidies = provider.ecommerce.subsidies
  if ('cancel' in action) {
    if (!order.refunded) throw new Error('订单未发生退款')
    if (!(await reserve(common))) throw new Error('核对已有申请')
    return subsidies.cancel(common)
  }
  if (
    !Number.isSafeInteger(action.amount) ||
    action.amount <= 0 ||
    action.amount > order.maximum ||
    (!order.refunded && action.amount !== order.maximum)
  )
    throw new Error('请核对原订单补差金额')
  const request = { ...common, amount: action.amount, out_subsidy_no: action.out_subsidy_no }
  if (!(await reserve(request))) throw new Error('核对已有申请')
  // 仅 SUCCESS 才能继续。断线或 SYSTEM_ERROR 时由后台核实，原参数、原单号重入。
  return subsidies.create(request)
}

/** 普通退款使用已核实的微信退款单号。用户账户异常无法退款时须另走人工审核。 */
export async function returnSubsidy(
  provider: PartnerClient,
  original: {
    sub_mchid: string
    transaction_id: string
    subsidy_id: string
    amount: number
    result: 'SUCCESS' | 'FAIL' | 'REFUND'
  },
  input: EcommerceSubsidyReturnParams,
  history: { reserved: number; available: number; refund_id: string },
  reserve: Reserve,
) {
  const request = structuredClone(input)
  if (
    original.result !== 'SUCCESS' ||
    request.transaction_id !== original.transaction_id ||
    request.sub_mchid !== original.sub_mchid ||
    request.subsidy_id !== original.subsidy_id ||
    !history.refund_id ||
    request.refund_id !== history.refund_id
  )
    throw new Error('请核对原补差单与退款单')
  if (
    ![original.amount, history.reserved, history.available, request.amount].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    request.amount === 0 ||
    request.amount > original.amount - history.reserved ||
    request.amount > history.available
  )
    throw new Error('补差可退金额或账户余额不足')
  if (!(await reserve(request))) throw new Error('核对已有回退')
  return provider.ecommerce.subsidies.return(request)
}
