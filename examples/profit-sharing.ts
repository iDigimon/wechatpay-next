import {
  ConnectionError,
  TimeoutError,
  ResponseValidationError,
  type PartnerClient,
  type PartnerProfitSharingCreateParams,
} from 'wechatpay-next'

/**
 * 在同一笔已支付且已开启分账的交易上核算金额（分）。
 * netLimit 是扣除费用、退款等后的累计可分上限。reserved 包含已成功和结果未明的分账。
 * 查询结果只供预检。提交前须在本地事务内重读预占金额、检查次数、保存单号并预占额度。
 */
export async function availableForSharing(
  client: PartnerClient,
  {
    transaction_id,
    sub_mchid,
    paid,
    netLimit,
    reserved,
  }: {
    transaction_id: string
    sub_mchid: string
    paid: number
    netLimit: number
    reserved: number
  },
) {
  if (
    ![paid, netLimit, reserved].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    netLimit > paid
  )
    throw new Error('本地金额不合法')
  const [{ unsplit_amount }, { max_ratio }] = await Promise.all([
    client.profitSharing.transactions.amounts({ transaction_id }),
    client.profitSharing.merchantConfigs({ sub_mchid }),
  ])
  // 万分比，按整数分向下取整。不得把剩余待分金额直接当作本次可分额度。
  const cap = Number((BigInt(paid) * BigInt(max_ratio)) / 10000n)
  return Math.max(0, Math.min(unsplit_amount, Math.min(netLimit, cap) - reserved))
}

/**
 * 从数据库取出不可变的申请快照。只有第一次成功取得提交权的任务可以传 firstAttempt=true。
 * 后续任务和超时补偿按原商户分账单号查单。查单异常或仍在处理中时保留预占，不换号。
 */
export async function submitOrCheckSharing(
  client: PartnerClient,
  saved: PartnerProfitSharingCreateParams,
  firstAttempt: boolean,
) {
  const order = structuredClone(saved)
  const { transaction_id, out_order_no, sub_mchid } = order
  const query = () => client.profitSharing.orders.get({ transaction_id, out_order_no, sub_mchid })
  const result = firstAttempt
    ? await client.profitSharing.orders.create(order).catch((error: unknown) => {
        if (error instanceof ConnectionError || error instanceof TimeoutError) return query()
        throw error
      })
    : await query()
  // 查询只提交单号。逐项核对已保存的账号、金额和描述，允许平台调整明细顺序。
  const expected = new Map(order.receivers.map((r) => [r.type + ':' + r.account, r]))
  for (const row of result.receivers) {
    if (order.unfreeze_unsplit && row.type === 'MERCHANT_ID' && row.account === sub_mchid) continue
    const key = row.type + ':' + row.account
    const item = expected.get(key)
    if (!item || item.amount !== row.amount || item.description !== row.description)
      throw new ResponseValidationError('profitSharing.get')
    expected.delete(key)
  }
  if (result.state === 'FINISHED' && expected.size)
    throw new ResponseValidationError('profitSharing.get')
  // FINISHED 中可能有 CLOSED。业务方只为 result 为 SUCCESS 的接收方入账。
  return result
}

/** 分账账单链接只有 30 秒有效。使用申请时的客户端立即开始下载。 */
export async function downloadSharingBill(
  client: PartnerClient,
  sub_mchid: string,
  bill_date: string,
) {
  const bill = await client.profitSharing.bills({ sub_mchid, bill_date, tar_type: 'GZIP' })
  return client.bill.download(bill, { timeout: 60000 })
}
