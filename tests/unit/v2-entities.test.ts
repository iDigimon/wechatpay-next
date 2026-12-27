import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { inspect } from 'node:util'
import {
  APIPromise,
  AbortError,
  BankAPI,
  CallbackError,
  Client,
  ConfigurationError,
  Credentials,
  Notifications,
  OrderAPI,
  PapayContractAPI,
  PapayOrderAPI,
  PapayRefundAPI,
  PartnerClient,
  PartnerPapayContractAPI,
  PartnerPapayOrderAPI,
  PartnerProfitSharingReceiverAPI,
  PartnerProfitSharingOrderAPI,
  RedPacketAPI,
  RequestValidationError,
  ResponseValidationError,
  SandboxClient,
  SandboxOrderAPI,
  SignatureError,
  SignKeyAPI,
  V2Notifications,
  V2SandboxClient,
  parseV2SharingReceivers,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import fixture from '../fixtures/v2-sandbox.json' with { type: 'json' }
import { config, base, order, digest, examples, paid, xml } from '../v2-helpers.js'
import type { Fields } from '../../src/v2/xml.js'

const child = { sub_mch_id: '1900000222' }
const sub = { ...child, sub_appid: 'wxSub' }
const credentials = new Credentials(config)

test('V2 快照保护旧数据，拒绝伪造凭据、协议混用和错误配置', async () => {
  const source = { ...config, workSecret: 'synthetic-work-secret' }
  const key = new Credentials(source)
  const log: V2TransportRequest[] = []
  const client = new Client({
    credentials: key,
    transport: {
      async send(req) {
        log.push(req)
        return new Response(xml({ ...base, ...order, trade_state: 'NOTPAY' }, 'MD5'))
      },
    },
  })
  source.apiV2Key = 'changed'
  source.mchId = '1900000123'
  for (const value of [key, client, new OrderAPI(client)]) {
    assert(
      ![JSON.stringify(value), inspect(value)].some(
        (raw) => raw.includes(config.apiV2Key) || raw.includes(source.workSecret),
      ),
    )
  }
  assert.equal((await new OrderAPI(client).query(order)).mch_id, config.mchId)
  assert.equal(log.length, 1)
  for (const input of [
    { ...config, workSecret: ' ' },
    { ...config, timeout: 200 },
    { ...config, apiV2Key: 'x' },
    { ...config, apiV2Key: 'x'.repeat(29) + '\ud800' },
    { ...config, workSecret: '\udc00' },
    { ...config, merchantPrivateKey: 'x' },
  ])
    assert.throws(() => new Credentials(input), ConfigurationError)
  for (const options of [
    { credentials: config },
    { credentials, apiV2Key: config.apiV2Key },
    { credentials, maxRetries: 1 },
    { credentials, transport: {} },
  ]) {
    assert.throws(() => new Client(options as never), ConfigurationError)
    assert.throws(() => new PartnerClient(options as never), ConfigurationError)
    assert.throws(() => new SandboxClient(options as never), ConfigurationError)
  }
  assert.throws(
    () => new SandboxClient({ credentials, negativeTest: 'invalid' as never }),
    ConfigurationError,
  )
})

test('共享凭据的独立通知解析器按可信子商户核对签约和扣款，兼容入口保留直连限制', async () => {
  const key = new Credentials({ ...config, signType: 'HMAC-SHA256', workSecret: 'private-value' })
  const receiver = new Notifications({ credentials: key })
  const { parse } = receiver
  const merchant = new Client({ credentials: key })
  const partner = new PartnerClient({ credentials: key })
  const legacy = new V2Notifications(config)
  assert.deepEqual(receiver.acknowledge(), legacy.acknowledge())
  assert.deepEqual(receiver.reject(), legacy.reject())
  assert(!inspect(receiver).includes(config.apiV2Key))
  assert.throws(() => new Notifications({ credentials: config } as never), ConfigurationError)
  assert.throws(
    () => new Notifications({ credentials: key, role: 'partner' } as never),
    ConfigurationError,
  )
  const samples = readFileSync(
    new URL('../fixtures/v2-papay-notifications.jsonl', import.meta.url),
    'utf8',
  )
    .trim()
    .split('\n')
  for (const line of samples) {
    const { scenario, raw, data } = JSON.parse(line) as {
      scenario: 'papay_contract' | 'papay_payment'
      data: Fields
      raw: string
    }
    const direct = { scenario, rawBody: Buffer.from(raw) }
    assert.deepEqual(await parse(direct), data)
    assert.deepEqual(await merchant.notifications.parse(direct), data)
    const identity = scenario === 'papay_contract' ? child : sub
    const rawBody = Buffer.from(xml({ ...data, ...identity }, 'MD5'))
    const expected = { subMchId: child.sub_mch_id, rawBody }
    const request =
      scenario === 'papay_contract'
        ? { ...expected, scenario }
        : { ...expected, scenario, subAppId: sub.sub_appid }
    assert.equal((await parse(request)).contract_id, data.contract_id)
    assert.equal((await partner.notifications.parse(request)).sub_mch_id, child.sub_mch_id)
    await assert.rejects(merchant.notifications.parse(request as never), { code: 'INPUT' })
    await assert.rejects(legacy.parse(request as never), { code: 'INPUT' })
    await assert.rejects(parse({ ...request, subMchId: '123' }), { code: 'RESOURCE' })
    await assert.rejects(parse({ scenario, rawBody }), { code: 'RESOURCE' })
    await assert.rejects(parse({ ...request, scenario: 'contract_payment' } as never), {
      code: 'INPUT',
    })
    await assert.rejects(parse({ ...request, subAppId: 'wxOther' } as never), {
      code: scenario === 'papay_contract' ? 'INPUT' : 'RESOURCE',
    })
  }
})

test('支付通知按配置验签并检查子应用用户身份，退款声明算法时必须同时有签名', async () => {
  const key = new Credentials({ ...config, signType: 'HMAC-SHA256' })
  const receiver = new Notifications({ credentials: key })
  const merchant = new Client({ credentials: key })
  const partner = new PartnerClient({ credentials: key })
  const body = (fields: Fields) => Buffer.from(xml({ ...base, ...paid, ...fields }, 'HMAC-SHA256'))
  const subMchId = child.sub_mch_id
  const request = {
    scenario: 'payment' as const,
    subMchId,
    rawBody: body({ ...sub, sub_openid: 'payer' }),
  }
  for (const handler of [receiver, partner.notifications]) {
    assert.equal((await handler.parse(request)).sub_openid, 'payer')
    for (const fields of [
      { ...child, sub_openid: 'missing-app' },
      { ...sub, sub_openid: ' ' },
      { ...sub, sub_openid: 'x'.repeat(129) },
      { ...sub, trade_type: '   ' },
    ]) {
      await assert.rejects(handler.parse({ ...request, rawBody: body(fields) }), {
        code: 'RESOURCE',
      })
    }
  }
  const md5 = Buffer.from(xml({ ...base, ...paid }, 'MD5'))
  assert.equal(
    (await receiver.parse({ scenario: 'contract_payment', rawBody: md5 })).cash_fee,
    paid.cash_fee,
  )
  await assert.rejects(receiver.parse({ scenario: 'payment', rawBody: md5 }), { code: 'SIGNATURE' })
  await assert.rejects(
    merchant.notifications.parse({ scenario: 'payment', rawBody: body({ sub_openid: 'payer' }) }),
    { code: 'RESOURCE' },
  )
  const refund = {
    appid: base.appid,
    mch_id: base.mch_id,
    nonce_str: base.nonce_str,
    return_code: 'SUCCESS',
    req_info: 'broken',
    sign_type: 'HMAC-SHA256',
  }
  for (const handler of [receiver, merchant.notifications, new V2Notifications(config)]) {
    await assert.rejects(handler.parse({ scenario: 'refund', rawBody: Buffer.from(xml(refund)) }), {
      code: 'SIGNATURE',
    })
  }
})

test('仿真取钥拒绝缺失签名，取消或失败后同一客户端可以再次初始化', async () => {
  const unsigned = fixture.open.response.replace('</xml>', '<sign_type>MD5</sign_type></xml>')
  let attempts = 0
  const transport = {
    async send() {
      attempts++
      return new Response(attempts < 3 ? unsigned : fixture.open.response)
    },
  }
  await assert.rejects(
    V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey({ ...config, transport }),
    SignatureError,
  )
  const sandbox = new SandboxClient({ credentials, transport })
  const { initialize } = new SignKeyAPI(sandbox)
  await assert.rejects(initialize({ signal: AbortSignal.abort() }), AbortError)
  await assert.rejects(initialize(), SignatureError)
  await assert.rejects(new SandboxOrderAPI(sandbox).query(fixture.get.params), ConfigurationError)
  assert.equal(await new SignKeyAPI(sandbox).initialize(), undefined)
  await assert.rejects(initialize(), ConfigurationError)
  assert.equal(attempts, 3)
})

test('V2 同凭据重建客户端不能使用原银行卡付款公钥和红包授权', async () => {
  const options = {
    credentials,
    certificateTransport: {
      async send(req: V2TransportRequest) {
        const name =
          req.target === '/risk/getpublickey'
            ? 'risk.getPublicKey'
            : 'mmpaymkttransfers.sendMiniProgramHb'
        return new Response(xml(examples[name][3] as Fields))
      },
    },
  }
  const first = new Client(options)
  const second = new Client(options)
  const key = await new BankAPI(first).getPublicKey()
  const create = { ...examples['mmpaysptrans.payBank'][2], public_key: key }
  await assert.rejects(new BankAPI(second).create(create as never), RequestValidationError)
  const packet = await new RedPacketAPI(first).sendMiniProgram(
    examples['mmpaymkttransfers.sendMiniProgramHb'][2] as never,
  )
  await assert.rejects(second.frontend.redPacket(packet), RequestValidationError)
  assert((await first.frontend.redPacket(packet)).package)
})

test('V2 仿真取钥跨 API 互斥，初始化仅成功一次，四条仿真路径和证书独立', async () => {
  const log: string[] = []
  const channel = (cert: boolean) => ({
    async send(req: V2TransportRequest) {
      log.push(req.target)
      const record = [fixture.open, fixture.micropay, fixture.get, fixture.reverse].find(
        (s) => s.target === req.target,
      )!
      assert.equal(cert, record.cert)
      return new Response(record.response)
    },
  })
  const options = { credentials, transport: channel(false), certificateTransport: channel(true) }
  const sandbox = new SandboxClient(options)
  const orders = new SandboxOrderAPI(sandbox)
  await assert.rejects(orders.query(fixture.get.params), ConfigurationError)
  const init = new SignKeyAPI(sandbox).initialize()
  assert(init instanceof APIPromise)
  await assert.rejects(new SignKeyAPI(sandbox).initialize(), ConfigurationError)
  assert.equal((await init.withResponse()).data, undefined)
  assert.equal(await init, undefined)
  await assert.rejects(new SignKeyAPI(sandbox).initialize(), ConfigurationError)
  assert((await orders.microPay(fixture.micropay.params)).sandbox)
  const lookup = new SandboxOrderAPI(sandbox).query(fixture.get.params)
  assert.equal((await lookup.withResponse()).data, await lookup)
  assert((await orders.reverse(fixture.reverse.params)).sandbox)
  await assert.rejects(
    new SandboxOrderAPI(new SandboxClient(options)).query(fixture.get.params),
    ConfigurationError,
  )
  assert.deepEqual(log, [
    fixture.open.target,
    fixture.micropay.target,
    fixture.get.target,
    fixture.reverse.target,
  ])
  assert(!inspect(sandbox).includes('sandbox_signkey'))
})

test('仿真业务类按普通支付校验查单，兼容入口继续接受历史短单号', async () => {
  const entries: string[] = []
  const transport = {
    async send(req: V2TransportRequest) {
      entries.push(req.target)
      if (req.target === fixture.open.target) return new Response(fixture.open.response)
      return new Response(xml({ return_code: 'FAIL' }))
    },
  }
  const sandbox = new SandboxClient({ credentials, transport })
  await new SignKeyAPI(sandbox).initialize()
  const orders = new SandboxOrderAPI(sandbox)
  for (const out_trade_no of ['A', 'PAP@PAY']) {
    await assert.rejects(orders.query({ out_trade_no }), RequestValidationError)
  }
  await assert.rejects(
    orders.query({ ...fixture.get.params, ...child } as never),
    RequestValidationError,
  )
  assert.deepEqual(entries, [fixture.open.target])
  const legacy = await V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey({ ...config, transport })
  await assert.rejects(legacy.xdc.apiV2Sandbox.pay.orderQuery({ out_trade_no: 'A' }), {
    name: 'V2APIError',
  })
  assert.deepEqual(entries, [fixture.open.target, fixture.open.target, fixture.get.target])
})

test('普通商户和服务商按各自的 APP 和签约身份调起，解析通知时要求可信子商户', async () => {
  const merchant = new Client({ credentials })
  const partner = new PartnerClient({ credentials })
  const params = { channel: 'app', prepay_id: 'wx123' } as const
  await assert.rejects(
    merchant.frontend.payment({ ...params, ...sub } as never),
    RequestValidationError,
  )
  await assert.rejects(partner.frontend.payment(params as never), RequestValidationError)
  assert.equal((await partner.frontend.payment({ ...params, ...sub })).partnerid, sub.sub_mch_id)
  assert.equal((await merchant.frontend.payment(params)).partnerid, config.mchId)
  const pre = {
    ...base,
    ...sub,
    pre_entrustweb_id: 'test',
    miniprogram_username: 'gh_abc',
    miniprogram_path: 'pages/index',
  }
  const result = { ...pre, sign: digest(pre) } as never
  assert.equal((await partner.frontend.papay.app(result, sub)).path, 'pages/index')
  assert.equal(
    (await partner.frontend.papay.legacyApp(result, 'ios', sub)).queryInfoDic.pre_entrustweb_id,
    'test',
  )
  await assert.rejects(partner.frontend.papay.app(result, child), RequestValidationError)
  await assert.rejects(merchant.frontend.papay.app(result), RequestValidationError)
  const body = xml(
    { ...base, ...sub, contract_id: 'CONTRACT', trade_type: 'PAP', ...order, result_code: 'FAIL' },
    'MD5',
  )
  const request = {
    scenario: 'papay_payment' as const,
    subMchId: sub.sub_mch_id,
    subAppId: sub.sub_appid,
    rawBody: Buffer.from(body),
  }
  assert.equal((await partner.notifications.parse(request)).result_code, 'FAIL')
  await assert.rejects(
    partner.notifications.parse({ ...request, subMchId: '1900000555' }),
    CallbackError,
  )
  await assert.rejects(
    partner.notifications.parse({ scenario: 'payment', rawBody: request.rawBody } as never),
    CallbackError,
  )
  await assert.rejects(merchant.notifications.parse(request as never), CallbackError)
})

test('服务商调起绑定下单应用和签名算法，预签约回包的隐藏身份也必须复核', async () => {
  const key = new Credentials({ ...config, signType: 'HMAC-SHA256' })
  const { frontend } = new PartnerClient({ credentials: key })
  assert(!('contractPayment' in frontend || 'redPacket' in frontend || 'jsapi' in frontend.papay))
  const { payment } = frontend
  const { sign, ...app } = await payment({ channel: 'app', ...sub, prepay_id: 'wx123' })
  assert.equal(app.appid, sub.sub_appid)
  assert.equal(app.partnerid, sub.sub_mch_id)
  assert.equal(sign, digest(app, 'HMAC-SHA256'))
  const { paySign, ...jsapi } = await payment({
    channel: 'jsapi',
    prepay_id: 'wx123',
    sub_appid: sub.sub_appid,
  })
  assert.equal(jsapi.appId, sub.sub_appid)
  assert.equal(paySign, digest(jsapi, 'HMAC-SHA256'))
  const pre = {
    ...base,
    ...sub,
    pre_entrustweb_id: 'ticket',
    miniprogram_username: 'gh_abc',
    miniprogram_path: 'pages/index',
  }
  const result = { ...pre, sign: digest(pre, 'HMAC-SHA256') }
  Object.defineProperty(result, 'sub_appid', { enumerable: false })
  const { app: launch, legacyApp } = frontend.papay
  assert.equal((await launch(result as never, sub)).path, 'pages/index')
  assert.equal(
    (await legacyApp(result as never, 'android', sub)).queryInfo.pre_entrustweb_id,
    'ticket',
  )
  await assert.rejects(launch(result as never, child), RequestValidationError)
  await assert.rejects(launch({ ...pre, sign: digest(pre) } as never, sub), SignatureError)
  await assert.rejects(
    launch(result as never, { ...sub, sub_mch_id: '99' }),
    RequestValidationError,
  )
  const direct = new Client({ credentials: key })
  await assert.rejects(direct.frontend.papay.app(result as never), RequestValidationError)
})

test('代扣按业务名限制单号、版本、查退款标识及成功回包，服务商查单固定 MD5', async () => {
  let count = 0
  const transport = {
    async send() {
      count++
      return new Response(
        xml(
          {
            ...base,
            ...child,
            transaction_id: 'TX',
            out_trade_no: 'P@P',
            cash_fee: '100',
            total_fee: '100',
            trade_state: 'SUCCESS',
            trade_type: 'PAP',
            time_end: '20261201123456',
            bank_type: 'CFT',
            trade_state_desc: '支付成功',
          },
          'MD5',
        ),
      )
    },
  }
  const client = new Client({ credentials, transport })
  await assert.rejects(new OrderAPI(client).query({ out_trade_no: 'P@P' }), RequestValidationError)
  await assert.rejects(
    new PapayOrderAPI(client).query({ ...order, version: '1.0' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    new PapayRefundAPI(client).query({ transaction_id: 'TX', refund_id: 'REF' } as never),
    RequestValidationError,
  )
  assert.equal(count, 0)
  const partner = new PartnerClient({
    credentials: new Credentials({ ...config, signType: 'HMAC-SHA256' }),
    transport,
  })
  await assert.rejects(
    new PartnerPapayOrderAPI(partner).query({ ...child, out_trade_no: 'P@P' }),
    ResponseValidationError,
  )
  assert.equal(count, 1)
})

test('H5 签约区分省略算法和显式 MD5', async () => {
  for (const signType of [undefined, 'MD5'] as const) {
    const requests: V2TransportRequest[] = []
    const [, , params, success] = examples['papay.h5EntrustWeb']
    const options = {
      credentials: signType ? new Credentials({ ...config, signType }) : credentials,
      transport: {
        async send(req: V2TransportRequest) {
          requests.push(req)
          return new Response(xml(success as Fields))
        },
      },
    }
    await new PapayContractAPI(new Client(options)).h5EntrustWeb(params as never)
    await new PartnerPapayContractAPI(new PartnerClient(options)).h5EntrustWeb({
      ...params,
      ...child,
    } as never)
    for (const req of requests) {
      const fields = Object.fromEntries(new URL(req.origin + req.target).searchParams)
      assert.equal(fields.sign, digest(fields, signType ?? 'HMAC-SHA256'))
    }
  }
})

test('服务商分账按子应用和品牌选择接收方及完成时间格式', async () => {
  const brand_mch_id = '1900000333'
  const receiver = {
    type: 'MERCHANT_ID',
    account: '1900000555',
    name: '门店',
    relation_type: 'PLATFORM',
  } as const
  const detail = {
    type: 'PERSONAL_SUB_OPENID',
    account: 'payer',
    amount: 5,
    description: '门店分成',
  } as const
  const submission = { transaction_id: 'TX123', out_order_no: 'SHARED1' }
  const reply = {
    ...base,
    ...sub,
    ...submission,
    order_id: 'ORDER',
    status: 'FINISHED',
    receivers: JSON.stringify([
      { ...detail, detail_id: 'D1', result: 'SUCCESS', finish_time: '20261201123456' },
    ]),
  }
  const log: V2TransportRequest[] = []
  const transport = {
    async send(req: V2TransportRequest) {
      log.push(req)
      const data = req.target.includes('receiver')
        ? { ...base, brand_mch_id, receiver: JSON.stringify(receiver) }
        : reply
      return new Response(xml(data, 'HMAC-SHA256'))
    },
  }
  const client = new PartnerClient({ credentials, transport, certificateTransport: transport })
  const receivers = new PartnerProfitSharingReceiverAPI(client)
  await receivers.add({ brand_mch_id, receiver })
  await assert.rejects(
    receivers.add({ ...child, brand_mch_id, receiver } as never),
    RequestValidationError,
  )
  const orders = new PartnerProfitSharingOrderAPI(client)
  const data = await orders.create({ ...submission, ...sub, receivers: [detail] })
  assert.equal(parseV2SharingReceivers(data)[0]?.type, 'PERSONAL_SUB_OPENID')
  await assert.rejects(
    orders.create({ ...submission, ...child, receivers: [detail] } as never),
    RequestValidationError,
  )
  await assert.rejects(
    orders.create({
      ...submission,
      ...child,
      receivers: [{ ...detail, type: 'MERCHANT_ID', account: child.sub_mch_id }],
    }),
    RequestValidationError,
  )
  assert.equal(log.length, 2)
})

test('不可枚举的凭据、普通传输和证书配置仍生效，不静默切换连接', async () => {
  const hidden = <T extends object>(input: T): T => {
    for (const name of Object.keys(input)) Object.defineProperty(input, name, { enumerable: false })
    return input
  }
  const events: string[] = []
  const key = new Credentials(hidden({ ...config, signType: 'HMAC-SHA256' }))
  const transport = {
    async send() {
      return new Response(xml({ ...base, ...order, trade_state: 'NOTPAY' }, 'HMAC-SHA256'))
    },
  }
  const certificateTransport = {
    async send() {
      return new Response(xml(examples['risk.getPublicKey'][3] as Fields))
    },
  }
  const client = new Client(
    hidden({
      credentials: key,
      transport,
      certificateTransport,
      onRequest: ({ operation }: { operation: string }) => events.push(operation),
    }),
  )
  assert.equal((await new OrderAPI(client).query(order)).trade_state, 'NOTPAY')
  assert.ok((await new BankAPI(client).getPublicKey()).pub_key)
  assert.deepEqual(events, ['v2.pay.orderQuery', 'v2.risk.getPublicKey'])
  const certificate = { cert: 'invalid', key: 'invalid' }
  for (const Session of [Client, PartnerClient, SandboxClient]) {
    assert.throws(() => new Session(hidden({ credentials: key, certificate })), ConfigurationError)
    assert.throws(
      () => new Session(hidden({ credentials: key, certificate, certificateTransport }) as never),
      ConfigurationError,
    )
    assert.throws(() => new Session(hidden({ credentials: key, timeout: 0 })), ConfigurationError)
  }
})
