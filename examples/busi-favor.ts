import type { BusiFavorStockCreateParams, PartnerClient, WeChatPay } from 'wechatpay-next'

// 直连由 SDK 注入归属商户号，普通服务商或渠道商显式指定有授权的归属子商户号。
// 实际创建前按商户号、日期与流水号生成唯一 out_request_no，持久化请求并在事务中防重。
export async function createMerchantCoupon(client: WeChatPay, request: BusiFavorStockCreateParams) {
  return client.marketing.busiFavor.stocks.create(request)
}

export async function createSellerCoupon(
  client: PartnerClient,
  belong_merchant: string,
  request: BusiFavorStockCreateParams,
) {
  return client.marketing.busiFavor.stocks.create({ ...request, belong_merchant })
}

// H5 重定向不返回领券结果。按创建方筛选，保留批次、用户及 AppID，再按券码补查。
// 缺少可核对的发券凭证、批次或券码时交由业务复核，不凭跳转或查询为空再次发券。
export async function findMerchantCoupon(
  client: PartnerClient | WeChatPay,
  query: { openid: string; appid: string; creator_merchant: string; stock_id: string },
  send_request_no: string,
) {
  const { coupons } = client.marketing.busiFavor.users
  const { appid, openid, stock_id } = query
  for (let offset = 0; ; offset++) {
    const page = await coupons.list({ ...query, offset, limit: 20 })
    const rows = page.data ?? []
    const found = rows.find((c) => c.stock_id === stock_id && c.send_request_no === send_request_no)
    if (found?.coupon_code) {
      const details = await coupons.appids.get({ appid, openid, coupon_code: found.coupon_code })
      if (
        details.coupon_code !== found.coupon_code ||
        details.belong_merchant !== found.belong_merchant ||
        details.stock_id !== stock_id ||
        details.send_request_no !== send_request_no
      )
        throw new Error('券详情与原发券记录不一致')
      return details
    }
    if (!rows.length || (offset + 1) * page.limit >= page.total_count) return undefined
  }
}
