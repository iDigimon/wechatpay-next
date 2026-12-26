import assert from 'node:assert/strict'
import { createPrivateKey, createPublicKey, generateKeyPairSync, verify } from 'node:crypto'
import { test } from 'node:test'
import { inspect } from 'node:util'
import { ConfigurationError, SigningError } from '../../src/core/errors.js'
import { DeveloperSigner, type X402Credentials } from '../../src/x402/auth.js'
import vector from '../fixtures/x402.json' with { type: 'json' }

const { developerId, pubKeyId, developerPrivateKey, timestamp, nonce, authorization } = vector
const credentials: X402Credentials = {
  developerPlatform: 'SKILLHUB',
  developerId,
  pubKeyId,
  developerPrivateKey,
}
const body = Buffer.from(vector.body)
const publicKey = createPublicKey(developerPrivateKey)

test('x402 用独立的开发者私钥复现 OpenSSL 签名向量和完整认证头', () => {
  assert.equal(credentials.developerPlatform, vector.developerPlatform)
  assert.equal(JSON.stringify(vector.params), vector.body)
  assert.equal(
    ['POST', '/aipay/preorder', timestamp, nonce, vector.body, ''].join('\n'),
    vector.message,
  )
  for (const key of [
    developerPrivateKey,
    Buffer.from(developerPrivateKey),
    createPrivateKey(developerPrivateKey),
  ]) {
    const config = { ...credentials, developerPrivateKey: key }
    const signer = new DeveloperSigner(config)
    config.developerId = 'changed'
    config.pubKeyId = 'changed'
    if (Buffer.isBuffer(key)) key.fill(0)
    assert.equal(signer.authorization(timestamp, nonce, body), authorization)
    assert.equal(JSON.stringify(signer), '{}')
    assert.doesNotMatch(inspect(signer), /PRIVATE KEY|dev_x402_test|PUBKEY_X402_TEST/)
  }
})

test('x402 原始正文按字节签名，保留 UTF-8、空白和末尾换行', () => {
  const signer = new DeveloperSigner(credentials)
  const changed = Buffer.from('{ "product_id": "样例" }\n')
  const nonce16 = nonce.slice(0, 16)
  const result = signer.authorization(timestamp, nonce16, changed)
  const signature = Buffer.from(/signature="([^"]+)"$/.exec(result)![1]!, 'base64')
  const expected = Buffer.from(`POST\n/aipay/preorder\n${timestamp}\n${nonce16}\n${changed}\n`)
  assert.equal(verify('RSA-SHA256', expected, publicKey, signature), true)
  assert.equal(verify('RSA-SHA256', expected.subarray(0, -1), publicKey, signature), false)
  assert.notEqual(signer.authorization(timestamp + 1, nonce, body), authorization)
})

test('x402 拒绝其他平台、继承的凭据、访问器和可注入的认证字段', () => {
  for (const input of [
    undefined,
    null,
    Object.create(credentials),
    { ...credentials, developerPlatform: 'WECHATPAY2' },
  ]) {
    assert.throws(() => new DeveloperSigner(input), {
      name: 'ConfigurationError',
      field: 'developerPlatform',
    })
  }
  let read = 0
  const accessor = Object.defineProperty({ ...credentials }, 'developerId', {
    get() {
      read++
      return developerId
    },
  })
  assert.throws(() => new DeveloperSigner(accessor), ConfigurationError)
  assert.equal(read, 0)
  for (const field of ['developerId', 'pubKeyId']) {
    for (const value of [
      '',
      ' ',
      12,
      null,
      undefined,
      {},
      'a\n',
      'a\r\nnonce: bad',
      'a"b',
      'a,b',
      'a\\b',
      'a\0',
      '中文',
    ]) {
      assert.throws(() => new DeveloperSigner({ ...credentials, [field]: value }), {
        name: 'ConfigurationError',
        field,
        code: 'invalid_configuration',
      })
    }
  }
})

test('x402 仅接受 RSA 2048 位私钥，不泄露无效密钥或解析异常', () => {
  for (const input of [
    undefined,
    'test-private-key-secret',
    { key: developerPrivateKey },
    publicKey,
    generateKeyPairSync('rsa', { modulusLength: 1024 }).privateKey,
    generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey,
  ]) {
    assert.throws(
      () => new DeveloperSigner({ ...credentials, developerPrivateKey: input as never }),
      (error: unknown) => {
        assert(error instanceof ConfigurationError)
        assert.equal(error.field, 'developerPrivateKey')
        assert.equal(error.code, 'invalid_key')
        assert.equal(error.cause, undefined)
        assert.doesNotMatch(inspect(error), /test-private-key-secret|PRIVATE KEY|openssl/i)
        return true
      },
    )
  }
})

test('x402 拒绝非秒级时间戳与不安全的随机串，异常不附认证信息', () => {
  const signer = new DeveloperSigner(credentials)
  for (const invalid of [0, -1, NaN, Infinity, 1.5, timestamp * 1000]) {
    assert.throws(() => signer.authorization(invalid, nonce, body), SigningError)
  }
  for (const invalid of [
    nonce.slice(0, 15),
    nonce + '0',
    'a'.repeat(16) + '\n',
    'test-secret,"bad',
    'test-secret\\bad1',
  ]) {
    assert.throws(
      () => signer.authorization(timestamp, invalid, body),
      (error: unknown) => {
        assert(error instanceof SigningError)
        assert.equal(error.operation, 'x402.preorder')
        assert.equal(error.cause, undefined)
        assert.doesNotMatch(
          inspect(error),
          /test-secret|PRIVATE KEY|payment_required|dev_x402_test/,
        )
        return true
      },
    )
  }
})
