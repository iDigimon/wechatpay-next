import type { PartnerClient, WeChatPay } from 'wechatpay-next'

// 日期用 YYYY-MM-DD。保留申请结果原对象，不打印或存储含凭证的下载链接。
export async function tradeBill(client: WeChatPay, bill_date: string, signal?: AbortSignal) {
  const bill = await client.bills.tradeBill({ bill_date, bill_type: 'ALL', tar_type: 'GZIP' })
  const content = await client.bills.download(bill, {
    ...(signal && { signal }),
    timeout: 60_000,
    maxDownloadBytes: 16 * 1024 ** 2,
    maxOutputBytes: 64 * 1024 ** 2,
  })
  return content.toString('utf8')
}

// 下载二级商户资金账单需要单独开通权限。目标目录须可写并支持硬链接，文件须不存在。
export async function subMerchantFundFlowBill(
  client: PartnerClient,
  sub_mchid: string,
  bill_date: string,
  file: string,
) {
  const bill = await client.bills.subMerchantFundFlowBill({
    sub_mchid,
    bill_date,
    account_type: 'BASIC',
    algorithm: 'AEAD_AES_256_GCM',
    tar_type: 'GZIP',
  })
  if (!bill.download_bill_count) return 0
  return client.bills.downloadToFile(bill, file, { timeout: 30 * 60_000 })
}
