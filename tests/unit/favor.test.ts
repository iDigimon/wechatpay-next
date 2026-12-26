import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  ConfigurationError,
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type FavorStockCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, verifyRequest, routes } from '../helpers.js'
import {
  changeFavorStock,
  configureFavorCallback,
  createFavorStock,
  findGrantedCoupon,
  grantFavorCoupon,
  reviewFavorStock,
} from '../../examples/favor.js'

const scope = { stock_id: '9865000', stock_creator_mchid: config.mchId }
const callback = { notify_url: 'https://shop.example/favor/used' }
const grant = { ...scope, openid: 'oMbUpng3_Dyh-K1', out_request_no: '1900000001202612260108' }
const coupon_id = '9762024'
function sample(key: string) {
  return routes.find((row) => row.id === 'v3.marketing.favor.' + key && row.variant === 'default')!
}
const request = sample('stocks.create').params as FavorStockCreateParams
const stock = sample('stocks.get').success!
const coupon = sample('coupons.get').success!
const stockPage = sample('stocks.list').success!
const couponPage = sample('coupons.list').success!
const page = { offset: 0, limit: 5 }
const byCreator = {
  ...page,
  openid: grant.openid,
  creator_mchid: config.mchId,
  stock_id: scope.stock_id,
}
const byAvailable = { openid: grant.openid, available_mchid: config.mchId }
const query = { ...page, stock_creator_mchid: config.mchId }
const recipient = { openid: grant.openid, coupon_id }
const yes = async () => true
const no = async () => false
function mock(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const transport = {
    async send(r: TransportRequest) {
      calls.push(r)
      verifyRequest(r)
      const data = responses.shift()
      if (data instanceof Error) throw data
      return data instanceof Response ? data : reply(data)
    },
  }
  const merchant = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, transport })
  return { calls, merchant, partner, transport, api: merchant.marketing.favor }
}

test('只有创建方身份由建券配置注入，授权跨商户发券仍使用发放方的 AppID 与签名', async () => {
  const { transport, calls, merchant, partner } = mock({ coupon_id }, { coupon_id })
  const other = { ...grant, stock_creator_mchid: '1900000109' }
  for (const client of [merchant, partner]) {
    const { send } = client.marketing.favor.users.coupons
    assert.equal((await send(other)).coupon_id, coupon_id)
    const call = calls.at(-1)!
    assert.deepEqual(JSON.parse(call.body!.toString()), {
      stock_id: scope.stock_id,
      stock_creator_mchid: '1900000109',
      out_request_no: grant.out_request_no,
      appid: config.appId,
    })
    await assert.rejects(send({ ...other, appid: 'other' } as never), RequestValidationError)
  }
  const platform = new PartnerClient({ ...config, transport, partnerType: 'platform' })
  await assert.rejects(platform.marketing.favor.users.coupons.send(other), PermissionError)
  const { appId: _, ...signer } = config
  const withoutApp = new PartnerClient({ ...signer, transport })
  await assert.rejects(withoutApp.marketing.favor.users.coupons.get(recipient), ConfigurationError)
  const oversize = new WeChatPay({ ...config, transport, mchId: '1'.repeat(21) })
  await assert.rejects(oversize.marketing.favor.couponStocks(request), ConfigurationError)
  await assert.rejects(oversize.marketing.favor.callbacks.get({}), ConfigurationError)
  assert.equal(calls.length, 2)
})

test('建券核对有效期、总预算乘积、每日预算、每人限领、名称、凭据和暂未开放字段', async () => {
  const { calls, api } = mock(sample('stocks.create').success)
  const stock = request.stock_use_rule
  const usage = request.coupon_use_rule
  const bad = [
    { stock_name: '春季满减抵用券活动月' },
    { stock_name: '券_一' },
    { stock_type: 'DISCOUNT_CUT' },
    { out_request_no: 'id/1' },
    { out_request_no: 'X'.repeat(129) },
    { belong_merchant: '123' },
    { available_end_time: request.available_begin_time },
    { available_end_time: '2027-04-01T00:00:01+08:00' },
    { available_begin_time: '2027-02-29T12:30:00Z' },
    { ext_info: '{}' },
    ...[
      { max_coupons: 4 },
      { max_coupons: 10_000_001 },
      { max_amount: 49999 },
      { max_amount: 50000.1 },
      { max_coupons_per_user: 61 },
      { max_coupons: 5, max_amount: 2500, max_coupons_per_user: 6 },
      { max_amount_by_day: 50001 },
      { max_amount_by_day: 0 },
      { natural_person_limit: 1 },
    ].map((change) => ({ stock_use_rule: { ...stock, ...change } })),
    ...[
      { fixed_normal_coupon: undefined },
      { goods_tag: ['tag-1'] },
      { goods_tag: Array(51).fill('X') },
      { available_merchants: [] },
      { available_merchants: Array(51).fill('123') },
      { available_merchants: ['1'.repeat(21)] },
      { available_items: Array(51).fill('SKU') },
      { available_items: [''] },
      { trade_type: ['JSAPI'] },
      { unavailable_items: ['sku'] },
      { coupon_available_time: {} },
      { limit_card: { name: '银行卡', bin: ['1234'] } },
      { limit_card: { name: '银行卡', bin: Array(11).fill('123456') } },
    ].map((change) => ({ coupon_use_rule: { ...usage, ...change } })),
  ]
  for (const patch of bad)
    await assert.rejects(
      api.couponStocks({ ...request, ...patch } as never),
      RequestValidationError,
    )
  assert.equal(calls.length, 0)
  const result = await api.couponStocks({
    ...request,
    stock_name: '春季促销满减活动券',
    available_end_time: '2027-04-01T00:00:00+08:00',
    coupon_use_rule: {
      ...usage,
      available_items: ['SKU-001'],
      limit_card: { name: '银行卡', bin: ['123456', '123456789'] },
    },
  })
  assert.equal(result.stock_id, scope.stock_id)
})

test('详情页使用营销图片地址，跳转小程序时应用标识和路径必须成对提供', async () => {
  const { api, calls } = mock(sample('stocks.create').success)
  const common = { description: '满二十减五' }
  for (const patch of [
    { jump_target: 'MINI_PROGRAM', mini_program_appid: 'wx123' },
    {
      jump_target: 'MINI_PROGRAM',
      mini_program_appid: 'bad value',
      mini_program_path: 'pages/home',
    },
    { jump_target: 'PAYMENT_CODE', mini_program_path: 'pages/home' },
    { merchant_name: '名'.repeat(13) },
    { background_color: 'red' },
    { merchant_logo: 'media_id' },
    { coupon_image: 'http://example.org/img' },
    { merchant_logo: 'https://u:p@example.org/logo' },
  ])
    await assert.rejects(
      api.couponStocks({ ...request, pattern_info: { ...common, ...patch } } as never),
      RequestValidationError,
    )
  assert.equal(calls.length, 0)
  await api.couponStocks({
    ...request,
    pattern_info: {
      ...common,
      merchant_logo: 'https://qpic.cn/logo',
      coupon_image: 'https://qpic.cn/coupon',
      merchant_name: 'A'.repeat(36),
      jump_target: 'DEFAULT_PAGE',
    },
  })
})

test('限制不同批次查询的分页上限和时间区间，拒绝无效标识及擅自改变查询范围', async () => {
  const { api, calls } = mock(
    { ...scope, offset: 1000, limit: 50, total_count: 0 },
    { ...scope, offset: 500, limit: 100, total_count: 0 },
  )
  for (const changes of [
    { limit: 11 },
    { offset: -1 },
    { limit: 0 },
    { limit: 1.5 },
    { stock_creator_mchid: '1'.repeat(21) },
    { create_start_time: '2026-12-01T00:00:00Z', create_end_time: '2026-12-01T01:00:00+08:00' },
  ])
    await assert.rejects(api.stocks.list({ ...query, ...changes }), RequestValidationError)
  for (const patch of [{ offset: 1001 }, { limit: 51 }])
    await assert.rejects(
      api.stocks.merchants({ ...scope, ...page, ...patch }),
      RequestValidationError,
    )
  for (const patch of [{ offset: 501 }, { limit: 101 }])
    await assert.rejects(api.stocks.items({ ...scope, ...page, ...patch }), RequestValidationError)
  for (const value of ['.', '..', '123/abc', '123\\def', 'a b', 'a\n', '']) {
    await assert.rejects(api.stocks.get({ ...scope, stock_id: value }), RequestValidationError)
    await assert.rejects(
      api.users.coupons.send({ ...grant, openid: value }),
      RequestValidationError,
    )
    await assert.rejects(
      api.users.coupons.get({ ...recipient, coupon_id: value }),
      RequestValidationError,
    )
  }
  for (const patch of [
    { creator_mchid: config.mchId },
    { status: 'USED' },
    { limit: 5 },
    { offset: 0 },
    { stock_id: scope.stock_id },
    { available_mchid: undefined },
  ])
    await assert.rejects(
      api.users.coupons.list({ ...byAvailable, ...patch } as never),
      RequestValidationError,
    )
  for (const patch of [{ coupon_value: 10 }, { coupon_minimum: 1 }, { out_request_no: 'INVALID?' }])
    await assert.rejects(api.users.coupons.send({ ...grant, ...patch }), RequestValidationError)
  assert.equal(calls.length, 0)
  await api.stocks.merchants({ ...scope, offset: 1000, limit: 50 })
  await api.stocks.items({ ...scope, offset: 500, limit: 100 })
})

test('批次与适用范围按原单、创建方及分页核对，列表逐行验证金额、日期和状态', async () => {
  const altered = [
    { stock_id: 'other' },
    { stock_id: '../bad' },
    { stock_creator_mchid: '456' },
    { sub_mchid: '123' },
    { available_end_time: request.available_begin_time },
    { distributed_coupons: 101 },
    {
      stock_use_rule: {
        ...request.stock_use_rule,
        fixed_discount_coupon: { discount_percent: 101, discount_amount_max: 500 },
      },
    },
  ]
  for (const patch of altered) {
    const { api } = mock({ ...stock, ...patch })
    await assert.rejects(api.stocks.get(scope), ResponseValidationError)
  }
  for (const patch of [
    { total_count: 0 },
    { limit: 7 },
    { offset: 1 },
    { data: [{ ...stock, status: 'paused' }] },
    { data: [{ ...stock, stock_creator_mchid: '123' }] },
    { data: [{ ...stock, create_time: '2026-12-23T00:00:00Z' }] },
  ]) {
    const { api } = mock({ ...stockPage, ...patch })
    await assert.rejects(
      api.stocks.list({ ...query, status: 'running', create_start_time: '2026-12-24T00:00:00Z' }),
      ResponseValidationError,
    )
  }
  const details = { ...page, total_count: 1, stock_id: scope.stock_id }
  const { api } = mock(
    { ...details, data: ['1'.repeat(21)] },
    { ...details, data: ['x'.repeat(129)] },
    { ...details, data: ['123'], stock_id: 'other' },
    { ...sample('stocks.start').success, stock_id: 'other' },
  )
  await assert.rejects(api.stocks.merchants({ ...page, ...scope }), ResponseValidationError)
  await assert.rejects(api.stocks.items({ ...page, ...scope }), ResponseValidationError)
  await assert.rejects(api.stocks.items({ ...page, ...scope }), ResponseValidationError)
  await assert.rejects(api.stocks.start(scope), ResponseValidationError)
})

test('按可用商户只返回可用券，按创建方 USED 可同时返回 SENDED，详情验证券号及消费金字段', async () => {
  const used = { ...coupon, status: 'USED' }
  const expired = { ...coupon, status: 'EXPIRED' }
  const { api } = mock(
    { ...couponPage, data: [used] },
    couponPage,
    { ...couponPage, data: [expired] },
    { ...couponPage, data: [used] },
    couponPage,
    { ...couponPage, data: [{ ...coupon, stock_id: 'other' }] },
    { ...couponPage, data: [{ ...coupon, stock_creator_mchid: '234' }] },
    { ...couponPage, data: [used] },
  )
  await assert.rejects(api.users.coupons.list(byAvailable), ResponseValidationError)
  assert.deepEqual(await api.users.coupons.list({ ...byCreator, status: 'USED' }), couponPage)
  await assert.rejects(api.users.coupons.list(byCreator), ResponseValidationError)
  await assert.rejects(
    api.users.coupons.list({ ...byCreator, status: 'SENDED' }),
    ResponseValidationError,
  )
  await assert.rejects(
    api.users.coupons.list({ ...byCreator, business_type: 'MULTIUSE' }),
    ResponseValidationError,
  )
  for (let n = 0; n < 2; n++)
    await assert.rejects(api.users.coupons.list(byCreator), ResponseValidationError)
  assert.equal(
    (await api.users.coupons.list({ ...byCreator, status: 'USED' })).data?.[0]?.status,
    'USED',
  )
  for (const patch of [
    { coupon_id: 'other' },
    { openid: 'someone' },
    { appid: 'other' },
    { available_balance: 100 },
    { available_end_time: request.available_begin_time },
    { discount_msg: { discount_percent: 200, discount_amount_max: 1 } },
  ]) {
    await assert.rejects(
      mock({ ...coupon, ...patch }).api.users.coupons.get(recipient),
      ResponseValidationError,
    )
  }
  assert.equal(
    (await mock({ ...expired, extra: 'keep' }).api.users.coupons.get(recipient)).extra,
    'keep',
  )
})

test('核销地址支持指定或清除 AppID，拒绝错误地址、开关、回包归属和覆盖其他配置', async () => {
  const current = { ...callback, mchid: config.mchId }
  const updated = { ...callback, update_time: '2026-12-26T11:00:00Z' }
  const { partner, calls } = mock(
    { ...updated, appid: 'wx123' },
    { ...current, appid: 'wx123' },
    updated,
    current,
  )
  const { callbacks } = partner.marketing.favor
  for (const params of [
    { ...callback, appid: 'bad app' },
    { ...callback, mchid: '123' },
    { ...callback, switch: false },
    { notify_url: 'https://example.org/path?token=x' },
    { notify_url: 'http://example.org' },
  ])
    await assert.rejects(callbacks.set(params as never), RequestValidationError)
  assert.equal(calls.length, 0)
  assert.equal((await configureFavorCallback(partner, callback.notify_url, 'wx123')).appid, 'wx123')
  assert.equal((await configureFavorCallback(partner, callback.notify_url, '')).appid, undefined)
  const { api } = mock(
    { ...current, mchid: '123' },
    { ...current, appid: 'bad app' },
    { ...updated, notify_url: 'https://other.example/cb' },
    updated,
    { ...updated, appid: 'wx123' },
  )
  await assert.rejects(api.callbacks.get({}), ResponseValidationError)
  await assert.rejects(api.callbacks.get({}), ResponseValidationError)
  await assert.rejects(api.callbacks.set(callback), ResponseValidationError)
  await assert.rejects(api.callbacks.set({ ...callback, appid: 'wx123' }), ResponseValidationError)
  await assert.rejects(api.callbacks.set({ ...callback, appid: '' }), ResponseValidationError)
})

test('示例在锁单后建券，核对当前状态与授权后变更，单品券复核商户和商品', async () => {
  const first = Date.parse(request.available_begin_time)
  const { merchant, calls } = mock(
    sample('stocks.create').success,
    { ...stock, singleitem: true },
    { stock_id: scope.stock_id, offset: 0, limit: 50, data: [config.mchId], total_count: 1 },
    { stock_id: scope.stock_id, offset: 0, limit: 100, data: ['TEST'], total_count: 1 },
  )
  await assert.rejects(createFavorStock(merchant, request, yes, first + 1), RangeError)
  await assert.rejects(createFavorStock(merchant, request, yes, first - 366 * 86400000), RangeError)
  await assert.rejects(createFavorStock(merchant, request, no, first), /已有建券记录/)
  assert.equal(calls.length, 0)
  assert.equal((await createFavorStock(merchant, request, yes, first)).stock_id, scope.stock_id)
  const review = await reviewFavorStock(merchant, scope)
  assert.equal(review.items?.data?.[0], 'TEST')
  assert.equal(review.merchants.data?.[0], config.mchId)
  const transitions = [
    ['start', 'unactivated', 'running'],
    ['pause', 'running', 'paused'],
    ['restart', 'paused', 'running'],
  ] as const
  for (const [action, from, to] of transitions) {
    const actual = mock({ ...stock, status: from }, sample('stocks.' + action).success, {
      ...stock,
      status: to,
    })
    assert.equal((await changeFavorStock(actual.partner, scope, action, yes)).status, to)
    assert.deepEqual(
      actual.calls.map((r) => r.method),
      ['GET', 'POST', 'GET'],
    )
  }
  const { partner, calls: reads } = mock(stock, stock)
  await assert.rejects(changeFavorStock(partner, scope, 'start', yes), /当前状态/)
  await assert.rejects(changeFavorStock(partner, scope, 'pause', no), /未获授权/)
  assert.equal(reads.length, 2)
})

test('发券结果未知时按原领取记录补查券号与详情，未匹配、重复、拒绝或补查失败均不再次发送', async () => {
  const success = mock({ coupon_id })
  await assert.rejects(grantFavorCoupon(success.merchant, grant, no), /已发起领券/)
  assert.deepEqual(await grantFavorCoupon(success.merchant, grant, yes), { coupon_id })
  assert.equal(success.calls.length, 1)
  const page = { total_count: 1, data: [coupon] }
  for (const failure of [
    new Error('disconnect'),
    reply({ code: 'SYSTEM_ERROR' }, 500),
    new Response('{}'),
  ]) {
    const { partner, calls } = mock(failure, page, coupon)
    assert.deepEqual(await grantFavorCoupon(partner, grant, yes), { coupon_id })
    assert.deepEqual(
      calls.map((r) => r.method),
      ['POST', 'GET', 'GET'],
    )
    assert(calls[1]!.target.includes('stock_id=' + grant.stock_id))
    assert(calls[2]!.target.includes('/coupons/' + coupon_id + '?'))
  }
  for (const responses of [
    [new Error('connection failed')],
    [{ total_count: 0 }],
    [{ total_count: 2, data: [coupon, { ...coupon, coupon_id: 'other' }] }],
    [page, { ...coupon, out_request_no: 'other' }],
    [page, { ...coupon, stock_id: 'other' }],
  ]) {
    const { partner, calls } = mock(new Error('unknown'), ...responses)
    await assert.rejects(grantFavorCoupon(partner, grant, yes), ConnectionError)
    assert.equal(calls.filter((r) => r.method === 'POST').length, 1)
  }
  const denied = mock(reply({ code: 'REQUEST_BLOCKED' }, 403))
  await assert.rejects(grantFavorCoupon(denied.partner, grant, yes), APIError)
  assert.equal(denied.calls.length, 1)
  const incomplete = { total_count: 100, data: [coupon] }
  const { merchant, calls } = mock(incomplete, incomplete, incomplete)
  assert.equal(await findGrantedCoupon(merchant, grant), undefined)
  assert.equal(calls.length, 3)
})
