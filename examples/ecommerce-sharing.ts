import {
  ConnectionError,
  ResponseValidationError,
  TimeoutError,
  type EcommerceSharingCreateParams,
  type EcommerceSharingGetParams,
  type EcommerceSharingUnfreezeParams,
  type PartnerClient,
} from 'wechatpay-next'

/**
 * 在数据库事务中对平台和交易加锁，复核权限、支付状态、分账比例及冻结期。
 * 按唯一业务单号保存不可变请求、次数和预占金额。只有首次取得提交权才返回 true。
 * 分账和解冻使用不同编号，回退按原分账单累计次数和每个商户的已退、在途金额。
 * 恢复已发出的写操作时省略 reserve，只按持久化的原单号补查。
 */
type Reserve = (
  entry: {
    key: EcommerceSharingGetParams
    number: string
    amount: number
  } & (
    | { kind: 'split' | 'unfreeze' }
    | { kind: 'return'; return_mchid: string; creditedAmount: number }
  ),
) => Promise<boolean>

/** 上游已经选定接收方，并核实向微信支付提供姓名和账号的授权。 */
export async function submitOrCheckEcommerceSharing(
  platform: PartnerClient,
  saved: EcommerceSharingCreateParams | EcommerceSharingUnfreezeParams,
  reserve?: Reserve,
) {
  const request = structuredClone(saved)
  const { transaction_id, sub_mchid, out_order_no } = request
  const key = { transaction_id, sub_mchid, out_order_no }
  const sharing = platform.ecommerce.profitSharing
  const split = 'receivers' in request
  const amount = split ? request.receivers.reduce((n, item) => n + item.amount, 0) : 0
  if (split && (!Number.isSafeInteger(amount) || amount <= 0)) throw new Error('请核对分账金额')
  let orderId: string | undefined
  if (reserve) {
    // 余额是快照。首次发送先预检，再由本地事务复核额度并争取唯一提交权。
    const { unsplit_amount } = await sharing.orders.amounts({ transaction_id })
    if (!unsplit_amount || amount > unsplit_amount) throw new Error('待分余额不足，请核对台账')
    if (
      await reserve({
        key: { ...key },
        kind: split ? 'split' : 'unfreeze',
        number: out_order_no,
        amount,
      })
    ) {
      try {
        const accepted = split
          ? await sharing.orders.create(request)
          : await sharing.finishOrder(request)
        orderId = accepted.order_id
      } catch (error) {
        if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
      }
    }
  }
  // 生产环境按建议间隔调度查询，未查到或仍在处理时保留预占，不换号重发。
  const order = await sharing.orders.get(key)
  if (orderId && orderId !== order.order_id)
    throw new ResponseValidationError('ecommerce.profitSharing.get')
  if (split) {
    const pending = new Map(
      request.receivers.map((row) => [row.type + ':' + row.receiver_account, row]),
    )
    for (const row of order.receivers) {
      const id = row.type + ':' + row.receiver_account
      const intended = pending.get(id)
      if (!intended || intended.amount !== row.amount || intended.description !== row.description)
        throw new ResponseValidationError('ecommerce.profitSharing.get')
      pending.delete(id)
    }
    if (order.status === 'FINISHED' && pending.size)
      throw new ResponseValidationError('ecommerce.profitSharing.get')
  } else if (
    order.status === 'FINISHED' &&
    (order.finish_amount === undefined || order.finish_description !== request.description)
  ) {
    throw new ResponseValidationError('ecommerce.profitSharing.get')
  }
  // FINISHED 仍可能包含 CLOSED，逐笔以 SUCCESS 和 detail_id 去重入账。
  return order
}

/**
 * 分账回退和退款分开处理。原分账成功、在回退时限内且确需回退时才调用。
 * 在 reserve 中将本次金额与同一接收方已退及在途金额相加，限制最多 50 次回退。
 */
export async function returnOrCheckEcommerceSharing(
  platform: PartnerClient,
  saved: EcommerceSharingGetParams & {
    order_id: string
    out_return_no: string
    return_mchid: string
    amount: number
    description: string
  },
  reserve?: Reserve,
) {
  const {
    sub_mchid,
    transaction_id,
    out_order_no,
    order_id,
    out_return_no,
    return_mchid,
    amount,
    description,
  } = saved
  const key = { sub_mchid, transaction_id, out_order_no }
  const sharing = platform.ecommerce.profitSharing
  const lookup = { sub_mchid, order_id, out_return_no }
  if (reserve) {
    const original = await sharing.orders.get(key)
    const credited = original.receivers.find(
      (row) =>
        row.type === 'MERCHANT_ID' &&
        row.receiver_account === return_mchid &&
        row.result === 'SUCCESS',
    )
    if (
      original.order_id !== order_id ||
      original.status !== 'FINISHED' ||
      !credited ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > credited.amount
    )
      throw new Error('请核对原分账单、接收商户与回退金额')
    if (
      await reserve({
        key,
        kind: 'return',
        number: out_return_no,
        amount,
        return_mchid,
        creditedAmount: credited.amount,
      })
    ) {
      try {
        const result = await sharing.returnOrders.create({
          ...lookup,
          transaction_id,
          return_mchid,
          amount,
          description,
        })
        if (result.out_order_no !== out_order_no)
          throw new ResponseValidationError('ecommerce.profitSharing.returns.create')
        return result
      } catch (error) {
        if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
      }
    }
  }
  const result = await sharing.returnOrders.get(lookup)
  if (
    result.out_order_no !== out_order_no ||
    result.transaction_id !== transaction_id ||
    result.return_mchid !== return_mchid ||
    result.amount !== amount
  )
    throw new ResponseValidationError('ecommerce.profitSharing.returns.get')
  // PROCESSING 保留预占。SUCCESS 时按 return_no 去重，FAILED 时核对失败原因。
  return result
}
