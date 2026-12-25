import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import { ExampleOrders, receive } from '../../examples/notifications.js'
import { closeIfUnpaid, miniapp, native, refund } from '../../examples/merchant.js'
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
