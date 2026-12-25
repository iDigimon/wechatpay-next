import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPrivateKey, createPublicKey, X509Certificate } from 'node:crypto'
import WeChatPay, {
  ConfigurationError,
  type PartnerPaymentParams,
  RequestValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { TrustStore } from '../../src/auth/platform.js'
import { Executor } from '../../src/core/execute.js'
import { Frontend } from '../../src/frontend/index.js'
import { Resources } from '../../src/generated/api.js'
import { config, lines, fixed, reply, unpaid, query, v, verifyRequest } from '../helpers.js'

test('独立签名向量覆盖 GET 的空行、查询串和 POST 的原始正文', async () => {
  const requests: TransportRequest[] = []
  const merchant = new Merchant(config)
  const executor = new Executor(
    {
      ...config,
      transport: {
        async send(r) {
          requests.push(r)
          return r.method === 'POST'
            ? reply(null, 204, fixed.now())
            : reply(unpaid, 200, fixed.now())
        },
      },
    },
    merchant,
    fixed,
  )
  const client = new Resources(executor)
  await client.transactions.get(query)
  await client.transactions.close({ out_trade_no: 'T2026122502' })
  for (const [i, req] of requests.entries()) {
    const auth = verifyRequest(req)
    assert.equal(
      [req.method, req.target, auth.timestamp, auth.nonce_str, req.body?.toString() ?? '', ''].join(
        '\n',
      ),
      i === 0 ? v.getText : v.closeText,
    )
    assert.equal(auth.signature, i === 0 ? v.getSignature : v.closeSignature)
  }
  assert.equal(requests.length, 2)
})
for (const launch of lines<{
  role: 'merchant' | 'partner'
  sub_appid?: string
  channel: 'jsapi' | 'miniapp'
  prepay_id: string
  expected: object
  invalid: string
}>('frontend')) {
  test('独立向量 ' + launch.role + ' ' + launch.channel, async () => {
    const frontend = new Frontend<PartnerPaymentParams>(new Merchant(config, launch.role), fixed)
    const params = {
      channel: launch.channel,
      ...(launch.sub_appid ? { sub_appid: launch.sub_appid } : {}),
    }
    assert.deepEqual(
      await frontend.payment({ ...params, prepay_id: launch.prepay_id }),
      launch.expected,
    )
    await assert.rejects(
      frontend.payment({ ...params, prepay_id: launch.invalid }),
      RequestValidationError,
    )
  })
}
test('拒绝无效密钥、序列号与重复材料', () => {
  const p = config.platformKeys[0]
  for (const patch of [
    { mchId: 'x' },
    { appId: '\n' },
    { merchantSerialNo: 'XYZ' },
    { merchantPrivateKey: 'secret' },
    { platformKeys: [] },
    { platformKeys: [p, p] },
    { activePlatformId: 'no' },
    { platformKeys: [{ ...p, publicKey: 'bad' }] },
    { platformKeys: [{ kind: 'certificate', certificate: 'bad' }] },
    { platformKeys: [p, { kind: 'certificate', certificate: v.certificate }] },
  ]) {
    assert.throws(() => new WeChatPay({ ...config, ...patch } as typeof config), ConfigurationError)
  }
  assert.throws(
    () =>
      new TrustStore({ platformKeys: [{ kind: 'certificate', certificate: v.certificate }] }, 0),
    ConfigurationError,
  )
})
test('证书与公钥并存，响应按自己的标识验签', async () => {
  const cert = new X509Certificate(v.certificate)
  let count = 0
  const requests: TransportRequest[] = []
  const pay = new WeChatPay({
    ...config,
    merchantPrivateKey: createPrivateKey(v.merchantPrivateKey),
    platformKeys: [
      { kind: 'certificate', certificate: cert },
      { ...config.platformKeys[0], publicKey: createPublicKey(v.platformPublicKey) },
    ],
    activePlatformId: v.platformId,
    transport: {
      async send(r) {
        requests.push(r)
        return reply(unpaid, 200, undefined, [cert.serialNumber, v.platformId, 'FFFF'][count++])
      },
    },
  })
  await pay.transactions.get(query)
  await pay.transactions.get(query)
  await assert.rejects(pay.transactions.get(query), SignatureError)
  assert(requests.every((x) => x.headers['Wechatpay-Serial'] === v.platformId))
})
test('调起签名和缺 AppID 场景不误发下单请求', async () => {
  let n = 0
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send() {
        n++
        return reply(unpaid)
      },
    },
  })
  await assert.rejects(
    pay.frontend.payment({ channel: 'app' as never, prepay_id: 'p' }),
    RequestValidationError,
  )
  assert.equal((await pay.frontend.payment({ channel: 'jsapi', prepay_id: 'p' })).appId, v.appId)
  const { appId: _appId, ...without } = config
  const other = new WeChatPay({
    ...without,
    transport: {
      async send() {
        n++
        return reply(unpaid)
      },
    },
  })
  await assert.rejects(
    other.frontend.payment({ channel: 'miniapp', prepay_id: 'p' }),
    ConfigurationError,
  )
  await assert.rejects(
    other.transactions.native.prepay({
      out_trade_no: 'ORDER01',
      amount: { total: 1 },
      description: 'x',
      notify_url: 'https://example.test/a',
    }),
    ConfigurationError,
  )
  assert.equal(n, 0)
  await other.transactions.get(query)
  assert.equal(n, 1)
})

test('预支付凭据在下单响应和本地调起之间使用相同约束', async () => {
  const params = {
    out_trade_no: 'ORDER01',
    amount: { total: 1 },
    description: 'x',
    notify_url: 'https://example.test/a',
    payer: { openid: 'payer' },
  }
  for (const prepay_id of [
    '',
    'test id',
    '中文',
    'a\nb',
    'x'.repeat(65),
    'wx_test',
    'a'.repeat(64),
  ]) {
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply({ prepay_id })
        },
      },
    })
    const prepay = pay.transactions.jsapi.prepay(params)
    const launch = () => pay.frontend.payment({ channel: 'miniapp', prepay_id })
    if (prepay_id === 'wx_test' || prepay_id.length === 64) {
      assert.equal((await prepay).prepay_id, prepay_id)
      assert.equal((await launch()).package, 'prepay_id=' + prepay_id)
    } else {
      await assert.rejects(prepay, { name: 'ResponseValidationError' })
      await assert.rejects(launch(), { name: 'RequestValidationError', field: 'prepay_id' })
    }
  }
})
