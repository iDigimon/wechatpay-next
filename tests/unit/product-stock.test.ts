import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  ConnectionError,
  type ProductStockBundle,
  type ProductStockBundleCreateParams,
  type ProductStockCreateParams,
  type ProductStockDetail,
  type ProductStockPeriod,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, run, verifyRequest } from '../helpers.js'
import {
  addSingleStock,
  associateStockStores,
  changeSingleBudget,
  listProductStocks,
  stockCodes,
} from '../../examples/product-stocks.js'
import { addStockBundle, changeBundleBudget } from '../../examples/product-stock-bundles.js'

const product = { brand_id: '10009112', product_coupon_id: '1000000013' }
const item = { ...product, stock_id: '1000000013001' }
const multi = {
  brand_id: '10009112',
  product_coupon_id: '1000000019',
  stock_bundle_id: '1000000019999',
}
const out_request_no = 'Stock_20261226'
const base = { ...item, out_request_no }
const group = { ...multi, out_request_no }
const limits = { update_mode: 'MAX_COUNT', current_max_count: 1000, target_max_count: 900 } as const
const daily = {
  update_mode: 'MAX_COUNT_PER_DAY',
  current_max_count_per_day: 100,
  target_max_count_per_day: 70,
} as const
const prefix = 'v3.partner.marketing.productCoupons.'
const stockMethods = routes.filter(
  (r) => r.id.startsWith(prefix + 'stock') && r.variant === 'default',
)

function sample(name: string, variant = 'default') {
  return structuredClone(routes.find((r) => r.id === prefix + name && r.variant === variant)!)
}
const stock = sample('stocks.create').success as ProductStockDetail
const bundle = sample('stockBundles.create').success as ProductStockBundle
const configOne = sample('stocks.create').params as ProductStockCreateParams
const configMany = sample('stockBundles.create').params as ProductStockBundleCreateParams
const allow = async () => true,
  deny = async () => false
function mock(...responses: unknown[]) {
  const requests: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const client = new PartnerClient({
    ...config,
    maxRetries: 2,
    onRequest(e) {
      logs.push(e)
    },
    transport: {
      async send(r) {
        verifyRequest(r)
        requests.push(r)
        const value = responses.shift()
        if (value instanceof Error) throw value
        return reply(value)
      },
    },
  })
  return {
    client,
    requests,
    logs,
    stocks: client.marketing.partner.productCoupon.productCoupons.stocks,
    stockBundles: client.marketing.partner.productCoupon.productCoupons.stockBundles,
  }
}

test('每条批次和批次组路由均禁止冒用签名方或向其他品牌记账', async () => {
  assert.equal(stockMethods.length, 15)
  const trial = mock()
  for (const m of stockMethods) {
    for (const invalid of [
      { brand_id: '../other' },
      { brand_id: undefined },
      { product_coupon_id: '..' },
      { sp_mchid: '123' },
    ]) {
      await assert.rejects(
        run(trial.client, m.id, { ...m.params, ...invalid }),
        RequestValidationError,
      )
    }
    for (const mismatch of [{ brand_id: 'foreign' }, { sp_mchid: '321' }, { sub_mchid: '123' }]) {
      const { client, requests } = mock({ ...m.success, ...mismatch })
      await assert.rejects(run(client, m.id, m.params), ResponseValidationError)
      assert.equal(requests.length, 1)
    }
  }
  assert.equal(trial.requests.length, 0)
})

test('单券按满减、折扣、兑换或继承规则创建。错误预算、编码和展示组合均不请求', async () => {
  const { stocks, requests } = mock()
  const input = configOne.stock
  const usage = input.usage_rule_display_info
  const rule = input.single_usage_rule
  const period = rule.coupon_available_period
  const quota = input.stock_send_rule
  const invalid = [
    { coupon_code_mode: 'OTHER' },
    { remark: '字'.repeat(21) },
    { store_scope: 'UNKNOWN' },
    { progressive_bundle_usage_rule: {} },
    { single_usage_rule: undefined },
    ...[
      { max_count: 100000001 },
      { max_count_per_user: 101 },
      { max_count_per_day: 100000001 },
      { max_count_per_day: 0 },
      { max_count_per_user: 0 },
    ].map((row) => ({ stock_send_rule: { ...quota, ...row } })),
    ...[
      { discount_coupon: { threshold: 0, percent_off: 10 } },
      { normal_coupon: { threshold: -1, discount_amount: 1 } },
      { normal_coupon: { threshold: 0, discount_amount: 0 } },
    ].map((row) => ({ single_usage_rule: { ...rule, ...row } })),
    {
      single_usage_rule: {
        coupon_available_period: period,
        discount_coupon: { threshold: 0, percent_off: 101 },
      },
    },
    ...[
      { coupon_usage_method_list: ['APP'] },
      { coupon_usage_method_list: ['MINI_PROGRAM'] },
      { coupon_usage_method_list: ['OFFLINE', 'OFFLINE'] },
      { coupon_usage_method_list: ['APP'], app_jump_type: 'H5' },
      { coupon_usage_method_list: ['APP'], app_jump_type: 'PASSCODE_LINK' },
      { coupon_usage_method_list: ['APP'], app_jump_type: 'USAGE_GUIDE', passcode_link: 'x' },
      { mini_program_appid: 'wxApp' },
      { mini_program_path: '/demo' },
      { app_path: 'bad' },
      { coupon_available_store_info: { description: '门店', mini_program_appid: 'wxApp' } },
    ].map((row) => ({ usage_rule_display_info: { ...usage, ...row } })),
    { coupon_display_info: { code_display_mode: 'BARCODE', background_color: '#ff0000' } },
    { notify_config: { notify_appid: 'bad app' } },
  ]
  for (const change of invalid)
    await assert.rejects(
      stocks.create({ ...configOne, stock: { ...input, ...change } } as never),
      RequestValidationError,
    )
  for (const id of ['12345', 'no.1234', 'A'.repeat(41)])
    await assert.rejects(
      stocks.create({ ...configOne, out_request_no: id }),
      RequestValidationError,
    )
  assert.equal(requests.length, 0)
})

test('批次日期、按周、按天、秒数和不规则区间检查边界。非连续区间可按不同次序传入', async () => {
  const fixed = {
    available_begin_time: '2026-12-26T12:00:00+08:00',
    available_end_time: '2027-12-27T12:00:00+08:00',
  }
  const a = { begin_time: '2027-01-01T12:00:00+08:00', end_time: '2027-01-04T12:00:00+08:00' }
  const b = { begin_time: '2027-01-06T12:00:00+08:00', end_time: '2027-01-07T12:00:00+08:00' }
  const days = { available_days: 365, wait_days_after_receive: 30 }
  const interval = { begin_time: 0, end_time: 86399 }
  const week = {
    weekly_available_period: { day_list: ['MONDAY' as const], day_period_list: [interval] },
  }
  const irregular = { irregular_available_period_list: [b, a] }
  const { stocks, requests } = mock(stock, stock, stock)
  const create = (period: Record<string, unknown>) =>
    stocks.create({
      ...configOne,
      stock: {
        ...configOne.stock,
        single_usage_rule: {
          ...configOne.stock.single_usage_rule,
          coupon_available_period: { ...fixed, ...period } as ProductStockPeriod,
        },
      },
    })
  for (const invalid of [
    { available_end_time: fixed.available_begin_time },
    { available_end_time: '2027-12-27T12:00:01+08:00' },
    { available_seconds: 1800 },
    { available_seconds: 90000 },
    { available_seconds: 3600, ...days },
    { wait_days_after_receive: 1 },
    { available_days: 366 },
    { available_days: 1, wait_days_after_receive: 31 },
    { ...irregular, ...days },
    { ...irregular, ...week },
    ...[
      [a, a],
      [a, b, b],
      [{ ...a, end_time: a.begin_time }],
      [{ ...a, begin_time: '2026-01-01T00:00:00Z' }],
      [{ ...b, end_time: '2028-01-01T00:00:00Z' }],
    ].map((irregular_available_period_list) => ({ irregular_available_period_list })),
    ...[{ day_list: ['MONDAY', 'MONDAY'] }, { day_list: ['HOLIDAY'] }, { day_list: [] }].map(
      (weekly_available_period) => ({ weekly_available_period }),
    ),
    ...[
      [{ begin_time: 10, end_time: 1 }],
      [{ ...interval, end_time: 86400 }],
      Array(4).fill(interval),
    ].map((day_period_list) => ({
      weekly_available_period: { day_list: ['SUNDAY'], day_period_list },
    })),
  ])
    await assert.rejects(create(invalid), RequestValidationError)
  assert.equal(requests.length, 0)
  await create({ ...week, ...days })
  await create(irregular)
  await create({ available_seconds: 86400 })
  assert.equal(requests.length, 3)
})

test('多次优惠 3 至 15 轮，首轮除外，减免金额和比例不减，兑换价不增', async () => {
  const { stockBundles, requests } = mock()
  const config = configMany.stock_bundle
  const { coupon_available_period } = config.progressive_bundle_usage_rule
  const normal = (...values: number[]) => ({
    normal_coupon_list: values.map((discount_amount) => ({ threshold: 0, discount_amount })),
  })
  const discount = (...values: number[]) => ({
    discount_coupon_list: values.map((percent_off) => ({ threshold: 0, percent_off })),
  })
  const exchange = (...values: number[]) => ({
    exchange_coupon_list: values.map((exchange_price) => ({ threshold: 0, exchange_price })),
  })
  for (const row of [
    {},
    normal(5, 8),
    normal(...Array.from({ length: 16 }, () => 5)),
    normal(10, 8, 7),
    discount(70, 10, 9),
    discount(10, 20, 101),
    exchange(10, 20, 21),
    { ...normal(1, 2, 3), ...discount(1, 2, 3) },
    {
      ...normal(2, 3, 4),
      coupon_available_period: { ...coupon_available_period, available_days: 366 },
    },
  ]) {
    const request = {
      ...configMany,
      stock_bundle: {
        ...config,
        progressive_bundle_usage_rule: { coupon_available_period, ...row },
      },
    }
    await assert.rejects(stockBundles.create(request as never), RequestValidationError)
  }
  await assert.rejects(
    stockBundles.create({
      ...configMany,
      stock_bundle: { ...config, coupon_code_mode: 'API_ASSIGN' },
    } as never),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
})

test('批次与批次组只能非空修改，单次预算仅改一个维度', async () => {
  const { stocks, stockBundles, requests } = mock(stock)
  for (const [api, key] of [
    [stocks, base],
    [stockBundles, group],
  ] as const) {
    for (const invalid of [
      {},
      { remark: undefined },
      { usage_rule_display_info: { coupon_usage_method_list: ['APP'], usage_description: '试用' } },
      { coupon_display_info: { code_display_mode: 'BARCODE', background_color: 'bad' } },
      { stock_send_rule: { max_count: 10 } },
    ])
      await assert.rejects(api.update({ ...key, ...invalid } as never), RequestValidationError)
    for (const invalid of [
      {},
      { ...limits, target_max_count: undefined },
      { ...daily, target_max_count_per_day: 100000001 },
      { ...limits, current_max_count_per_day: 1 },
      { ...limits, current_max_count: 0 },
      { ...daily, target_max_count: 123 },
      { ...daily, update_mode: 'MAX_COUNT' },
    ])
      await assert.rejects(
        api.updateBudget({ ...key, ...invalid } as never),
        RequestValidationError,
      )
  }
  await assert.rejects(
    stocks.deactivate({ ...base, deactivate_reason: 'A'.repeat(151) }),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
  await stocks.update({
    ...base,
    usage_rule_display_info: {
      coupon_usage_method_list: ['APP'],
      usage_description: '试用',
      app_jump_type: 'USAGE_GUIDE',
    },
  })
})

test('查询单券和多次优惠时逐层核对归属、库存、状态和时间，保留未来字段', async () => {
  for (const change of [
    { stock_id: 'wrong' },
    { stock_id: '../bad' },
    { product_coupon_id: '../bad' },
    { brand_id: '../bad' },
    { coupon_code_count_info: undefined },
    { coupon_code_count_info: { available_count: 3, total_count: 2 } },
    { coupon_code_mode: 'WECHATPAY' },
    { sent_count_info: { today_count: 1, total_count: 0 } },
    { sent_count_info: { today_count: 0, total_count: 1001 } },
    { stock_send_rule: { ...stock.stock_send_rule, max_count: 100000001 } },
    { state: 'DEACTIVATED' },
    { deactivate_reason: '不应出现' },
    { single_usage_rule: undefined },
    { stock_bundle_info: bundle.stock_list[0]!.stock_bundle_info },
    {
      single_usage_rule: {
        ...stock.single_usage_rule,
        exchange_coupon: { threshold: 0, exchange_price: 2 },
      },
    },
    { coupon_display_info: { code_display_mode: 'BARCODE', background_color: 'red' } },
    { usage_rule_display_info: { coupon_usage_method_list: [], usage_description: '应失败' } },
  ])
    await assert.rejects(mock({ ...stock, ...change }).stocks.get(item), ResponseValidationError)
  const first = bundle.stock_list[0]!
  for (const change of [
    { coupon_code_mode: 'API_ASSIGN', coupon_code_count_info: undefined },
    { stock_bundle_info: undefined },
    { stock_bundle_info: { ...first.stock_bundle_info, stock_bundle_index: 15 } },
    {
      progressive_bundle_usage_rule: {
        coupon_available_period: first.progressive_bundle_usage_rule.coupon_available_period,
      },
    },
  ])
    await assert.rejects(
      mock({ ...first, ...change }).stocks.get({
        brand_id: first.brand_id,
        product_coupon_id: first.product_coupon_id,
        stock_id: first.stock_id,
      }),
      ResponseValidationError,
    )
  assert.equal((await mock({ ...stock, future_tag: true }).stocks.get(item)).future_tag, true)
})

test('批次列表与门店列表按各自上限分页，首批必须含总数，禁止沿用失效游标和跨组回包', async () => {
  const { stocks, requests } = mock()
  for (const bad of [
    { page_size: 51 },
    { page_token: 'ok\ninvalid' },
    { page_token: '' },
    { state: undefined },
    { page_size: undefined },
    { stock_bundle_id: '/' },
    { state: 'UNKNOWN' },
  ])
    await assert.rejects(stocks.list({ ...product, ...bad } as never), RequestValidationError)
  await assert.rejects(stocks.associatedStores({ ...item, page_size: 201 }), RequestValidationError)
  assert.equal(requests.length, 0)
  for (const response of [
    {},
    { total_count: 0, stock_list: [stock] },
    { total_count: 2, stock_list: [stock, stock] },
    { total_count: 1, stock_list: [{ ...stock, brand_id: 'foreign' }] },
    { total_count: 1, stock_list: [{ ...stock, state: 'PAUSED' }] },
  ])
    await assert.rejects(
      mock(response).stocks.list({ ...product, state: 'SENDING' }),
      ResponseValidationError,
    )
  await assert.rejects(
    mock({ total_count: 1, stock_list: [stock] }).stocks.list({ ...product, stock_bundle_id: 'A' }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({ total_count: 3, stock_list: bundle.stock_list }).stocks.list({ ...multi, page_size: 2 }),
    ResponseValidationError,
  )
  const row = { store_id: '123' }
  for (const response of [
    {},
    { total_count: 0, store_list: [row] },
    { total_count: 2, store_list: [row, row] },
    { total_count: 1, store_list: [{ store_id: '..' }] },
    { total_count: 2, store_list: [row, { store_id: '456' }] },
  ])
    await assert.rejects(
      mock(response).stocks.associatedStores({ ...item, page_size: 1 }),
      ResponseValidationError,
    )
  await assert.rejects(
    mock({ next_page_token: 'again' }).stocks.associatedStores({ ...item, page_token: 'again' }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({ total_count: 0 }).stocks.list({ ...product, page_token: 'second' }),
    ResponseValidationError,
  )
  const cursor = 'u+/=%20'
  const next = mock(
    { total_count: 2, stock_list: [stock], next_page_token: cursor },
    { stock_list: [{ ...stock, stock_id: '222' }] },
  )
  const rows = []
  for await (const row of listProductStocks(next.client, { ...product, page_size: 1 }))
    rows.push(row.stock_id)
  assert.deepEqual(rows, [stock.stock_id, '222'])
  assert.match(next.requests[1]!.target, /page_token=u%2B%2F%3D%2520/)
  const cyclic = mock(
    { total_count: 3, next_page_token: 'A' },
    { next_page_token: 'B' },
    { next_page_token: 'A' },
  )
  await assert.rejects(async () => {
    for await (const listed of listProductStocks(cyclic.client, product)) void listed
  }, /重复/)
  assert.equal(cyclic.requests.length, 3)
})

test('门店关联逐项核对成功与失败。重复 ID 依服务端去重结果对账', async () => {
  const { stocks, stockBundles, requests } = mock()
  const a = { store_id: 'A1' },
    b = { store_id: 'A2' }
  for (const store_list of [[], [{ store_id: 'a/b' }], Array.from({ length: 201 }, () => b)]) {
    await assert.rejects(stocks.associateStores({ ...item, store_list }), RequestValidationError)
    await assert.rejects(
      stockBundles.disassociateStores({ ...multi, store_list }),
      RequestValidationError,
    )
  }
  assert.equal(requests.length, 0)
  const input = { ...item, store_list: [a, b, a] }
  const success = {
    total_count: 2,
    success_store_list: [a],
    failed_store_list: [{ ...b, code: 'NOT_FOUND', message: '门店不存在' }],
  }
  for (const change of [
    { total_count: 3 },
    { success_store_list: [b] },
    { success_store_list: [{ store_id: 'wrong' }] },
    { failed_store_list: [] },
  ])
    await assert.rejects(
      mock({ ...success, ...change }).stocks.associateStores(input),
      ResponseValidationError,
    )
  const result = await associateStockStores(mock(stock, success).client, input)
  assert.deepEqual(result, { done: success.success_store_list, failed: success.failed_store_list })
  await assert.rejects(
    associateStockStores(mock({ ...stock, store_scope: 'ALL' }).client, input),
    /关联门店/,
  )
})

test('批次预上传区分重复、已存在、失败和成功券码，无关或伪造清单拒收', async () => {
  const { stocks, requests } = mock()
  for (const code_list of [
    [],
    ['code+01'],
    ['A'.repeat(41)],
    Array.from({ length: 201 }, (_, i) => String(i)),
  ])
    await assert.rejects(stocks.uploadCouponCodes({ ...base, code_list }), RequestValidationError)
  assert.equal(requests.length, 0)
  const input = { ...base, code_list: ['A1', 'B_1', 'A1', 'C-1'] }
  const result = {
    total_count: 3,
    success_code_list: ['A1'],
    already_exist_code_list: ['B_1'],
    duplicate_code_list: ['A1'],
    failed_code_list: [{ coupon_code: 'C-1', code: 'INVALID', message: '不可用' }],
  }
  for (const change of [
    { success_code_list: ['B_1'] },
    { already_exist_code_list: ['foreign'] },
    { duplicate_code_list: ['C-1'] },
    { duplicate_code_list: ['A1', 'A1'] },
    { duplicate_code_list: ['unknown'] },
    { total_count: 4 },
  ])
    await assert.rejects(
      mock({ ...result, ...change }).stocks.uploadCouponCodes(input),
      ResponseValidationError,
    )
  const trial = mock(stock, result)
  assert.deepEqual(await stockCodes(trial.client, input, allow), result)
  assert(!JSON.stringify(trial.logs).includes('C-1'))
  await assert.rejects(
    stockCodes(
      mock({ ...stock, coupon_code_mode: 'WECHATPAY', coupon_code_count_info: undefined }).client,
      input,
      allow,
    ),
    /不可预上传/,
  )
  await assert.rejects(stockCodes(mock(stock).client, input, deny), /上传记录/)
  const other = Array.from({ length: 200 }, (_, i) => String(i))
  assert.equal(
    (
      await mock({ total_count: 200, success_code_list: other }).stocks.uploadCouponCodes({
        ...base,
        code_list: other,
      })
    ).total_count,
    200,
  )
})

test('新增单券批次和修改预算用原请求号占用提交权，断线不重放，回包校验原审批值', async () => {
  const trial = mock(stock)
  await assert.rejects(addSingleStock(trial.client, configOne, deny), /原批次申请/)
  assert.equal(trial.requests.length, 0)
  const result = await addSingleStock(trial.client, configOne, async (request) => {
    request.stock.stock_send_rule.max_count = 2
    return true
  })
  assert.equal(result.stock_send_rule.max_count, 1000)
  const lost = mock(stock, new ConnectionError('write', true))
  await assert.rejects(
    changeSingleBudget(lost.client, { ...base, ...limits }, allow),
    ConnectionError,
  )
  assert.equal(lost.requests.length, 2)
  assert.equal(lost.requests[1]!.method, 'POST')
  for (const value of [
    { ...stock, notify_config: { notify_appid: 'wxForeign' } },
    { ...stock, store_scope: 'ALL' },
    { ...stock, stock_send_rule: { ...stock.stock_send_rule, max_count_per_day: 1 } },
    {
      ...stock,
      single_usage_rule: {
        ...stock.single_usage_rule,
        normal_coupon: { threshold: 10000, discount_amount: 100 },
      },
    },
  ])
    await assert.rejects(mock(value).stocks.create(configOne), ResponseValidationError)
  await assert.rejects(
    mock(stock).stocks.update({ ...base, notify_config: { notify_appid: 'wxOther' } }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock(stock).stocks.deactivate({ ...base, deactivate_reason: '结束' }),
    ResponseValidationError,
  )
  await assert.rejects(
    mock(stock).stocks.updateBudget({ ...base, ...limits }),
    ResponseValidationError,
  )
  await assert.rejects(
    changeSingleBudget(mock(stock).client, { ...base, ...limits }, deny),
    /原预算/,
  )
  await assert.rejects(
    changeSingleBudget(mock({ ...stock, state: 'STOPPED' }).client, { ...base, ...limits }, allow),
    /批次状态/,
  )
  await assert.rejects(
    changeSingleBudget(
      mock(stock).client,
      { ...base, ...daily, current_max_count_per_day: 1 },
      allow,
    ),
    /预算已变化/,
  )
  await assert.rejects(
    changeSingleBudget(
      mock({ ...stock, sent_count_info: { total_count: 901, today_count: 0 } }).client,
      { ...base, ...limits },
      allow,
    ),
    /预算已变化/,
  )
})

test('批次组逐轮核对组号、次序、发放上限和阶梯力度，返回乱序可按轮次匹配', async () => {
  const [first, second, third] = bundle.stock_list
  assert(first && second && third)
  const revised = {
    ...third,
    progressive_bundle_usage_rule: {
      ...third.progressive_bundle_usage_rule,
      normal_coupon: { threshold: 10000, discount_amount: 1 },
    },
  }
  for (const stock_list of [
    [],
    [first],
    [first, second, second],
    [first, second, { ...third, stock_bundle_info: first.stock_bundle_info }],
    [first, second, { ...third, brand_id: 'other' }],
    [first, second, { ...third, sp_mchid: 'another' }],
    [
      first,
      second,
      { ...third, stock_bundle_info: { ...third.stock_bundle_info, stock_bundle_id: 'unknown' } },
    ],
    [first, second, { ...third, stock_send_rule: { ...third.stock_send_rule, max_count: 4000 } }],
    [
      first,
      second,
      {
        ...third,
        progressive_bundle_usage_rule: {
          coupon_available_period: third.progressive_bundle_usage_rule.coupon_available_period,
          exchange_coupon: { exchange_price: 0, threshold: 0 },
        },
      },
    ],
    [
      first,
      second,
      {
        ...third,
        progressive_bundle_usage_rule: {
          ...third.progressive_bundle_usage_rule,
          coupon_available_period: {
            ...third.progressive_bundle_usage_rule.coupon_available_period,
            available_days: 3,
          },
        },
      },
    ],
    [first, second, revised],
  ])
    await assert.rejects(
      mock({ ...bundle, stock_list }).stockBundles.create(configMany),
      ResponseValidationError,
    )
  const reordered = [third, first, second]
  const response = await addStockBundle(
    mock({ ...bundle, stock_list: reordered }).client,
    configMany,
    3,
    allow,
  )
  assert.equal(response.stock_list[0]!.stock_bundle_info.stock_bundle_index, 2)
  await assert.rejects(addStockBundle(mock().client, configMany, 2, allow), /轮次数/)
  await assert.rejects(addStockBundle(mock().client, configMany, 3, deny), /原批次组/)
})

test('批次组日预算只改首轮，缺少轮次、原值不符及额度不足阻止提交', async () => {
  const rows = bundle.stock_list
  const page = { total_count: 3, stock_list: rows }
  const budget = sample('stockBundles.updateBudget', 'daily').success as ProductStockBundle
  const approved = mock(page, budget)
  assert.deepEqual(
    await changeBundleBudget(approved.client, { ...group, ...daily }, 3, allow),
    budget,
  )
  assert.equal(approved.requests.length, 2)
  await assert.rejects(
    mock(bundle).stockBundles.updateBudget({ ...group, ...daily }),
    ResponseValidationError,
  )
  for (const stock_list of [
    rows.slice(0, 2),
    rows.map((row) => ({ ...row, state: 'STOPPED' })),
    rows.map((row) => ({
      ...row,
      stock_bundle_info: { ...row.stock_bundle_info, stock_bundle_index: 0 },
    })),
  ]) {
    const blocked = mock({ ...page, stock_list })
    await assert.rejects(
      changeBundleBudget(blocked.client, { ...group, ...daily }, 3, allow),
      /批次不全|各轮次/,
    )
    assert.equal(blocked.requests.length, 1)
  }
  await assert.rejects(
    changeBundleBudget(
      mock(page).client,
      { ...group, ...daily, current_max_count_per_day: 2 },
      3,
      allow,
    ),
    /日预算/,
  )
  await assert.rejects(
    changeBundleBudget(mock(page).client, { ...group, ...limits, current_max_count: 9 }, 3, allow),
    /总预算/,
  )
  await assert.rejects(
    changeBundleBudget(mock(page).client, { ...group, ...limits }, 3, deny),
    /原变更/,
  )
})

test('批次组有效时间按时刻与区间比较，忽略日期时区写法和同一组时段的排列顺序', async () => {
  for (const period of [
    {
      weekly_available_period: {
        day_list: ['FRIDAY', 'MONDAY'] as const,
        day_period_list: [
          { begin_time: 1, end_time: 3 },
          { begin_time: 4, end_time: 8 },
        ],
      },
    },
    {
      irregular_available_period_list: [
        { begin_time: '2027-01-01T00:00:00Z', end_time: '2027-01-02T00:00:00Z' },
        { begin_time: '2027-01-03T00:00:00Z', end_time: '2027-01-04T00:00:00Z' },
      ],
    },
  ]) {
    const data = structuredClone(bundle)
    for (const row of data.stock_list) {
      const p = row.progressive_bundle_usage_rule.coupon_available_period
      delete p.available_days
      Object.assign(p, structuredClone(period))
      if (row.stock_bundle_info.stock_bundle_index === 1) {
        p.available_end_time = new Date(p.available_end_time).toISOString()
        p.irregular_available_period_list?.reverse()
        p.weekly_available_period?.day_list.reverse()
        p.weekly_available_period?.day_period_list?.reverse()
      }
    }
    const result = await mock(data).stockBundles.update({ ...group, store_scope: 'SPECIFIC' })
    assert.deepEqual(result, data)
  }
})
