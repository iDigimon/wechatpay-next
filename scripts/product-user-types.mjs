// 商户单号只有在提供下单商户号时才有唯一含义。微信侧单号可单独传，也可同时传。
export function refineProductUserType(name, result) {
  if (name === 'ProductUserPayment' || name === 'ProductUserScorePayment') {
    const [platform, local] =
      name === 'ProductUserPayment'
        ? ['transaction_id', 'out_trade_no']
        : ['order_id', 'out_order_no']
    return (
      result +
      ` & (
      {${platform}: string; ${local}?: never} |
      {${local}: string; mchid: string}
    ) & ({sub_mchid?: never} | {mchid: string})`
    )
  }
  if (
    [
      'ProductUserCoupon',
      'ProductUserConfirmed',
      'ProductUserReturned',
      'ProductUserBundleItem',
    ].includes(name)
  ) {
    const single = `{ product_coupon:{usage_mode:'SINGLE'}; stock:ProductStock;single_usage_detail: ProductUserUsage; progressive_bundle_usage_detail?: never; user_product_coupon_bundle_info?: never }`
    const multiple = `{ product_coupon:{usage_mode:'PROGRESSIVE_BUNDLE'}; stock:ProductStockBundleItem;single_usage_detail?:never; progressive_bundle_usage_detail:ProductUserUsage; user_product_coupon_bundle_info:ProductUserBundleInfo }`
    return (
      result +
      ' & ' +
      (name === 'ProductUserBundleItem' ? multiple : '(' + single + '|' + multiple + ')')
    )
  }
  return result
}
