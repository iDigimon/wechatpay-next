import type { PartnerClient } from 'wechatpay-next'

// 仅平台商户。先单独开通下载二级商户资金账单权限。传入可信、可写目录下尚不存在的目标文件。
export async function saveAllSubMerchantFunds(
  client: PartnerClient,
  bill_date: string,
  path: string,
) {
  const { subMerchantFundFlow, downloadToFile } = client.ecommerce.bills
  const bill = await subMerchantFundFlow({
    bill_date,
    account_type: 'ALL',
    algorithm: 'AEAD_AES_256_GCM',
    tar_type: 'GZIP',
  })
  if (!bill.download_bill_count) return 0
  return downloadToFile(bill, path, { timeout: 30 * 60_000 })
}

// 按异常发生日查询，文件可能跨日重复或补录。用原提现单号和状态核对后再更新记录。
export async function withdrawalExceptions(client: PartnerClient, bill_date: string) {
  const bills = client.ecommerce.bills
  const info = await bills.withdrawalExceptions({
    bill_date,
    bill_type: 'NO_SUCC',
    tar_type: 'GZIP',
  })
  return bills.download(info)
}

// 显式选择全量或单个二级商户，避免筛选条件缺失时意外下载全量。
export async function overseasBill(
  client: PartnerClient,
  bill_date: string,
  scope: 'all' | { sub_mchid: string },
) {
  const bills = client.ecommerce.bills
  const info = await bills.overseas(
    scope === 'all' ? { bill_date } : { bill_date, sub_mchid: scope.sub_mchid },
  )
  return bills.download(info)
}

// 平台和普通服务商均可申请交易及自身资金账单。分别在获取原始对象后立即下载，避免泄露链接。
export async function tradeAndFunds(client: PartnerClient, bill_date: string, sub_mchid: string) {
  const bills = client.ecommerce.bills
  const trade = await bills.download(
    await bills.tradeBill({ bill_date, sub_mchid, bill_type: 'ALL' }),
  )
  const funds = await bills.download(await bills.fundFlow({ bill_date, account_type: 'BASIC' }))
  return { trade, funds }
}

// 平台目录中的分账账单接口仅列普通服务商，下载链接有效期为 30 秒。
export async function sharingBill(provider: PartnerClient, bill_date: string, sub_mchid: string) {
  const bills = provider.ecommerce.bills
  return bills.download(await bills.profitSharing({ sub_mchid, bill_date }))
}
