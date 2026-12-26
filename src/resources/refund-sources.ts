/** 申请和响应中的出资明细同样要求账户唯一，总额与本次退款一致。 */
export function validRefundSources({
  from,
  refund,
}: {
  refund: number
  from?: readonly { account: string; amount: number }[]
}) {
  return (
    from === undefined ||
    (new Set(from.map((x) => x.account)).size === from.length &&
      from.reduce((n, x) => n + x.amount, 0) === refund)
  )
}
