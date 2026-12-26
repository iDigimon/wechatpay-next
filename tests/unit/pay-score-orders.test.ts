import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  ConnectionError,
  ConfigurationError,
  type PayScoreOrderCreateParams,
  type PayScoreOrderDetail,
  type PayScoreOrderCompleteParams,
  type PayScoreOrderModifyParams,
  type PartnerPayScoreOrderCreateParams,
  type TransportRequest,
  type RequestDetails,
} from '../../src/index.js'
import { config, routes, reply, run, verifyRequest } from '../helpers.js'
import {
  createScoreOrder,
  createPartnerScoreOrder,
  completeScoreOrder,
  cancelPartnerScore,
  checkPartnerOrder,
  adjustPendingScore,
  scoreTransaction,
} from '../../examples/pay-score-orders.js'

function fixture(operation: string, variant = 'default', partner = false) {
  const id = 'v3.' + (partner ? 'partner.' : '') + 'payScore.orders.' + operation
  const row = routes.find((r) => r.id === id && r.variant === variant)
  assert(row, id)
  return structuredClone(row)
}
function mock(...responses: unknown[]) {
  const requests: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const options = {
    ...config,
    onRequest(event: RequestDetails) {
      logs.push(event)
    },
    transport: {
      async send(req: TransportRequest) {
        requests.push(req)
        verifyRequest(req)
        assert(responses.length, '多余调用')
        const value = responses.shift()
        if (value instanceof Error) throw value
        return reply(value, value === null ? 204 : 200)
      },
    },
  }
  return { direct: new WeChatPay(options), partner: new PartnerClient(options), requests, logs }
}

const input = fixture('create').params as PayScoreOrderCreateParams
const partnerInput = fixture('create', 'default', true).params as PartnerPayScoreOrderCreateParams
const key = { service_id: input.service_id, out_order_no: input.out_order_no }
const sub = {
  service_id: partnerInput.service_id,
  sub_mchid: partnerInput.sub_mchid,
  out_order_no: partnerInput.out_order_no,
}
const charged = fixture('get').success as PayScoreOrderDetail
const waiting = fixture('get', 'query-id').success as PayScoreOrderDetail
const pending = { ...fixture('modify').success!, notify_url: input.notify_url }
const bill = fixture('complete').params as PayScoreOrderCompleteParams
const changed = fixture('modify', 'free').params as PayScoreOrderModifyParams
const external = { type: 'Order_Paid' as const, detail: { paid_time: '20241225' } }
const rejected = RequestValidationError

for (const partner of [false, true]) {
  const role = partner ? '服务商' : '直连'
  test(role + '支付分六个接口在签名前拒绝错应用、错身份、服务 ID 或单号', async () => {
    const context = mock()
    const client = partner ? context.partner : context.direct
    for (const operation of ['create', 'get', 'cancel', 'complete', 'modify', 'sync']) {
      const { id, params } = fixture(operation, 'default', partner)
      for (const patch of [
        { appid: config.appId },
        { mchid: config.mchId },
        { sp_mchid: '1' },
        { sp_appid: 'wxother' },
        { sub_mchid: config.mchId },
        { service_id: '1'.repeat(31) },
        { service_id: 'a'.repeat(32) },
        { out_order_no: '..' },
        { out_order_no: 'bad/id' },
        { out_order_no: 'a'.repeat(33) },
        { out_order_no: partner ? 'A%7C' : 'A*' },
        { out_trade_no: 'wrong' },
      ])
        await assert.rejects(run(client, id, { ...params, ...patch }), rejected)
      if (partner) {
        const { sub_mchid: _ignored, ...without } = params
        await assert.rejects(run(client, id, without), rejected)
      }
    }
    assert.equal(context.requests.length, 0)
  })

  test(role + '支付分查单仅允许一种标识，创单凭据必须用创建时的 appId', async () => {
    const { id, params } = fixture('get', 'default', partner)
    const { out_order_no: _ignored, ...identity } = params
    const { partner: sp, direct, requests } = mock()
    const client = partner ? sp : direct
    for (const bad of [
      identity,
      { ...params, query_id: 'Q' },
      ...[' ', 'Q\n', 'Q 1', '1'.repeat(513)].map((query_id) => ({ ...identity, query_id })),
    ])
      await assert.rejects(run(client, id, bad), rejected)
    assert.equal(requests.length, 0)
    const { appId: _app, ...keys } = config
    const unbound = partner ? new PartnerClient(keys) : new WeChatPay(keys)
    const create = fixture('create', 'default', partner)
    await assert.rejects(run(unbound, create.id, create.params), ConfigurationError)
  })

  test(role + '创单区分先享和先免风险金、行业上限、URL 编码与确认开关', async () => {
    const { id, params } = fixture('create', 'default', partner)
    const { partner: sp, direct, requests } = mock()
    for (const patch of [
      { risk_fund: { name: 'DEPOSIT', amount: 0 } },
      { risk_fund: { name: 'OTHER', amount: 100 } },
      { attach: '费用=9' },
      { attach: 'bad%3' },
      { need_user_confirm: false },
      { service_introduction: '字'.repeat(21) },
      { notify_url: 'http://example.org' },
      { post_payments: [{}] },
      { post_payments: [{ name: '停车', count: 101 }] },
      { post_payments: Array.from({ length: 101 }, () => ({ name: '停车' })) },
      {
        post_discounts: Array.from({ length: 31 }, (_, i) => ({
          name: '券' + i,
          description: '折扣',
        })),
      },
      {
        post_discounts: Array.from({ length: 2 }, () => ({
          name: '折扣',
          description: '相同优惠',
        })),
      },
    ])
      await assert.rejects(run(partner ? sp : direct, id, { ...params, ...patch }), rejected)
    assert.equal(requests.length, 0)
  })

  test(role + '完结和改价使用项目合计金额，拒绝数量重复相乘及浮点误差', async () => {
    const { partner: sp, direct, requests } = mock()
    for (const operation of ['complete', 'modify']) {
      const { id, params } = fixture(operation, 'default', partner)
      for (const patch of [
        { total_amount: -1 },
        { total_amount: 1.5 },
        { post_payments: [] },
        { post_payments: [{ name: '费用', count: 0 }] },
        {
          post_payments: [{ name: '费用', count: 2, amount: 100 }],
          post_discounts: [{ name: '优惠', description: '减10分', amount: 10 }],
          total_amount: 190,
        },
        {
          post_payments: [
            { name: '费用', amount: Number.MAX_SAFE_INTEGER },
            { name: '费用二', amount: 2 },
          ],
          post_discounts: [{ name: '折扣', description: '优惠', amount: Number.MAX_SAFE_INTEGER }],
          total_amount: 1,
        },
      ])
        await assert.rejects(run(partner ? sp : direct, id, { ...params, ...patch }), rejected)
    }
    assert.equal(requests.length, 0)
  })

  test(role + '验签通过后仍须逐笔核对签名商户、服务、应用和订单', async () => {
    for (const operation of partner
      ? ['create', 'get']
      : ['create', 'get', 'complete', 'cancel', 'modify', 'sync']) {
      const { id, params, success } = fixture(
        operation,
        operation === 'cancel' ? 'service' : 'default',
        partner,
      )
      assert(success)
      for (const patch of [
        { mchid: '1234' },
        { appid: 'wxOther' },
        { sp_mchid: config.mchId },
        { sub_mchid: '1234' },
        { out_order_no: 'wrong' },
        { service_id: '7'.repeat(32) },
        { service_id: 'abc' },
        { combine_appid: 'wxOther' },
      ]) {
        const c = mock({ ...success, ...patch })
        await assert.rejects(
          run(partner ? c.partner : c.direct, id, params),
          ResponseValidationError,
        )
      }
    }
  })

  test(role + '创单回包拒绝混入其他应用、篡改服务信息、风险金或调起凭据', async () => {
    const { id, params, success } = fixture('create', 'estimate', partner)
    for (const patch of [
      { sub_appid: 'wxOther' },
      { package: 'x&k=v' },
      { package: 'p'.repeat(301) },
      { risk_fund: { name: 'ESTIMATE_ORDER_COST', amount: 111 } },
      { risk_fund: { name: 'ADVANCE', amount: 900 } },
      { notify_url: 'https://example.org/other' },
      { attach: 'unexpected' },
      { service_introduction: '其他业务' },
      { collection: { state: 'USER_PAID' } },
      { state_description: 'MCH_COMPLETE' },
    ]) {
      const c = mock({ ...success, ...patch })
      await assert.rejects(run(partner ? c.partner : c.direct, id, params), ResponseValidationError)
    }
  })
}

test('服务日按北京时间校验，同日可接受，同秒不可结束，OnAccept 仅与到秒的结束时间组合', async (t) => {
  t.mock.method(Date, 'now', () => Date.parse('2026-12-31T16:00:00Z'))
  const { direct, partner, requests } = mock()
  for (const time_range of [
    {},
    { start_time: '20261231' },
    { start_time: '20270229' },
    { start_time: '20270101000000' },
    { start_time: '20270101000001', end_time: '20270101000001' },
    { start_time: '20270102', end_time: '20270101' },
    { start_time: '20270101', end_time: '20270101235959' },
    { start_time: 'OnAccept', end_time: '20270101' },
    { start_time: 'OnAccept', end_time: '20261231235959' },
    { start_time: 'OnAccept', end_time: '20270101240000' },
    { start_time: 'OnAccept', end_time_remark: '结束' },
    { start_time_remark: '备注', end_time: '20270101' },
    { end_time: '20261231' },
  ]) {
    await assert.rejects(
      direct.payScore.serviceOrder.create({ ...input, time_range } as never),
      rejected,
    )
    await assert.rejects(
      partner.payScore.partner.serviceOrder.create({ ...partnerInput, time_range } as never),
      rejected,
    )
  }
  for (const time_range of [
    { start_time: 'OnAccept' },
    { start_time: '20270102' },
    { end_time: '20270102' },
    { end_time: '20270101000000' },
  ])
    await assert.rejects(direct.payScore.serviceOrder.complete({ ...bill, time_range }), rejected)
  const finish = fixture('complete', 'default', true)
  for (const complete_time of [
    '2022-01-01T00:00:00Z',
    '2099-01-01T00:00:00Z',
    '2026-02-30T00:00:00Z',
  ])
    await assert.rejects(run(partner, finish.id, { ...finish.params, complete_time }), rejected)
  assert.equal(requests.length, 0)
  const created = fixture('create').success
  const ok = mock(created, created, created)
  for (const time_range of [
    { start_time: '20270101' },
    { start_time: 'OnAccept', end_time: '20270101000001' },
    { start_time: '20270101000001', end_time: '20270101000002' },
  ])
    await ok.direct.payScore.serviceOrder.create({ ...input, time_range })
})

test('外部收款同步仅允许 Order_Paid 和真实日历，允许至当前时刻后 60 秒', async (t) => {
  t.mock.method(Date, 'now', () => Date.parse('2026-12-31T16:00:00Z'))
  const { direct, partner, requests } = mock()
  for (const patch of [
    { type: 'ORDER_PAID' },
    ...['OnAccept', '20260229', '20261231006000', '20270101000101', '2027-01-01'].map(
      (paid_time) => ({ detail: { paid_time } }),
    ),
  ]) {
    await assert.rejects(
      direct.payScore.serviceOrder.sync({ ...key, ...external, ...patch } as never),
      rejected,
    )
    await assert.rejects(
      partner.payScore.partner.serviceOrder.sync({ ...sub, ...external, ...patch } as never),
      rejected,
    )
  }
  assert.equal(requests.length, 0)
  const accepted = mock(null)
  await accepted.partner.payScore.partner.serviceOrder.sync({
    ...sub,
    type: 'Order_Paid',
    detail: { paid_time: '20270101000100' },
  })
})

test('查询区分应用下的 OpenID，检查错子商户并保留未知字段', async () => {
  const row = fixture('get', 'query-id', true)
  for (const patch of [{ openid: 'bad' }, { sub_mchid: '1' }, { sub_appid: undefined }]) {
    const { partner } = mock({ ...row.success, ...patch })
    await assert.rejects(run(partner, row.id, row.params), ResponseValidationError)
  }
  const response = { ...row.success, unknown_field: { untouched: true } }
  const { partner } = mock(response)
  assert.deepEqual(await run(partner, row.id, row.params), response)
})

test('收款状态、明细、风险金额、优惠及资金出资矛盾必须拒收', async () => {
  const collection = charged.collection!
  const first = collection.details![0]!
  const promo = first.promotion_detail![0]!
  const detail = (patch: Record<string, unknown>) => ({
    collection: { ...collection, details: [{ ...first, ...patch }] },
  })
  const promotion = (patch: Record<string, unknown>) =>
    detail({ promotion_detail: [{ ...promo, ...patch }] })
  for (const patch of [
    { state: 'DOING' },
    { state: 'CREATED' },
    { state_description: 'USER_CONFIRM' },
    { risk_fund: { name: 'DEPOSIT', amount: 249 } },
    { time_range: { start_time: '20260229' } },
    { total_amount: 0 },
    { total_amount: 260 },
    { out_order_no: 'a*b' },
    ...[
      { total_amount: 1 },
      { paid_amount: 1 },
      { paying_amount: 1 },
      { state: 'USER_PAYING' },
      { details: [first, first] },
    ].map((change) => ({ collection: { ...collection, ...change } })),
    detail({ seq: 0 }),
    detail({ amount: 249 }),
    detail({ amount: 251 }),
    detail({ paid_type: 'MCH' }),
    detail({ paid_time: '20260228' }),
    detail({ paid_time: '20260229000000' }),
    detail({ transaction_id: 'foo/bar' }),
    promotion({ amount: 251 }),
    promotion({ goods_detail: [{ goods_id: 'g', discount_amount: 51 }] }),
    promotion({ wechatpay_contribute: 1 }),
    promotion({ merchant_contribute: 51 }),
  ]) {
    const { direct } = mock({ ...charged, ...patch })
    await assert.rejects(
      direct.payScore.serviceOrder.get(key),
      ResponseValidationError,
      JSON.stringify(patch),
    )
  }
  const { direct } = mock(
    { ...pending, state_description: 'USER_CONFIRM' },
    { ...charged, risk_fund: { name: 'ESTIMATE_ORDER_COST', amount: 1 } },
  )
  await assert.rejects(direct.payScore.serviceOrder.get(key), ResponseValidationError)
  assert.equal((await direct.payScore.serviceOrder.get(key)).total_amount, 250)
})

test('完结和改价不交付其他金额，零元完结不得附带收款明细', async () => {
  for (const action of ['complete', 'modify']) {
    const row = fixture(action, 'free')
    for (const patch of [
      { total_amount: 50, post_payments: [{ name: '充电费', amount: 50 }] },
      { collection: { state: 'USER_PAID' } },
    ]) {
      const { direct } = mock({ ...row.success, ...patch })
      await assert.rejects(run(direct, row.id, row.params), ResponseValidationError)
    }
  }
})

test('示例按原单号补查不明创单结果，调用观测不暴露支付分凭据与用户数据', async () => {
  const success = fixture('create').success!
  const partnerSuccess = fixture('create', 'default', true).success!
  const c = mock(
    success,
    partnerSuccess,
    new ConnectionError('create'),
    charged,
    new ConnectionError('create'),
    fixture('get', 'default', true).success,
  )
  assert.deepEqual(await createScoreOrder(c.direct, input), success)
  assert.deepEqual(await createPartnerScoreOrder(c.partner, partnerInput), partnerSuccess)
  assert.deepEqual(await createScoreOrder(c.direct, input), charged)
  assert.equal(
    (await createPartnerScoreOrder(c.partner, partnerInput)).out_order_no,
    sub.out_order_no,
  )
  assert.deepEqual(
    c.requests.map((r) => r.method),
    ['POST', 'POST', 'POST', 'GET', 'POST', 'GET'],
  )
  assert.equal(c.logs.length, 6)
  for (const value of [
    success.package,
    input.out_order_no,
    input.service_id,
    input.notify_url,
    charged.openid,
    sub.sub_mchid,
  ])
    assert(!JSON.stringify(c.logs).includes(String(value)))
  await assert.rejects(createScoreOrder(c.direct, { ...input, service_id: 'x' }), rejected)
  await assert.rejects(
    createPartnerScoreOrder(c.partner, { ...partnerInput, service_id: 'x' }),
    rejected,
  )
})

test('示例核对确认状态与服务风险上限，完结成功不代表已扣款', async () => {
  const c = mock(charged, waiting, fixture('complete').success)
  const original = { ...key, risk_fund: input.risk_fund, serviceLimit: 500 }
  await assert.rejects(
    completeScoreOrder(c.direct, { ...original, serviceLimit: 200 }, bill),
    /风险/,
  )
  await assert.rejects(completeScoreOrder(c.direct, original, bill), /未确认/)
  const result = await completeScoreOrder(
    c.direct,
    { ...original, risk_fund: { name: 'ESTIMATE_ORDER_COST', amount: 1 } },
    bill,
  )
  assert.equal(result.state_description, 'MCH_COMPLETE')
  assert.deepEqual(
    c.requests.map((r) => r.method),
    ['GET', 'GET', 'POST'],
  )
})

test('示例仅在待支付状态下取消、下调或同步，退款只取已核实的支付分交易号', async () => {
  const c = mock(
    charged,
    pending,
    pending,
    fixture('cancel').success,
    pending,
    fixture('modify', 'free').success,
    pending,
    fixture('sync', 'day').success,
  )
  await assert.rejects(
    adjustPendingScore(c.direct, key, { action: 'cancel', reason: '取消' }),
    /待支付/,
  )
  await assert.rejects(
    adjustPendingScore(c.direct, key, {
      action: 'modify',
      bill: { ...changed, total_amount: 200 },
    }),
    /下调/,
  )
  await adjustPendingScore(c.direct, key, { action: 'cancel', reason: '取消' })
  await adjustPendingScore(c.direct, key, { action: 'modify', bill: changed })
  await adjustPendingScore(c.direct, key, { action: 'sync', paid_time: '20261225' })
  assert.deepEqual(
    c.requests.map((r) => r.method),
    ['GET', 'GET', 'GET', 'POST', 'GET', 'POST', 'GET', 'POST'],
  )
  assert.equal(scoreTransaction(charged, 250), charged.collection!.details![0]!.transaction_id)
  assert.equal(scoreTransaction(charged, 249), undefined)
  assert.equal(scoreTransaction(waiting, 250), undefined)
  assert.equal(scoreTransaction(fixture('sync').success as PayScoreOrderDetail, 250), undefined)
})

test('示例区分服务商 204 与真实订单状态，回包缺少子商户号时不交付', async () => {
  const response = fixture('get', 'revoked', true).success!
  const { sub_mchid: _sub, ...without } = response
  const c = mock(null, response, new ConnectionError('cancel'), response, without)
  for (let n = 0; n < 2; n++)
    assert.equal((await cancelPartnerScore(c.partner, sub, '撤销')).state, 'REVOKED')
  await assert.rejects(checkPartnerOrder(c.partner, sub), /特约商户/)
  await assert.rejects(cancelPartnerScore(c.partner, sub, ''), rejected)
  assert.deepEqual(
    c.requests.map((r) => r.method),
    ['POST', 'GET', 'POST', 'GET', 'GET'],
  )
})
