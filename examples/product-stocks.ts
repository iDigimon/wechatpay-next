import type {
  PartnerClient,
  ProductStockBudgetParams,
  ProductStockCreateParams,
  ProductStockListParams,
  ProductStockStoresParams,
  ProductStockUploadCodesParams,
} from 'wechatpay-next'

// reserve 在事务中核对品牌授权、商品券已生效且为单券、类型与优惠范围、有效批次数和创建时间。
// 品牌内按原请求单号保存完整参数，断线时保留未决记录，先查列表并核对平台记录。
export async function addSingleStock(
  client: PartnerClient,
  input: ProductStockCreateParams,
  reserve: (request: ProductStockCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('请核对商品券或原批次申请')
  return client.marketing.partner.productCoupon.productCoupons.stocks.create(request)
}

// 首次不传 page_token，后续沿用原筛选条件。按 stock_bundle_id 可查询同组各轮次。
export async function* listProductStocks(client: PartnerClient, filter: ProductStockListParams) {
  const request = { ...filter }
  const seen = new Set<string>()
  if (request.page_token) seen.add(request.page_token)
  while (true) {
    const page = await client.marketing.partner.productCoupon.productCoupons.stocks.list(request)
    yield* page.stock_list ?? []
    if (!page.next_page_token) return
    if (seen.has(page.next_page_token)) throw new Error('重复的批次分页标识')
    seen.add(page.next_page_token)
    request.page_token = page.next_page_token
  }
}

// 改预算前先查当前值。事务内按品牌、商品券与批次锁定待改预算，核对在途发放和审批记录。
export async function changeSingleBudget(
  client: PartnerClient,
  input: ProductStockBudgetParams,
  reserve: (request: ProductStockBudgetParams) => Promise<boolean>,
) {
  const request = { ...input }
  const { brand_id, product_coupon_id, stock_id } = request
  const { stocks } = client.marketing.partner.productCoupon.productCoupons
  const row = await stocks.get({ brand_id, product_coupon_id, stock_id })
  if (row.stock_bundle_info || row.state === 'DEACTIVATED' || row.state === 'STOPPED')
    throw new Error('请复核批次状态及使用模式')
  const limits = row.stock_send_rule
  if (
    request.update_mode === 'MAX_COUNT'
      ? request.current_max_count !== limits.max_count ||
        request.target_max_count < row.sent_count_info.total_count
      : request.current_max_count_per_day !== limits.max_count_per_day
  )
    throw new Error('发放次数或预算已变化')
  if (!(await reserve({ ...request }))) throw new Error('请复核原预算变更')
  return stocks.updateBudget(request)
}

// 先在本地核实门店归属及操作权限。逐条记录失败项，断线后按现有门店列表查证。
export async function associateStockStores(client: PartnerClient, input: ProductStockStoresParams) {
  const request = structuredClone(input)
  const { brand_id, product_coupon_id, stock_id } = request
  const { stocks } = client.marketing.partner.productCoupon.productCoupons
  const row = await stocks.get({ brand_id, product_coupon_id, stock_id })
  if (
    row.stock_bundle_info ||
    row.store_scope !== 'SPECIFIC' ||
    row.state === 'DEACTIVATED' ||
    row.state === 'STOPPED'
  )
    throw new Error('不允许关联门店')
  const result = await stocks.associateStores(request)
  return { done: result.success_store_list ?? [], failed: result.failed_store_list ?? [] }
}

// UPLOAD 模式按实际批次预上传，包括多次优惠的每个轮次。不要在日志中记录券码。
// 同批重复券码会另列在 duplicate_code_list 中，不应把重复数再次计入成功量。
export async function stockCodes(
  client: PartnerClient,
  input: ProductStockUploadCodesParams,
  reserve: (request: ProductStockUploadCodesParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { brand_id, product_coupon_id, stock_id } = request
  const { stocks } = client.marketing.partner.productCoupon.productCoupons
  const row = await stocks.get({ brand_id, product_coupon_id, stock_id })
  if (row.coupon_code_mode !== 'UPLOAD' || row.state === 'DEACTIVATED' || row.state === 'STOPPED')
    throw new Error('当前批次不可预上传')
  if (!(await reserve(structuredClone(request)))) throw new Error('请核对原上传记录')
  return stocks.uploadCouponCodes(request)
}
