import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  APIError,
  APIPromise,
  ConnectionError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import { config, contracts, reply, routes, run, verifyRequest, v } from '../helpers.js'

for (const row of routes) {
  const contract = contracts.find((x) => x.id === row.id)!
  test(row.id + ' ' + row.variant + ' 精确路由、签名与共享执行', async () => {
    const requests: TransportRequest[] = []
    const client = new WeChatPay({
      ...config,
      transport: {
        async send(r) {
          requests.push(r)
          return reply(row.success, contract.status)
        },
      },
    })
    const original = structuredClone(row.params)
    const call = run(client, row.id, row.params)
    assert(call instanceof APIPromise)
    const wrapped = await call.withResponse()
    assert.equal(await call, wrapped.data)
    assert.deepEqual(wrapped.data, row.success ?? undefined)
    assert.equal(wrapped.response.status, contract.status)
    assert.equal(wrapped.response.headers.get('request-id'), 'req-1')
    assert.deepEqual([...wrapped.response.headers.keys()], ['content-type', 'request-id'])
    assert(!('url' in wrapped.response))
    assert.equal(requests.length, 1)
    const request = requests[0]!
    assert.equal(request.method, contract.method)
    assert.equal(request.target, row.target)
    assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
    assert.equal(request.headers.Accept, 'application/json')
    assert.equal(request.headers['Content-Type'], row.body ? 'application/json' : undefined)
    assert.deepEqual(request.body ? JSON.parse(request.body.toString()) : null, row.body)
    verifyRequest(request)
    assert.deepEqual(row.params, original)
  })
  test(row.id + ' ' + row.variant + ' 平台拒绝不会重放', async () => {
    let calls = 0
    const client = new WeChatPay({
      ...config,
      maxRetries: 2,
      transport: {
        async send() {
          calls++
          return reply(row.failure.body, row.failure.status)
        },
      },
    })
    await assert.rejects(
      run(client, row.id, row.params).withResponse(),
      (e: unknown) =>
        e instanceof APIError &&
        e.code === row.failure.body.code &&
        e.operation === row.id &&
        e.status === row.failure.status &&
        e.requestId === 'req-1',
    )
    assert.equal(calls, 1)
  })
  test(row.id + ' ' + row.variant + ' 不接受缺签响应或错误模型', async () => {
    for (const invalid of [
      new Response(null, { status: contract.status }),
      reply({}, contract.status),
    ]) {
      const client = new WeChatPay({
        ...config,
        transport: {
          async send() {
            return invalid
          },
        },
      })
      if (contract.status === 204 && invalid.headers.has('wechatpay-signature')) {
        // 使用非空报文的签名验证空应答
        await assert.rejects(run(client, row.id, row.params), SignatureError)
      } else
        await assert.rejects(
          run(client, row.id, row.params),
          invalid.headers.has('wechatpay-signature') ? ResponseValidationError : SignatureError,
        )
    }
  })
  if (!contract.retry)
    test(row.id + ' 写请求断连只发一次', async () => {
      let calls = 0
      const client = new WeChatPay({
        ...config,
        maxRetries: 3,
        transport: {
          async send() {
            calls++
            throw new Error('socket closed')
          },
        },
      })
      await assert.rejects(run(client, row.id, row.params), ConnectionError)
      assert.equal(calls, 1)
    })
}
