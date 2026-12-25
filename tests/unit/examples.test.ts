import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, { APIError, ResponseValidationError } from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { ExampleOrders, receive, writeReply } from '../../examples/notifications.js'
import {
  RefundPendingError,
  closeIfUnpaid,
  miniapp,
  native,
  refund,
} from '../../examples/merchant.js'
import {
  config,
  headersFor,
  notificationConfig,
  query,
  reply,
  routes,
  samples,
  unpaid,
  v,
} from '../helpers.js'

const n = new Notifications(notificationConfig)
const order = {
  appId: v.appId,
  mchId: v.mchId,
  outTradeNo: query.out_trade_no,
  total: 125,
  refund: { outRefundNo: 'R2026122501', amount: 50 },
}
const request = (i: number, id?: string) => {
  const sample = samples[i]!
  const raw = id ? JSON.stringify({ ...JSON.parse(sample.raw), id }) : sample.raw
  return { scenario: sample.scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) }
}
test('并发通知只入账一次，退款先到可重投，终态不倒退', async () => {
  let writes = 0
  const store = new ExampleOrders(order, async () => {
    await Promise.resolve()
    writes++
  })
  assert.equal((await receive(n, store, request(1))).status, 500)
  const results = await Promise.all([
    receive(n, store, request(0)),
    receive(n, store, request(0)),
    receive(n, store, request(0, 'another')),
  ])
  assert.deepEqual(
    results.map((x) => x.status),
    [204, 204, 204],
  )
  assert.equal(writes, 1)
  assert.equal((await receive(n, store, request(1))).status, 204)
  assert.equal((await receive(n, store, request(2))).status, 204)
  assert.equal((await receive(n, store, request(3))).status, 500)
  assert.equal(store.state.refundState, 'SUCCESS')
  assert.equal(writes, 2)
})
test('存储失败或校验失败不能应答成功，重投可以恢复', async () => {
  let fail = true
  const store = new ExampleOrders(order, async () => {
    if (fail) throw new Error('storage')
  })
  assert.equal((await receive(n, store, request(0))).status, 500)
  assert.deepEqual(store.state, {})
  fail = false
  assert.equal((await receive(n, store, request(0))).status, 204)
  for (const patch of [{ total: 126 }, { appId: 'wrong' }, { outTradeNo: 'other' }]) {
    const invalid = new ExampleOrders({ ...order, ...patch }, async () => assert.fail())
    assert.equal((await receive(n, invalid, request(0))).status, 500)
    assert.deepEqual(invalid.state, {})
  }
  const bad = request(0)
  bad.rawBody = Buffer.from('invalid')
  assert.equal((await receive(n, store, bad)).status, 500)
})
test('退款写出后断连，示例按原退款单号查询，无额外 POST', async () => {
  const requests: string[] = []
  const pay = new WeChatPay({
    ...config,
    maxRetries: 2,
    transport: {
      async send(r) {
        requests.push(r.method + ' ' + r.target)
        if (r.method === 'POST') throw new Error('socket closed')
        return reply(routes.at(-1)!.success)
      },
    },
  })
  const result = await refund(
    pay,
    routes.find((r) => r.id === 'v3.refunds.create')!.params as never,
  )
  assert.equal(result.status, 'SUCCESS')
  assert.deepEqual(requests, [
    'POST /v3/refund/domestic/refunds',
    'GET /v3/refund/domestic/refunds/R2026122501',
  ])
})
test('网关超时和平台服务异常后查原退款单，不重复退款', async () => {
  for (const failure of [
    new Response(null, { status: 504 }),
    reply({ code: 'SYSTEM_ERROR' }, 500),
  ]) {
    const methods: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(r) {
          methods.push(r.method)
          return r.method === 'POST' ? failure : reply(routes.at(-1)!.success)
        },
      },
    })
    const params = routes.find((r) => r.id === 'v3.refunds.create')!.params
    const result = await refund(pay, params as never)
    assert.equal(result.out_refund_no, params.out_refund_no)
    assert.deepEqual(methods, ['POST', 'GET'])
  }
})
test('示例覆盖下单、调起、查单和关单', async () => {
  const replies = [
    reply({ code_url: 'weixin://demo' }),
    reply({ prepay_id: 'prepay' }),
    reply(unpaid),
    reply(null, 204),
    reply({ ...unpaid, trade_state: 'CLOSED' }),
  ]
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return replies.shift()!
      },
    },
  })
  const item = {
    ...query,
    total: 125,
    description: '示例',
    notify_url: 'https://merchant.example/pay',
  }
  assert.equal(await native(pay, item), 'weixin://demo')
  assert.equal(
    (await miniapp(pay, { ...item, out_trade_no: 'ORDER02' }, 'openid')).package,
    'prepay_id=prepay',
  )
  assert.equal((await closeIfUnpaid(pay, item.out_trade_no)).trade_state, 'CLOSED')
  assert.equal(replies.length, 0)
})

test('按原交易标识和申请快照核实退款，禁止把冲突结果作为成功交付', async () => {
  const done = routes.at(-1)!.success!
  for (const row of routes.filter((x) => x.id === 'v3.refunds.create')) {
    const id = 'transaction_id' in row.params ? 'transaction_id' : 'out_trade_no'
    for (const patch of [
      { [id]: 'other' },
      { out_refund_no: 'other' },
      { amount: { ...(done.amount as object), total: 126 } },
      { amount: { ...(done.amount as object), refund: 51 } },
      { amount: { ...(done.amount as object), currency: 'USD' } },
    ]) {
      const calls: string[] = []
      const params = structuredClone(row.params)
      const pay = new WeChatPay({
        ...config,
        transport: {
          async send(r) {
            calls.push(r.method)
            return reply({ ...done, ...patch })
          },
        },
      })
      const pending = refund(pay, params as never)
      Object.assign(params, patch)
      await assert.rejects(
        pending,
        (e) =>
          e instanceof RefundPendingError &&
          e.original instanceof ResponseValidationError &&
          e.check instanceof ResponseValidationError,
      )
      assert.deepEqual(calls, ['POST', 'GET'])
    }
  }
})

test('退款限频后延迟查原单，非 200、处理中和终态均不重发申请', async () => {
  for (const status of [429, 400, 500]) {
    for (const signed of [true, false]) {
      const calls: string[] = []
      const row = routes.find(
        (x) => x.id === 'v3.refunds.create' && x.variant === 'transaction_id',
      )!
      const pay = new WeChatPay({
        ...config,
        transport: {
          async send(r) {
            calls.push(r.method)
            if (r.method === 'POST')
              return signed
                ? reply({ code: status === 429 ? 'FREQUENCY_LIMITED' : 'SYSTEM_ERROR' }, status)
                : new Response(null, { status })
            return reply(status === 429 ? row.success : routes.at(-1)!.success)
          },
        },
      })
      const result = await refund(pay, row.params as never, async (ms) => {
        calls.push('delay ' + ms)
      })
      assert.equal(result.status, status === 429 ? 'PROCESSING' : 'SUCCESS')
      assert.deepEqual(calls, status === 429 ? ['POST', 'delay 60000', 'GET'] : ['POST', 'GET'])
    }
  }
})

test('退款补查无结果时保留原始错误和核实错误，校验失败不发请求', async () => {
  const row = routes.find((x) => x.id === 'v3.refunds.create')!
  for (const failed of [true, false]) {
    const calls: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(r) {
          calls.push(r.method)
          if (r.method === 'POST') return reply({ code: 'FREQUENCY_LIMITED' }, 429)
          if (failed) throw new Error('private')
          return reply({ code: 'RESOURCE_NOT_EXISTS' }, 404)
        },
      },
    })
    await assert.rejects(refund(pay, {} as never), { name: 'RequestValidationError' })
    await assert.rejects(
      refund(pay, row.params as never, async () => {}),
      (e) =>
        e instanceof RefundPendingError &&
        e.original instanceof APIError &&
        e.original.message === '微信支付返回业务错误' &&
        e.original.code === 'FREQUENCY_LIMITED' &&
        e.check.name === (failed ? 'ConnectionError' : 'APIError'),
    )
    assert.deepEqual(calls, ['POST', 'GET'])
  }
})

test('通知应答兼容 Fetch Response 和 Node HTTP，204 无正文且 500 保留 JSON', async (t) => {
  for (const reply of [n.acknowledge(), n.reject()]) {
    const server = createServer((_req, res) => writeReply(res, reply))
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    t.after(() => {
      server.closeAllConnections()
      server.close()
    })
    const address = server.address()
    assert(address && typeof address === 'object')
    const endpoint = 'http://127.0.0.1:' + address.port
    for (const response of [new Response(reply.body, reply), await fetch(endpoint)]) {
      assert.equal(response.status, reply.status)
      if (reply.status === 204) assert.equal(response.body, null)
      else {
        assert.equal(response.headers.get('content-type'), 'application/json')
        assert.deepEqual(await response.json(), { code: 'FAIL', message: '处理失败' })
      }
    }
  }
})
