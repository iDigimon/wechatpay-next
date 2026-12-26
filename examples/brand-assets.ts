import type { PartnerClient } from 'wechatpay-next'

// 在可信服务端先校验文件内容和图片尺寸。入驻证明使用 media_id，名片会员图片使用 media_url。
export async function uploadBrandImage(
  client: PartnerClient,
  usage: 'application' | 'member',
  filename: string,
  file: Uint8Array,
) {
  if (
    !/\.(jpg|png|bmp)$/i.test(filename) ||
    file.byteLength > (usage === 'application' ? 5 : 2) * 1024 * 1024
  )
    throw new Error('不支持的图片类型或大小')
  if (usage === 'application') return (await client.media.upload({ filename, file })).media_id
  return (await client.marketing.media.imageUpload({ filename, file })).media_url
}

// 使用已核实的原收款商户号，避免省略 sub_mchid 获取整个服务商的账单。
// 次日 10 点后申请三个月内的账单，30 秒内下载，不记录地址。目标文件不能已存在。
export async function saveBrandSharingBill(
  client: PartnerClient,
  sub_mchid: string,
  bill_date: string,
  path: string,
) {
  const { bills } = client
  const bill = await bills.profitSharing({ sub_mchid, bill_date, tar_type: 'GZIP' })
  return bills.downloadToFile(bill, path, { timeout: 120_000 })
}
