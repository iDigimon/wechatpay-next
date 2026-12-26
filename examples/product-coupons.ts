import type {
  PartnerClient,
  ProductCouponCreateParams,
  ProductCouponDeactivateParams,
} from 'wechatpay-next'

// 在服务端配置好商品券事件回调。每次创建前确认签名服务商、品牌产品权限和回调地址。
// 重新设置地址会影响该服务商下所有品牌，不应在创建券时覆盖。
export async function createProductCoupon(
  client: PartnerClient,
  input: ProductCouponCreateParams,
  expectedURL: string,
  reserve: (request: ProductCouponCreateParams) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const { productCoupon } = client.marketing.partner
  const [rights, callback] = await Promise.all([
    client.brandBasic.partner.brands.productAuthorities.get({ brand_id: request.brand_id }),
    productCoupon.notifyConfigs.get({}),
  ])
  const required = 'BRAND_PRODUCT_AUTHORITY_PRODUCT_COUPON'
  if (callback.notify_url !== expectedURL || !rights.authorization_product?.includes(required))
    throw new Error('请复核当前品牌授权和服务商通知地址')
  // 按品牌和请求号保存完整快照，拦截重复写入。若结果不明，人工核查后再处理。
  if (!(await reserve(structuredClone(request)))) throw new Error('已有相同创建请求')
  const created = await productCoupon.productCoupons.create(request)
  return {
    created,
    stockIds:
      created.usage_mode === 'SINGLE'
        ? [created.stock.stock_id]
        : created.stock_bundle.stock_list.map((stock) => stock.stock_id),
  }
}

// 永久失效先查券，由业务方审批，复核存量用户券、投放及批次影响。
export async function disableProductCoupon(
  client: PartnerClient,
  input: ProductCouponDeactivateParams,
  approveOnce: (request: ProductCouponDeactivateParams) => Promise<boolean>,
) {
  const request = { ...input }
  const { brand_id, product_coupon_id } = request
  const { productCoupons } = client.marketing.partner.productCoupon
  const original = await productCoupons.get({ brand_id, product_coupon_id })
  if (original.state === 'DEACTIVATED') return original
  if (original.state !== 'EFFECTIVE' || !(await approveOnce({ ...request })))
    throw new Error('券状态或审批不允许失效')
  return productCoupons.deactivate(request)
}
