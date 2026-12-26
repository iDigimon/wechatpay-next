import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type FavorCouponSendParams,
  type FavorStockCreateParams,
  type FavorStockParams,
  type PartnerClient,
  type WeChatPay,
} from 'wechatpay-next'

type Client = WeChatPay | PartnerClient

/**
 * 使用签名商户自己的身份制券，核销商户和营销资金需预先获批。
 * reserve 在事务中按创建方和单据号去重并保存完整请求。建券结果未知时保留原记录，
 * 通过批次列表及商户平台人工核对，不能只凭名称猜测批次号或换号再提交。
 */
export async function createFavorStock(
  client: Client,
  request: FavorStockCreateParams,
  reserve: (request: FavorStockCreateParams) => Promise<boolean>,
  now = Date.now(),
) {
  const input = structuredClone(request)
  const wait = Date.parse(input.available_begin_time) - now
  if (!Number.isFinite(wait) || wait < 0 || wait > 365 * 86400000)
    throw new RangeError('批次须在未来 365 天内开始')
  if (!(await reserve(structuredClone(input)))) throw new Error('已有建券记录，请先核对原单')
  return client.marketing.favor.couponStocks(input)
}

export async function reviewFavorStock(client: Client, scope: FavorStockParams) {
  const { stocks } = client.marketing.favor
  const stock = await stocks.get(scope)
  const merchants = await stocks.merchants({ ...scope, offset: 0, limit: 50 })
  const items = stock.singleitem
    ? await stocks.items({ ...scope, offset: 0, limit: 100 })
    : undefined
  // 这里只取首页。用 total_count 判断是否需要翻页，每次保留批次号及创建方。
  return { stock, merchants, items }
}

/**
 * 明确选择操作，预充值批次激活时会锁定资金。
 * authorize 在本地复核商户、批次、预算和操作权限并持久化提交标记。写请求无自动重试。
 * 若遇到断线或超时，后台用 stocks.get(scope) 核对实际状态，不能自动激活或重启。
 */
export async function changeFavorStock(
  client: Client,
  scope: FavorStockParams,
  action: 'start' | 'pause' | 'restart',
  authorize: (input: FavorStockParams, action: 'start' | 'pause' | 'restart') => Promise<boolean>,
) {
  const { stocks } = client.marketing.favor
  const input = { ...scope }
  const stock = await stocks.get(input)
  const expected = { start: 'unactivated', pause: 'running', restart: 'paused' }
  if (stock.stock_type !== 'NORMAL' || stock.status !== expected[action])
    throw new Error('请核对批次类型及当前状态')
  if (!(await authorize({ ...input }, action))) throw new Error('批次操作未获授权或已经提交')
  await stocks[action](input)
  return stocks.get(input)
}

/** 按创建方、用户、批次筛选并核对原单号。若凭据缺失、已过期或结果不唯一，保留未决记录。 */
export async function findGrantedCoupon(client: Client, input: FavorCouponSendParams) {
  const { openid, stock_creator_mchid, stock_id, out_request_no } = input
  const { coupons } = client.marketing.favor.users
  const ids = new Set<string>()
  for (let offset = 0; offset < 3; offset++) {
    const page = await coupons.list({
      openid,
      creator_mchid: stock_creator_mchid,
      stock_id,
      offset,
      limit: 20,
    })
    for (const row of page.data ?? [])
      if (row.out_request_no === out_request_no) ids.add(row.coupon_id)
    // 仅演示核对最多三页，分页结果不完整时不作成功判定。
    if ((offset + 1) * 20 >= page.total_count) {
      const [coupon_id] = ids
      if (!coupon_id || ids.size !== 1) return undefined
      const coupon = await coupons.get({ openid, coupon_id })
      if (
        coupon.stock_creator_mchid === stock_creator_mchid &&
        coupon.stock_id === stock_id &&
        coupon.out_request_no === out_request_no
      )
        return coupon_id
      return undefined
    }
  }
  return undefined
}

/**
 * 跨商户发券使用已授权的创建方批次号和商户号，OpenID 属于发放方配置的 appId。
 * reserve 应按发放方、业务领取记录和 out_request_no 建唯一约束。失败时仍保留原始请求。
 */
export async function grantFavorCoupon(
  client: Client,
  input: FavorCouponSendParams,
  reserve: (request: FavorCouponSendParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('已发起领券，请先核对原单')
  try {
    return await client.marketing.favor.users.coupons.send(request)
  } catch (error) {
    if (
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      error instanceof SignatureError ||
      error instanceof ResponseValidationError ||
      ((error instanceof APIError || error instanceof HTTPError) &&
        (error.status === 429 || error.status >= 500))
    ) {
      const coupon_id = await findGrantedCoupon(client, request).catch(() => undefined)
      if (coupon_id) return { coupon_id }
    }
    throw error
  }
}

/** 由创建方设置核销通知。appid 只控制是否回传该应用下的 OpenID，传空串可清除此配置。 */
export async function configureFavorCallback(client: Client, notify_url: string, appid: string) {
  const { callbacks } = client.marketing.favor
  await callbacks.set({ notify_url, switch: true, appid })
  const current = await callbacks.get({})
  if (current.notify_url !== notify_url || (current.appid ?? '') !== appid)
    throw new Error('核销通知配置发生变化，请重新核对')
  return current
}
