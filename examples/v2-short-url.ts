import type { PayV2Client } from 'wechatpay-next/v2'

/** 传入本商户原始 Native 支付链接，保留参数顺序和转义。请勿记录长短链接或签名。 */
export async function shortenNativeLink(client: PayV2Client, long_url: string) {
  const { shortUrl } = client.tools
  const { short_url } = await shortUrl({ long_url })
  // 原样交给二维码生成器。订单支付状态仍须验签通知或查单确认。
  return short_url
}
