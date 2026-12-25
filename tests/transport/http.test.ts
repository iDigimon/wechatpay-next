import { test, type TestContext } from 'node:test'
import { createServer, type RequestListener } from 'node:http'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import pkg from '../../package.json' with { type: 'json' }
import WeChatPay, {
  AbortError,
  APIError,
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PartnerClient,
  type RequestDetails,
  ResponseValidationError,
  TimeoutError,
} from '../../src/index.js'
import { RequestsTransport } from '../../src/transport/requests.js'
import { config, headersFor, query, reply, routes, run, unpaid, verifyRequest } from '../helpers.js'

async function local(t: TestContext, handle: RequestListener) {
  const server = createServer(handle)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  return new RequestsTransport('http://127.0.0.1:' + (server.address() as AddressInfo).port)
}

const userAgent = 'wechatpay-next/' + pkg.version

test('全部直连和服务商路由在 HTTP 接收端携带当前包版本', async (t) => {
  const defaults = routes.filter((row) => row.variant === 'default')
  const observed: (string | undefined)[] = []
  const transport = await local(t, (req, res) => {
    req.resume()
    const row = defaults[observed.length]!
    observed.push(req.headers['user-agent'])
    const raw = row.success === null ? '' : JSON.stringify(row.success)
    res.writeHead(raw ? 200 : 204, headersFor(raw)).end(raw)
  })
  const merchant = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, transport })
  for (const row of defaults) {
    const pay = row.id.startsWith('v3.partner.') ? partner : merchant
    await run(pay, row.id, row.params)
  }
  assert.deepEqual(
    observed,
    defaults.map(() => userAgent),
  )
})

test('回环端验证原始路径、UTF-8 正文和真实签名', async (t) => {
  const received: { url: string; headers: Record<string, string>; body: Buffer; method: string }[] =
    []
  const transport = await local(t, async (req, res) => {
    const parts: Buffer[] = []
    for await (const part of req) parts.push(part)
    received.push({
      url: req.url!,
      headers: { Authorization: req.headers.authorization! },
      method: req.method!,
      body: Buffer.concat(parts),
    })
    const body = req.method === 'GET' ? JSON.stringify(unpaid) : '{"code_url":"weixin://test-pay"}'
    res.writeHead(200, headersFor(body))
    res.end(body)
  })
  const pay = new WeChatPay({ ...config, transport })
  const queryResult = await pay.transactions.get(query).withResponse()
  assert.equal(queryResult.response.headers.get('request-id'), 'req-1')
  const native = routes.find((x) => x.id.includes('native'))!
  assert.equal(
    (await pay.transactions.native.prepay(native.params as never)).code_url,
    'weixin://test-pay',
  )
  assert.equal(received.length, 2)
  for (const [i, r] of received.entries()) {
    const expected = i === 0 ? routes[0]! : native
    assert.equal(r.url, expected.target)
    assert.equal(r.method, i === 0 ? 'GET' : 'POST')
    assert.deepEqual(r.body.length ? JSON.parse(r.body.toString()) : null, expected.body)
    verifyRequest({
      method: i === 0 ? 'GET' : 'POST',
      target: r.url,
      body: r.body,
      headers: r.headers,
      signal: new AbortController().signal,
    })
  }
})

test('HTTP 适配器不重新编码目标，不跟随跳转，不吞 403 正文', async (t) => {
  const urls: string[] = []
  const transport = await local(t, (req, res) => {
    urls.push(req.url!)
    if (req.url === '/v3/jump') {
      res.writeHead(302, { location: '/leak' })
      res.end()
      return
    }
    const body = '{"code":"NO_AUTH","message":"服务拒绝"}'
    res.writeHead(403, headersFor(body))
    res.end(body)
  })
  const target = '/v3/test/a%7Cb?token=A%2fb&x=1&x=2&space=a%20b'
  const send = (target: string) =>
    transport.send({ method: 'GET', target, headers: {}, signal: new AbortController().signal })
  const redirect = await send('/v3/jump')
  assert.equal(redirect.status, 302)
  await redirect.body?.cancel()
  await (await send(target)).text()
  const pay = new WeChatPay({ ...config, transport })
  await assert.rejects(
    pay.transactions.get(query),
    (e) => e instanceof APIError && e.code === 'NO_AUTH' && e.status === 403,
  )
  assert.deepEqual(urls, ['/v3/jump', target, routes[0]!.target])
  for (const path of [
    'https://other.example',
    '/v3/../leak',
    '/v3/x#part',
    '/v3/a%2fb',
    '//other.example/x',
    '/v3/a\\\\b',
  ])
    assert.throws(() => send(path), ConfigurationError)
  assert.throws(() => new RequestsTransport('http://localhost'), ConfigurationError)
})

test('拒绝未读完的响应时立即关闭连接，不等待服务端继续发送', async (t) => {
  const closed: Promise<unknown>[] = []
  const transport = await local(t, (_req, res) => {
    closed.push(once(res, 'close', { signal: AbortSignal.timeout(2000) }))
    if (closed.length === 1) res.writeHead(421)
    else res.writeHead(200, { ...headersFor('{}'), 'content-length': '2097153' })
    res.flushHeaders()
  })
  const pay = new WeChatPay({ ...config, transport })
  await assert.rejects(pay.transactions.get(query), HTTPError)
  await closed[0]
  await assert.rejects(pay.transactions.get(query), ResponseValidationError)
  await closed[1]
  assert.equal(closed.length, 2)
})

test('重定向被执行器拒绝，断流归为连接失败', async (t) => {
  let count = 0
  const transport = await local(t, (_req, res) => {
    if (++count === 1) {
      res.writeHead(302, { location: '/not-allowed' })
      res.end()
      return
    }
    res.writeHead(200, headersFor('{}'))
    res.write('{')
    setImmediate(() => res.destroy())
  })
  const pay = new WeChatPay({ ...config, transport })
  await assert.rejects(pay.transactions.get(query), HTTPError)
  await assert.rejects(pay.transactions.get(query), ConnectionError)
  assert.equal(count, 2)
})

for (const stage of ['headers', 'body']) {
  test('慢 ' + stage + ' 的时限和取消覆盖整个请求', async (t) => {
    let count = 0
    const controller = new AbortController()
    const transport = await local(t, (_req, res) => {
      if (stage === 'body') {
        res.writeHead(200, headersFor('{}'))
        res.write('{')
      }
      if (++count === 2) setTimeout(() => controller.abort(), 15)
    })
    const pay = new WeChatPay({ ...config, transport })
    await assert.rejects(pay.transactions.get(query, { timeout: 250, maxRetries: 1 }), TimeoutError)
    await assert.rejects(
      pay.transactions.get(query, { timeout: 2000, signal: controller.signal }),
      AbortError,
    )
    assert.equal(count, 2)
  })
}
test('限长同时检查声明和实际读取量，释放失败流', async () => {
  for (const declared of [true, false]) {
    let cancelled = false
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        if (!declared) c.enqueue(new Uint8Array(2097153))
      },
      cancel() {
        cancelled = true
      },
    })
    const headers = new Headers(headersFor('fake'))
    if (declared) headers.set('content-length', '2097153')
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return new Response(body, { headers })
        },
      },
    })
    await assert.rejects(client.transactions.get(query), ResponseValidationError)
    assert(cancelled)
  }
})
test('单次选项覆盖默认配置，网络错误后重试再签名', async () => {
  let count = 0
  const pay = new WeChatPay({
    ...config,
    timeout: 1,
    transport: {
      async send() {
        if (++count === 1) throw Object.assign(new Error('connection'), { code: 'ECONNRESET' })
        return reply(unpaid)
      },
    },
  })
  await pay.transactions.get(query, { maxRetries: 1, timeout: 2000 })
  assert.equal(count, 2)
})

for (const failure of [421, 307, 'disconnect'] as const) {
  test('回环端每次写操作只收到一次 POST，故障为 ' + failure, async (t) => {
    const received: string[] = []
    const observed: number[] = []
    const transport = await local(t, async (req, res) => {
      for await (const _part of req) {
        /* 读完再模拟连接故障 */
      }
      received.push(req.method + ' ' + req.url)
      if (failure === 'disconnect') res.destroy()
      else res.writeHead(failure, { location: '/unexpected' }).end()
    })
    const options = {
      ...config,
      transport,
      onRequest: (x: RequestDetails) => observed.push(x.attempt),
    }
    const merchant = new WeChatPay(options)
    const partner = new PartnerClient(options)
    const writes = routes.filter((r) => r.body && r.variant === 'default')
    assert.equal(writes.length, 8)
    for (const row of writes) {
      for (const maxRetries of [0, 2]) {
        const before = received.length
        const pay = row.id.startsWith('v3.partner.') ? partner : merchant
        const call = run(pay, row.id, row.params, { maxRetries })
        await assert.rejects(
          call,
          failure === 'disconnect' ? ConnectionError : { name: 'HTTPError', status: failure },
        )
        assert.deepEqual(received.slice(before), ['POST ' + row.target])
        assert.deepEqual(observed.slice(before), [1])
      }
    }
  })
}

test('回环 GET 重试按实际请求重新签名和观测，421 直接上报', async (t) => {
  const observed: number[] = []
  const auth: string[] = []
  const transport = await local(t, (req, res) => {
    auth.push(req.headers.authorization!)
    if (auth.length === 1) res.writeHead(421).end()
    else if (auth.length === 2) res.destroy()
    else {
      const raw = JSON.stringify(unpaid)
      res.writeHead(200, headersFor(raw)).end(raw)
    }
  })
  const pay = new WeChatPay({
    ...config,
    transport,
    maxRetries: 1,
    onRequest: (x) => observed.push(x.attempt),
  })
  await assert.rejects(pay.transactions.get(query), { name: 'HTTPError', status: 421 })
  assert.equal(auth.length, 1)
  await pay.transactions.get(query)
  assert.deepEqual(observed, [1, 1, 2])
  assert.equal(new Set(auth).size, 3)
})

test('传输实现可明确标记临时故障，包括在读取流时发生的故障', async () => {
  for (const stage of ['send', 'read']) {
    const agents: (string | undefined)[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(request) {
          agents.push(request.headers['User-Agent'])
          if (agents.length === 2) return reply(unpaid)
          const error = new ConnectionError('transport', true)
          if (stage === 'send') throw error
          const stream = new ReadableStream({
            start(controller) {
              controller.error(error)
            },
          })
          return new Response(stream, { headers: headersFor('') })
        },
      },
    })
    await pay.transactions.get(query, { maxRetries: 1 })
    assert.deepEqual(agents, [userAgent, userAgent])
  }
})

test('发送和读流的连接错误保留 retryable，并使用与观测事件相同的操作名', async () => {
  for (const stage of ['send', 'read']) {
    for (const retryable of [true, false]) {
      const observed: RequestDetails[] = []
      const original = new ConnectionError('adapter', retryable)
      const pay = new WeChatPay({
        ...config,
        onRequest: (event) => observed.push(event),
        transport: {
          async send() {
            if (stage === 'send') throw original
            const stream = new ReadableStream({ start: (controller) => controller.error(original) })
            return new Response(stream, { headers: headersFor('') })
          },
        },
      })
      await assert.rejects(pay.transactions.get(query), (error) => {
        assert(error instanceof ConnectionError)
        assert.notEqual(error, original)
        assert.equal(error.retryable, retryable)
        assert.equal(error.operation, routes[0]!.id)
        assert.equal(observed[0]?.operation, error.operation)
        assert.equal(observed[0]?.status, stage === 'send' ? undefined : 200)
        return true
      })
    }
  }
})

test('固定的传输错误、配置错误和未知断流不重试，不透传错误详情', async () => {
  for (const error of [
    new TypeError('private'),
    new Error('private'),
    Object.assign(new Error('private'), { code: 'ERR_INVALID_ARG_TYPE' }),
    Object.defineProperty(new Error('private'), 'code', {
      get() {
        throw new Error('private')
      },
    }),
    new ConfigurationError('transport'),
    'stream',
  ]) {
    let count = 0
    const pay = new WeChatPay({
      ...config,
      maxRetries: 2,
      transport: {
        async send() {
          count++
          if (error === 'stream')
            return new Response(
              new ReadableStream({
                start(controller) {
                  controller.error(new Error('private'))
                },
              }),
              { headers: headersFor('') },
            )
          throw error
        },
      },
    })
    await assert.rejects(pay.transactions.get(query), (e) => {
      if (error instanceof ConfigurationError) return e === error
      return e instanceof ConnectionError && !e.retryable && !String(e).includes('private')
    })
    assert.equal(count, 1)
  }
})
