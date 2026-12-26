import assert from 'node:assert/strict'
import { constants, generateKeyPairSync, privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import { payBankV2 } from '../../examples/v2-bank-transfers.js'
import {
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  V2APIError,
  type RequestDetails,
  type V2Params,
  type V2SignType,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { bankSamples, config, digest, xml } from '../v2-helpers.js'
import v from '../fixtures/vectors.json' with { type: 'json' }

const keyRow = bankSamples.find((x) => x.name === 'risk.getPublicKey')!
const payRow = bankSamples.find((x) => x.name === 'mmpaysptrans.payBank')!
const queryRow = bankSamples.find((x) => x.name === 'mmpaysptrans.queryBank')!
const payment = payRow.params as Omit<V2Params<'mmpaysptrans.payBank'>, 'public_key'>
const query = { partner_trade_no: payment.partner_trade_no }
const key = keyRow.success
const pay = payRow.success
const order = queryRow.success
const keyPath = '/risk/getpublickey'
const payPath = '/mmpaysptrans/pay_bank'
const getPath = '/mmpaysptrans/query_bank'

type Reply = Fields | Response | 'disconnect'
function scenario(replies: Reply[], signType: V2SignType = 'MD5') {
  const sent: V2TransportRequest[] = []
  const logs: RequestDetails[] = []
  const client = new PayV2Client({
    ...config,
    signType,
    onRequest: (event) => logs.push(event),
    transport: {
      async send() {
        assert.fail('不得走普通传输')
      },
    },
    certificateTransport: {
      async send(req) {
        sent.push(req)
        const reply = replies.shift()
        assert(reply, '未预期的重放')
        if (reply === 'disconnect') throw new Error(payment.bank_no)
        return reply instanceof Response ? reply : new Response(xml(reply))
      },
    },
  })
  return { client, sent, logs }
}
function decrypt(text: string) {
  return privateDecrypt(
    { key: v.platformPrivateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
    Buffer.from(text, 'base64'),
  ).toString('utf8')
}
test('公钥走独立证书主机并按配置签名，付款和查询仅用商户号和 MD5。先加密再签名', async () => {
  for (const signType of ['MD5', 'HMAC-SHA256'] as const) {
    const result = { ...key, pub_key: signType === 'MD5' ? key.pub_key! : v.platformPublicKey }
    const { client, sent, logs } = scenario(
      [
        new Response(xml(result, signType)),
        new Response(xml(pay, 'MD5')),
        new Response(xml(order, 'MD5')),
      ],
      signType,
    )
    const { getPublicKey } = client.risk
    const { payBank, queryBank } = client.mmpaysptrans
    const public_key = await getPublicKey()
    const params = { ...payment, public_key }
    const original = structuredClone(params)
    const call = payBank(params)
    const receipt = await call.withResponse()
    assert.equal(receipt.data, await call)
    assert.equal(receipt.data.payment_no, pay.payment_no)
    assert.deepEqual(params, original)
    const checked = await queryBank(query)
    assert.equal(checked.status, 'PROCESSING')
    assert.deepEqual(
      sent.map((req) => req.target),
      [keyPath, payPath, getPath],
    )
    for (const [i, req] of sent.entries()) {
      assert.equal(
        req.origin,
        i === 0 ? 'https://fraud.mch.weixin.qq.com' : 'https://api.mch.weixin.qq.com',
      )
      assert.equal(req.method, 'POST')
      const fields = parseXml(req.body).fields
      assert.equal(fields.mch_id, config.mchId)
      assert.equal(fields.nonce_str!.length, i === 1 ? 32 : 31)
      assert.equal(fields.sign_type, i === 0 ? signType : undefined)
      assert.equal(fields.sign, digest(fields, i === 0 ? signType : 'MD5'))
      const names = ['mch_id', 'nonce_str', 'sign']
      if (i === 0) names.push('sign_type')
      else names.push('partner_trade_no')
      if (i === 1) {
        names.push('enc_bank_no', 'enc_true_name', 'amount', 'bank_code', 'desc')
        assert.equal(decrypt(fields.enc_bank_no!), payment.bank_no)
        assert.equal(decrypt(fields.enc_true_name!), payment.true_name)
        assert.equal(fields.desc, payment.desc)
      }
      assert.deepEqual(Object.keys(fields).sort(), names.sort())
      for (const secret of [payment.bank_no, payment.true_name, config.apiV2Key, 'PUBLIC KEY'])
        assert(!req.body.includes(secret))
    }
    assert.equal(logs.length, 3)
    for (const secret of [
      payment.bank_no,
      payment.true_name,
      query.partner_trade_no,
      order.true_name_md5!,
      'PUBLIC KEY',
    ])
      assert(!JSON.stringify(logs).includes(secret))
  }
})

test('三条路由拒绝错误请求，平台业务失败不得自动重发，也不泄露底层信息', async () => {
  const { client, sent } = scenario([
    key,
    keyRow.failure,
    payRow.failure,
    queryRow.failure,
    'disconnect',
  ])
  const public_key = await client.risk.getPublicKey()
  await assert.rejects(client.risk.getPublicKey(keyRow.invalid as never), RequestValidationError)
  await assert.rejects(
    client.mmpaysptrans.payBank({ ...payRow.invalid, public_key } as never),
    RequestValidationError,
  )
  await assert.rejects(
    client.mmpaysptrans.queryBank(queryRow.invalid as never),
    RequestValidationError,
  )
  assert.equal(sent.length, 1)
  for (const [invoke, code] of [
    [() => client.risk.getPublicKey(), 'SIGNERROR'],
    [() => client.mmpaysptrans.payBank({ ...payment, public_key }), 'SYSTEMERROR'],
    [() => client.mmpaysptrans.queryBank(query), 'ORDERNOTEXIST'],
  ] as const) {
    await assert.rejects(
      invoke(),
      (error: unknown) =>
        error instanceof V2APIError &&
        error.stage === 'result_code' &&
        !error.signed &&
        error.code === code &&
        !JSON.stringify(error).includes('模拟付款错误'),
    )
  }
  await assert.rejects(
    client.mmpaysptrans.payBank({ ...payment, public_key }),
    (error: unknown) =>
      error instanceof ConnectionError &&
      !(String(error) + JSON.stringify(error)).includes(payment.bank_no),
  )
  assert.deepEqual(
    sent.map((x) => x.target),
    [keyPath, keyPath, payPath, getPath, payPath],
  )
  const noCert = new PayV2Client(config)
  await assert.rejects(noCert.risk.getPublicKey(), ConfigurationError)
  await assert.rejects(noCert.mmpaysptrans.queryBank(query), ConfigurationError)
})

test('拒绝取钥重定向、缺失主体、错签、错误密钥类型、弱密钥以及拼接的 PEM', async () => {
  const emptyMessage = { ...key, return_msg: '' }
  const empty = await scenario([
    { ...emptyMessage, sign: digest(emptyMessage) },
  ]).client.risk.getPublicKey()
  assert.equal(empty.return_msg, '')
  const omitted = { ...key }
  delete omitted.return_msg
  await assert.rejects(scenario([omitted]).client.risk.getPublicKey(), ResponseValidationError)
  const weak = generateKeyPairSync('rsa', { modulusLength: 1024 })
    .publicKey.export({ type: 'pkcs1', format: 'pem' })
    .toString()
  const other = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
    .publicKey.export({ type: 'spki', format: 'pem' })
    .toString()
  for (const pub_key of [
    v.platformPrivateKey,
    v.certificate,
    weak,
    other,
    'x'.repeat(2049),
    key.pub_key! + v.platformPublicKey,
    key.pub_key!.replace('BEGIN RSA', 'BEGIN'),
    key.pub_key!.replace('\n', '\n!'),
    key.pub_key! + 'extra',
  ]) {
    const { client, sent } = scenario([{ ...key, pub_key }])
    await assert.rejects(client.risk.getPublicKey(), ResponseValidationError)
    assert.equal(sent.length, 1)
  }
  for (const patch of [
    { mch_id: '1900000999' },
    { return_msg: 'x'.repeat(129) },
    { err_code: 'SYSTEMERROR' },
    { appid: config.appId },
  ])
    await assert.rejects(
      scenario([{ ...key, ...patch }]).client.risk.getPublicKey(),
      ResponseValidationError,
    )
  await assert.rejects(
    scenario([{ ...key, sign: 'BAD' }]).client.risk.getPublicKey(),
    SignatureError,
  )
  await assert.rejects(
    scenario([Response.redirect('https://example.com')]).client.risk.getPublicKey(),
    HTTPError,
  )
})

test('同商户另一个客户端、复制或篡改取钥结果、注入密文、访问器均不可付款', async () => {
  const { client, sent } = scenario([key])
  const public_key = await client.risk.getPublicKey()
  const params = { ...payment, public_key }
  for (const other of [scenario([]).client, new PayV2Client({ ...config, mchId: '1900000111' })])
    await assert.rejects(other.mmpaysptrans.payBank(params), RequestValidationError)
  for (const replacement of [
    undefined,
    public_key.pub_key,
    { ...public_key },
    Object.create(public_key),
    { ...public_key, mch_id: '0000' },
  ])
    await assert.rejects(
      client.mmpaysptrans.payBank({ ...params, public_key: replacement }),
      RequestValidationError,
    )
  for (const bad of [
    undefined,
    null,
    [],
    { ...params, enc_bank_no: 'my-ciphertext' },
    { ...params, enc_true_name: 'mine' },
    { ...params, mch_id: 'other' },
    { ...params, appid: 'x' },
    { ...params, sign: 'sign' },
    { ...params, sign_type: 'MD5' },
    Object.defineProperty({ ...params }, 'bank_no', { get: () => assert.fail() }),
  ])
    await assert.rejects(client.mmpaysptrans.payBank(bad as never), RequestValidationError)
  public_key.pub_key = v.merchantPublicKey
  await assert.rejects(client.mmpaysptrans.payBank(params), RequestValidationError)
  public_key.pub_key = key.pub_key!
  public_key.mch_id = '1900000999'
  await assert.rejects(client.mmpaysptrans.payBank(params), RequestValidationError)
  assert.equal(sent.length, 1)
})

test('银行卡出款限制单号、单次金额、户名、银行卡号、开户行及备注，边界原值可用', async () => {
  const { client, sent } = scenario([key])
  const public_key = await client.risk.getPublicKey()
  for (const partner_trade_no of ['SHORT', 'A'.repeat(33), 'ORDER-123', '订单号123456']) {
    await assert.rejects(
      client.mmpaysptrans.payBank({ ...payment, partner_trade_no, public_key }),
      {
        field: 'partner_trade_no',
      },
    )
    await assert.rejects(client.mmpaysptrans.queryBank({ partner_trade_no }), {
      field: 'partner_trade_no',
    })
  }
  for (const [field, values] of Object.entries({
    bank_no: ['', 123, '62 01', '123a', '1'.repeat(215)],
    true_name: ['', 0, '测试😀', '姓名\n', '张'.repeat(72)],
    amount: [0, -1, '10', 1.5, 2_000_001, NaN, Infinity],
    bank_code: ['1000', '0', '9999', 1002],
    desc: ['x'.repeat(101), '说明😀'],
  })) {
    for (const bad of values)
      await assert.rejects(client.mmpaysptrans.payBank({ ...payment, public_key, [field]: bad }), {
        field,
      })
  }
  assert.equal(sent.length, 1)
  for (const [amount, partner_trade_no, bank_code] of [
    [1, 'Abc12345', '1001'],
    [2_000_000, 'B'.repeat(32), '4763'],
  ] as const) {
    const { client, sent } = scenario([
      key,
      { ...pay, partner_trade_no, amount: String(amount), cmms_amt: '0' },
    ])
    const public_key = await client.risk.getPublicKey()
    const before = {
      ...payment,
      public_key,
      partner_trade_no,
      bank_code,
      amount,
      desc: '字'.repeat(100),
      true_name: '名'.repeat(71) + 'X',
      bank_no: '0123456789',
    }
    await client.mmpaysptrans.payBank(before)
    const fields = parseXml(sent[1]!.body).fields
    assert.equal(decrypt(fields.enc_bank_no!), before.bank_no)
    assert.equal(decrypt(fields.enc_true_name!), before.true_name)
  }
})

test('付款缺取钥结果时拒绝发送，备注和查单原因均可省略', async () => {
  const { desc, ...noDescription } = payment
  const { reason, ...noReason } = order
  assert(desc)
  assert.equal(reason, '')
  const { client, sent } = scenario([key, pay, noReason])
  await assert.rejects(client.mmpaysptrans.payBank(noDescription as never), {
    name: 'RequestValidationError',
    field: 'public_key',
  })
  assert.equal(sent.length, 0)
  const public_key = await client.risk.getPublicKey()
  await client.mmpaysptrans.payBank({ ...noDescription, public_key })
  assert(!Object.hasOwn(parseXml(sent[1]!.body).fields, 'desc'))
  assert.deepEqual(await client.mmpaysptrans.queryBank(query), noReason)
})

test('核对出款归属、金额与手续费，保留扩展字段，查询核对四种状态及官方示例的中文待查值', async () => {
  const common = [
    { err_code: 'NOT_FOUND' },
    { mch_id: '1900000002' },
    { appid: config.appId },
    { partner_trade_no: 'D1BANK9999' },
    { payment_no: 'x'.repeat(65) },
    { amount: '2000001' },
    { amount: '0' },
    { cmms_amt: '-1' },
    { cmms_amt: '0.1' },
    { cmms_amt: '2501' },
  ]
  for (const patch of [...common, { amount: '99' }, { nonce_str: 'x'.repeat(33) }]) {
    const { client } = scenario([key, { ...pay, ...patch }])
    await assert.rejects(
      client.mmpaysptrans.payBank({ ...payment, public_key: await client.risk.getPublicKey() }),
      ResponseValidationError,
    )
  }
  for (const patch of [
    ...common,
    { bank_no_md5: 'Z'.repeat(32) },
    { true_name_md5: '0'.repeat(31) },
    { status: '成功' },
    { status: 'FUTURE' },
    { create_time: 'x'.repeat(33) },
    { pay_succ_time: 'x'.repeat(33) },
    { reason: 'x'.repeat(129) },
  ])
    await assert.rejects(
      scenario([{ ...order, ...patch }]).client.mmpaysptrans.queryBank(query),
      ResponseValidationError,
    )
  for (const status of ['PROCESSING', 'SUCCESS', 'FAILED', 'BANK_FAIL']) {
    const info = { ...order, status, cmms_amt: '0', future: '账户&退票' }
    assert.deepEqual(await scenario([info]).client.mmpaysptrans.queryBank(query), info)
  }
  const pending = { ...order, status: '处理中' }
  const signed = { ...pending, sign: digest(pending) }
  assert.deepEqual(await scenario([signed]).client.mmpaysptrans.queryBank(query), signed)
  assert.equal((await payBankV2(scenario([signed]).client, payment, 'query')).state, 'PROCESSING')
  await assert.rejects(
    scenario([{ ...signed, status: 'SUCCESS' }]).client.mmpaysptrans.queryBank(query),
    SignatureError,
  )
  const { client } = scenario([key, { ...pay, sign: 'bad' }, { ...order, sign: 'bad' }])
  await assert.rejects(
    client.mmpaysptrans.payBank({ ...payment, public_key: await client.risk.getPublicKey() }),
    SignatureError,
  )
  await assert.rejects(client.mmpaysptrans.queryBank(query), SignatureError)
})

test('付款超时不自动重发，原单查证时以收款人、金额和回执共同判断', async () => {
  let calls = 0
  const slowClient = new PayV2Client({
    ...config,
    certificateTransport: {
      async send() {
        if (++calls === 1) return new Response(xml(key))
        return new Promise<Response>(() => {})
      },
    },
  })
  const public_key = await slowClient.risk.getPublicKey()
  await assert.rejects(
    slowClient.mmpaysptrans.payBank({ ...payment, public_key }, { timeout: 100 }),
    TimeoutError,
  )
  assert.equal(calls, 2)
  const { client, sent } = scenario([key, pay, order])
  const receipt = await payBankV2(client, payment, 'submit')
  assert.equal(receipt.state, 'accepted')
  await assert.rejects(payBankV2(client, payment, 'submit', receipt), /已受理/)
  const checked = await payBankV2(client, payment, 'query', receipt)
  assert.equal(checked.state, 'PROCESSING')
  assert.deepEqual(
    sent.map((req) => req.target),
    [keyPath, payPath, getPath],
  )
  for (const reply of [
    'disconnect',
    payRow.failure,
    { ...pay, sign: 'bad' },
    { ...pay, amount: '100' },
    new Response(null, { status: 502 }),
  ] as const) {
    const { client, sent } = scenario([key, reply, queryRow.failure])
    assert.deepEqual(await payBankV2(client, payment, 'submit'), { state: 'unconfirmed' })
    assert.deepEqual(
      sent.map((req) => req.target),
      [keyPath, payPath, getPath],
    )
    assert.equal(parseXml(sent[2]!.body).fields.partner_trade_no, query.partner_trade_no)
  }
  for (const patch of [
    { amount: '1' },
    { true_name_md5: 'f'.repeat(32) },
    { bank_no_md5: 'f'.repeat(32) },
    { payment_no: 'other' },
    { cmms_amt: '200' },
  ])
    await assert.rejects(
      payBankV2(scenario([{ ...order, ...patch }]).client, payment, 'query', receipt),
      /不符/,
    )
  await assert.rejects(
    payBankV2(scenario([key]).client, { ...payment, amount: -1 }, 'submit'),
    RequestValidationError,
  )
  await assert.rejects(
    payBankV2(
      scenario([{ ...queryRow.failure, err_code: 'SYSTEMERROR' }]).client,
      payment,
      'query',
    ),
    V2APIError,
  )
})
