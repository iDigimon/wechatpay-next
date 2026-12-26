import type { MarketingPartnershipBuildParams, PartnerClient, WeChatPay } from 'wechatpay-next'

type Client = PartnerClient | WeChatPay

// 直连或普通服务商上传营销图片。传图片字节，勿传进件素材标识。
export async function uploadMarketingImage(client: Client, filename: string, file: Uint8Array) {
  return (await client.marketing.favor.media.imageUpload({ filename, file })).media_url
}

/** 先保存原始授权对象和唯一业务请求标识。同一提交只调用一次，失败保留记录。 */
export async function buildPartnership(
  client: Client,
  input: MarketingPartnershipBuildParams,
  reserve: (request: MarketingPartnershipBuildParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('已经申请，请先查询合作关系')
  const result = await client.marketing.partnerships.build(request)
  if (result.state !== 'ESTABLISHED') throw new Error('合作关系未生效')
  return result
}

/** 超时或结果不明时先按原合作方和授权批次查证。不要仅凭查询为空更换幂等键再次授权。 */
export async function findPartnership(
  client: Client,
  { partner, authorized_data }: MarketingPartnershipBuildParams,
) {
  const { data = [] } = await client.marketing.partnerships.list({
    authorized_data,
    partner,
    offset: 0,
    limit: 50,
  })
  return data.find((entry) => !entry.terminate_time)
}

// 仅批次创建方可下载。活动结束次日 10 点以后申请，每次取到链接立即下载，不保存或记录 URL。
// 目标目录需可信且支持硬链接，目标文件必须不存在。业务端仍需核对批次、订单和重复流水。
export async function saveFavorFlow(
  client: Client,
  stock_id: string,
  kind: 'use' | 'refund',
  destination: string,
) {
  const { stocks } = client.marketing.favor
  const info = await (kind === 'use' ? stocks.useFlow : stocks.refundFlow)({ stock_id })
  return stocks.downloadToFile(info, destination, { timeout: 120_000 })
}
