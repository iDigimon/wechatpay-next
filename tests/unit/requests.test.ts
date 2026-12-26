import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inspect } from 'node:util'
import WeChatPay, {
  AbortError,
  APIError,
  ConnectionError,
  HTTPError,
  isKnownTradeState,
  isKnownRefundStatus,
  isPaidTransaction,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type NativePrepayParams,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { Executor } from '../../src/core/execute.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Resources } from '../../src/generated/api.js'
import {
  config,
  paid,
  query,
  reply,
  refundLookup,
  routes,
  unpaid,
  v,
  verifyRequest,
} from '../helpers.js'

test('直连和服务商调起拒绝访问器、符号键和隐藏的额外字段，不执行 getter', async () => {
  for (const client of [new WeChatPay(config), new PartnerClient(config)]) {
    const params = { channel: 'jsapi' as const, prepay_id: 'prepay' }
    let reads = 0
    for (const key of ['channel', 'prepay_id', 'sub_appid', Symbol('private')]) {
      const input = Object.defineProperty({ ...params }, key, {
        enumerable: true,
        get() {
          reads++
          throw new Error('private')
        },
      })
      await assert.rejects(client.frontend.payment(input), RequestValidationError)
    }
    const hidden = Object.defineProperty({ ...params }, 'extra', { value: true })
    await assert.rejects(client.frontend.payment(hidden), RequestValidationError)
    assert.equal(reads, 0)
  }
})

test('transactions 按微信支付订单号查单，自动带入签名商户号', async () => {
  const mchId = '1230000109'
  const transaction_id = '1217752501201407033233368018'
  const client = new WeChatPay({
    ...config,
    mchId,
    transport: {
      async send(request) {
        assert.equal(request.method, 'GET')
        assert.equal(
          request.target,
          '/v3/pay/transactions/id/1217752501201407033233368018?mchid=1230000109',
        )
        verifyRequest(request, mchId)
        return reply({ ...paid, mchid: mchId, transaction_id })
      },
    },
  })
  const order = await client.pay.transactions({ transaction_id })
  assert.equal(order.transaction_id, transaction_id)
})

test('已知状态可收窄，平台新增的状态仍原样交给应用', async () => {
  assert(isKnownTradeState('NOTPAY'))
  assert(isKnownRefundStatus('PROCESSING'))
  assert(!isKnownRefundStatus('NOTPAY'))
  assert(!isKnownTradeState('PROCESSING'))
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply({ ...unpaid, trade_state: 'FUTURE' })
      },
    },
  })
  const { trade_state } = await client.pay.transactions(query)
  assert.equal(trade_state, 'FUTURE')
  assert(!isKnownTradeState(trade_state))
})

test('未开放的身份和资源不能进入签名和发送流程', async (t) => {
  const merchant = new Merchant(config)
  const signed = t.mock.method(merchant, 'sign')
  const send = t.mock.fn(async () => reply(unpaid))
  const executor = new Executor({ ...config, transport: { send } }, merchant)
  await assert.rejects(
    executor.request('partner.pay.partner.transactions', { ...query, sub_mchid: '1900000109' }),
    PermissionError,
  )
  // @ts-expect-error 未知操作在类型和运行时都必须被拒绝
  await assert.rejects(executor.request('unknown.transactions', query), PermissionError)
  assert.equal(signed.mock.callCount(), 0)
  assert.equal(send.mock.callCount(), 0)
})
test('总时限和取消覆盖重试退避，错误携带具体查单路由', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.mock.method(Math, 'random', () => 0.99)
  for (const cancel of [false, true]) {
    const abort = new AbortController()
    let calls = 0
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          calls++
          return new Response(null, { status: 503 })
        },
      },
      onRequest() {
        // 在第一次请求已经完成、退避已开始后驱动时钟，避免依赖机器负载。
        queueMicrotask(() => (cancel ? abort.abort() : t.mock.timers.tick(5000)))
      },
    })
    const call = client.pay.transactions(
      { transaction_id: '42000000001' },
      { timeout: 5000, maxRetries: 2, signal: abort.signal },
    )
    await assert.rejects(
      call.withResponse(),
      (err) =>
        err instanceof (cancel ? AbortError : TimeoutError) &&
        err.operation === 'v3.transactions.getByTransactionId',
    )
    assert.equal(calls, 1)
  }
})
test('订单响应中的未知字段保留原值，不参与退款校验', async () => {
  const body = { ...unpaid, amount: { total: 125, refund: { toString: 'extension' } } }
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(body)
      },
    },
  })
  assert.deepEqual(await client.pay.transactions(query), body)
})
test('特殊字符只对路径段编码一次，验签使用发送的路径', async () => {
  const id = 'R|1234@*'
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(request) {
        assert.equal(request.target, '/v3/refund/domestic/refunds/R%7C1234%40*')
        verifyRequest(request)
        return reply({ ...refundLookup.success, out_refund_no: id })
      },
    },
  })
  assert.equal((await client.refund.domestic.refunds.get({ out_refund_no: id })).out_refund_no, id)
})

test('互斥、金额、路径、嵌套字段、选项均在签名和发送之前校验', async (t) => {
  const merchant = new Merchant(config)
  const signed = t.mock.method(merchant, 'sign')
  let sent = 0
  const client = new Resources(
    new Executor(
      {
        ...config,
        transport: {
          async send() {
            sent++
            return reply({})
          },
        },
      },
      merchant,
    ),
  )
  const get = client.pay.transactions.bind(client.pay.transactions)
  for (const bad of [
    {},
    { out_trade_no: 1 },
    { out_trade_no: ' ' },
    { transaction_id: '../a' },
    { out_trade_no: 'a/b' },
    { out_trade_no: 'a%20b' },
    { ...query, transaction_id: 't' },
    { ...query, extra: 1 },
    { ...query, mchid: v.mchId },
  ]) {
    await assert.rejects(get(bad as never), RequestValidationError)
  }
  for (const options of [
    { timeout: 0 },
    { timeout: null },
    { maxRetries: 1.2 },
    { maxRetries: -1 },
    { signal: {} },
    { headers: {} },
    { host: 'evil' },
  ])
    await assert.rejects(get(query, options as never), RequestValidationError)
  const base = routes.find((x) => x.id.includes('native'))!.params
  const invalid = [
    { description: ' ' },
    { out_trade_no: 'test' },
    { out_trade_no: 'a'.repeat(33) },
    { notify_url: 'https://a.test/x?token=a' },
    { notify_url: 'https://bad:secret@x.test/' },
    { notify_url: 'file:///foo' },
    { notify_url: 'https://a.test/#x' },
    { scene_info: { payer_client_ip: '127.0.0.999' } },
    { scene_info: { payer_client_ip: '::1', store_info: {} } },
    { detail: { goods_detail: [] } },
    {
      detail: {
        goods_detail: Array(250).fill({ merchant_goods_id: 'g', quantity: 2, unit_price: 0 }),
      },
    },
    { settle_info: { profit_sharing: 1 } },
    { amount: { total: 0 } },
    { amount: { total: 0.1 } },
    { amount: { total: Infinity } },
    { amount: { total: NaN } },
    { amount: { total: 2 ** 53 } },
    { amount: { total: 1, currency: 'USD' } },
    { appid: v.appId },
    { amount: { total: 1, bad: 2 } },
    { time_expire: 'yesterday' },
  ]
  for (const patch of invalid)
    await assert.rejects(
      client.pay.transactions.native({ ...base, ...patch } as never),
      RequestValidationError,
    )
  await assert.rejects(client.pay.transactions.jsapi(base as never), RequestValidationError)
  const refund = routes.find((x) => x.id === 'v3.refunds.create')!.params
  for (const patch of [
    { transaction_id: '123' },
    { out_trade_no: undefined },
    { out_refund_no: '..' },
    { reason: '退'.repeat(27) },
    { amount: { total: 5, refund: 6, currency: 'CNY' } },
    { amount: { total: 5, refund: 0, currency: 'CNY' } },
    {
      amount: { total: 5, refund: 4, currency: 'CNY', from: [{ account: 'AVAILABLE', amount: 1 }] },
    },
    {
      amount: {
        total: 5,
        refund: 4,
        currency: 'CNY',
        from: Array(2).fill({ account: 'AVAILABLE', amount: 2 }),
      },
    },
  ]) {
    await assert.rejects(
      client.refund.domestic.refunds.create({ ...refund, ...patch } as never),
      RequestValidationError,
    )
  }
  const cycle: Record<string, unknown> = {}
  cycle.cycle = cycle
  await assert.rejects(get(cycle as never), RequestValidationError)
  assert.equal(sent, 0)
  assert.equal(signed.mock.callCount(), 0)
})
test('按路由核对查询结果、原单号、金额及商户，保留拓展字段', async () => {
  let body: unknown
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(body)
      },
    },
  })
  for (const patch of [
    { mchid: '1' },
    { appid: 'other' },
    { out_trade_no: 'other' },
    { amount: { total: 1.5 } },
    { amount: { total: 2 ** 55 } },
    { trade_state: '' },
  ]) {
    body = { ...unpaid, ...patch }
    await assert.rejects(client.pay.transactions(query), ResponseValidationError)
  }
  body = { ...paid, scene_info: {} }
  await assert.rejects(
    client.pay.transactions({ transaction_id: String(paid.transaction_id) }),
    ResponseValidationError,
  )
  body = JSON.stringify({ ...unpaid, trade_state: 'NEW_STATE', extra: 1 }).replace(
    '"extra":1',
    '"extra":9007199254740995',
  )
  const result = await client.pay.transactions(query)
  assert.equal(result.trade_state, 'NEW_STATE')
  assert.equal(result.extra, '9007199254740995')
  const refund = routes.find((x) => x.id === 'v3.refunds.create')!
  body = refund.success
  await assert.rejects(
    client.refund.domestic.refunds.create({
      ...refund.params,
      amount: { refund: 51, total: 125, currency: 'CNY' },
    } as never),
    ResponseValidationError,
  )
})
test('并发客户端隔离，资源缓存按实例生效', async () => {
  const requests: TransportRequest[] = []
  const clients = ['123', '456'].map(
    (mchId) =>
      new WeChatPay({
        ...config,
        mchId,
        transport: {
          async send(r) {
            requests.push(r)
            return reply({ ...unpaid, mchid: mchId })
          },
        },
      }),
  )
  assert.equal(clients[0]!.pay.transactions.native, clients[0]!.pay.transactions.native)
  assert.notEqual(clients[0]!.pay.transactions, clients[1]!.pay.transactions)
  const orders = await Promise.all(clients.map((c) => c.pay.transactions(query)))
  assert.deepEqual(
    orders.map((o) => o.mchid),
    ['123', '456'],
  )
  for (const [i, req] of requests.entries()) {
    verifyRequest(req, orders[i]!.mchid)
    assert(req.target.endsWith('mchid=' + orders[i]!.mchid))
  }
})
test('显式重试只适用于暂时故障，使用新的签名，观测器失败无副作用', async () => {
  const seen: RequestDetails[] = [],
    requests: TransportRequest[] = []
  const client = new WeChatPay({
    ...config,
    onRequest(x) {
      seen.push(x)
      throw new Error('broken')
    },
    transport: {
      async send(r) {
        requests.push(r)
        return requests.length === 1 ? new Response('bad', { status: 503 }) : reply(unpaid)
      },
    },
  })
  await client.pay.transactions(query, { maxRetries: 1 })
  assert.equal(requests.length, 2)
  assert.equal(requests[0]!.target, requests[1]!.target)
  assert.notEqual(verifyRequest(requests[0]!).nonce_str, verifyRequest(requests[1]!).nonce_str)
  assert.equal(seen.length, 2)
  assert.deepEqual(
    seen.map(({ protocol }) => protocol),
    ['v3', 'v3'],
  )
  assert.deepEqual(Object.keys(seen[0]!).sort(), [
    'attempt',
    'durationMs',
    'operation',
    'protocol',
    'status',
  ])
  for (const [factory, cls] of [
    [() => new Response('bad', { status: 403 }), HTTPError],
    [() => reply('{'), ResponseValidationError],
    [() => reply({ code: 'NO_AUTH' }, 503), APIError],
    [() => reply(unpaid, 200, 0), SignatureError],
    [() => reply(unpaid, 200, undefined, 'UNKNOWN'), SignatureError],
    [
      () => new Response('', { status: 502, headers: { 'Wechatpay-Nonce': 'incomplete' } }),
      SignatureError,
    ],
  ] as const) {
    let n = 0
    const client = new WeChatPay({
      ...config,
      maxRetries: 2,
      transport: {
        async send() {
          n++
          return factory()
        },
      },
    })
    await assert.rejects(client.pay.transactions(query), cls)
    assert.equal(n, 1)
  }
})
test('取消、超时和默认重试行为相互隔离，拒绝暴露底层凭据', async () => {
  const secret = 'https://private.example/secret?token=' + v.apiV3Key
  let n = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        n++
        throw new Error(secret, { cause: new Error(v.merchantPrivateKey) })
      },
    },
  })
  await assert.rejects(
    client.pay.transactions(query, { signal: AbortSignal.abort(secret) }),
    AbortError,
  )
  assert.equal(n, 0)
  await assert.rejects(client.pay.transactions(query), (e) => {
    assert(e instanceof ConnectionError)
    for (const text of [JSON.stringify(e), inspect(e), String(e), inspect(client)])
      assert(
        !text.includes('private.example') &&
          !text.includes('PRIVATE KEY') &&
          !text.includes(v.apiV3Key),
      )
    return true
  })
  assert.equal(n, 1)
  const rejected = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply({ code: 'BAD_REQUEST', message: secret, detail: { value: secret } }, 400)
      },
    },
  })
  await assert.rejects(
    rejected.pay.transactions(query),
    (e) => e instanceof APIError && !inspect(e).includes(secret),
  )
  const never = new WeChatPay({ ...config, transport: { send: () => new Promise(() => {}) } })
  await assert.rejects(never.pay.transactions(query, { timeout: 50, maxRetries: 1 }), TimeoutError)
  const abort = new AbortController()
  const pending = never.pay.transactions(query, { signal: abort.signal })
  abort.abort(secret)
  await assert.rejects(pending, AbortError)
})
test('验签时间戳 ±300 秒边界，拒绝探测和破损签名', async (t) => {
  const now = Number(v.timestamp)
  t.mock.method(Date, 'now', () => now * 1000)
  for (const delta of [-301, -300, 300, 301]) {
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply(unpaid, 200, now + delta)
        },
      },
    })
    const call = client.pay.transactions(query)
    if (Math.abs(delta) > 300) await assert.rejects(call, SignatureError)
    else assert.deepEqual(await call, unpaid)
  }
  for (const signature of ['WECHATPAY/SIGNTEST/x', 'broken', v.launchSignature]) {
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          const r = reply(unpaid)
          r.headers.set('Wechatpay-Signature', signature)
          return r
        },
      },
    })
    await assert.rejects(client.pay.transactions(query), SignatureError)
  }
})

test('查询的优惠券名称仍然必填', async () => {
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply({ ...paid, promotion_detail: [{ coupon_id: 'coupon1', amount: 3 }] })
      },
    },
  })
  await assert.rejects(client.pay.transactions(query), ResponseValidationError)
  await assert.rejects(
    client.pay.transactions({ transaction_id: String(paid.transaction_id) }),
    ResponseValidationError,
  )
})

function signedResponse(data: object) {
  return {
    ...config,
    transport: {
      async send() {
        return reply(data)
      },
    },
  }
}

for (const partner of [false, true]) {
  const role = partner ? '服务商' : '普通商户'
  const prefix = partner ? 'v3.partner.' : 'v3.'
  const sub = { sub_mchid: '1900000109' }
  test(role + '查单要求成功交易有交易号，入账守卫还要求明确的总额和币种', async () => {
    const unpaid = routes.find(
      (row) => row.id === prefix + 'transactions.getByOutTradeNo',
    )!.success!
    const paid = routes.find(
      (row) => row.id === prefix + 'transactions.getByTransactionId',
    )!.success!
    const get = (data: object) =>
      partner
        ? new PartnerClient(signedResponse(data)).pay.partner.transactions({ ...query, ...sub })
        : new WeChatPay(signedResponse(data)).pay.transactions(query)
    for (const trade_state of ['NOTPAY', 'FUTURE']) {
      const order = await get({ ...unpaid, trade_state })
      assert.equal(order.trade_state, trade_state)
      assert(!isPaidTransaction(order))
    }
    for (const transaction_id of [undefined, '', ' ']) {
      await assert.rejects(
        get({ ...unpaid, trade_state: 'SUCCESS', transaction_id }),
        ResponseValidationError,
      )
    }
    for (const amount of [
      undefined,
      { total: 125 },
      { currency: 'CNY' },
      { total: 0, currency: 'CNY' },
    ]) {
      const order = await get({ ...paid, amount })
      assert.equal(order.trade_state, 'SUCCESS')
      assert(!isPaidTransaction(order))
    }
    const order = await get(paid)
    assert(isPaidTransaction(order))
    assert.equal(order.transaction_id, paid.transaction_id)
    assert.equal(order.amount.total, 125)
    assert.equal(order.amount.currency, 'CNY')
    for (const patch of [{ payer_total: 126 }, { currency: 'USD' }, { payer_currency: 'USD' }]) {
      const value = { ...paid, amount: { ...(paid.amount as object), ...patch } }
      await assert.rejects(get(value), ResponseValidationError)
      const id = { transaction_id: String(paid.transaction_id) }
      const byId = partner
        ? new PartnerClient(signedResponse(value)).pay.partner.transactions({ ...id, ...sub })
        : new WeChatPay(signedResponse(value)).pay.transactions(id)
      await assert.rejects(byId, ResponseValidationError)
    }
  })

  test(role + '申请与查询退款按原单及退款额限制结算和优惠，允许部分退款和全额抵扣', async () => {
    const refund = routes.find((row) => row.id === prefix + 'refunds.get')!.success!
    const id = { out_refund_no: String(refund.out_refund_no) }
    const create = { ...id, ...query, amount: { total: 125, refund: 50, currency: 'CNY' } } as const
    function requests(data: object) {
      const options = signedResponse(data)
      if (partner) {
        const { get, create: apply } = new PartnerClient(options).refund.domestic.refunds
        return [() => get({ ...id, ...sub }), () => apply({ ...create, ...sub })]
      }
      const { get, create: apply } = new WeChatPay(options).refund.domestic.refunds
      return [() => get(id), () => apply(create)]
    }
    const update = (patch: object) => ({
      ...refund,
      amount: { ...(refund.amount as object), ...patch },
    })
    for (const patch of [
      { payer_total: 126 },
      { payer_refund: 51 },
      { payer_total: 42, payer_refund: 43 },
      { currency: 'USD' },
      { refund: 126 },
      { settlement_total: 126 },
      { settlement_refund: 51 },
      { discount_refund: 51 },
    ]) {
      for (const send of requests(update(patch)))
        await assert.rejects(send(), ResponseValidationError)
    }
    const zero = update({ payer_total: 0, payer_refund: 0, discount_refund: 50 })
    for (const value of [refund, zero]) {
      for (const send of requests(value)) assert.deepEqual(await send(), value)
    }
  })
}

test('已签名 JSON 的整数字段拒绝舍入和下溢，未知字段保留大整数原文', async () => {
  const raw = JSON.stringify(paid)
  const client = (data: string) =>
    new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply(data)
        },
      },
    })
  for (const token of [
    '125.0000000000000001',
    '1e-400',
    '-1e-400',
    '9007199254740991.1',
    '9007199254740993',
  ]) {
    await assert.rejects(
      client(raw.replace('"total":125', '"total":' + token)).pay.transactions(query),
      ResponseValidationError,
    )
  }
  const id = String(paid.transaction_id)
  await assert.rejects(
    client(raw.replace(JSON.stringify(id), id)).pay.transactions({ transaction_id: id }),
    ResponseValidationError,
  )
  for (const token of ['125.000', '1.25e2', '1250e-1']) {
    const result = await client(raw.replace('"total":125', '"total":' + token)).pay.transactions(
      query,
    )
    assert.equal(result.amount!.total, 125)
  }
  const extra = raw.slice(0, -1) + ',"extra":[{"id":9007199254740993}]}'
  assert.deepEqual((await client(extra).pay.transactions(query)).extra, [
    { id: '9007199254740993' },
  ])
})

test('下单时间要求合法日期、秒和明确时区，允许闰日和 UTC', async () => {
  const row = routes.find((x) => x.id.includes('native'))!
  let count = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        count++
        return reply(row.success)
      },
    },
  })
  const call = (time_expire: string) =>
    client.pay.transactions.native({
      ...(row.params as NativePrepayParams),
      time_expire,
      attach: 'ok',
    })
  for (const s of [
    '2030-02-29T12:45:00Z',
    '2030-10-10T12:45+08:00',
    '2030-10-10T12:45:00+0800',
    '2030-10-10T12:45:00+88:88',
    '2030-10-10T12:45:00+08:60',
    '2030-10-10T24:00:00+08:00',
    '2030-10-10T12:45:00',
  ]) {
    await assert.rejects(call(s), { name: 'RequestValidationError', field: 'time_expire' })
  }
  assert.equal(count, 0)
  for (const s of [
    '2032-02-29T12:45:00Z',
    '2030-10-10T12:45:00+08:00',
    '2030-10-10T12:45:00.123-02:30',
  ])
    await call(s)
  assert.equal(count, 3)
})

test('错误附带受信字段路径和原因码，不回显额外字段', async () => {
  for (const [patch, field, code] of [
    [{ timeout: 0 }, 'options.timeout', 'invalid_configuration'],
    [{ maxRetries: -1 }, 'options.maxRetries', 'invalid_configuration'],
    [{ timout: 10 }, 'options', 'unknown_field'],
    [{ transport: {} }, 'transport', 'invalid_transport'],
    [{ onRequest: 'invalid' }, 'onRequest', 'invalid_configuration'],
    [{ appId: ' ' }, 'appId', 'invalid_configuration'],
  ] as const) {
    assert.throws(() => new WeChatPay({ ...config, ...patch } as typeof config), {
      name: 'ConfigurationError',
      field,
      code,
    })
  }
  const { appId: _app, ...noApp } = config
  const client = new WeChatPay({
    ...noApp,
    transport: {
      async send() {
        assert.fail('不应发送')
      },
    },
  })
  const native = routes.find((x) => x.id.includes('native'))!.params as NativePrepayParams
  await assert.rejects(client.pay.transactions.native(native), {
    name: 'ConfigurationError',
    field: 'appId',
    code: 'missing_app_id',
  })
  await assert.rejects(client.frontend.payment({ channel: 'miniapp', prepay_id: 'p' }), {
    name: 'ConfigurationError',
    field: 'appId',
    code: 'missing_app_id',
  })
  await assert.rejects(client.pay.transactions(query, { timeout: 0 }), {
    field: 'options.timeout',
    code: 'invalid_value',
  })
  await assert.rejects(client.pay.transactions(query, { signal: {} as AbortSignal }), {
    field: 'options.signal',
    code: 'invalid_value',
  })
  await assert.rejects(client.pay.transactions(query, { timout: 5 } as never), {
    field: 'options',
    code: 'unknown_field',
  })
  await assert.rejects(client.pay.transactions({ ...query, extra: 1 } as never), {
    field: 'params',
    code: 'unknown_field',
  })
  await assert.rejects(
    client.pay.transactions.native({ ...native, amount: { total: 1, secret_field: 1 } } as never),
    (e) =>
      e instanceof RequestValidationError &&
      e.field === 'amount' &&
      e.code === 'unknown_field' &&
      !inspect(e).includes('secret_field'),
  )
  await assert.rejects(client.pay.transactions.native({ ...native, amount: { total: -1 } }), {
    field: 'amount.total',
    code: 'invalid_value',
  })
})
