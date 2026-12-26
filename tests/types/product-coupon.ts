import type {
  PartnerClient,
  WeChatPay,
  ProductCoupon,
  ProductCouponCreated,
  ProductStockConfig,
  ProductStockBundleConfig,
  ProductStockPeriod,
  DeliveryPlan,
  APIPromise,
  DeliveryPlanPage,
  ProductCouponImageTask,
  ProductCouponCreateParams,
} from 'wechatpay-next'
declare const partner: PartnerClient
declare const direct: WeChatPay
const { merchants: goldPlan } = partner.goldPlan
const { deliveryPlan: plans, productCoupon: coupons } = partner.marketing.partner
// @ts-expect-error 点金仅支持服务商与渠道商
void direct.goldPlan.merchants
// @ts-expect-error 直连不能管理商品券
void direct.marketing.partner.productCoupon
// @ts-expect-error 直连不能管理投放计划
void direct.marketing.partner.deliveryPlan
const sub = { sub_mchid: '100' }
goldPlan.changeGoldPlanStatus({
  ...sub,
  operation_type: 'OPEN',
  operation_pay_scene: 'JSAPI_AND_MINIPROGRAM',
})
goldPlan.openAdvertisingShow({
  ...sub,
  advertising_industry_filters: ['POTOGRAPHY', 'BUSSINESS', 'INDUSTY'],
})
goldPlan.closeAdvertisingShow(sub) satisfies APIPromise<void>
goldPlan.setAdvertisingIndustryFilter({ ...sub, advertising_industry_filters: ['POTOGRAPHY'] })
goldPlan.changeCustomPageStatus({ ...sub, operation_type: 'OPEN' })
// @ts-expect-error 官方枚举保留原拼写
goldPlan.setAdvertisingIndustryFilter({ ...sub, advertising_industry_filters: ['PHOTOGRAPHY'] })
// @ts-expect-error 小票无支付场景参数
goldPlan.changeCustomPageStatus({ ...sub, operation_type: 'OPEN', operation_pay_scene: 'JSAPI' })
const key = { brand_id: '100', product_coupon_id: '101' }
const common = { ...key, out_request_no: 'test_001' }
plans.deliveryPlans.create({ ...common, stock_id: 's1', reuse_coupon_config: true })
const values = {
  plan_name: '新品推荐',
  total_count: 10000,
  user_limit: 1,
  daily_limit: 20,
  delivery_start_time: '2031-01-01T00:00:00Z',
  delivery_end_time: '2031-01-31T00:00:00Z',
}
plans.deliveryPlans.create({
  ...common,
  usage_mode: 'PROGRESSIVE_BUNDLE',
  stock_bundle_id: 'B',
  reuse_coupon_config: false,
  ...values,
})
plans.deliveryPlans.deliveryPlans({
  brand_id: '100',
  audit_state: 'AUDIT_PROCESSING',
}) satisfies APIPromise<DeliveryPlanPage>
// @ts-expect-error 审核通知的状态与列表筛选枚举不同
plans.deliveryPlans.deliveryPlans({ brand_id: '100', audit_state: 'PROCESSING' })
// @ts-expect-error 复用券批次不同时传投放参数
plans.deliveryPlans.create({ ...common, stock_id: '1', reuse_coupon_config: true, ...values })
// @ts-expect-error 缺少投放规则
plans.deliveryPlans.create({ ...common, stock_id: '1', reuse_coupon_config: false })
// @ts-expect-error 多次优惠禁止复用
plans.deliveryPlans.create({
  ...common,
  usage_mode: 'PROGRESSIVE_BUNDLE',
  stock_bundle_id: '1',
  reuse_coupon_config: true,
})
// @ts-expect-error 单券不能投放批次组
plans.deliveryPlans.create({ ...common, stock_bundle_id: '2', reuse_coupon_config: true })
// @ts-expect-error 不允许空更新
plans.deliveryPlans.update({ plan_id: '1', modify_content: {}, out_request_no: 'UPDATE_001' })
// @ts-expect-error 路径中的签名服务商号自动注入
plans.notifyUrl({ notify_url: 'https://example.test/cb', sp_mchid: '20' })
plans.deliveryPlans.terminate({ plan_id: 'p1' }) satisfies APIPromise<void>
declare const plan: DeliveryPlan
if (plan.usage_mode === 'PROGRESSIVE_BUNDLE') plan.stock_bundle_id satisfies string
else plan.stock_id satisfies string

coupons.productCoupons.get(key) satisfies APIPromise<ProductCoupon>
coupons.notifyConfigs.get({})
const uploaded = await coupons.media.uploadImage({ filename: 'brand.jpg', file: new Uint8Array(4) })
uploaded.image_url satisfies string
// @ts-expect-error 商品券专用上传返回 image_url
uploaded.media_url satisfies string
// @ts-expect-error 至少指定一项变更
coupons.productCoupons.update(common)
const display_info = { name: '新品体验券', background_url: 'https://wxpaylogo.qpic.cn/test.png' }
// @ts-expect-error 修改完整展示信息时必须指定图片
coupons.productCoupons.update({ ...common, display_info })
const basic = { brand_id: '100', out_request_no: 'TEST_001', display_info }
declare const period: ProductStockPeriod
declare const s: ProductStockConfig
declare const b: ProductStockBundleConfig
const stock = { ...s, single_usage_rule: { coupon_available_period: period } }
const normal_coupon = { threshold: 2000, discount_amount: 1000 }
const single = {
  ...basic,
  type: 'NORMAL',
  scope: 'ALL',
  usage_mode: 'SINGLE',
  single_usage_info: { normal_coupon },
  stock,
} as const
coupons.productCoupons.create(single) satisfies APIPromise<ProductCouponCreated>
const stock_bundle = {
  ...b,
  progressive_bundle_usage_rule: {
    coupon_available_period: period,
    normal_coupon_list: [normal_coupon, normal_coupon, normal_coupon],
  },
}
const group = {
  ...basic,
  type: 'NORMAL',
  scope: 'CATEGORY',
  usage_mode: 'PROGRESSIVE_BUNDLE',
  progressive_bundle_usage_info: { count: 3 },
  stock_bundle,
} as const
coupons.productCoupons.create(group)
declare const created: ProductCouponCreated
if (created.usage_mode === 'SINGLE') created.stock.stock_id satisfies string
else
  created.stock_bundle.stock_list[0]?.stock_bundle_info.stock_bundle_index satisfies
    number | undefined
// @ts-expect-error 单券与批次组互斥
coupons.productCoupons.create({ ...single, stock_bundle })
// @ts-expect-error 指定商品必须配置套餐，优惠在批次中
coupons.productCoupons.create({ ...single, scope: 'SINGLE' })
// @ts-expect-error 全场券不能填写商品编码
coupons.productCoupons.create({ ...single, available_product_no_list: ['abc'] })
// @ts-expect-error 多次优惠的阶梯规则类型不匹配
coupons.productCoupons.create({ ...group, type: 'DISCOUNT' })
// @ts-expect-error 不允许全场兑换
coupons.productCoupons.create({ ...group, scope: 'ALL', type: 'EXCHANGE' })
const exchange = {
  ...basic,
  display_info: {
    ...display_info,
    combo_package_list: [
      { name: '茶', pick_count: 1, choice_list: [{ name: '奶茶', price: 1200, count: 1 }] },
    ],
  },
  type: 'EXCHANGE',
  scope: 'SINGLE',
  usage_mode: 'SINGLE',
  stock: {
    ...s,
    single_usage_rule: {
      coupon_available_period: period,
      exchange_coupon: { threshold: 0, exchange_price: 100 },
    },
  },
} satisfies ProductCouponCreateParams
coupons.productCoupons.create(exchange)

coupons.productCoupons.create({
  ...exchange,
  display_info: {
    ...display_info,
    combo_package_list: [
      {
        name: '饮品',
        pick_count: 1,
        // @ts-expect-error 小程序跳转需要同时传入 AppID 与路径
        choice_list: [{ name: '茶', price: 1, count: 1, mini_program_appid: 'wx1' }],
      },
    ],
  },
})
const task = { brand_id: '100', task_id: 'cover_001' }
coupons.imageGenerationTasks.create({
  ...task,
  image_generation_type: 'CUT_OUT',
  cut_out: { image_url: 'https://wxpaylogo.qpic.cn/bg.png' },
})
coupons.imageGenerationTasks.create({
  ...task,
  image_generation_type: 'COMBINE_IMAGE',
  combine_image: { type: 'NORMAL', scope: 'ALL', usage_mode: 'SINGLE', normal_coupon },
})
// @ts-expect-error 拼图不能提供抠图数据
coupons.imageGenerationTasks.create({
  ...task,
  image_generation_type: 'COMBINE_IMAGE',
  cut_out: { image_url: 'https://wxpaylogo.qpic.cn/bg.png' },
})

coupons.imageGenerationTasks.create({
  ...task,
  image_generation_type: 'COMBINE_IMAGE',
  // @ts-expect-error 拼图目前仅支持单券
  combine_image: { type: 'NORMAL', scope: 'ALL', usage_mode: 'PROGRESSIVE_BUNDLE', normal_coupon },
})
declare const taskResult: ProductCouponImageTask
if (taskResult.task_state === 'SUCCESS' && taskResult.image_generation_type === 'CUT_OUT')
  taskResult.cut_out_result.image_url satisfies string
else taskResult.cut_out_result satisfies undefined
