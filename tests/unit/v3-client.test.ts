import assert from 'node:assert/strict'
import { X509Certificate } from 'node:crypto'
import { test } from 'node:test'
import { inspect } from 'node:util'
import { Merchant } from '../../src/auth/merchant.js'
import { APIPromise } from '../../src/core/api-promise.js'
import { ConfigurationError, PermissionError } from '../../src/core/errors.js'
import { Client, PartnerClient, V3Credentials } from '../../src/v3/index.js'
import { bindClient, legacyOptions } from '../../src/v3/client.js'
import { config, query, reply, unpaid, v, verifyRequest } from '../helpers.js'

test('V3 凭据解析私钥、独立保存平台材料，构造与本地调起均不发送请求', async () => {
  const merchantPrivateKey = Buffer.from(config.merchantPrivateKey)
  const publicKey = Buffer.from(config.platformKeys[0].publicKey)
  const material = { kind: 'publicKey' as const, id: v.platformId, publicKey }
  const platformKeys = [material]
  const input = { ...config, merchantPrivateKey, platformKeys }
  const credentials = new V3Credentials(input)
  merchantPrivateKey.fill(0)
  publicKey.fill(0)
  material.id = 'PUB_KEY_ID_2'
  platformKeys.length = 0
  input.mchId = '123'
  const operations: string[] = []
  let calls = 0
  const client = new Client({
    credentials,
    onRequest({ operation }) {
      operations.push(operation)
    },
    transport: {
      async send(request) {
        calls++
        verifyRequest(request)
        assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
        return reply(unpaid)
      },
    },
  })
  assert.equal(client.frontend, client.frontend)
  const { payment } = client.frontend
  assert.equal((await payment({ channel: 'jsapi', prepay_id: 'PREPAY' })).appId, v.appId)
  assert.equal(calls, 0)
  const result = bindClient(client, 'merchant').request('pay.transactions', query)
  assert(result instanceof APIPromise)
  assert.equal((await result.withResponse()).data, await result)
  assert.deepEqual(await result, unpaid)
  assert.equal(calls, 1)
  assert.deepEqual(operations, ['v3.transactions.getByOutTradeNo'])
})

test('V3 客户端绑定真实身份，会话与凭据都不暴露通用签名、请求和下载登记能力', async () => {
  const credentials = new V3Credentials(config)
  const transport = {
    async send(): Promise<Response> {
      assert.fail('不应发送')
    },
  }
  const merchant = new Client({ credentials, transport })
  const partner = new PartnerClient({ credentials, transport, partnerType: 'bank' })
  for (const value of [credentials, merchant, partner]) {
    assert.equal(JSON.stringify(value), '{}')
    assert.deepEqual(Reflect.ownKeys(value), [])
    for (const key of [
      'request',
      'sign',
      'authorize',
      'merchantPrivateKey',
      'platformKeys',
      'credentials',
      'pay',
    ])
      assert(!(key in value))
    const text = inspect(value, { showHidden: true, depth: null })
    for (const key of ['PRIVATE KEY', 'PUBLIC KEY', v.mchId, v.appId]) assert(!text.includes(key))
  }
  assert(Object.isFrozen(credentials))
  assert(!('transfer' in partner.frontend))
  assert('transfer' in merchant.frontend)
  assert.throws(() => bindClient(merchant as never, 'partner'), ConfigurationError)
  assert.throws(() => bindClient(partner as never, 'merchant'), ConfigurationError)
  assert.throws(() => bindClient(Object.create(Client.prototype), 'merchant'), ConfigurationError)
  const port = bindClient(merchant, 'merchant')
  assert.equal(port, bindClient(merchant, 'merchant'))
  assert(!('remember' in port.billDownloader))
  assert(!('rememberReceipt' in port.billDownloader))
  assert(!('remember' in port.invoiceDownloader))
  await assert.rejects(
    bindClient(partner, 'partner').request('pay.transactions', query),
    PermissionError,
  )
  await assert.rejects(
    bindClient(partner, 'partner').request('partner.pay.partner.transactions', {
      ...query,
      sub_mchid: '1900000109',
    }),
    PermissionError,
  )
  const identity = new Merchant(config).identity
  assert(Object.isFrozen(identity))
  assert.deepEqual(Object.keys(identity).sort(), ['appId', 'mchId', 'partnerType', 'role'])
})

test('V3 拒绝错误凭据、混合配置、伪造原型与不匹配的角色字段', () => {
  const credentials = new V3Credentials(config)
  for (const value of [undefined, null, config, {}, Object.create(V3Credentials.prototype)]) {
    assert.throws(() => new Client({ credentials: value }), ConfigurationError)
    assert.throws(() => new PartnerClient({ credentials: value }), ConfigurationError)
  }
  for (const extra of [
    { timeout: 100 },
    { partnerType: 'platform' },
    { credentials },
    { apiV3Key: 'secret' },
  ]) {
    assert.throws(() => new V3Credentials({ ...config, ...extra }), ConfigurationError)
  }
  for (const extra of [
    { mchId: config.mchId },
    { platformKeys: config.platformKeys },
    { apiV3Key: 'secret' },
  ]) {
    assert.throws(() => new Client({ credentials, ...extra }), ConfigurationError)
    assert.throws(() => new PartnerClient({ credentials, ...extra }), ConfigurationError)
  }
  for (const mixed of [
    { credentials, ...config },
    Object.defineProperty({ ...config }, 'credentials', { value: credentials }),
  ]) {
    assert.throws(() => legacyOptions(mixed, 'merchant'), ConfigurationError)
    assert.throws(() => legacyOptions(mixed, 'partner'), ConfigurationError)
  }
  assert.throws(() => legacyOptions(undefined as never, 'merchant'), ConfigurationError)
  assert.throws(
    () => legacyOptions({ ...config, partnerType: 'platform' }, 'merchant'),
    ConfigurationError,
  )
  assert.throws(
    () => new Client({ credentials, partnerType: 'platform' } as never),
    ConfigurationError,
  )
  assert.throws(
    () => new PartnerClient({ credentials, partnerType: 'invalid' } as never),
    ConfigurationError,
  )
  const sensitive = 'invalid-private-material'
  assert.throws(
    () => new V3Credentials({ ...config, merchantPrivateKey: sensitive }),
    (error) =>
      error instanceof ConfigurationError &&
      !inspect(error).includes(sensitive) &&
      !JSON.stringify(error).includes(sensitive),
  )
})

test('V3 平台证书在凭据构造、客户端绑定和实际请求时分别检查有效期', async (t) => {
  const certificate = new X509Certificate(v.certificate)
  const input = { ...config, platformKeys: [{ kind: 'certificate' as const, certificate }] }
  const credentials = new V3Credentials(input)
  let calls = 0
  const client = new Client({
    credentials,
    transport: {
      async send() {
        calls++
        return reply(unpaid)
      },
    },
  })
  const expired = Date.parse(certificate.validTo) + 1_000
  Object.defineProperty(certificate, 'validTo', {
    value: new Date(expired + 3600_000).toUTCString(),
  })
  t.mock.method(Date, 'now', () => expired)
  assert.throws(() => new V3Credentials(input), ConfigurationError)
  assert.throws(() => new Client({ credentials }), ConfigurationError)
  await assert.rejects(
    bindClient(client, 'merchant').request('pay.transactions', query),
    ConfigurationError,
  )
  assert.equal(calls, 0)
})

test('复用凭据创建新会话时也检查轮换中的备用证书', async (t) => {
  const certificate = new X509Certificate(v.certificate)
  const options = {
    ...config,
    platformKeys: [...config.platformKeys, { kind: 'certificate' as const, certificate }],
    activePlatformId: v.platformId,
  }
  const credentials = new V3Credentials(options)
  const client = new Client({
    credentials,
    transport: {
      async send() {
        return reply(unpaid)
      },
    },
  })
  const expired = Date.parse(certificate.validTo) + 1_000
  t.mock.method(Date, 'now', () => expired)
  // 旧会话仍可使用未过期的公钥，备用证书不能随复用的凭据进入新会话。
  assert.deepEqual(await bindClient(client, 'merchant').request('pay.transactions', query), unpaid)
  for (const create of [
    () => new V3Credentials(options),
    () => new Client({ credentials }),
    () => new PartnerClient({ credentials }),
    () => legacyOptions(options, 'merchant'),
  ])
    assert.throws(create, { name: 'ConfigurationError', field: 'platformKeys' })
})

test('旧配置的不可枚举传输和默认选项在迁移时保持有效', async () => {
  let calls = 0
  const options = Object.defineProperties(
    { ...config },
    {
      timeout: { value: 5000 },
      maxRetries: { value: 1 },
      transport: {
        value: {
          async send() {
            calls++
            return reply(unpaid)
          },
        },
      },
    },
  )
  const settings = legacyOptions(options, 'merchant')
  assert.equal(settings.timeout, 5000)
  assert.equal(settings.maxRetries, 1)
  const client = new Client(settings)
  assert.deepEqual(await bindClient(client, 'merchant').request('pay.transactions', query), unpaid)
  assert.equal(calls, 1)
})
