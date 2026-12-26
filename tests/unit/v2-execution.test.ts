import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ConfigurationError,
  HTTPError,
  ConnectionError,
  PayV2Client,
  RequestValidationError,
  type RequestDetails,
} from '../../src/v2/index.js'
import { config, base, order, xml } from '../v2-helpers.js'

test('V2 成功、HTTP 失败和连接异常各发一次脱敏事件，观测器异常不改变结果', async () => {
  const events: RequestDetails[] = []
  let calls = 0
  const client = new PayV2Client({
    ...config,
    onRequest(event) {
      events.push(event)
      if (events.length === 1) throw new Error('observer')
      return Promise.reject(new Error('observer'))
    },
    transport: {
      async send() {
        calls++
        if (calls === 1)
          return new Response(xml({ ...base, ...order, trade_state: 'NOTPAY' }, 'MD5'), {
            headers: { 'content-type': 'text/xml; charset=utf-8', 'set-cookie': 'hidden=1' },
          })
        if (calls === 2) return new Response('hidden', { status: 503 })
        throw new Error('private')
      },
    },
  })
  const { orderQuery } = client.pay
  const { data, response } = await orderQuery(order).withResponse()
  assert.equal(data.trade_state, 'NOTPAY')
  assert.deepEqual([...response.headers], [['content-type', 'text/xml; charset=utf-8']])
  await assert.rejects(orderQuery(order), HTTPError)
  await assert.rejects(orderQuery(order), ConnectionError)
  assert.equal(calls, 3)
  assert.deepEqual(
    events.map((event) => event.status),
    [200, 503, undefined],
  )
  for (const { durationMs, status, ...rest } of events) {
    assert(durationMs >= 0)
    assert.deepEqual(rest, { protocol: 'v2', operation: 'v2.pay.orderQuery', attempt: 1 })
    if (status === undefined) assert(!Object.hasOwn(events[2]!, 'status'))
  }
})

test('V2 仅接受合法时限和信号，参数校验失败不会启动传输或触发观测器', async () => {
  for (const patch of [{ onRequest: 'log' }, { timeout: 0 }, { timeout: 2_147_483_648 }]) {
    assert.throws(() => new PayV2Client({ ...config, ...patch } as never), ConfigurationError)
  }
  let attempts = 0
  const client = new PayV2Client({
    ...config,
    onRequest() {
      attempts++
    },
    transport: {
      async send() {
        attempts++
        throw new Error()
      },
    },
  })
  for (const options of [
    { timeout: -1 },
    { timeout: 1.2 },
    { signal: {} },
    { maxRetries: 1 },
    null,
    {
      get timeout() {
        throw new Error('getter called')
      },
    },
  ])
    await assert.rejects(client.pay.orderQuery(order, options as never), RequestValidationError)
  assert.equal(attempts, 0)
})
