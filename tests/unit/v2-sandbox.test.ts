import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import https from 'node:https'
import { setImmediate as yieldToLoop } from 'node:timers/promises'
import test from 'node:test'
import { openTrials } from '../../examples/v2-sandbox.js'
import { systemSources } from '../../src/auth/shared.js'
import {
  AbortError,
  APIPromise,
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  V2APIError,
  V2SandboxClient,
  type V2SandboxNegativeTest,
  type V2Transport,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, digest, xml } from '../v2-helpers.js'
import fixture from '../fixtures/v2-sandbox.json' with { type: 'json' }

const key = parseXml(Buffer.from(fixture.open.response)).fields.sandbox_signkey!
const headers = { 'X-Untrusted': key }
const testCases = [
  'MICROPAY_USERPAYING',
  'MICROPAY_TIMEOUT',
  'MICROPAY_PAYERROR',
  'MICROPAY_PAY_QUERY_TIMEOUT',
] as const satisfies V2SandboxNegativeTest[]
const cases = [
  ['xdc.apiV2GetSignKey.sign.getSignKey', fixture.open],
  ['xdc.apiV2Sandbox.pay.microPay', fixture.micropay],
  ['xdc.apiV2Sandbox.pay.orderQuery', fixture.get],
  ['xdc.apiV2Sandbox.secapi.pay.reverse', fixture.reverse],
] as const
const { getSignKey } = V2SandboxClient.xdc.apiV2GetSignKey.sign
function capture(...bodies: string[]) {
  const log: { request: V2TransportRequest; cert: boolean }[] = []
  const channel = (cert: boolean): V2Transport => ({
    async send(request) {
      log.push({ request, cert })
      return new Response(bodies.shift() ?? '', { headers })
    },
  })
  return {
    options: { ...config, transport: channel(false), certificateTransport: channel(true) },
    log,
  }
}
function signed(fields: Fields, algorithm = 'MD5') {
  return xml({ ...fields, sign: digest(fields, algorithm, key) })
}

// 固定 nonce 和独立实现生成的 MD5 向量。测试不访问微信支付服务或真实证书。
test('付款码仿真四条独立路由逐笔核对路径、传输、密钥、XML 和应答元数据', async (t) => {
  t.mock.method(systemSources, 'nonce', () => fixture.nonce)
  const contract = JSON.parse(
    readFileSync(new URL('../../spec/v2-sandbox.json', import.meta.url), 'utf8'),
  )
  assert.equal(contract.method, 'POST')
  assert.equal(contract.origin, fixture.origin)
  assert.equal(contract.retry, false)
  assert.deepEqual(Object.keys(contract.negativeTests), testCases)
  assert.deepEqual(
    Object.keys(contract.routes),
    cases.map(([name]) => name),
  )
  const { options, log } = capture(...cases.map(([, sample]) => sample.response))
  const opened = V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey(options)
  assert.ok(opened instanceof APIPromise)
  const { data: client, response } = await opened.withResponse()
  assert.equal(await opened, client)
  assert.equal(response.status, 200)
  assert.equal(response.headers.has('X-Untrusted'), false)
  assert.deepEqual(JSON.parse(JSON.stringify(client)), {
    xdc: { apiV2Sandbox: { pay: {}, secapi: { pay: {} } } },
  })
  assert(!('open' in V2SandboxClient))
  for (const old of ['micropay', 'get', 'reverse']) assert(!(old in client))
  assert.equal('transactions' in client, false)
  assert.equal('notifications' in client, false)
  const { microPay, orderQuery } = client.xdc.apiV2Sandbox.pay
  const { reverse } = client.xdc.apiV2Sandbox.secapi.pay
  const payment = microPay(fixture.micropay.params)
  assert.ok(payment instanceof APIPromise)
  const { data: paid, response: meta } = await payment.withResponse()
  assert.equal(await payment, paid)
  assert.equal(meta.headers.has('X-Untrusted'), false)
  assert.equal(paid.sandbox, true)
  assert.equal(paid.data.coupon_fee, '1')
  const result = await orderQuery(fixture.get.params)
  assert.equal(result.sandbox, true)
  assert.equal(result.data.trade_state, 'SUCCESS')
  assert.equal(result.data.out_trade_no, paid.data.out_trade_no)
  assert.equal((await reverse(fixture.reverse.params)).sandbox, true)
  assert.equal(log.length, 4)
  for (const [i, [route, expected]] of cases.entries()) {
    const { request, cert } = log[i]!
    assert.equal('/' + route.toLowerCase().replaceAll('.', '/'), expected.target)
    assert.equal(cert, expected.cert)
    assert.deepEqual(contract.routes[route], { cert, path: expected.target })
    assert.equal(request.target, expected.target)
    assert.equal(request.origin, fixture.origin)
    assert.equal(request.method, 'POST')
    assert.deepEqual(request.headers, {
      'Content-Type': 'text/xml; charset=utf-8',
      'Accept-Encoding': 'identity',
    })
    const data = parseXml(request.body).fields
    assert.deepEqual(
      { ...data },
      Object.fromEntries(Object.entries(expected.request).map(([k, v]) => [k, String(v)])),
    )
    assert.ok(!request.body.includes(config.apiV2Key) && !request.body.includes(key))
  }
})

test('仿真取钥必用 MD5，后续可选 HMAC-SHA256 且只认仿真密钥', async () => {
  const fields = { ...parseXml(Buffer.from(fixture.get.response)).fields, sign_type: 'HMAC-SHA256' }
  const keyFields = parseXml(Buffer.from(fixture.open.response)).fields
  const { options, log } = capture(
    xml(keyFields, 'MD5'),
    signed(fields, 'HMAC-SHA256'),
    xml(fields, 'HMAC-SHA256'),
  )
  const client = await getSignKey({ ...options, signType: 'HMAC-SHA256' })
  await client.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params)
  await assert.rejects(client.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params), SignatureError)
  const first = parseXml(log[0]!.request.body).fields
  assert.equal(first.sign, digest(first))
  const query = parseXml(log[1]!.request.body).fields
  assert.equal(query.sign_type, 'HMAC-SHA256')
  assert.equal(query.sign, digest(query, 'HMAC-SHA256', key))
  assert.notEqual(query.sign, digest(query, 'HMAC-SHA256'))
})

test('仿真四种异常头绑定同一环境的支付、查单，不进入取钥、撤销或生产', async () => {
  for (const negativeTest of testCases) {
    const { options, log } = capture(
      fixture.open.response,
      fixture.userpaying,
      fixture.get.response,
      fixture.reverse.response,
    )
    const sandbox = await getSignKey({ ...options, negativeTest })
    await assert.rejects(
      sandbox.xdc.apiV2Sandbox.pay.microPay(fixture.micropay.params),
      (err) => err instanceof V2APIError && err.signed && err.code === 'USERPAYING',
    )
    await sandbox.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params)
    await sandbox.xdc.apiV2Sandbox.secapi.pay.reverse(fixture.reverse.params)
    assert.deepEqual(
      log.map(({ request }) => request.headers['Wechatpay-Negative-Test']),
      [undefined, negativeTest, negativeTest, undefined],
    )
    assert.throws(() => new PayV2Client({ ...options, negativeTest } as never), ConfigurationError)
  }
})

test('仿真入口拒绝伪造实例、商户切换、自定义目标、证书降级和重试', async () => {
  const { options, log } = capture(fixture.open.response)
  const { transport } = options
  assert.throws(() => Reflect.construct(V2SandboxClient, []), ConfigurationError)
  for (const bad of [
    { apiV2Key: 'invalid' },
    { negativeTest: 'constructor' },
    { negativeTest: 1 },
    { negativeTest: 'MICROPAY_TIMEOUT\r\nOther:unsafe' },
    { origin: fixture.origin },
    { host: 'merchant.example' },
    { sandbox_signkey: key },
    { headers: {} },
    { maxRetries: 1 },
    { transport: {} },
    { certificate: {} },
  ]) {
    await assert.rejects(getSignKey({ ...options, ...bad } as never), {
      name: ConfigurationError.name,
      operation: 'v2.sandbox.xdc.apiV2GetSignKey.sign.getSignKey',
    })
  }
  await assert.rejects(getSignKey(options, { maxRetries: 2 } as never), RequestValidationError)
  await assert.rejects(getSignKey(options, { signal: AbortSignal.abort() }), {
    name: AbortError.name,
    operation: 'v2.sandbox.xdc.apiV2GetSignKey.sign.getSignKey',
  })
  assert.equal(log.length, 0)
  const client = await getSignKey({ ...config, transport })
  await assert.rejects(client.xdc.apiV2Sandbox.secapi.pay.reverse(fixture.reverse.params), {
    name: ConfigurationError.name,
    operation: 'v2.sandbox.xdc.apiV2Sandbox.secapi.pay.reverse',
  })
  await assert.rejects(
    client.xdc.apiV2Sandbox.pay.orderQuery({
      ...fixture.get.params,
      sub_mch_id: '1900000002',
    } as never),
    RequestValidationError,
  )
  await assert.rejects(
    client.xdc.apiV2Sandbox.pay.orderQuery({
      ...fixture.get.params,
      sub_appid: 'wxOther',
    } as never),
    RequestValidationError,
  )
  await assert.rejects(
    client.xdc.apiV2Sandbox.pay.microPay(fixture.micropay.params, {
      negativeTest: 'MICROPAY_TIMEOUT',
    } as never),
    { name: RequestValidationError.name, operation: 'v2.sandbox.xdc.apiV2Sandbox.pay.microPay' },
  )
  await assert.rejects(
    client.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params, { signal: AbortSignal.abort() }),
    { name: AbortError.name, operation: 'v2.sandbox.xdc.apiV2Sandbox.pay.orderQuery' },
  )
  assert.equal(log.length, 1)
})

test('仿真请求从参数校验到业务错误均带实际仿真操作名', async () => {
  const { options, log } = capture(
    fixture.open.response,
    fixture.userpaying,
    'invalid',
    fixture.get.response,
  )
  const { xdc } = await getSignKey(options)
  const { pay, secapi } = xdc.apiV2Sandbox
  const operation = 'v2.sandbox.xdc.apiV2Sandbox.pay.microPay'
  await assert.rejects(pay.microPay({ ...fixture.micropay.params, total_fee: 0 }), {
    name: RequestValidationError.name,
    operation,
    field: 'total_fee',
  })
  await assert.rejects(pay.microPay({ ...fixture.micropay.params, body: 'invalid\0xml' }), {
    name: RequestValidationError.name,
    operation,
    field: 'params',
  })
  await assert.rejects(pay.microPay(fixture.micropay.params, { signal: AbortSignal.abort() }), {
    name: AbortError.name,
    operation,
  })
  await assert.rejects(pay.microPay(fixture.micropay.params), {
    name: V2APIError.name,
    operation,
    code: 'USERPAYING',
    signed: true,
    stage: 'result_code',
  })
  await assert.rejects(pay.orderQuery(fixture.get.params), {
    name: ResponseValidationError.name,
    operation: 'v2.sandbox.xdc.apiV2Sandbox.pay.orderQuery',
  })
  await assert.rejects(secapi.pay.reverse({} as never), {
    name: RequestValidationError.name,
    operation: 'v2.sandbox.xdc.apiV2Sandbox.secapi.pay.reverse',
  })
  assert.equal((await pay.orderQuery(fixture.get.params)).sandbox, true)
  assert.equal(log.length, 4)
})

test('取消 V2 生产或仿真请求后释放忽略取消的传输返回的迟到正文', async () => {
  for (const sandbox of [false, true]) {
    const controller = new AbortController()
    const deferred = Promise.withResolvers<Response>()
    let calls = 0
    let cancelled = 0
    const options = {
      ...config,
      transport: {
        send() {
          calls++
          return deferred.promise
        },
      },
    }
    const { signal } = controller
    const pending = sandbox
      ? getSignKey(options, { signal })
      : new PayV2Client(options).pay.orderQuery(fixture.get.params, { signal })
    assert.equal(calls, 1)
    controller.abort()
    await assert.rejects(pending, AbortError)
    deferred.resolve(
      new Response(
        new ReadableStream({
          cancel() {
            cancelled++
          },
        }),
      ),
    )
    await yieldToLoop()
    assert.equal(cancelled, 1)
  }
})

test('取钥只接受本商户，拒绝空值、重复节点、生产密钥和不匹配的可选签名', async () => {
  const valid = { return_code: 'SUCCESS', mch_id: config.mchId, sandbox_signkey: key }
  for (const bad of [
    'not XML',
    xml({ ...valid, sub_mch_id: '1900000002' }),
    xml({ ...valid, sub_appid: 'wxOther' }),
    xml({ ...valid, appid: 'wxOther' }),
    xml({ ...valid, mch_id: '1900000002' }),
    xml({ ...valid, result_code: 'FAIL' }),
    xml({ ...valid, return_code: 'pending' }),
    xml(valid, undefined, '<sandbox_signkey>k</sandbox_signkey>'),
    xml({ return_code: 'SUCCESS', mch_id: config.mchId }),
    ...[config.apiV2Key, '', 'a b', 'a'.repeat(33)].map((sandbox_signkey) =>
      xml({ ...valid, sandbox_signkey }),
    ),
  ]) {
    const { options, log } = capture(bad)
    await assert.rejects(
      getSignKey(options),
      (err) =>
        err instanceof ResponseValidationError &&
        !JSON.stringify(err).includes(key) &&
        !JSON.stringify(err).includes(config.apiV2Key),
    )
    assert.equal(log.length, 1)
  }
  await assert.rejects(getSignKey(capture(xml({ ...valid, sign: 'bad' })).options), SignatureError)
  await assert.rejects(
    getSignKey(capture(xml({ return_code: 'FAIL', return_msg: key })).options),
    (err) => err instanceof V2APIError && !JSON.stringify(err).includes(key),
  )
  await getSignKey(capture(xml({ ...valid, sandbox_signkey: '013467007045764' })).options)
})

test('仿真查单拒绝混入其他商户、交易类型、取钥字段或生产签名', async () => {
  const data = parseXml(Buffer.from(fixture.get.response)).fields
  const { options } = capture(
    fixture.open.response,
    signed({ ...data, trade_type: 'JSAPI' }),
    signed({ ...data, appid: 'wxOther' }),
    signed({ ...data, sandbox_signkey: key }),
    xml(data, 'MD5'),
  )
  const client = await getSignKey(options)
  for (let i = 0; i < 3; i++)
    await assert.rejects(
      client.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params),
      ResponseValidationError,
    )
  await assert.rejects(client.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params), {
    name: SignatureError.name,
    operation: 'v2.sandbox.xdc.apiV2Sandbox.pay.orderQuery',
  })
})

test('仿真取钥拒绝重定向、错误状态、伪造响应、超限、断流及超时，只尝试一次', async () => {
  const open = (send: V2Transport['send']) =>
    getSignKey({ ...config, transport: { send } }, { timeout: 1000 })
  for (const response of [
    new Response(null, { status: 302 }),
    new Response(null, { status: 500 }),
    Object.defineProperty(new Response(fixture.open.response), 'url', {
      value: fixture.origin + '/pay/micropay',
    }),
    Object.defineProperty(new Response(fixture.open.response), 'redirected', { value: true }),
  ])
    await assert.rejects(
      open(async () => response),
      HTTPError,
    )
  await assert.rejects(
    open(async () => ({}) as Response),
    ResponseValidationError,
  )
  await assert.rejects(
    open(
      async () =>
        new Response(fixture.open.response, { headers: { 'Content-Length': '999999999' } }),
    ),
    ResponseValidationError,
  )
  const broken = new ReadableStream({
    start(c) {
      c.error(new Error(key))
    },
  })
  await assert.rejects(
    open(async () => new Response(broken)),
    ConnectionError,
  )
  await assert.rejects(
    open(async () => {
      throw new Error(key)
    }),
    (err) => err instanceof ConnectionError && !String(err).includes(key),
  )
  let calls = 0
  const transport: V2Transport = {
    async send() {
      if (calls++ === 0) return new Response(fixture.open.response)
      return new Promise<Response>(() => {})
    },
  }
  const client = await getSignKey({ ...config, transport })
  await assert.rejects(
    client.xdc.apiV2Sandbox.pay.microPay(fixture.micropay.params, { timeout: 120 }),
    TimeoutError,
  )
  assert.equal(calls, 2)
})

test('仿真原生通道取钥强制证书核验、独立连接，不向外发包', async (t) => {
  const request = t.mock.method(https, 'request', () => {
    throw new Error('offline')
  })
  await assert.rejects(getSignKey(config), ConnectionError)
  assert.equal(request.mock.callCount(), 1)
  const [origin, options] = request.mock.calls[0]!.arguments
  assert.equal(origin, fixture.origin)
  assert.ok(options)
  assert.equal(options.path, fixture.open.target)
  assert.equal(options.rejectUnauthorized, true)
  assert.equal(options.agent, false)
})

test('仿真示例只查原单，人工判断撤销条件后显式调用撤销', async () => {
  for (const result of [fixture.micropay.response, fixture.userpaying]) {
    const { options, log } = capture(
      fixture.open.response,
      result,
      fixture.get.response,
      fixture.reverse.response,
    )
    const { verifyMicropay, reverseTrial } = await openTrials(options)
    const outcome = await verifyMicropay(fixture.micropay.params)
    assert.deepEqual(outcome, {
      sandbox: true,
      attempt: result === fixture.userpaying ? 'unconfirmed' : 'accepted',
      trade_state: 'SUCCESS',
    })
    assert.equal(log.length, 3)
    await reverseTrial(fixture.micropay.params.out_trade_no)
    assert.equal(log[3]!.request.target, fixture.reverse.target)
  }
  const { options } = capture(fixture.open.response, fixture.userpaying, fixture.get.response)
  const { verifyMicropay } = await openTrials({
    ...options,
    negativeTest: 'MICROPAY_PAY_QUERY_TIMEOUT',
  })
  await assert.rejects(verifyMicropay({ ...fixture.micropay.params, total_fee: 3 }), /金额不符/)
})

test('仿真成功的三档金额分别核对现金、充值券和免充值券，拒绝矛盾金额', async () => {
  const paid = parseXml(Buffer.from(fixture.micropay.response)).fields
  const cash: Fields = { ...paid, total_fee: '1', cash_fee: '1' }
  for (const key of Object.keys(cash)) if (key.startsWith('coupon_')) delete cash[key]
  const full = {
    ...paid,
    total_fee: '3',
    cash_fee: '0',
    coupon_fee: '3',
    coupon_count: '2',
    coupon_id_1: 'C2',
    coupon_type_1: 'NO_CASH',
    coupon_fee_1: '2',
  }
  for (const sale of [cash, paid, full]) {
    const { options } = capture(
      fixture.open.response,
      signed(sale),
      signed({ ...sale, trade_state: 'SUCCESS' }),
    )
    const sandbox = await getSignKey(options)
    const result = await sandbox.xdc.apiV2Sandbox.pay.microPay({
      ...fixture.micropay.params,
      total_fee: Number(sale.total_fee),
    })
    const query = await sandbox.xdc.apiV2Sandbox.pay.orderQuery(fixture.get.params)
    assert.equal(result.data.total_fee, query.data.total_fee)
    assert.equal(
      Number(query.data.cash_fee) + Number(query.data.coupon_fee ?? 0),
      Number(sale.total_fee),
    )
    assert.equal(query.data.coupon_type_1, sale === full ? 'NO_CASH' : undefined)
  }
  const { options } = capture(fixture.open.response, signed({ ...full, coupon_fee: '2' }))
  const sandbox = await getSignKey(options)
  await assert.rejects(
    sandbox.xdc.apiV2Sandbox.pay.microPay({ ...fixture.micropay.params, total_fee: 3 }),
    ResponseValidationError,
  )
})

test('仿真支付无应答后只查原单，查单也无应答时由调用方决定是否撤销', async () => {
  const failure = signed({
    ...parseXml(Buffer.from(fixture.get.response)).fields,
    trade_state: 'PAYERROR',
  })
  for (const negativeTest of testCases.slice(1)) {
    const { options, log } = capture(fixture.open.response, fixture.reverse.response)
    const { transport } = options
    const sent: V2TransportRequest[] = []
    const trials = await openTrials({
      ...options,
      negativeTest,
      transport: {
        async send(request) {
          if (request.target === fixture.open.target) return transport.send(request)
          sent.push(request)
          if (
            request.target === fixture.micropay.target ||
            negativeTest === 'MICROPAY_PAY_QUERY_TIMEOUT'
          )
            throw new Error('offline')
          return new Response(negativeTest === 'MICROPAY_PAYERROR' ? failure : fixture.get.response)
        },
      },
    })
    const checking = trials.verifyMicropay(fixture.micropay.params)
    if (negativeTest === 'MICROPAY_PAY_QUERY_TIMEOUT') {
      await assert.rejects(checking, ConnectionError)
      assert.equal(log.length, 1)
      await trials.reverseTrial(fixture.get.params.out_trade_no)
      assert.equal(log[1]!.request.target, fixture.reverse.target)
    } else {
      const { attempt, trade_state } = await checking
      assert.equal(attempt, 'unconfirmed')
      assert.equal(trade_state, negativeTest === 'MICROPAY_TIMEOUT' ? 'SUCCESS' : 'PAYERROR')
    }
    assert.deepEqual(
      sent.map((r) => r.target),
      [fixture.micropay.target, fixture.get.target],
    )
    for (const request of sent)
      assert.equal(parseXml(request.body).fields.out_trade_no, fixture.get.params.out_trade_no)
  }
})
