import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  ProductStock,
  ProductStockDetail,
  ProductStockBundle,
  ProductStockConfig,
  ProductStockBundleConfig,
  ProductStockBundleRule,
  ProductStockSingleRule,
  ProductStockPeriod,
  ProductStockUsage,
} from 'wechatpay-next'
declare const direct: WeChatPay
declare const client: PartnerClient
const { stocks, stockBundles } = client.marketing.partner.productCoupon.productCoupons
const product = { brand_id: '1234', product_coupon_id: '987' }
const item = { ...product, stock_id: '23' }
const bundle = { ...product, stock_bundle_id: '87' }
const out_request_no = 'Batch_001'
const base = { ...item, out_request_no }
const group = { ...bundle, out_request_no }
const limits = { update_mode: 'MAX_COUNT', current_max_count: 200, target_max_count: 500 } as const
const daily = {
  update_mode: 'MAX_COUNT_PER_DAY',
  current_max_count_per_day: 4,
  target_max_count_per_day: 5,
} as const
const period = {
  available_begin_time: '2026-12-30T02:00:00Z',
  available_end_time: '2027-01-01T02:00:00Z',
}
const normal = { threshold: 0, discount_amount: 25 }
const exchange = { threshold: 0, exchange_price: 0 }
declare const stock: ProductStockConfig
declare const stock_bundle: ProductStockBundleConfig
stocks.create({ ...product, out_request_no, stock }) satisfies APIPromise<ProductStock>
stockBundles.create({
  ...product,
  out_request_no,
  stock_bundle,
}) satisfies APIPromise<ProductStockBundle>
stocks.list({ ...bundle, state: 'SENDING', page_size: 20 })
stocks.get(item) satisfies APIPromise<ProductStockDetail>
stocks.deactivate({ ...base, deactivate_reason: '停止发放' })
stocks.update({ ...base, store_scope: 'ALL' })
stockBundles.update({ ...group, remark: '调整门店' })
stocks.updateBudget({ ...base, ...limits })
stockBundles.updateBudget({ ...group, ...daily })
stocks.associateStores({ ...item, store_list: [{ store_id: 'A' }] })
stockBundles.disassociateStores({ ...bundle, store_list: [{ store_id: 'A' }] })
stocks.uploadCouponCodes({ ...base, code_list: ['A'] })
stocks.associatedStores(item)
// @ts-expect-error 直连商户无商品券批次入口
void direct.marketing.partner.productCoupon
stockBundles.create({
  ...product,
  out_request_no,
  // @ts-expect-error 组内只能使用微信支付随机生成或预上传
  stock_bundle: { ...stock_bundle, coupon_code_mode: 'API_ASSIGN' },
})
// @ts-expect-error 单券配置不可当作多次优惠批次组
stockBundles.create({ ...product, out_request_no, stock_bundle: stock })
// @ts-expect-error 修改批次时必须有待变更内容
stocks.update(base)
// @ts-expect-error 批次组修改也须提供待变更内容
stockBundles.update(group)
// @ts-expect-error 申请预算需带当前值
stocks.updateBudget({ ...base, update_mode: 'MAX_COUNT', target_max_count: 100 })
// @ts-expect-error 禁止一次改两组限额
stockBundles.updateBudget({ ...group, ...daily, target_max_count: 100 })
// @ts-expect-error 只有单个批次能预上传
stocks.uploadCouponCodes({ ...group, code_list: ['A'] })
// @ts-expect-error 关联操作须用门店对象列表
stockBundles.associateStores({ ...bundle, store_list: ['B'] })
// @ts-expect-error 失效必须写明原因
stocks.deactivate(base)
// @ts-expect-error 单券优惠类型互斥
const badSingle: ProductStockSingleRule = {
  coupon_available_period: period,
  normal_coupon: normal,
  exchange_coupon: exchange,
}
// @ts-expect-error 组内须指定一种优惠
const badGroup: ProductStockBundleRule = { coupon_available_period: period }
// @ts-expect-error 多次优惠不能混用满减和兑换
const mixed: ProductStockBundleRule = {
  coupon_available_period: period,
  normal_coupon_list: [normal],
  exchange_coupon_list: [exchange],
}
// @ts-expect-error 按秒不与按天同时配置
const overlap: ProductStockPeriod = { ...period, available_seconds: 3600, available_days: 2 }
// @ts-expect-error 等待天数须搭配有效天数
const delay: ProductStockPeriod = { ...period, wait_days_after_receive: 2 }
// @ts-expect-error APP H5 需设置跳转链接
const jump: ProductStockUsage = {
  coupon_usage_method_list: ['APP'],
  usage_description: '请使用',
  app_jump_type: 'H5',
}
// @ts-expect-error 小程序 AppID 和路径须成对
const path: ProductStockUsage = {
  coupon_usage_method_list: ['MINI_PROGRAM'],
  usage_description: '请使用',
  mini_program_appid: 'wxB',
}
void [badSingle, badGroup, mixed, overlap, delay, jump, path]
// @ts-expect-error 只要核销方式包含小程序，必须同时提供应用和路径
const missingMini: ProductStockUsage = {
  coupon_usage_method_list: ['PAYMENT_CODE', 'MINI_PROGRAM'],
  usage_description: '查看小程序',
}
// @ts-expect-error APP 核销方式要求跳转类型
const missingApp: ProductStockUsage = {
  coupon_usage_method_list: ['OFFLINE', 'APP'],
  usage_description: '查看 APP',
}
const mixedMethods: ProductStockUsage = {
  coupon_usage_method_list: ['MINI_PROGRAM', 'APP'],
  usage_description: '查看详情',
  mini_program_appid: 'wxApp',
  mini_program_path: 'pages/test',
  app_jump_type: 'PASSCODE_LINK',
  passcode_link: 'coupon.test',
}
void [missingMini, missingApp, mixedMethods]
