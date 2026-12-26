import type {
  PartnerClient,
  DeliveryPlan,
  DeliveryPlanCreateParams,
  DeliveryPlanUpdateParams,
  ProductStockDetail,
} from 'wechatpay-next'

// 使用已核对的批次或首轮库存。reserve 应锁定品牌、批次、请求号和活动快照，并校验批次时间范围。
// 自定义计划要给等待天数、可用天数和到期边界留足时间。请求超时后保留原记录，禁止换号重发。
export async function schedulePlan(
  client: PartnerClient,
  input: DeliveryPlanCreateParams,
  stock: ProductStockDetail,
  reserve: (request: DeliveryPlanCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { stock_send_rule: rule, stock_bundle_info: bundle } = stock
  const remaining = rule.max_count - stock.sent_count_info.total_count
  const available =
    stock.coupon_code_mode === 'UPLOAD'
      ? Math.min(remaining, stock.coupon_code_count_info?.available_count ?? 0)
      : remaining
  const period = (stock.single_usage_rule ?? stock.progressive_bundle_usage_rule)
    ?.coupon_available_period
  if (
    !period ||
    stock.brand_id !== request.brand_id ||
    stock.product_coupon_id !== request.product_coupon_id ||
    (request.usage_mode === 'PROGRESSIVE_BUNDLE'
      ? bundle?.stock_bundle_id !== request.stock_bundle_id || bundle.stock_bundle_index !== 0
      : !!bundle || stock.stock_id !== request.stock_id) ||
    stock.state !== 'SENDING' ||
    stock.usage_rule_display_info.coupon_usage_method_list.includes('OFFLINE') ||
    available < 10000
  )
    throw new Error('请检查批次、核销方式与可用库存')
  const day = 86400000
  const begin = Date.parse(period.available_begin_time)
  const end = Date.parse(period.available_end_time)
  const cutoff =
    end - ((period.wait_days_after_receive ?? 0) + (period.available_days ?? 0) + 1) * day
  if (
    end - begin <= 5 * day ||
    (!request.reuse_coupon_config &&
      (request.total_count > available ||
        request.user_limit > rule.max_count_per_user ||
        Date.parse(request.delivery_start_time) <= begin ||
        Date.parse(request.delivery_end_time) > cutoff))
  )
    throw new Error('投放条件超出批次限制')
  if (!(await reserve(structuredClone(request))))
    throw new Error('计划已提交或投放时间不符合批次限制')
  return (await client.marketing.partner.deliveryPlan.deliveryPlans.create(request)).plan
}

// 收到审核或计划状态变更时，用本地计划记录找到品牌再查询。查询不到不代表可以重建。
export async function findPlan(client: PartnerClient, brand_id: string, plan_id: string) {
  const page = await client.marketing.partner.deliveryPlan.deliveryPlans.deliveryPlans({
    brand_id,
    plan_id,
  })
  return page.plan_list?.find((p) => p.plan_id === plan_id)
}

export async function revisePlan(
  client: PartnerClient,
  original: DeliveryPlan,
  input: DeliveryPlanUpdateParams,
  reserve: (request: DeliveryPlanUpdateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const changes = request.modify_content
  if (
    original.plan_id !== request.plan_id ||
    ['EXPIRED', 'TERMINATED'].includes(original.plan_state)
  )
    throw new Error('请核实投放计划及状态')
  if (original.reuse_coupon_config && Object.keys(changes).some((k) => k !== 'recommend_word'))
    throw new Error('复用批次的计划只可修改推荐语')
  for (const key of ['daily_limit', 'user_limit', 'total_count'] as const)
    if (changes[key] !== undefined && changes[key] <= original[key])
      throw new Error('只能提高已设置的投放限额')
  if (
    changes.delivery_end_time &&
    Date.parse(changes.delivery_end_time) <= Date.parse(original.delivery_end_time)
  )
    throw new Error('只能延长投放时间')
  // 事务中对照最新版本、审批、库存及在途投放。改名会触发重新审核。
  if (!(await reserve(structuredClone(request)))) throw new Error('变更待核实')
  return (await client.marketing.partner.deliveryPlan.deliveryPlans.update(request)).plan
}
