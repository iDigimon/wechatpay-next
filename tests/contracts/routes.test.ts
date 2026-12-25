import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  APIError,
  APIPromise,
  PartnerClient,
  ConnectionError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import { config, contracts, reply, routes, run, verifyRequest, v } from '../helpers.js'

for (const row of routes) {
  const contract = contracts.find((x) => x.id === row.id)!
  const Client = contract.role === 'partner' ? PartnerClient : WeChatPay
  test(row.id + ' ' + row.variant + ' 精确路由、签名与共享执行', async () => {
    const requests: TransportRequest[] = []
    const client = new Client({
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
    const client = new Client({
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
      const client = new Client({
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
      const client = new Client({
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

test('解构 V3 资源方法后可直接调用或传作回调，保留客户端身份和响应包装', async () => {
  const options = {
    ...config,
    transport: {
      async send(request: TransportRequest) {
        verifyRequest(request)
        const row = routes.find((entry) => entry.target === request.target)
        assert(row)
        return reply(row.success, row.success === null ? 204 : 200)
      },
    },
  }
  const merchant = new WeChatPay(options)
  const partner = new PartnerClient(options)
  const { get, close, native } = merchant.transactions
  const { get: partnerGet, jsapi } = partner.transactions
  const { prepay: nativePrepay } = native
  const { prepay: jsapiPrepay } = jsapi
  const query = { out_trade_no: 'T2026122501' }
  const sub = { sub_mchid: '1900000109' }
  const order = {
    ...query,
    description: '示例商品',
    amount: { total: 125 },
    notify_url: 'https://example.test/notify',
  }
  const call = get(query)
  assert(call instanceof APIPromise)
  assert.equal((await call.withResponse()).data.out_trade_no, query.out_trade_no)
  const result = await Promise.resolve({ ...query, ...sub }).then(partnerGet)
  assert.equal(result.sub_mchid, sub.sub_mchid)
  assert.equal(await close({ out_trade_no: 'T2026122502' }), undefined)
  assert((await nativePrepay(order)).code_url)
  const { prepay_id } = await jsapiPrepay({ ...order, ...sub, payer: { sp_openid: 'payer' } })
  const { payment } = partner.frontend
  assert.equal((await payment({ channel: 'jsapi', prepay_id })).appId, config.appId)
})
