import type {
  PartnerClient,
  ProductStockBundleBudgetParams,
  ProductStockBundleCreateParams,
} from 'wechatpay-next'
import { listProductStocks } from './product-stocks.js'

// 先查品牌产品授权与原商品券，核实 PROGRESSIVE_BUNDLE、类型和阶梯数。
// 每一轮对应一个批次。只有首轮不受相邻优惠力度约束。提交前按请求单号持久化原始规则。
export async function addStockBundle(
  client: PartnerClient,
  input: ProductStockBundleCreateParams,
  count: number,
  reserve: (request: ProductStockBundleCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const rule = request.stock_bundle.progressive_bundle_usage_rule
  const rounds = rule.normal_coupon_list ?? rule.discount_coupon_list ?? rule.exchange_coupon_list
  if (rounds.length !== count) throw new Error('轮次数与原商品券不符')
  if (!(await reserve(structuredClone(request)))) throw new Error('请先查证原批次组')
  return client.marketing.partner.productCoupon.productCoupons.stockBundles.create(request)
}

// 按原券配置的轮次数查齐所有批次，按轮次编号核对，不能依赖平台返回顺序。
// 事务内核对审批和在途发放。超时保留原单并补查，不得按单个批次分别修改。
export async function changeBundleBudget(
  client: PartnerClient,
  input: ProductStockBundleBudgetParams,
  count: number,
  reserve: (request: ProductStockBundleBudgetParams) => Promise<boolean>,
) {
  const request = { ...input }
  const { brand_id, product_coupon_id, stock_bundle_id } = request
  const indices = new Set<number>()
  for await (const row of listProductStocks(client, {
    brand_id,
    product_coupon_id,
    stock_bundle_id,
  })) {
    const index = row.stock_bundle_info?.stock_bundle_index
    if (
      index === undefined ||
      index >= count ||
      indices.has(index) ||
      row.state === 'DEACTIVATED' ||
      row.state === 'STOPPED'
    )
      throw new Error('请核实各轮次及状态')
    indices.add(index)
    const rule = row.stock_send_rule
    if (request.update_mode === 'MAX_COUNT') {
      if (
        rule.max_count !== request.current_max_count ||
        row.sent_count_info.total_count > request.target_max_count
      )
        throw new Error('批次总预算或已发放量不符')
    } else if (index === 0 && rule.max_count_per_day !== request.current_max_count_per_day) {
      throw new Error('首轮日预算不符')
    }
  }
  if (
    !Number.isInteger(count) ||
    count < 3 ||
    count > 15 ||
    indices.size !== count ||
    !(await reserve({ ...request }))
  )
    throw new Error('批次不全或原变更待查')
  return client.marketing.partner.productCoupon.productCoupons.stockBundles.updateBudget(request)
}
