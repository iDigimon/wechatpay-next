import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type EcommerceRefund,
  type EcommerceRefundAbnormalParams,
  type EcommerceRefundAdvanceReturn,
  type EcommerceRefundCreateParams,
  type PartnerClient,
} from 'wechatpay-next'

/** 从所属平台和二级商户的订单库读取。合单按原商品单的订单号及金额退款。 */
export interface SavedEcommerceRefund {
  sub_mchid: string
  transaction_id: string
  out_trade_no: string
  out_refund_no: string
  refund_id?: string
  refund: number
  /** 支付时的订单金额，单位为分。 */
  total: number
  /** 仅在已核实退款成功、实际由平台垫付时保存。 */
  advance?: number
  advance_return_id?: string
}

type Action = 'create' | 'returnAdvance' | 'applyAbnormal'

// 提交前在同一事务里复核商户授权、订单归属、金额、分账进度及是否已有申请。
// 保留原单号、参数和发送标记，以平台商户号、商户退款号和操作为唯一键。
// 已发出或结果未知时返回 false，重启后由后台扫描未决记录补查。
export type ReserveRefund = (action: Action, saved: SavedEcommerceRefund) => Promise<boolean>

function uncertain(error: unknown) {
  return (
    error instanceof TimeoutError ||
    error instanceof ConnectionError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    ((error instanceof APIError || error instanceof HTTPError) &&
      (error.status === 429 || error.status >= 500))
  )
}

function verifyOrder(saved: SavedEcommerceRefund, row: EcommerceRefund) {
  if (
    row.transaction_id !== saved.transaction_id ||
    row.out_trade_no !== saved.out_trade_no ||
    row.out_refund_no !== saved.out_refund_no ||
    (saved.refund_id !== undefined && row.refund_id !== saved.refund_id) ||
    row.amount.refund !== saved.refund
  )
    throw new ResponseValidationError('partner.ecommerce.refunds.get')
  return row
}

/** 提交超时且没有微信退款号时用原商户退款号查单。只在状态为 SUCCESS 时确认成功。 */
export async function checkEcommerceRefund(platform: PartnerClient, saved: SavedEcommerceRefund) {
  const { sub_mchid, refund_id, out_refund_no } = saved
  const row = await platform.ecommerce.refunds.get(
    refund_id ? { sub_mchid, refund_id } : { sub_mchid, out_refund_no },
  )
  return verifyOrder(saved, row)
}

/**
 * 示例针对二级商户收款。提交前先完成必要的分账回退。
 * 已退金额和次数含在途退款，交易多次退款使用不同的商户退款单号。
 * 每笔订单每分钟最多申请一次，reserve 内须用最新记录再次核对。平台另需统一限流。
 */
export async function submitEcommerceRefund(
  platform: PartnerClient,
  saved: SavedEcommerceRefund,
  input: EcommerceRefundCreateParams,
  history: {
    paidAtMs: number
    nowMs: number
    refunded: number
    count: number
    lastAttemptAtMs?: number
  },
  reserve: ReserveRefund,
) {
  const request = structuredClone(input)
  const elapsed = history.nowMs - history.paidAtMs
  if (
    !Number.isSafeInteger(history.paidAtMs) ||
    !Number.isSafeInteger(history.nowMs) ||
    elapsed < 0 ||
    elapsed > 365 * 86400000 ||
    !Number.isSafeInteger(history.count) ||
    history.count < 0 ||
    history.count >= 50 ||
    (history.count > 0 && history.lastAttemptAtMs === undefined) ||
    (history.lastAttemptAtMs !== undefined &&
      (!Number.isSafeInteger(history.lastAttemptAtMs) ||
        history.lastAttemptAtMs < history.paidAtMs ||
        history.nowMs - history.lastAttemptAtMs < 60000)) ||
    !Number.isSafeInteger(history.refunded) ||
    history.refunded < 0 ||
    saved.refund > saved.total - history.refunded
  )
    throw new Error('请核实退款期限、申请间隔、剩余额度和退款次数')
  if (
    saved.refund_id !== undefined ||
    request.sub_mchid !== saved.sub_mchid ||
    request.out_refund_no !== saved.out_refund_no ||
    request.amount.total !== saved.total ||
    request.amount.refund !== saved.refund ||
    (request.transaction_id !== undefined
      ? request.transaction_id !== saved.transaction_id
      : request.out_trade_no !== saved.out_trade_no)
  )
    throw new Error('退款申请与本地记录不符')
  if (!(await reserve('create', saved))) throw new Error('已有申请，请按原单补查')
  let accepted
  try {
    accepted = await platform.ecommerce.refunds.apply(request)
  } catch (error) {
    if (!uncertain(error)) throw error
  }
  // 受理仅代表收到了申请。补查仍未决时，保留原记录，按后台任务计划继续查询。
  return checkEcommerceRefund(
    platform,
    accepted ? { ...saved, refund_id: accepted.refund_id } : saved,
  )
}

function verifyAdvance(saved: SavedEcommerceRefund, result: EcommerceRefundAdvanceReturn) {
  if (
    result.return_amount !== saved.advance ||
    (saved.advance_return_id !== undefined && result.advance_return_id !== saved.advance_return_id)
  )
    throw new ResponseValidationError('partner.ecommerce.refunds.getReturnAdvance')
  return result
}

/** PROCESSING 时按原单补查，微信支付会在 90 天内定期重试。FAILED 后不得再次发起。 */
export async function checkAdvanceReturn(platform: PartnerClient, saved: SavedEcommerceRefund) {
  const { sub_mchid, refund_id } = saved
  if (!refund_id || !saved.advance) throw new Error('请先核实垫付记录')
  return verifyAdvance(
    saved,
    await platform.ecommerce.refunds.returnAdvance.get({ sub_mchid, refund_id }),
  )
}

/** 回补出款余额从已核实的二级商户出款账户获取，余额快照不能代替最终的回补结果。 */
export async function returnEcommerceAdvance(
  platform: PartnerClient,
  saved: SavedEcommerceRefund,
  available: number,
  reserve: ReserveRefund,
) {
  const { sub_mchid, refund_id, advance } = saved
  if (saved.advance_return_id !== undefined) return checkAdvanceReturn(platform, saved)
  const row = await checkEcommerceRefund(platform, saved)
  if (
    !refund_id ||
    !advance ||
    row.status !== 'SUCCESS' ||
    row.refund_account !== 'REFUND_SOURCE_PARTNER_ADVANCE' ||
    row.amount.advance !== advance
  )
    throw new Error('尚未确认平台垫付成功')
  if (!Number.isSafeInteger(available) || available < advance) throw new Error('二级商户余额不足')
  if (!(await reserve('returnAdvance', saved))) return checkAdvanceReturn(platform, saved)
  let result
  try {
    result = await platform.ecommerce.refunds.returnAdvance.create({ sub_mchid, refund_id })
  } catch (error) {
    if (!uncertain(error)) throw error
    return checkAdvanceReturn(platform, saved)
  }
  return verifyAdvance(saved, result)
}

/** 先确认用户授权及原单异常。个人收款只支持用户银行卡，资料不得写入日志。 */
export async function handleAbnormalEcommerceRefund(
  platform: PartnerClient,
  saved: SavedEcommerceRefund,
  input: EcommerceRefundAbnormalParams,
  personal: boolean,
  reserve: ReserveRefund,
) {
  const request = structuredClone(input)
  if (
    request.sub_mchid !== saved.sub_mchid ||
    request.out_refund_no !== saved.out_refund_no ||
    request.refund_id !== saved.refund_id ||
    (personal && request.type !== 'USER_BANK_CARD')
  )
    throw new Error('请核对异常退款申请及收款账户')
  const current = await checkEcommerceRefund(platform, saved)
  if (current.status !== 'ABNORMAL' || !(await reserve('applyAbnormal', saved)))
    throw new Error('请核实异常退款状态和处理记录')
  let row
  try {
    row = await platform.ecommerce.refunds.applyAbnormalRefund(request)
  } catch (error) {
    if (!uncertain(error)) throw error
    return checkEcommerceRefund(platform, saved)
  }
  return verifyOrder(saved, row)
}
