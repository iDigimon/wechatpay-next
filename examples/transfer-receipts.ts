import { ConnectionError, TimeoutError, type Transfer, type WeChatPay } from 'wechatpay-next'

/**
 * 用已核实归属的用户确认模式转账单申请电子回单。申请前还须核对原单在六个月内。
 * 生产环境在事务中保存原单号，只有首次取得申请权的任务才传 firstAttempt=true。
 * 申请超时只按原单号查进度。回单有效期 90 天，下载地址 10 分钟后过期只需重查。
 */
export async function saveTransferReceipt(
  client: WeChatPay,
  transfer: Transfer,
  firstAttempt: boolean,
  path: string,
) {
  if (transfer.state !== 'SUCCESS' || !transfer.user_name?.trim())
    throw new Error('仅在原转账成功且已提供收款人姓名时申请回单')
  const { transfer_bill_no } = transfer
  const receipts = client.fundApp.mchTransfer.elecSign
  if (firstAttempt) {
    try {
      const application = await receipts.apply({ transfer_bill_no })
      if (application.state !== 'FINISHED') return pendingOrFailed(application.state)
    } catch (error) {
      if (!(error instanceof TimeoutError || error instanceof ConnectionError)) throw error
    }
  }
  // 也可在申请与查询时统一传 { out_bill_no }。只对已验签的查询结果发起下载。
  const result = await receipts.get({ transfer_bill_no })
  if (result.state !== 'FINISHED') return pendingOrFailed(result.state)
  const bytes = await receipts.downloadToFile(result, path, { timeout: 60_000 })
  return { state: 'FINISHED', bytes } as const
}

function pendingOrFailed(state: string) {
  // 延迟任务到期后以 firstAttempt=false 再查。失败或未知状态交给业务人员核实。
  if (state === 'GENERATING') return { state, retryAfterSeconds: 120 } as const
  return { state } as const
}
