import {
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  V2APIError,
  parseV2SharingReceivers,
  type PayV2Client,
  type V2Params,
} from 'wechatpay-next/v2'

function uncertain(error: unknown) {
  return (
    error instanceof TimeoutError ||
    error instanceof ConnectionError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    (error instanceof HTTPError && error.status >= 500) ||
    (error instanceof V2APIError && (!error.signed || error.code === 'SYSTEMERROR'))
  )
}

/**
 * 下单传 profit_sharing: 'Y'，验签核对已支付后再分账。
 * 新请求先锁定订单，按商户、单号保存参数和金额预留。只有首次提交用 submit。
 * 若进程重启、响应不明或查询仍在处理，保留预留，后续只用 query 补查。
 */
export async function shareV2(
  client: PayV2Client,
  kind: 'create' | 'createMulti',
  saved: V2Params<'secapi.pay.profitSharing'>,
  action: 'submit' | 'query',
) {
  const { pay, secapi } = client
  const request = structuredClone(saved)
  const { transaction_id, out_order_no, receivers } = request
  let order
  if (action === 'submit') {
    const balance = await pay.profitSharingOrderAmountQuery({ transaction_id })
    const total = receivers.reduce((sum, receiver) => sum + receiver.amount, 0)
    // 还需在本地核对最大分账比例以及在途预留，余额查询不能替代并发控制。
    if (!Number.isSafeInteger(total) || total > Number(balance.unsplit_amount))
      throw new Error('超过剩余待分金额')
    try {
      // 单次分账自动解冻余额，多次分账保留余额。
      order =
        kind === 'create'
          ? await secapi.pay.profitSharing(request)
          : await secapi.pay.multiProfitSharing(request)
    } catch (error) {
      if (!uncertain(error)) throw error
    }
  }
  if (!order || order.status === 'PROCESSING') {
    const checked = await pay.profitSharingQuery({ transaction_id, out_order_no })
    if (order && checked.order_id !== order.order_id) throw new Error('微信分账单号与原申请不符')
    order = checked
  }
  if (order.status === 'PROCESSING') return { state: 'pending' } as const
  const details = parseV2SharingReceivers(order)
  if (
    details.length !== receivers.length ||
    !receivers.every((r) =>
      details.some(
        (d) =>
          d.type === r.type &&
          d.account === r.account &&
          d.amount === r.amount &&
          d.description === r.description,
      ),
    )
  )
    throw new Error('分账明细缺失或与原申请不符，暂缓入账')
  // 仅对 SUCCESS 逐笔记账，CLOSED 要核对 fail_reason。
  return { state: 'finished', orderId: order.order_id, details } as const
}

/** 无需分账或多次分账结束后，使用新的商户分账单号释放余额，按完结单号补查。 */
export async function finishV2(
  client: PayV2Client,
  saved: V2Params<'secapi.pay.profitSharingFinish'>,
  action: 'submit' | 'query',
) {
  const { transaction_id, out_order_no } = saved
  let accepted
  if (action === 'submit') {
    try {
      accepted = await client.secapi.pay.profitSharingFinish(saved)
    } catch (error) {
      if (!uncertain(error)) throw error
    }
  }
  const order = await client.pay.profitSharingQuery({ transaction_id, out_order_no })
  if (accepted && accepted.order_id !== order.order_id) throw new Error('完结单号不一致')
  return order
}

/**
 * 仅对已成功分账且同意回退的商户接收方操作。申请前按原单和接收方预留额度，
 * 将处理中、结果未知的申请计入累计已占用金额。分账回退与向付款人退款是两笔操作。
 */
export async function returnV2(
  client: PayV2Client,
  saved: V2Params<'secapi.pay.profitSharingReturn'>,
  action: 'submit' | 'query',
) {
  const { order_id, out_order_no, out_return_no, return_account, return_amount, description } =
    saved
  let accepted
  if (action === 'submit') {
    try {
      accepted = await client.secapi.pay.profitSharingReturn(saved)
      if (accepted.result !== 'PROCESSING') return accepted
    } catch (error) {
      if (!uncertain(error)) throw error
    }
  }
  const result = await client.pay.profitSharingReturnQuery(
    order_id !== undefined ? { order_id, out_return_no } : { out_order_no, out_return_no },
  )
  if (
    result.return_account !== return_account ||
    Number(result.return_amount) !== return_amount ||
    result.description !== description ||
    (accepted &&
      (result.return_no !== accepted.return_no ||
        result.order_id !== accepted.order_id ||
        result.out_order_no !== accepted.out_order_no))
  )
    throw new Error('回退结果与已保存申请不符')
  // 只有 SUCCESS 确认回退，PROCESSING 按原单补查，FAILED 核对原因。
  return result
}
