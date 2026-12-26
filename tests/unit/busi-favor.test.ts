import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  WeChatPay,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  ConfigurationError,
  type BusiFavorStockCreateParams,
} from '../../src/index.js'
import { config, reply, verifyRequest } from '../helpers.js'
import {
  createMerchantCoupon,
  createSellerCoupon,
  findMerchantCoupon,
} from '../../examples/busi-favor.js'

const coupon_available_time = {
  available_begin_time: '2027-03-01T05:00:00+08:00',
  available_end_time: '2028-03-01T05:00:00+08:00',
}
const common = { coupon_available_time, use_method: 'OFF_LINE' } as const
const rule = { ...common, fixed_normal_coupon: { discount_amount: 500, transaction_minimum: 0 } }
const stock = {
  stock_name: '春茶券',
  goods_name: '春茶',
  out_request_no: '1900000001202703010001',
  coupon_code_mode: 'WECHATPAY_MODE',
  stock_type: 'NORMAL',
  coupon_use_rule: rule,
  stock_send_rule: { max_coupons_per_user: 1 },
} satisfies BusiFavorStockCreateParams
const created = { stock_id: '123', create_time: '2027-02-27T03:00:00Z' }
const seller = '1900000109'
const user = { openid: 'oU123', appid: 'wx123' }
const query = { ...user, creator_merchant: config.mchId, stock_id: '123' }
const coupon = {
  belong_merchant: config.mchId,
  stock_name: stock.stock_name,
  goods_name: stock.goods_name,
  stock_type: 'NORMAL',
  coupon_use_rule: rule,
  stock_id: '123',
  coupon_code: 'A+B',
  send_request_no: 'R01',
  coupon_state: 'SENDED',
}
test('三种商家券使用不同的金额规则，直连注入本商户号，渠道商显式传归属子商户', async () => {
  const args: Record<string, unknown>[] = []
  const transport = {
    async send(req: Parameters<typeof verifyRequest>[0]) {
      verifyRequest(req)
      args.push(JSON.parse(req.body!.toString()))
      return reply(created)
    },
  }
  const client = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, partnerType: 'channel', transport })
  const discount = {
    ...stock,
    stock_type: 'DISCOUNT',
    coupon_use_rule: {
      ...common,
      discount_coupon: { discount_percent: 88, transaction_minimum: 1 },
    },
    stock_send_rule: { max_coupons_per_user: 100, max_coupons_by_day: 1000000000 },
  } satisfies BusiFavorStockCreateParams
  const exchange = {
    ...stock,
    stock_type: 'EXCHANGE',
    coupon_use_rule: {
      ...common,
      exchange_coupon: { exchange_price: 0 },
      use_method: 'MINI_PROGRAMS',
      mini_programs_appid: 'wx123',
      mini_programs_path: 'pages/shop',
    },
  } satisfies BusiFavorStockCreateParams
  assert.deepEqual(await createMerchantCoupon(client, stock), created)
  await createMerchantCoupon(client, discount)
  await createSellerCoupon(partner, seller, exchange)
  assert.deepEqual(args, [
    { ...stock, belong_merchant: config.mchId },
    { ...discount, belong_merchant: config.mchId },
    { ...exchange, belong_merchant: seller },
  ])
  await assert.rejects(createSellerCoupon(partner, config.mchId, stock), RequestValidationError)
  await assert.rejects(createSellerCoupon(partner, '1'.repeat(16), stock), RequestValidationError)
  await assert.rejects(
    createMerchantCoupon(new WeChatPay({ ...config, mchId: '1'.repeat(16), transport }), stock),
    ConfigurationError,
  )
  assert.equal(args.length, 3)
})
test('批次按日历年限制，等待天数、整小时、周时段及不规则区间分别校验', async () => {
  let sent = 0
  const { create } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        sent++
        return reply(created)
      },
    },
  }).marketing.busiFavor.stocks
  const withTime = (time: object) => ({
    ...stock,
    coupon_use_rule: { ...rule, coupon_available_time: { ...coupon_available_time, ...time } },
  })
  const days = { wait_days_after_receive: 30, available_day_after_receive: 2 }
  const hour = { available_second_after_receive: 3600 }
  const leap = {
    available_begin_time: '2028-02-29T12:00:00Z',
    available_end_time: '2029-02-28T12:00:00Z',
  }
  const weekly = {
    available_week: { week_day: [0, 6], available_day_time: [{ begin_time: 0, end_time: 86399 }] },
  }
  for (const bad of [
    { available_end_time: coupon_available_time.available_begin_time },
    { available_end_time: '2028-03-01T05:00:01+08:00' },
    { ...leap, available_end_time: '2029-03-01T00:00:00Z' },
    { wait_days_after_receive: 1 },
    { ...days, wait_days_after_receive: 31 },
    { ...hour, ...days },
    { ...hour, ...weekly },
    { available_second_after_receive: 300 },
    { available_second_after_receive: 90000 },
    { available_week: { week_day: [7] } },
    { available_week: { week_day: [1, 1] } },
    { available_week: { available_day_time: [{ begin_time: 1 }] } },
    ...[
      [{ begin_time: 1 }, { begin_time: 2 }, { begin_time: 3 }],
      [{ end_time: 86400 }],
      [{ begin_time: 3, end_time: 2 }],
    ].map((available_day_time) => ({ available_week: { week_day: [1], available_day_time } })),
    {
      irregulary_avaliable_time: [
        { end_time: leap.available_begin_time, begin_time: leap.available_end_time },
      ],
    },
  ])
    await assert.rejects(create(withTime(bad) as never), RequestValidationError)
  assert.equal(sent, 0)
  for (const good of [days, hour, weekly, leap, { available_second_after_receive: 86400 }])
    await create(withTime(good))
  assert.equal(sent, 5)
})
test('商家券控制优惠规则、发放上限和展示图片，拒绝未开放的字段', async () => {
  let sends = 0
  const { create } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        sends++
        return reply(created)
      },
    },
  }).marketing.busiFavor.stocks
  for (const bad of [
    { belong_merchant: seller },
    { stock_type: 'EXCHANGE' },
    { coupon_use_rule: { ...rule, discount_coupon: { discount_percent: 20 } } },
    {
      stock_type: 'DISCOUNT',
      coupon_use_rule: { ...common, discount_coupon: { discount_percent: 101 } },
    },
    { coupon_use_rule: { ...common, fixed_normal_coupon: { discount_amount: 10000001 } } },
    { coupon_use_rule: { ...rule, use_method: 'MINI_PROGRAMS' } },
    { coupon_use_rule: { ...rule, use_method: 'SELF_CONSUME' } },
    { display_pattern_info: { merchant_logo_url: 'http://bad.example/test' } },
    ...[
      { max_coupons_per_user: 101 },
      { max_coupons: 1000000001 },
      { max_coupons_by_day: 2 },
      { shareable: true },
      { max_amount: 2 },
    ].map((extra) => ({ stock_send_rule: { ...stock.stock_send_rule, ...extra } })),
  ])
    await assert.rejects(create({ ...stock, ...bad } as never), RequestValidationError)
  assert.equal(sends, 0)
})
test('用户券按商户关系过滤，拒绝跨用户、跨批次或券码、核销规则和状态不符的回包', async () => {
  let response: unknown
  let calls = 0
  const { stocks, users } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(response)
      },
    },
  }).marketing.busiFavor
  const { coupons } = users
  for (const params of [
    user,
    { ...query, creator_merchant: undefined },
    { ...query, stock_id: undefined },
    { ...query, openid: '../x' },
    { ...query, coupon_state: 'UNKNOWN' },
  ])
    await assert.rejects(coupons.list(params as never), RequestValidationError)
  assert.equal(calls, 0)
  for (const bad of [{ belong_merchant: seller }, { out_request_no: 'unknown' }]) {
    response = { ...created, ...bad }
    await assert.rejects(stocks.create(stock), ResponseValidationError)
  }
  for (const bad of [
    { mchid: seller },
    { appid: 'wxother' },
    { openid: 'other' },
    { coupon_code: 'unknown' },
    { stock_type: 'EXCHANGE' },
    {
      coupon_use_rule: {
        ...rule,
        coupon_available_time: {
          ...coupon_available_time,
          available_end_time: created.create_time,
        },
      },
    },
    {
      available_start_time: coupon_available_time.available_begin_time,
      expire_time: created.create_time,
    },
  ]) {
    response = { ...coupon, ...bad }
    await assert.rejects(
      coupons.appids.get({ ...user, coupon_code: coupon.coupon_code }),
      ResponseValidationError,
    )
  }
  for (const bad of [
    { offset: 1 },
    { limit: 10 },
    { total_count: 0 },
    ...[
      { stock_id: '12' },
      { creator_merchant: seller },
      { coupon_state: 'USED' },
      { belong_merchant: seller },
    ].map((extra) => ({ data: [{ ...coupon, ...extra }] })),
  ]) {
    response = { limit: 20, offset: 0, total_count: 1, data: [coupon], ...bad }
    await assert.rejects(
      coupons.list({
        ...query,
        belong_merchant: config.mchId,
        coupon_state: 'SENDED',
        offset: 0,
        limit: 20,
      }),
      ResponseValidationError,
    )
  }
})
test('商家券示例按页查原发券凭证，再按编码后的券码核对详情，不依据跳转结果判断发券', async () => {
  let detail = coupon
  let empty = false
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (req.target.includes('/coupons/A%2BB/appids/wx123')) return reply(detail)
        const offset = Number(new URL(req.target, 'https://example.org').searchParams.get('offset'))
        const data =
          offset === 0 ? Array(20).fill({ ...coupon, send_request_no: 'other' }) : [coupon]
        return reply(
          empty
            ? { limit: 20, offset, total_count: 0 }
            : { limit: 20, offset, total_count: 21, data },
        )
      },
    },
  })
  assert.deepEqual(await findMerchantCoupon(client, query, 'R01'), coupon)
  detail = { ...coupon, send_request_no: 'other' }
  await assert.rejects(findMerchantCoupon(client, query, 'R01'), /不一致/)
  empty = true
  assert.equal(await findMerchantCoupon(client, query, 'R01'), undefined)
})
