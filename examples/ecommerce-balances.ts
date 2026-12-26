import type { EcommerceBalance, PartnerClient } from 'wechatpay-next'

/** 查询指定北京时间账务日，次日上午 10 点后再获取日终快照更稳妥。 */
export async function readEcommerceBalances(
  platform: PartnerClient,
  sub_mchid: string,
  date: string,
  now = new Date(),
) {
  const day = 86_400_000
  const requested = new Date(date + 'T00:00:00Z')
  const daysAgo = Math.floor((now.getTime() + 8 * 3_600_000) / day) - requested.getTime() / day
  if (
    !Number.isInteger(daysAgo) ||
    requested.toISOString().slice(0, 10) !== date ||
    daysAgo < 1 ||
    daysAgo > 90
  )
    throw new RangeError('请指定北京时间过去 90 天的账务日')
  const merchantFund = platform.merchant.fund
  const sellerFund = platform.ecommerce.fund
  const account_type = 'BASIC'
  // 即使日期或账户可省略，对账仍应显式指定。四个结果来自独立查询，实时值可能继续变化。
  const platformNow = await merchantFund.balance.get({ account_type })
  const platformEnd = await merchantFund.dayEndBalance({ account_type, date })
  const sellerNow = await sellerFund.balance.get({ sub_mchid, account_type })
  const sellerEnd = await sellerFund.endDayBalance({ sub_mchid, account_type, date })
  return { platformNow, platformEnd, sellerNow, sellerEnd }
}

/** 两部分余额均已返回时才计算总余额。提现额度只看 available_amount。 */
export function balanceTotal({ available_amount, pending_amount }: EcommerceBalance) {
  if (pending_amount === undefined) return undefined
  return BigInt(available_amount) + BigInt(pending_amount)
}
