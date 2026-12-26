import { test } from 'node:test'
import assert from 'node:assert/strict'
import { constants, privateDecrypt, publicEncrypt, X509Certificate } from 'node:crypto'
import WeChatPay, {
  ConfigurationError,
  decryptPlatformCertificates,
  decryptSecurityEcho,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
  type PlatformCertificates,
} from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import { inspectCertificates, probe, resolveAbnormal } from '../../examples/security.js'
import {
  config,
  fixed,
  notificationConfig,
  reply,
  routes,
  samples,
  v,
  verifyRequest,
} from '../helpers.js'

const card = {
  refund_id: '501001',
  out_refund_no: 'RABN01',
  type: 'USER_BANK_CARD',
  bank_type: 'ICBC_DEBIT',
  bank_account: '620000000000000001',
  real_name: '模拟姓名',
} as const
const merchantCard = {
  refund_id: '501001',
  out_refund_no: 'RABN01',
  type: 'MERCHANT_BANK_CARD',
} as const
const sub = { sub_mchid: '1900000109' }
const message = { echo_message: 'plain', encrypted_echo_message: '仅用于测试的回显明文' }
const cert = new X509Certificate(v.certificate)
const certs = routes.find((r) => r.id === 'v3.certificates.list')!.success as PlatformCertificates
const refund = routes.find((r) => r.id === 'v3.refunds.applyAbnormal')!.success!
const oaep = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' }

test('异常退款示例核对原单和状态，提交超时只补查一次', async () => {
  const expected = {
    transaction_id: String(refund.transaction_id),
    amount: { total: 125, refund: 50, currency: 'CNY' as const },
  }
  const calls: string[] = []
  let status = 'PROCESSING'
  const client = new WeChatPay({
    ...config,
    maxRetries: 2,
    timeout: 1_000,
    transport: {
      async send(request) {
        calls.push(request.method)
        if (request.method === 'POST') {
          status = 'PROCESSING'
          return new Promise<Response>((_, reject) => {
            request.signal.addEventListener('abort', () => reject(request.signal.reason), {
              once: true,
            })
          })
        }
        return reply({ ...refund, status })
      },
    },
  })
  assert.equal((await resolveAbnormal(client, merchantCard, expected)).status, 'PROCESSING')
  assert.deepEqual(calls.splice(0), ['GET'])
  status = 'ABNORMAL'
  await assert.rejects(
    resolveAbnormal(client, merchantCard, { ...expected, transaction_id: 'other' }),
    /退款与本地记录不一致/,
  )
  assert.deepEqual(calls.splice(0), ['GET'])
  assert.equal((await resolveAbnormal(client, merchantCard, expected)).status, 'PROCESSING')
  assert.deepEqual(calls, ['GET', 'POST', 'GET'])
})

test('服务商示例探测敏感字段加解密并检查已验签的平台证书', async () => {
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(request) {
        if (request.target === '/v3/certificates') return reply(certs)
        const body = JSON.parse(request.body!.toString())
        return reply({
          echo_message: body.echo_message,
          encrypted_echo_message: encrypt(decrypt(body.encrypted_echo_message)),
        })
      },
    },
  })
  await probe(client, 'https://example.test/probe', '独立测试值')
  const [review] = await inspectCertificates(client, v.apiV3Key)
  assert.equal(review?.fingerprint, cert.fingerprint256)
  assert.equal(review?.serial, cert.serialNumber)
})

function encrypt(text: string | Buffer, key = v.merchantPublicKey) {
  return publicEncrypt({ key, ...oaep }, Buffer.from(text)).toString('base64')
}

function decrypt(ciphertext: string) {
  return privateDecrypt(
    { key: v.platformPrivateKey, ...oaep },
    Buffer.from(ciphertext, 'base64'),
  ).toString()
}

for (const [role, Client] of [
  ['直连', WeChatPay],
  ['服务商', PartnerClient],
] as const) {
  test(role + ' 敏感字段先加密再签名，回显解密后比对原文，绝不改写入参', async () => {
    const observed: unknown[] = []
    const wire: TransportRequest[] = []
    const useCertificate = Client === PartnerClient
    const selected = useCertificate ? cert.serialNumber : v.platformId
    // 未选中项使用另外一把密钥，确保不会误按首项加密。
    const client = new Client({
      ...config,
      platformKeys: [
        { kind: 'publicKey', id: 'PUB_KEY_ID_123', publicKey: v.merchantPublicKey },
        { kind: 'certificate', certificate: cert },
        ...config.platformKeys,
      ],
      activePlatformId: selected,
      onRequest(details) {
        observed.push(details)
      },
      transport: {
        async send(request) {
          wire.push(request)
          if (request.target === '/v3/security/echo')
            return reply(
              {
                echo_message: message.echo_message,
                encrypted_echo_message: encrypt(message.encrypted_echo_message),
              },
              200,
              undefined,
              selected,
            )
          return reply(refund, 200, undefined, selected)
        },
      },
    })
    const { echo } = client.security
    const probe = Object.freeze({ ...message })
    assert.deepEqual(await echo(probe), message)
    const expected = { ...card, ...(useCertificate ? sub : {}) }
    const params = Object.freeze({ ...expected })
    const result = await client.refund.domestic.refunds.applyAbnormalRefund(params as never)
    assert.equal(result.status, 'PROCESSING')
    assert.deepEqual(probe, message)
    assert.deepEqual(params, expected)
    assert.equal(wire.length, 2)
    for (const request of wire) {
      assert.equal(request.headers['Wechatpay-Serial'], selected)
      verifyRequest(request)
      for (const secret of [card.real_name, card.bank_account, message.encrypted_echo_message]) {
        assert(!request.body!.includes(secret))
        assert(!JSON.stringify(observed).includes(secret))
      }
    }
    const echoBody = JSON.parse(wire[0]!.body!.toString())
    assert.equal(echoBody.echo_message, message.echo_message)
    assert.equal(decrypt(echoBody.encrypted_echo_message), message.encrypted_echo_message)
    const body = JSON.parse(wire[1]!.body!.toString())
    assert.equal(wire[1]!.target, '/v3/refund/domestic/refunds/501001/apply-abnormal-refund')
    assert(!('refund_id' in body))
    assert.deepEqual(
      {
        ...body,
        refund_id: card.refund_id,
        bank_account: decrypt(body.bank_account),
        real_name: decrypt(body.real_name),
      },
      expected,
    )
  })

  test(role + ' 异常退款字段的互斥、必填、身份与加密长度校验在发请求前完成', async () => {
    let calls = 0
    const client = new Client({
      ...config,
      transport: {
        async send() {
          calls++
          return reply(refund)
        },
      },
    })
    const identity = Client === PartnerClient ? sub : {}
    for (const invalid of [
      { ...card, bank_account: undefined },
      { ...card, real_name: undefined },
      { ...card, bank_type: undefined },
      { ...card, bank_type: 'ICBC_CREDIT' },
      { ...card, bank_account: 'bad' },
      { ...card, real_name: '密'.repeat(72) },
      { ...card, refund_id: '/' },
      { ...card, out_refund_no: '' },
      { ...card, type: 'MERCHANT_BANK_CARD' },
      { ...merchantCard, bank_type: 'ICBC_DEBIT' },
      { ...merchantCard, real_name: '多余信息' },
    ]) {
      await assert.rejects(
        client.refund.domestic.refunds.applyAbnormalRefund({ ...identity, ...invalid } as never),
        RequestValidationError,
      )
    }
    const wrong = Client === PartnerClient ? card : { ...card, ...sub }
    await assert.rejects(
      client.refund.domestic.refunds.applyAbnormalRefund(wrong as never),
      RequestValidationError,
    )
    await assert.rejects(
      client.certificates.list({ apiV3Key: v.apiV3Key } as never),
      RequestValidationError,
    )
    await assert.rejects(
      client.security.echo({ ...message, notify_url: 'http://example.test' }),
      RequestValidationError,
    )
    await assert.rejects(
      client.security.echo({ ...message, encrypted_echo_message: 'a'.repeat(215) }),
      RequestValidationError,
    )
    assert.equal(calls, 0)
  })

  test(role + ' 拒绝签名正确但与请求不一致的异常退款结果', async () => {
    const identity = Client === PartnerClient ? sub : {}
    for (const patch of [
      { refund_id: 'other' },
      { out_refund_no: 'other' },
      { sub_mchid: '999' },
    ]) {
      const client = new Client({
        ...config,
        transport: {
          async send() {
            return reply({ ...refund, ...patch })
          },
        },
      })
      await assert.rejects(
        client.refund.domestic.refunds.applyAbnormalRefund({
          ...identity,
          ...merchantCard,
        } as never),
        ResponseValidationError,
      )
    }
  })
}

test('回显缺失、串单、错误密钥、明文冒充密文、UTF-8 错误全部拒绝，异常不含敏感数据', async () => {
  for (const patch of [
    { echo_message: 'other' },
    { encrypted_echo_message: undefined },
    { encrypted_echo_message: 'not a ciphertext' },
    { encrypted_echo_message: encrypt('other') },
    { encrypted_echo_message: encrypt(message.encrypted_echo_message, v.platformPublicKey) },
    { encrypted_echo_message: encrypt(Buffer.from([0xff])) },
  ]) {
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply({ ...message, ...patch })
        },
      },
    })
    await assert.rejects(
      client.security.echo(message),
      (err) =>
        err instanceof ResponseValidationError &&
        !JSON.stringify(err).includes(message.encrypted_echo_message),
    )
  }
})

test('平台证书解密限已验签对象，验证身份、时效与 GCM 标签且不会自动信任', async () => {
  let count = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return count++ === 0 ? reply(certs) : reply(certs, 200, undefined, cert.serialNumber)
      },
    },
  })
  const list = await client.certificates.list({})
  assert.throws(
    () => decryptPlatformCertificates(structuredClone(list), v.apiV3Key),
    ResponseValidationError,
  )
  assert.throws(() => decryptPlatformCertificates(list, 'bad'), ConfigurationError)
  assert.throws(() => decryptPlatformCertificates(list, '0'.repeat(32)), ResponseValidationError)
  // 修改响应对象不会改变已核过签名的快照。
  list.data[0]!.serial_no = '1234'
  const key = Buffer.from(v.apiV3Key)
  const [decoded] = decryptPlatformCertificates(list, key)
  assert.deepEqual(decoded!.raw, cert.raw)
  assert.equal(key.toString(), v.apiV3Key)
  await assert.rejects(client.certificates.list({}), SignatureError)
  const entry = certs.data[0]!
  for (const patch of [
    { serial_no: '1234' },
    { effective_time: '2097-01-01T00:00:00Z' },
    { expire_time: '2021-01-01T00:00:00Z' },
    { encrypt_certificate: { ...entry.encrypt_certificate, nonce: 'badnonce0000' } },
  ]) {
    const pay = new PartnerClient({
      ...config,
      transport: {
        async send() {
          return reply({ data: [{ ...entry, ...patch }] })
        },
      },
    })
    const response = await pay.certificates.list({})
    assert.throws(() => decryptPlatformCertificates(response, v.apiV3Key), ResponseValidationError)
  }
})

test('平台证书拒绝空列表、重复项、无效日期与非法密文', async () => {
  const entry = certs.data[0]!
  for (const data of [
    [],
    [entry, entry],
    [{ ...entry, expire_time: 'bad' }],
    [{ ...entry, expire_time: '2019-12-01T00:00:00Z' }],
    ...[
      { ciphertext: 'a!' },
      { nonce: 'short' },
      { algorithm: 'bad' },
      { associated_data: 'wrong' },
    ].map((patch) => [
      { ...entry, encrypt_certificate: { ...entry.encrypt_certificate, ...patch } },
    ]),
  ]) {
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply({ data })
        },
      },
    })
    await assert.rejects(client.certificates.list({}), ResponseValidationError)
  }
})

test('签名验签测试通知以独立场景解密，内层回显可选，无子商户归属', async (t) => {
  t.mock.method(Date, 'now', () => fixed.now() * 1000)
  const receiver = new Notifications(notificationConfig)
  for (const scenario of ['security', 'partner_security'] as const) {
    const sample = samples.find((s) => s.scenario === scenario)!
    const input = { scenario, headers: sample.headers, rawBody: Buffer.from(sample.raw) }
    const { plaintext } = await receiver.parse(input)
    const expected = scenario === 'security' ? undefined : '模拟敏感值'
    assert.equal(decryptSecurityEcho(plaintext, v.merchantPrivateKey), expected)
    if (scenario === 'partner_security')
      assert.throws(
        () => decryptSecurityEcho(plaintext, v.platformPrivateKey),
        ResponseValidationError,
      )
    await assert.rejects(receiver.parse({ ...input, subMchId: '123' } as never), { code: 'INPUT' })
    await assert.rejects(receiver.forSubMerchant('123').parse(input as never), { code: 'INPUT' })
    await assert.rejects(receiver.parse({ ...input, scenario: 'payment' }), { code: 'ENVELOPE' })
  }
})
