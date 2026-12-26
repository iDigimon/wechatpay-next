import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type Transfer,
  type TransferCreateParams,
  type TransferCreateResponse,
  type WeChatPay,
} from 'wechatpay-next'

type Confirmation = Pick<
  TransferCreateResponse,
  'out_bill_no' | 'transfer_bill_no' | 'package_info'
>
export interface SavedTransfer {
  /** 原申请来自可信数据库。首次提交前先保存单号、应用、收款人和金额，冻结业务额度。 */
  params: TransferCreateParams
  /** 成功受理时保存，两种单号和 package_info 须来自同一笔已验签的响应。 */
  confirmation?: Confirmation
}

function uncertain(error: unknown) {
  return (
    error instanceof ConnectionError ||
    error instanceof TimeoutError ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError ||
    ((error instanceof APIError || error instanceof HTTPError) &&
      (error.status >= 500 || error.status === 429))
  )
}

async function check(
  client: WeChatPay,
  { params, confirmation }: SavedTransfer,
): Promise<Transfer> {
  const row = await client.fundApp.mchTransfer.transferBills.get({
    out_bill_no: params.out_bill_no,
  })
  if (
    (confirmation &&
      (confirmation.out_bill_no !== row.out_bill_no ||
        confirmation.transfer_bill_no !== row.transfer_bill_no)) ||
    row.transfer_amount !== params.transfer_amount ||
    row.transfer_remark !== params.transfer_remark ||
    row.openid !== params.openid ||
    row.user_name !== params.user_name
  )
    throw new ResponseValidationError('transfers.get')
  return row
}

/**
 * 仅首次在事务中取得提交权的任务可传 firstAttempt=true。
 * 提交超时或状态不明时只查原单。查不到或未到终态时保留原单与预占额度，延迟补查。
 * persist 负责按商户单号持久化微信单号和调起参数，不得记录到日志或交给其他用户。
 */
export async function submitOrCheckTransfer(
  client: WeChatPay,
  saved: SavedTransfer,
  firstAttempt: boolean,
  persist: (received: Readonly<Confirmation>) => Promise<void>,
) {
  const snapshot = structuredClone(saved)
  if (firstAttempt && !snapshot.confirmation) {
    const accepted = await client.fundApp.mchTransfer.transferBills
      .create(snapshot.params)
      .catch((error: unknown) => {
        if (!uncertain(error) && !(error instanceof APIError && error.code === 'ALREADY_EXISTS'))
          throw error
        return undefined
      })
    if (accepted) {
      snapshot.confirmation = accepted
      await persist({ ...accepted })
    }
  }
  const row = await check(client, snapshot)
  const token = snapshot.confirmation?.package_info
  if (row.state === 'WAIT_USER_CONFIRM' && token)
    return { row, launch: client.frontend.transfer({ channel: 'miniapp', package_info: token }) }
  // 已确认 SUCCESS 才可记为付款成功，其他状态按原单继续核实。
  return { row }
}

/** 已持久化撤销意图并取得首次撤销权后再提交。撤销受理或超时均按原单号查终态。 */
export async function cancelOrCheckTransfer(
  client: WeChatPay,
  saved: SavedTransfer,
  firstAttempt: boolean,
) {
  const snapshot = structuredClone(saved)
  const current = await check(client, snapshot)
  // 用户确认前的三个状态都可申请撤销。进入转账中或撤销中后只查询最终结果。
  if (!firstAttempt || !['ACCEPTED', 'PROCESSING', 'WAIT_USER_CONFIRM'].includes(current.state))
    return current
  const result = await client.fundApp.mchTransfer.transferBills
    .cancel({ out_bill_no: current.out_bill_no })
    .catch((error: unknown) => {
      if (!uncertain(error)) throw error
      return undefined
    })
  if (result && result.transfer_bill_no !== current.transfer_bill_no)
    throw new ResponseValidationError('transfers.cancel')
  return check(client, { ...snapshot, confirmation: current })
}
