import type {
  PartnerClient,
  ProductUserCoupon,
  ProductUserGetParams,
  ProductUserListParams,
  ProductUserSendParams,
  ProductUserBundleSendParams,
  ProductUserUseParams,
  ProductUserReturnParams,
  ProductUserDeactivateParams,
  ProductUserBundleDeactivateParams,
} from 'wechatpay-next'

type Send = ProductUserSendParams | ProductUserBundleSendParams
type Disable = ProductUserDeactivateParams | ProductUserBundleDeactivateParams
type Reserve<T> = (request: T) => Promise<boolean>

// 服务端按已获授权的品牌和商品券查批次。reserve 在同一事务中核实用户、预算、限额和批次归属，
// 用品牌与发券单号保留唯一请求，跨应用按 UnionID 核实同一用户。超时保留未决记录，不换号重发。
// 投放计划中由微信侧发放的券无需再次调用发券接口。
export async function sendProduct(
  client: PartnerClient,
  input: Send,
  source: {
    usage_mode: 'SINGLE' | 'PROGRESSIVE_BUNDLE'
    coupon_code_mode: 'API_ASSIGN' | 'UPLOAD' | 'WECHATPAY'
    state: string
  },
  reserve: Reserve<Send>,
) {
  const request = structuredClone(input)
  const grouped = 'stock_bundle_id' in request
  if (
    source.state !== 'SENDING' ||
    grouped !== (source.usage_mode === 'PROGRESSIVE_BUNDLE') ||
    (source.coupon_code_mode === 'API_ASSIGN') !== (!grouped && request.coupon_code !== undefined)
  )
    throw new Error('请核对批次状态和券码分配方式')
  if (!(await reserve(structuredClone(request)))) throw new Error('发券权限不足或需核对原发券单')
  const { coupons, couponBundles } = client.marketing.partner.productCoupon.users
  // 组内首次只发第一张。所有发券渠道均在收到通知后逐张确认，参见 product-notifications.ts。
  return grouped ? couponBundles.send(request) : coupons.send(request)
}

// 只在服务端使用原用户的 OpenID 和应用。忽略 UI 返回值，按已验签数据核实原单。
// 翻页时保持所有筛选条件，直接使用不透明的下一页凭据。仅首页提供总数。
export async function* listProducts(
  client: PartnerClient,
  input: Omit<ProductUserListParams, 'page_token'>,
) {
  const filter = structuredClone(input)
  const seen = new Set<string>()
  let token: string | undefined
  for (;;) {
    const page = await client.marketing.partner.productCoupon.users.coupons.list(
      token ? { ...filter, page_token: token } : filter,
    )
    yield* page.user_coupon_list ?? []
    token = page.next_page_token
    if (!token) return
    if (seen.has(token)) throw new Error('分页凭据未前进')
    seen.add(token)
  }
}

function getOriginal(
  client: PartnerClient,
  { openid, coupon_code, product_coupon_id, stock_id, appid, brand_id }: ProductUserGetParams,
) {
  return client.marketing.partner.productCoupon.users.coupons.get({
    openid,
    coupon_code,
    product_coupon_id,
    stock_id,
    appid,
    brand_id,
  })
}

// 确认有效期与调用方，核实下单商户、用户归属、可用商品、营业门店和实际抵扣额。核销单号和退券单号独立。
// 需要客户端收到用券消息时，须在交易完成后三分钟内核销并关联真实订单。
// 多次优惠各轮共享整组有效期。核实允许核销的时间段与间隔天数，原结果未明时先查券。
export async function useProduct(
  client: PartnerClient,
  input: ProductUserUseParams,
  reserve: (request: ProductUserUseParams, coupon: ProductUserCoupon) => Promise<boolean>,
) {
  const request = structuredClone(input)
  const coupon = await getOriginal(client, request)
  if (coupon.coupon_state !== 'EFFECTIVE' || !(await reserve(structuredClone(request), coupon)))
    throw new Error('商品券当前不可核销或原单需复核')
  return client.marketing.partner.productCoupon.users.coupons.use(request)
}

// 仅在有效期内退券才能恢复卡包中的可用券。支付退款单独处理，前一轮退款不会撤回已使用的后续券。
// 按原核销流水复核，防止迟到的退券任务撤销另一次使用。
export async function returnProduct(
  client: PartnerClient,
  input: ProductUserReturnParams,
  expectedUseNo: string,
  reserve: Reserve<ProductUserReturnParams>,
) {
  const request = structuredClone(input)
  const coupon = await getOriginal(client, request)
  const usage = coupon.single_usage_detail ?? coupon.progressive_bundle_usage_detail
  if (
    coupon.coupon_state !== 'USED' ||
    usage?.use_request_no !== expectedUseNo ||
    !(await reserve(structuredClone(request)))
  )
    throw new Error('请核对原核销流水或退券记录')
  return client.marketing.partner.productCoupon.users.coupons.return(request)
}

// 超时、断线时用原单查券。只在状态和流水一致时提交本地核对。仍要核对订单与金额，结果未明留待补查。
export async function checkProductUsage(
  client: PartnerClient,
  input: ProductUserUseParams | ProductUserReturnParams,
) {
  const request = structuredClone(input)
  const coupon = await getOriginal(client, request)
  const usage = coupon.single_usage_detail ?? coupon.progressive_bundle_usage_detail
  if ('use_time' in request) {
    if (coupon.coupon_state === 'USED' && usage?.use_request_no === request.out_request_no)
      return coupon
  } else if (usage?.return_request_no === request.out_request_no) return coupon
  return undefined
}

// 作废前单独审批。多次优惠需要用户领券后产生的用户券组号和原批次组号，核实全部受影响券。
// 逐张核对响应中的实际状态，已使用、已删除的券不会因本次操作变为已失效。
export async function deactivateProduct(
  client: PartnerClient,
  input: Disable,
  approveOnce: Reserve<Disable>,
) {
  const request = structuredClone(input)
  if (!(await approveOnce(structuredClone(request)))) throw new Error('未获失效授权或已处理')
  const { coupons, couponBundles } = client.marketing.partner.productCoupon.users
  return 'user_coupon_bundle_id' in request
    ? couponBundles.deactivate(request)
    : coupons.deactivate(request)
}
