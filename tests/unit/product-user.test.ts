import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  ConnectionError,
  type ProductUserCoupon,
  type ProductUserBundle,
  type ProductUserGetParams,
  type ProductUserUseParams,
  type ProductUserReturnParams,
  type ProductUserDeactivateParams,
  type ProductUserSendParams,
  type ProductUserBundleSendParams,
  type ProductUserBundleDeactivateParams,
  type ProductUserListParams,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, run, verifyRequest } from '../helpers.js'
import {
  checkProductUsage,
  sendProduct,
  listProducts,
  useProduct,
  returnProduct,
  deactivateProduct,
} from '../../examples/product-users.js'

function sample(action: string, variant = 'default') {
  const row = routes.find(
    (r) => r.id === 'v3.partner.marketing.productCoupons.' + action && r.variant === variant,
  )
  assert(row?.success)
  return structuredClone({ ...row, success: row.success })
}

function mock(...responses: unknown[]) {
  const requests: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const client = new PartnerClient({
    ...config,
    maxRetries: 2,
    onRequest(details) {
      logs.push(details)
    },
    transport: {
      async send(request) {
        requests.push(request)
        verifyRequest(request)
        assert(responses.length, '多余请求')
        const response = responses.shift()
        if (response instanceof Error) throw response
        return reply(response)
      },
    },
  })
  return {
    client,
    requests,
    logs,
    users: client.marketing.partner.productCoupon.users,
    userBundles: client.marketing.partner.productCoupon.users.couponBundles,
  }
}
const yes = async () => true
const no = async () => false
const single = sample('users.get').success as ProductUserCoupon
const multi = sample('users.get', 'bundle').success as ProductUserCoupon
const key = sample('users.get').params as ProductUserGetParams
const send = sample('users.send').params as ProductUserSendParams
const sendBundle = sample('userBundles.send').params as ProductUserBundleSendParams
const use = sample('users.use').params as ProductUserUseParams
const used = sample('users.use').success as ProductUserCoupon
const returned = sample('users.return').success as ProductUserCoupon
const undo = sample('users.return').params as ProductUserReturnParams
const disable = sample('users.deactivate').params as ProductUserDeactivateParams
const disableBundle = sample('userBundles.deactivate').params as ProductUserBundleDeactivateParams
const group = sample('userBundles.deactivate').success as ProductUserBundle
const filter = sample('users.list').params as ProductUserListParams

test('每条用户券写入与查询都在签名前拒绝错误品牌、路径、用户和场景参数', async () => {
  const fixtures = routes.filter(
    (row) =>
      row.id.startsWith('v3.partner.marketing.productCoupons.user') && row.variant === 'default',
  )
  assert.equal(fixtures.length, 11)
  const { client, requests } = mock()
  for (const { id, params } of fixtures) {
    for (const extra of [
      { brand_id: '..' },
      { appid: '' },
      { openid: 'a/b' },
      { sp_mchid: '111' },
      { openid: 'user\n' },
      { sub_mchid: '1' },
    ]) {
      await assert.rejects(run(client, id, { ...params, ...extra }), RequestValidationError)
    }
  }
  assert.equal(requests.length, 0)
})

test('区分单券券码、预发与发券标签、券组号以及请求单号的长度边界', async () => {
  const { users, userBundles, requests } = mock({ token: 'A' }, { token: 'B' })
  for (const extra of [
    { coupon_code: 'bad+code' },
    { coupon_code: 'c'.repeat(41) },
    { attach: '茶'.repeat(151) },
    { stock_id: ' ' },
    { coupon_tag_info: { coupon_tag_list: ['OTHER'] } },
    { coupon_tag_info: { coupon_tag_list: ['MEMBER_ACTIVITY', 'MEMBER_ACTIVITY'] } },
    { send_request_no: 'a'.repeat(129) },
    { send_request_no: 'ab_90' },
    { send_request_no: 'member!' },
    { stock_bundle_id: 'a' },
  ])
    await assert.rejects(users.coupons.send({ ...send, ...extra } as never), RequestValidationError)
  await assert.rejects(
    users.preSendCoupon({ ...send, coupon_tag_info: {} } as never),
    RequestValidationError,
  )
  await assert.rejects(
    userBundles.send({ ...sendBundle, coupon_code: 'id' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    users.preSendCouponBundle({
      ...sendBundle,
      coupon_tag_info: undefined,
      send_request_no: 'a'.repeat(41),
    } as never),
    RequestValidationError,
  )
  await assert.rejects(
    users.coupons.deactivate({ ...disable, deactivate_reason: ' ' }),
    RequestValidationError,
  )
  await assert.rejects(
    userBundles.deactivate({ ...disableBundle, user_coupon_bundle_id: 'a/b' }),
    RequestValidationError,
  )
  await assert.rejects(
    userBundles.deactivate({ ...disableBundle, out_request_no: 'x'.repeat(41) }),
    RequestValidationError,
  )
  await assert.rejects(
    users.coupons.return({ ...undo, out_request_no: 'bad-.' }),
    RequestValidationError,
  )
  await assert.rejects(
    users.coupons.confirm({ ...key, out_request_no: '12345' }),
    RequestValidationError,
  )
  assert.equal(requests.length, 0)
  const bundle = sample('userBundles.preSend').params as ProductUserBundleSendParams
  await assert.rejects(
    users.preSendCouponBundle({ ...bundle, send_request_no: 'a'.repeat(41) }),
    RequestValidationError,
  )
  await users.preSendCouponBundle({ ...bundle, send_request_no: 'a'.repeat(40) })
  await users.preSendCoupon({
    ...send,
    coupon_code: 'c'.repeat(40),
    send_request_no: 'x'.repeat(128),
    attach: '茶'.repeat(150),
  })
  assert.equal(requests.length, 2)
})

test('核销订单和支付分服务单互斥，商户单号必须配套商户号，同单可同时提供两个标识', async () => {
  const { users, requests } = mock()
  const base = { ...key, out_request_no: use.out_request_no, use_time: use.use_time }
  for (const bad of [
    base,
    { ...use, associated_pay_score_order_info: { order_id: 'service' } },
    ...[
      {},
      { transaction_id: ' ' },
      { transaction_id: 'a/b' },
      { out_trade_no: 'T' },
      { mchid: '1001' },
      { transaction_id: 'T', out_trade_no: 'M' },
      { transaction_id: 'T', sub_mchid: '2' },
      { out_trade_no: 'M', mchid: '1', sub_mchid: '1' },
      { out_trade_no: 'M', mchid: 'x' },
    ].map((associated_order_info) => ({ ...base, associated_order_info })),
    ...[
      {},
      { order_id: '..' },
      { order_id: 'T', out_order_no: 'M' },
      { out_order_no: 'M+', mchid: '1' },
      { out_order_no: 'M'.repeat(33), mchid: '1' },
    ].map((associated_pay_score_order_info) => ({ ...base, associated_pay_score_order_info })),
    ...[
      { saved_amount: -1 },
      { saved_amount: 1.5 },
      { use_time: '2026-13-01' },
      { store_id: '..' },
      { use_product_no_list: ['X-2'] },
      { use_product_no_list: ['A', 'A'] },
      { use_product_no_list: ['2'.repeat(21)] },
      { use_product_no_list: Array.from({ length: 101 }, (_, i) => String(i)) },
    ].map((extra) => ({ ...use, ...extra })),
  ])
    await assert.rejects(users.coupons.use(bad as never), RequestValidationError)
  assert.equal(requests.length, 0)
})

test('核销可单独传商户单号，微信和支付分订单都支持服务商或直连，核对实际抵扣额与商品', async () => {
  const refs = [
    { associated_order_info: { out_trade_no: 'T001', mchid: '1001' } },
    { associated_order_info: { out_trade_no: 'T001', mchid: '1001', sub_mchid: '1002' } },
    { associated_pay_score_order_info: { out_order_no: 'T|01', mchid: '1001' } },
    { associated_pay_score_order_info: { out_order_no: 'T_01', mchid: '1001', sub_mchid: '1002' } },
  ]
  for (const order of refs) {
    const codes = ['cake01', 'cake02']
    const product_coupon = {
      ...used.product_coupon,
      scope: 'CATEGORY',
      available_product_no_list: codes,
    }
    const detail = {
      use_request_no: use.out_request_no,
      use_time: use.use_time,
      ...order,
      saved_amount: 0,
      use_product_no_list: [...codes].reverse(),
    }
    const result = { ...used, product_coupon, single_usage_detail: detail }
    const request = {
      ...key,
      out_request_no: use.out_request_no,
      use_time: use.use_time,
      ...order,
      saved_amount: 0,
      use_product_no_list: codes,
    }
    const { users } = mock(result, {
      ...result,
      single_usage_detail: { ...detail, use_product_no_list: ['cake01', 'cake03'] },
    })
    assert.deepEqual(await users.coupons.use(request), result)
    await assert.rejects(users.coupons.use(request), ResponseValidationError)
  }
})

test('签名正确的查券仍须核实品牌、用户、批次、券码、券组和优惠模式', async () => {
  const bad = [
    { appid: 'wxOther' },
    { openid: 'other' },
    { sp_mchid: '999' },
    { sub_mchid: '123' },
    { sub_appid: 'wxOther' },
    { brand_id: '123' },
    { stock: { ...single.stock, brand_id: 'x' } },
    { stock: { ...single.stock, product_coupon_id: 'x' } },
    { stock: { ...single.stock, stock_id: 'other' } },
    { stock: { ...single.stock, sp_mchid: '123' } },
    { product_coupon: { ...single.product_coupon, brand_id: 'x' } },
    { product_coupon: { ...single.product_coupon, mchid: '9' } },
    { product_coupon: { ...single.product_coupon, scope: 'CATEGORY', type: 'DISCOUNT' } },
    { coupon_code: 'a' },
    { coupon_code: '../' },
    { coupon_state: 'USED' },
    { coupon_state: 'DEACTIVATED' },
    { deactivate_reason: 'unexpected' },
    { coupon_state: 'CONFIRMING' },
    { confirm_time: undefined },
    { valid_end_time: '2020-01-01T00:00:00Z' },
    { single_usage_detail: undefined },
    { progressive_bundle_usage_detail: {} },
    { user_product_coupon_bundle_info: multi.user_product_coupon_bundle_info },
  ]
  const success = { ...single, extra_business_info: true }
  const { users } = mock(...bad.map((patch) => ({ ...single, ...patch })), success)
  for (const v of bad)
    await assert.rejects(users.coupons.get(key), ResponseValidationError, JSON.stringify(v))
  assert.deepEqual(await users.coupons.get(key), success)
  const info = multi.user_product_coupon_bundle_info!
  const wrong = [
    { single_usage_detail: {} },
    { progressive_bundle_usage_detail: undefined },
    { user_product_coupon_bundle_info: undefined },
    ...[{ total_count: 4 }, { user_coupon_bundle_index: 1 }, { used_count: 400 }].map((fields) => ({
      user_product_coupon_bundle_info: { ...info, ...fields },
    })),
  ]
  const client = mock(...wrong.map((patch) => ({ ...multi, ...patch })))
  for (const v of wrong)
    await assert.rejects(
      client.users.coupons.get(sample('users.get', 'bundle').params as ProductUserGetParams),
      ResponseValidationError,
      JSON.stringify(v),
    )
})

test('发券、确认、退券与失效的响应分别核对原单号、预发券凭据与使用记录', async () => {
  const issued = sample('users.send').success
  const { users } = mock(
    { ...issued, send_request_no: 'WRONG01' },
    { ...issued, send_channel: 'RECEIVE_COMPONENT' },
    { ...issued, attach: 'other' },
    { ...issued, stock: { ...single.stock, coupon_code_mode: 'API_ASSIGN' } },
    { token: 't t' },
    single,
    returned,
    sample('users.deactivate').success,
  )
  for (let i = 0; i < 4; i++)
    await assert.rejects(users.coupons.send(send), ResponseValidationError)
  await assert.rejects(users.preSendCoupon(send), ResponseValidationError)
  const changed = { out_request_no: 'another_123' }
  await assert.rejects(users.coupons.confirm({ ...key, ...changed }), ResponseValidationError)
  await assert.rejects(users.coupons.return({ ...undo, ...changed }), ResponseValidationError)
  await assert.rejects(
    users.coupons.deactivate({ ...disable, deactivate_reason: '改动' }),
    ResponseValidationError,
  )
})

test('核销签名回包检查关联订单、原请求、金额、时间及退券前后可保留的历史', async () => {
  const detail = used.single_usage_detail!
  const wrong = [
    { use_request_no: 'different' },
    { use_time: '2026-12-28T04:00:00+08:00' },
    { use_time: '2025-01-01T04:00:00+08:00' },
    { associated_order_info: undefined },
    { associated_order_info: { out_trade_no: 'X' } },
    { associated_order_info: { ...detail.associated_order_info, order_id: 'score' } },
    { associated_pay_score_order_info: { order_id: 'score' } },
    {
      associated_order_info: undefined,
      associated_pay_score_order_info: { order_id: 'score', transaction_id: 'trade' },
    },
    { associated_order_info: undefined, associated_pay_score_order_info: { order_id: 'score' } },
    {
      associated_order_info: {
        ...detail.associated_order_info,
        sub_mchid: '1001',
        transaction_id: 'mismatch',
      },
    },
    { saved_amount: 1 },
    { use_product_no_list: ['A', 'A'] },
    { use_time: undefined },
    { return_request_no: 'return1' },
  ]
  const { users } = mock(
    ...wrong.map((patch) => ({ ...used, single_usage_detail: { ...detail, ...patch } })),
    { ...single, single_usage_detail: detail },
    { ...single, single_usage_detail: { associated_order_info: detail.associated_order_info } },
    {
      ...returned,
      single_usage_detail: {
        ...returned.single_usage_detail,
        return_time: '2026-12-28T02:15:00+08:00',
      },
    },
    {
      ...returned,
      single_usage_detail: {
        return_request_no: undo.out_request_no,
        return_time: '2026-12-28T04:00:00+08:00',
      },
    },
  )
  for (const patch of wrong)
    await assert.rejects(users.coupons.use(use), ResponseValidationError, JSON.stringify(patch))
  await assert.rejects(users.coupons.get(key), ResponseValidationError)
  await assert.rejects(users.coupons.get(key), ResponseValidationError)
  await assert.rejects(users.coupons.return(undo), ResponseValidationError)
  assert.equal((await users.coupons.return(undo)).coupon_state, 'EFFECTIVE')
})

test('查询仅首页依赖总数，游标不重复编码，跨页保持原筛选并拒绝空转', async () => {
  await assert.rejects(
    mock({ total_count: 1 }).users.coupons.list({ ...filter, page_token: 'later' }),
    ResponseValidationError,
  )
  const first = sample('users.list').success
  const next = sample('users.list', 'cursor').success
  const { client, users, requests, logs } = mock(
    first,
    next,
    { total_count: 1, next_page_token: 'one' },
    { next_page_token: 'two' },
    { next_page_token: 'one' },
  )
  for (const patch of [
    { page_size: 0 },
    { page_size: 51 },
    { page_token: '\r' },
    { page_token: 's'.repeat(101) },
    { coupon_state: 'SENDING' },
  ])
    await assert.rejects(
      users.coupons.list({ ...filter, ...patch } as never),
      RequestValidationError,
    )
  assert.equal(requests.length, 0)
  async function readAll() {
    const rows: ProductUserCoupon[] = []
    for await (const coupon of listProducts(client, filter)) rows.push(coupon)
    return rows
  }
  const rows = await readAll()
  assert.equal(rows.length, 3)
  assert.equal(
    new URL('https://example.org' + requests[1]!.target).searchParams.get('page_token'),
    first.next_page_token,
  )
  await assert.rejects(readAll(), /分页凭据/)
  for (const value of [filter.openid, filter.brand_id, String(first.next_page_token)])
    assert(!JSON.stringify(logs).includes(value))
})

test('列表逐行检查状态、券组、分页大小及重复券', async () => {
  const list = { total_count: 1, user_coupon_list: [single] }
  const bad = [
    {},
    { ...list, total_count: 0 },
    { ...list, total_count: 2, user_coupon_list: [single, single] },
    { ...list, user_coupon_list: [multi, single], total_count: 2 },
  ]
  const { users } = mock(...bad, list, list, list, list, { next_page_token: 'old' })
  for (const item of bad)
    await assert.rejects(
      users.coupons.list({ ...filter, page_size: 1 }),
      ResponseValidationError,
      JSON.stringify(item),
    )
  await assert.rejects(
    users.coupons.list({ ...filter, coupon_state: 'EXPIRED' }),
    ResponseValidationError,
  )
  await assert.rejects(
    users.coupons.list({ ...filter, user_coupon_bundle_id: '10' }),
    ResponseValidationError,
  )
  await assert.rejects(
    users.coupons.list({ ...filter, product_coupon_id: '101' }),
    ResponseValidationError,
  )
  await assert.rejects(users.coupons.list({ ...filter, stock_id: '101' }), ResponseValidationError)
  await assert.rejects(
    users.coupons.list({ ...filter, page_token: 'old' }),
    ResponseValidationError,
  )
})

test('多次优惠首发只有一张，整组失效按用户券组和批次组核对次序', async () => {
  const items = group.user_product_coupon_list
  const { userBundles } = mock(
    group,
    { ...group, user_product_coupon_list: [] },
    { ...group, user_coupon_bundle_id: 'invalid' },
    { ...group, user_product_coupon_list: [...items].reverse() },
    group,
    group,
  )
  await assert.rejects(userBundles.send(sendBundle), ResponseValidationError)
  for (let i = 0; i < 3; i++)
    await assert.rejects(userBundles.deactivate(disableBundle), ResponseValidationError)
  await assert.rejects(
    userBundles.deactivate({ ...disableBundle, stock_bundle_id: 'other' }),
    ResponseValidationError,
  )
  await assert.rejects(
    userBundles.deactivate({ ...disableBundle, user_coupon_bundle_id: 'other' }),
    ResponseValidationError,
  )
})

test('示例按已授权的批次状态和券码模式保留发券单，断线不重放，观察数据不含身份和券码', async () => {
  const issued = sample('users.send', 'assigned')
  const source = { usage_mode: 'SINGLE', state: 'SENDING', coupon_code_mode: 'API_ASSIGN' } as const
  const grouped = {
    usage_mode: 'PROGRESSIVE_BUNDLE',
    state: 'SENDING',
    coupon_code_mode: 'UPLOAD',
  } as const
  const request = issued.params as ProductUserSendParams
  const { client, requests, logs } = mock(
    issued.success,
    sample('userBundles.send').success,
    new ConnectionError('send', true),
  )
  await assert.rejects(sendProduct(client, send, source, yes), /分配方式/)
  await assert.rejects(
    sendProduct(client, request, { ...source, state: 'STOPPED' }, yes),
    /批次状态/,
  )
  await assert.rejects(sendProduct(client, sendBundle, source, yes), /批次状态/)
  await assert.rejects(sendProduct(client, sendBundle, grouped, no), /权限/)
  assert.equal(requests.length, 0)
  await sendProduct(client, request, source, async (saved) => {
    saved.openid = 'untrusted'
    return true
  })
  assert.deepEqual(JSON.parse(requests[0]!.body!.toString()), issued.body)
  await sendProduct(client, sendBundle, grouped, yes)
  await assert.rejects(sendProduct(client, request, source, yes), ConnectionError)
  assert.equal(requests.length, 3)
  for (const value of [request.appid, request.openid, request.coupon_code!, request.attach!])
    assert(!JSON.stringify(logs).includes(value))
})

test('示例核销、退券和作废都要求原单与本地提交权，拒绝旧核销任务', async () => {
  const { client, requests } = mock(
    used,
    single,
    single,
    used,
    used,
    used,
    used,
    returned,
    sample('users.deactivate').success,
    group,
  )
  await assert.rejects(useProduct(client, use, yes), /不可核销/)
  await assert.rejects(useProduct(client, use, no), /不可核销/)
  assert.deepEqual(await useProduct(client, use, yes), used)
  await assert.rejects(returnProduct(client, undo, 'old', yes), /原核销/)
  await assert.rejects(returnProduct(client, undo, use.out_request_no, no), /原核销/)
  assert.deepEqual(await returnProduct(client, undo, use.out_request_no, yes), returned)
  await assert.rejects(deactivateProduct(client, disable, no), /授权/)
  await deactivateProduct(client, disable, yes)
  await deactivateProduct(client, disableBundle, yes)
  assert.equal(requests.filter((r) => r.method === 'POST').length, 4)
})

test('失效多次优惠时按组内真实状态处理已核销、已删除和已过期的历史券', async () => {
  const later = group.user_product_coupon_list[1]!
  const previous = sample('users.use', 'bundle').success
  const response = (first: unknown) => ({ ...group, user_product_coupon_list: [first, later] })
  const { userBundles } = mock(
    response(previous),
    response({ ...multi, coupon_state: 'DELETED' }),
    response({ ...multi, coupon_state: 'EXPIRED' }),
    response(multi),
  )
  for (const status of ['USED', 'DELETED', 'EXPIRED']) {
    const result = await userBundles.deactivate(disableBundle)
    assert.deepEqual(
      result.user_product_coupon_list.map((x) => x.coupon_state),
      [status, 'DEACTIVATED'],
    )
  }
  await assert.rejects(userBundles.deactivate(disableBundle), ResponseValidationError)
})

test('读回原券核对核销或退券流水，未决写请求不因补查重发', async () => {
  const { client, requests } = mock(used, returned, returned, used, used, returned)
  assert.deepEqual(await checkProductUsage(client, use), used)
  assert.deepEqual(await checkProductUsage(client, undo), returned)
  assert.equal(await checkProductUsage(client, use), undefined)
  assert.equal(await checkProductUsage(client, undo), undefined)
  assert.equal(await checkProductUsage(client, { ...use, out_request_no: 'another_01' }), undefined)
  assert.equal(
    await checkProductUsage(client, { ...undo, out_request_no: 'another_02' }),
    undefined,
  )
  assert(requests.every((request) => request.method === 'GET'))
})
