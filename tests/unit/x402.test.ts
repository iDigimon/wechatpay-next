import assert from 'node:assert/strict'
import { createPublicKey, verify } from 'node:crypto'
import { test } from 'node:test'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { inspect } from 'node:util'
import { systemSources } from '../../src/auth/shared.js'
import X402Client, {
  Client,
  Credentials,
  OrderAPI,
  AbortError,
  APIPromise,
  ConfigurationError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  X402APIError,
  type X402Credentials,
  type X402PreorderParams,
  type X402RequestDetails,
  type X402Transport,
  type X402TransportRequest,
} from '../../src/x402/index.js'
import fixture from '../fixtures/x402.json' with { type: 'json' }

const { developerId, pubKeyId, developerPrivateKey, success, timestamp, nonce } = fixture
const credentials: X402Credentials = {
  developerPlatform: 'SKILLHUB',
  developerId,
  pubKeyId,
  developerPrivateKey,
}
const params = fixture.params as X402PreorderParams
const base = params.payment_required
const current = (): X402PreorderParams => ({
  payment_required: { ...base, expires_at: String(systemSources.now() + 300) },
})
function client(send: X402Transport['send'] = async () => Response.json(success)) {
  return new X402Client({ ...credentials, transport: { send } })
}

test('独立入口只接受开发者凭据，拒绝商户配置、域名覆盖与重放策略', () => {
  assert(new X402Client(credentials) instanceof X402Client)
  for (const config of [
    undefined,
    null,
    {},
    { mchId: '123', merchantPrivateKey: developerPrivateKey },
    ...[
      { mchId: '123' },
      { appId: 'app' },
      { apiV3Key: 'key' },
      { partnerType: 'platform' },
      { merchantPrivateKey: developerPrivateKey },
      { baseURL: 'https://other.example' },
      { origin: 'https://api.mch.weixin.qq.com' },
      { maxRetries: 0 },
      { transport: {} },
      { transport: null },
      { timeout: 0 },
      { onRequest: 'not a function' },
    ].map((extra) => ({ ...credentials, ...extra })),
  ]) {
    assert.throws(() => new X402Client(config as never), ConfigurationError)
  }
})

test('开发者发送的字节、认证头与 OpenSSL 向量一致，元数据无凭据', async (t) => {
  t.mock.method(systemSources, 'now', () => timestamp)
  t.mock.method(systemSources, 'nonce', () => nonce)
  const sent: X402TransportRequest[] = []
  const details: X402RequestDetails[] = []
  const developer = new X402Client({
    ...credentials,
    transport: {
      async send(request) {
        sent.push(request)
        return Response.json(success, {
          headers: { 'set-cookie': success.payment_code, 'request-id': developerId },
        })
      },
    },
    onRequest(detail) {
      details.push(detail)
      throw new Error('observer')
    },
  })
  const { preorder } = developer
  const pending = preorder(params)
  assert(pending instanceof APIPromise)
  const { data, response } = await pending.withResponse()
  assert.equal(data, await pending)
  assert.equal(data.payment_code, success.payment_code)
  assert(Object.isFrozen(data))
  assert.deepEqual(Object.keys(data), [])
  assert.equal(response.status, 200)
  assert.deepEqual([...response.headers], [])
  assert.equal(sent.length, 1)
  const request = sent[0]!
  assert.equal(request.origin, 'https://aipay.wxpapp.weixin.qq.com')
  assert.equal(request.target, '/aipay/preorder')
  assert.equal(request.method, 'POST')
  assert.equal(request.body.toString(), fixture.body)
  assert.deepEqual(request.headers, {
    Authorization: fixture.authorization,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  })
  assert.equal(details.length, 1)
  const { durationMs, ...meta } = details[0]!
  assert(durationMs >= 0)
  assert.deepEqual(meta, { operation: 'x402.preorder', protocol: 'x402', attempt: 1, status: 200 })
  for (const value of [
    JSON.stringify({ developer, data, response, details }),
    inspect({ developer, pending, data, details }),
  ])
    for (const marker of [
      developerId,
      pubKeyId,
      'PRIVATE KEY',
      success.payment_code,
      nonce,
      'pay_data',
    ])
      assert(!value.includes(marker))
})

test('每次生成独立随机串，签名绑定实际 UTF-8 字节和本次请求', async () => {
  const requests: X402TransportRequest[] = []
  const dev = client(async (request) => {
    requests.push(request)
    return Response.json(success)
  })
  const input = current()
  input.payment_required.skill_info = { skill_version: '1.0.0', skill_id: '商品付款' }
  await Promise.all([dev.preorder(input), dev.preorder(input)])
  assert.equal(requests.length, 2)
  const nonces = new Set()
  for (const { headers, body } of requests) {
    const [, random, seconds, signature] =
      /nonce_str="(\w{32})",timestamp="(\d+)",signature="([^"]+)"$/.exec(headers.Authorization!)!
    nonces.add(random)
    const message = Buffer.concat([
      Buffer.from('POST\n/aipay/preorder\n' + seconds + '\n' + random + '\n'),
      body,
      Buffer.from('\n'),
    ])
    assert(
      verify(
        'RSA-SHA256',
        message,
        createPublicKey(developerPrivateKey),
        Buffer.from(signature!, 'base64'),
      ),
    )
    assert.deepEqual(JSON.parse(body.toString()), input)
  }
  assert.equal(nonces.size, 2)
})

test('Native 下单与调起专页的三种 /up 链接均按原值登记，禁止替换主机', async () => {
  const links = ['wxpay', 'pay.weixin.qq.com', 'pay.wechatpay.cn'].map(
    (host) => 'weixin://' + host + '/bizpayurl/up?pr=NwY5Mz9&groupid=00',
  )
  const received: string[] = []
  const dev = client(async ({ body }) => {
    received.push(JSON.parse(body.toString()).payment_required.pay_items[0].pay_data.value)
    return Response.json(success)
  })
  const call = (value: string) =>
    dev.preorder({
      payment_required: {
        ...current().payment_required,
        pay_items: [{ product_id: 'sku', pay_data: { type: 'code_url', value } }],
      },
    })
  for (const value of links) await call(value)
  for (const value of [
    'weixin://pay.weixin.qq.com.evil/bizpayurl/up?pr=x',
    'weixin://wxpay/bizpayurl/up?pr=&groupid=00',
    'weixin://u@wxpay/bizpayurl/up?pr=x',
  ])
    await assert.rejects(call(value), RequestValidationError)
  assert.deepEqual(received, links)
})

test('拒绝缺失、混用或变形的字段，不触发访问器、签名或网络', async (t) => {
  t.mock.method(systemSources, 'now', () => timestamp)
  const random = t.mock.method(systemSources, 'nonce')
  const send = t.mock.fn(async () => Response.json(success))
  const dev = client(send)
  const item = base.pay_items[0]!
  let reads = 0
  const getter = {
    get product_id() {
      reads++
      return 'x'
    },
    pay_data: item.pay_data,
  }
  const sparse = Array(2)
  sparse[0] = item
  const arrayGetter = Object.defineProperty([], 0, {
    get() {
      reads++
      return item
    },
  })
  const badItems = [
    [],
    {},
    sparse,
    arrayGetter,
    [getter],
    [null],
    [item, {}],
    [Object.create(item)],
    [Object.assign({}, item, { extra: true })],
    ...['', '  ', 'a'.repeat(65), 'x\r', '\ud800', null, 0].map((product_id) => [
      { ...item, product_id },
    ]),
    ...[
      null,
      {},
      { ...item.pay_data, amount: 1 },
      ...[
        ['invalid', 'wx1'],
        ['prepay_id', ''],
        ['prepay_id', 'a'.repeat(65)],
        ['prepay_id', 123],
        ['prepay_id', 'https://wx.tenpay.com/pay'],
        ['code_url', 'wx123'],
        ['code_url', 'weixin://wxpay/bizpayurl?pr='],
        ['h5_url', 'http://wx.tenpay.com/pay'],
        ['h5_url', 'https://a:b@wx.tenpay.com/pay'],
        ['h5_url', 'https://u@wx.tenpay.com/pay'],
        ['h5_url', 'https://@wx.tenpay.com/pay'],
        ['h5_url', 'https://wx.tenpay.com:0/pay'],
        ['h5_url', 'https://a:xxx/pay'],
        ['h5_url', 'https://wx.tenpay.com/\\'],
        ['h5_url', 'https://wx.tenpay.com/p#id'],
        ['h5_url', 'https://wx.tenpay.com/' + 'x'.repeat(50)],
      ].map(([type, value]) => ({ type, value })),
    ].map((pay_data) => [{ ...item, pay_data }]),
  ]
  const invalid = [
    null,
    [],
    {},
    'x',
    base,
    { ...params, mchid: 'secret' },
    { payment_required: null },
    ...[
      { skill_info: {} },
      { skill_info: { ...base.skill_info, skill_version: '' } },
      { skill_info: { ...base.skill_info, skill_id: 'x'.repeat(65) } },
      { pay_type: 'TRANSFER' },
      { pay_mode: 'PAY' },
      { developer_id: 'dev' },
      { mchid: 'm' },
      { notify_url: 'url' },
      ...badItems.map((pay_items) => ({ pay_items })),
      ...[
        undefined,
        1747901100,
        '',
        '1747900200',
        '1747900199',
        '1747901101',
        '1747900200000',
        '01747901100',
        '1747900201.0',
        '1747900201e0',
      ].map((expires_at) => ({ expires_at })),
    ].map((change) => ({ payment_required: { ...base, ...change } })),
  ]
  for (const input of invalid)
    await assert.rejects(dev.preorder(input as never), RequestValidationError)
  for (const opts of [
    { maxRetries: 0 },
    { maxRetries: 1 },
    { headers: {} },
    { timeout: -1 },
    { signal: {} },
    null,
  ])
    await assert.rejects(dev.preorder(params, opts as never), RequestValidationError)
  assert.equal(reads, 0)
  assert.equal(random.mock.callCount(), 0)
  assert.equal(send.mock.callCount(), 0)
})

test('支付码只能由原客户端交付一次，HTTP 402 或 200 均支持原值双投递', async () => {
  const payment_code = 'AbCd-_+/='.repeat(7) + 'X'
  const dev = client(async () => Response.json({ payment_code }))
  const other = client()
  for (const status of [402, 200] as const) {
    const result = await dev.preorder(current())
    const { paymentRequired } = dev
    assert.throws(() => other.paymentRequired(result), RequestValidationError)
    assert.throws(() => paymentRequired({ payment_code }), RequestValidationError)
    assert.throws(() => paymentRequired({ ...result }), RequestValidationError)
    for (const options of [
      { status: 301 },
      { includeBody: 1 },
      { status: '200' },
      { client: 'other' },
      null,
    ])
      assert.throws(() => paymentRequired(result, options as never), RequestValidationError)
    const reply = paymentRequired(result, { status, includeBody: true })
    assert.equal(reply.status, status)
    assert.equal(reply.headers.get('Cache-Control'), 'no-store')
    assert.equal(reply.headers.get('WeixinPay-Required'), payment_code)
    assert.deepEqual(await reply.json(), { 'WeixinPay-Required': payment_code })
    assert.throws(() => paymentRequired(result), RequestValidationError)
    assert.throws(() => result.payment_code, RequestValidationError)
  }
  const reply = dev.paymentRequired(await dev.preorder(current()))
  assert.equal(reply.status, 402)
  assert.equal(reply.body, null)
})

test('到达请求指定的截止秒时拒绝延迟到达的应答与延迟交付', async (t) => {
  let now = timestamp
  t.mock.method(systemSources, 'now', () => now)
  const dev = client()
  const result = await dev.preorder(params)
  now += 899
  assert.equal(result.payment_code, success.payment_code)
  now++
  assert.throws(() => dev.paymentRequired(result), RequestValidationError)
  now = timestamp
  assert.throws(() => result.payment_code, RequestValidationError)
  const late = client(async () => {
    now++
    return Response.json(success)
  })
  await assert.rejects(
    late.preorder({ payment_required: { ...base, expires_at: String(timestamp + 1) } }),
    ResponseValidationError,
  )
})

test('只认可预下单成功结构，拒绝商户应答、身份混入、非法编码与不可安全投递的凭据', async () => {
  const consumed = Response.json(success)
  await consumed.text()
  const locked = Response.json(success)
  const reader = locked.body!.getReader()
  const responses = [
    ...[
      null,
      [],
      {},
      fixture.error,
      { prepay_id: 'wx123' },
      { ...success, mchid: 'other' },
      { ...success, developer_id: 'other' },
      { ...success, expires_at: '1' },
      { ...success, code: 'FAIL' },
      ...[0, null, {}, '', ' ', 'abc\r\nx:y', 'a'.repeat(65), '\u0000', '支付码', 'x '].map(
        (payment_code) => ({ payment_code }),
      ),
    ].map((v) => Response.json(v)),
    new Response('not-json'),
    new Response(new Uint8Array([255])),
    new Response(null),
    new Response('x'.repeat(16385)),
    Response.json(success, { headers: { 'content-length': '20000' } }),
    consumed,
    locked,
    Object.defineProperty(Response.json(success), 'redirected', { value: true }),
    Object.defineProperty(Response.json(success), 'url', {
      value: 'https://api.mch.weixin.qq.com/aipay/preorder',
    }),
    {} as Response,
  ]
  for (const response of responses)
    await assert.rejects(client(async () => response).preorder(current()), ResponseValidationError)
  reader.releaseLock()
  const direct = Object.defineProperty(Response.json(success), 'url', {
    value: 'https://aipay.wxpapp.weixin.qq.com/aipay/preorder',
  })
  assert.equal(
    (await client(async () => direct).preorder(current())).payment_code,
    success.payment_code,
  )
})

test('两种订单入口均拒绝重复凭证字段、非原始编码和不完整的响应', async () => {
  for (const modern of [true, false]) {
    let response: Response
    const transport = {
      async send() {
        return response
      },
    }
    const api = modern
      ? new OrderAPI(new Client({ credentials: new Credentials(credentials), transport }))
      : new X402Client({ ...credentials, transport })
    for (response of [
      new Response('{"payment_code":"A","payment_code":"B"}'),
      new Response('{"payment_code":"A","payment_\\u0063ode":"B"}'),
      Response.json(success, { headers: { 'Content-Encoding': 'gzip' } }),
      Response.json(success, { headers: { 'Content-Length': '1' } }),
      Response.json(success, { headers: { 'Content-Length': '999' } }),
    ]) {
      await assert.rejects(api.preorder(current()), ResponseValidationError)
    }
    response = new Response('{"code":"A","code":"B","message":"x"}', { status: 400 })
    await assert.rejects(api.preorder(current()), HTTPError)
    const raw = JSON.stringify(success)
    response = new Response(raw, {
      headers: { 'Content-Length': String(Buffer.byteLength(raw)), 'Content-Encoding': 'Identity' },
    })
    assert.equal((await api.preorder(current())).payment_code, success.payment_code)
  }
})

test('4xx 逻辑错误和 5xx 系统错误只保留状态与合规错误码，不向外透传原文', async () => {
  for (const [status, code] of [
    [400, 'PARAM_ERROR'],
    [401, 'SIGN_ERROR'],
    [403, 'NO_AUTH'],
    [500, fixture.error.code],
  ] as const) {
    const send = async () =>
      Response.json(
        { code, message: success.payment_code, detail: fixture.authorization },
        { status },
      )
    await assert.rejects(client(send).preorder(current()).withResponse(), (error) => {
      assert(error instanceof X402APIError)
      assert.equal(error.status, status)
      assert.equal(error.code, code)
      assert(!inspect(error).includes(success.payment_code))
      assert(!JSON.stringify(error).includes(fixture.authorization))
      return true
    })
  }
})

test('拒绝其他成功状态、跳转和非标准错误，421、5xx 均不重发', async (t) => {
  for (const status of [201, 204, 301, 302, 307, 308, 400, 421, 502, 503]) {
    const send = t.mock.fn(
      async () =>
        new Response(status === 204 ? null : '<html>bad gateway</html>', {
          status,
          headers: { location: 'https://example.org' },
        }),
    )
    await assert.rejects(client(send).preorder(current()), { name: 'HTTPError', status })
    assert.equal(send.mock.callCount(), 1)
  }
  for (const body of [
    null,
    success,
    { code: 'BAD\n', message: 'x' },
    { code: 'AUTH_ERROR', message: '' },
    { code: 'AUTH_ERROR', message: 'x'.repeat(257) },
    { code: 'SYSTEM_ERROR' },
  ])
    await assert.rejects(
      client(async () => Response.json(body, { status: 400 })).preorder(current()),
      HTTPError,
    )
  await assert.rejects(
    client(async () =>
      Response.json({ code: 'UNKNOWN', message: 'failed' }, { status: 500 }),
    ).preorder(current()),
    HTTPError,
  )
})

test('发送与读流阶段断连均不重试，过滤传输层的异常和附带数据', async (t) => {
  const error = Object.assign(new Error(success.payment_code), {
    code: 'ECONNRESET',
    body: fixture.body,
  })
  const stream = (e: Error) =>
    new Response(
      new ReadableStream({
        start(controller) {
          controller.error(e)
        },
      }),
    )
  for (const send of [
    async () => {
      throw error
    },
    async () => stream(error),
  ]) {
    const observed = t.mock.fn(send)
    await assert.rejects(client(observed).preorder(current()), (e) => {
      assert(e instanceof ConnectionError && !e.retryable)
      assert(!inspect(e).includes(success.payment_code))
      assert(!inspect(e).includes('pay_data'))
      return true
    })
    assert.equal(observed.mock.callCount(), 1)
  }
  const cause = Object.assign(new ResponseValidationError(success.payment_code), {
    body: fixture.body,
  })
  await assert.rejects(client(async () => stream(cause)).preorder(current()), (e) => {
    assert(e instanceof ResponseValidationError)
    assert.equal(e.operation, 'x402.preorder')
    assert(!('body' in e))
    return true
  })
})

test('传输忽略中止或超时时只释放一次迟到的正文，迟到的拒绝不影响结果', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const outcome of ['abort', 'timeout', 'failure', 'success']) {
    const controller = new AbortController()
    const { promise, resolve, reject } = Promise.withResolvers<Response>()
    const send = t.mock.fn(() => promise)
    const observe = t.mock.fn()
    const dev = new X402Client({ ...credentials, transport: { send }, onRequest: observe })
    const call = dev.preorder(current(), { signal: controller.signal, timeout: 5000 })
    if (outcome !== 'success') {
      if (outcome === 'timeout') t.mock.timers.tick(5000)
      else controller.abort()
      await assert.rejects(call, outcome === 'timeout' ? TimeoutError : AbortError)
    }
    const cancel = t.mock.fn()
    if (outcome === 'failure') reject(new Error('迟到的传输错误'))
    else {
      resolve(
        new Response(
          new ReadableStream({
            start(stream) {
              if (outcome === 'success') {
                stream.enqueue(Buffer.from(JSON.stringify(success)))
                stream.close()
              }
            },
            cancel,
          }),
        ),
      )
    }
    if (outcome === 'success') assert.equal((await call).payment_code, success.payment_code)
    await nextTurn()
    assert.equal(cancel.mock.callCount(), outcome === 'abort' || outcome === 'timeout' ? 1 : 0)
    assert.equal(send.mock.callCount(), 1)
    assert.equal(observe.mock.callCount(), 1)
  }
})

test('超时覆盖发送与读流，支持主动取消，预先取消时不发送', async () => {
  let calls = 0
  const never = () => new Promise<Response>(() => {})
  const dev = client(() => {
    calls++
    return never()
  })
  await assert.rejects(
    dev.preorder(current(), { signal: AbortSignal.abort(success.payment_code) }),
    AbortError,
  )
  assert.equal(calls, 0)
  const abort = new AbortController()
  const pending = dev.preorder(current(), { signal: abort.signal })
  abort.abort()
  await assert.rejects(pending, AbortError)
  assert.equal(calls, 1)
  await assert.rejects(dev.preorder(current(), { timeout: 150 }), TimeoutError)
  assert.equal(calls, 2)
  const slow = client(async () => new Response(new ReadableStream()))
  await assert.rejects(slow.preorder(current(), { timeout: 150 }), TimeoutError)
})

test('x402 凭据快照和订单 API 共享同一客户端的交付资格，兼容原客户端', async (t) => {
  t.mock.method(systemSources, 'now', () => timestamp)
  t.mock.method(systemSources, 'nonce', () => nonce)
  const input = { ...credentials, developerPrivateKey: Buffer.from(developerPrivateKey) }
  const snapshot = new Credentials(input)
  input.developerId = 'changed'
  input.developerPrivateKey.fill(0)
  const send = t.mock.fn(async (request: X402TransportRequest) => {
    assert.equal(request.headers.Authorization, fixture.authorization)
    assert.equal(request.body.toString(), fixture.body)
    return Response.json(success)
  })
  const options = { credentials: snapshot, transport: { send } }
  const session = new Client(options)
  const { preorder } = new OrderAPI(session)
  const { paymentRequired } = new OrderAPI(session)
  const other = new OrderAPI(new Client(options))
  const legacy = new X402Client(
    Object.defineProperty({ ...credentials }, 'transport', { value: { send } }),
  )
  assert.equal(send.mock.callCount(), 0)
  const pending = preorder(params)
  assert(pending instanceof APIPromise)
  const { data } = await pending.withResponse()
  assert.equal(data, await pending)
  assert.equal(send.mock.callCount(), 1)
  assert.throws(() => other.paymentRequired(data), RequestValidationError)
  assert.throws(() => legacy.paymentRequired(data), RequestValidationError)
  assert.equal(paymentRequired(data).headers.get('WeixinPay-Required'), success.payment_code)
  assert.throws(() => new OrderAPI(session).paymentRequired(data), RequestValidationError)
  const previous = await legacy.preorder(params)
  assert.equal(new OrderAPI(legacy).paymentRequired(previous).status, 402)
  assert.throws(() => legacy.paymentRequired(previous), RequestValidationError)
  assert.equal(send.mock.callCount(), 2)
  assert.equal(JSON.stringify(snapshot), '{}')
  assert.doesNotMatch(
    inspect({ snapshot, session, other }),
    /PRIVATE KEY|dev_x402_test|PUBKEY_X402_TEST/,
  )
})

test('x402 在构造时拒绝伪造的凭据与客户端、混合配置及访问器', () => {
  const snapshot = new Credentials(credentials)
  let reads = 0
  for (const input of [
    { ...credentials, timeout: 100 },
    { ...credentials, mchId: '123' },
    Object.defineProperty({ ...credentials }, 'developerPrivateKey', {
      get() {
        reads++
      },
    }),
  ])
    assert.throws(() => new Credentials(input), ConfigurationError)
  for (const input of [
    { credentials },
    { credentials: Object.create(Credentials.prototype) },
    { credentials: snapshot, developerId },
    { credentials: snapshot, maxRetries: 1 },
    {
      get credentials() {
        reads++
        return snapshot
      },
    },
  ])
    assert.throws(() => new Client(input as never), ConfigurationError)
  assert.equal(reads, 0)
  for (const invalid of [null, snapshot, {}, Object.create(Client.prototype)])
    assert.throws(() => new OrderAPI(invalid), ConfigurationError)
})
