import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import {
  CallbackError,
  ConfigurationError,
  Notifications,
  type Scenario,
} from '../../src/callbacks/index.js'
import { fixed, headersFor, notificationConfig, samples, v } from '../helpers.js'
const notifications = new Notifications(notificationConfig)

for (const sample of samples) {
  test('独立回调向量 ' + sample.event, async (t) => {
    t.mock.method(Date, 'now', () => fixed.now() * 1000)
    const { scenario, headers, raw, invalidRaw } = sample
    const input = { scenario, headers, rawBody: Buffer.from(raw) }
    const data = await notifications.parse(input)
    assert.equal(data.event_type, sample.event)
    assert.deepEqual(data, { ...JSON.parse(raw), plaintext: sample.plaintext })
    await assert.rejects(notifications.parse({ ...input, rawBody: Buffer.from(invalidRaw) }), {
      code: 'SIGNATURE',
    })
    await assert.rejects(
      notifications.parse({ ...input, scenario: scenario === 'payment' ? 'refund' : 'payment' }),
      { code: 'ENVELOPE' },
    )
    await assert.rejects(new Notifications({ ...notificationConfig, mchId: '999' }).parse(input), {
      code: 'RESOURCE',
    })
    await assert.rejects(
      new Notifications({ ...notificationConfig, apiV3Key: 'a'.repeat(32) }).parse(input),
      { code: 'DECRYPTION' },
    )
  })
}
function parse(raw: string, scenario: Scenario = 'payment') {
  return notifications.parse({ scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) })
}
test('通知的签名头、序列号、时间和字节不可篡改', async () => {
  const raw = samples[0]!.raw
  const now = Math.floor(Date.now() / 1000)
  const original = headersFor(raw)
  const rawBody = Buffer.from(raw)
  for (const headers of [
    {},
    { ...original, 'Wechatpay-Signature': '' },
    { ...original, 'wechatpay-nonce': 'duplicated' },
    { ...original, 'Wechatpay-Serial': ['1', '2'] },
    headersFor(raw, now, 'FFFFFFFF'),
    headersFor(raw, now - 500),
    { ...original, 'Wechatpay-Signature-Type': 'unknown' },
    { ...original, 'Wechatpay-Signature': 'WECHATPAY/SIGNTEST/test' },
    new Headers([
      ...(Object.entries(original) as [string, string][]),
      ['Wechatpay-Nonce', 'another'],
    ]),
  ]) {
    await assert.rejects(notifications.parse({ scenario: 'payment', headers, rawBody }), {
      code: 'SIGNATURE',
    })
  }
  await assert.rejects(
    notifications.parse({
      scenario: 'payment',
      headers: original,
      rawBody: Buffer.from(JSON.stringify(JSON.parse(raw), null, 2)),
    }),
    { code: 'SIGNATURE' },
  )
  await assert.rejects(
    notifications.parse({ scenario: 'payment', headers: original, rawBody: Buffer.alloc(2100000) }),
    { code: 'INPUT' },
  )
  assert.throws(
    () => new Notifications({ ...notificationConfig, apiV3Key: '密'.repeat(32) }),
    ConfigurationError,
  )
  const cert = new Notifications({
    ...notificationConfig,
    platformKeys: [
      ...notificationConfig.platformKeys,
      { kind: 'certificate', certificate: v.certificate },
    ],
  })
  assert.equal(
    (await cert.parse({ scenario: 'payment', headers: headersFor(raw, now, 'ABCD1234'), rawBody }))
      .event_type,
    'TRANSACTION.SUCCESS',
  )
})
test('通过平台签名后仍校验信封、密文认证和明文业务条件', async () => {
  const env = JSON.parse(samples[0]!.raw)
  for (const other of [
    { id: '' },
    { event_type: 'UNKNOWN' },
    { resource_type: 'other' },
    { resource: {} },
    { resource: { ...env.resource, algorithm: 'other' } },
    { resource: { ...env.resource, original_type: 'refund' } },
  ]) {
    await assert.rejects(parse(JSON.stringify({ ...env, ...other })), { code: 'ENVELOPE' })
  }
  await assert.rejects(parse('{'), { code: 'ENVELOPE' })
  for (const patch of [
    { ciphertext: 'a!' },
    { associated_data: 'wrong' },
    { nonce: 'abc111111111' },
  ]) {
    await assert.rejects(
      parse(JSON.stringify({ ...env, resource: { ...env.resource, ...patch } })),
      { code: 'DECRYPTION' },
    )
  }
  const damaged = Buffer.from(env.resource.ciphertext, 'base64')
  damaged[damaged.length - 1] = damaged.at(-1)! ^ 1
  await assert.rejects(
    parse(
      JSON.stringify({
        ...env,
        resource: { ...env.resource, ciphertext: damaged.toString('base64') },
      }),
    ),
    { code: 'DECRYPTION' },
  )
  for (const [index, patch] of [
    [0, { trade_state: 'CLOSED' }],
    [0, { amount: { total: -1 } }],
    [0, { out_trade_no: '' }],
    [1, { refund_status: 'ABNORMAL' }],
    [2, { refund_id: undefined }],
  ] as const) {
    const sample = samples[index]!
    const data = JSON.parse(sample.raw)
    const nonce = randomBytes(6).toString('hex')
    const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
    cipher.setAAD(Buffer.from(data.resource.associated_data ?? ''))
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify({ ...sample.plaintext, ...patch })),
      cipher.final(),
      cipher.getAuthTag(),
    ]).toString('base64')
    await assert.rejects(
      parse(
        JSON.stringify({ ...data, resource: { ...data.resource, nonce, ciphertext } }),
        sample.scenario,
      ),
      { code: 'RESOURCE' },
    )
  }
})
test('返回统一应答，绝不回显正文或密钥', async () => {
  assert.deepEqual(notifications.acknowledge(), { status: 204, headers: {}, body: '' })
  const rejected = notifications.reject()
  assert.equal(rejected.status, 500)
  assert.deepEqual(JSON.parse(rejected.body), { code: 'FAIL', message: '处理失败' })
  await assert.rejects(
    parse('private-data'),
    (error) => error instanceof CallbackError && !JSON.stringify(error).includes('private-data'),
  )
})
