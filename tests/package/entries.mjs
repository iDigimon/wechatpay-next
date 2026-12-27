import assert from 'node:assert/strict'
import { sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const version = require('wechatpay-next/package.json').version
assert.equal(version, process.argv[2])
// 在独立应用中实际执行首次查单，不连接支付服务。
const v = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'))
const identity = {
  mchId: v.mchId,
  appId: v.appId,
  merchantSerialNo: v.merchantSerialNo,
  merchantPrivateKey: v.merchantPrivateKey,
  platformKeys: [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }],
}
const v3 = require('wechatpay-next/v3')
const v3Credentials = new v3.V3Credentials(identity)
const orderNo = 'T2026122501'
const body = JSON.stringify({
  appid: v.appId,
  mchid: v.mchId,
  out_trade_no: orderNo,
  trade_state: 'NOTPAY',
  trade_state_desc: '待支付',
})

async function verifyQuery(create) {
  let calls = 0
  const transport = {
    async send({ method, target }) {
      calls++
      assert.equal(method, 'GET')
      assert.equal(target, '/v3/pay/transactions/out-trade-no/' + orderNo + '?mchid=' + v.mchId)
      const time = String(Math.floor(Date.now() / 1000))
      const bytes = Buffer.from([time, v.nonce, body, ''].join('\n'))
      return new Response(body, {
        headers: {
          'Wechatpay-Timestamp': time,
          'Wechatpay-Serial': v.platformId,
          'Wechatpay-Nonce': v.nonce,
          'Wechatpay-Signature': sign('sha256', bytes, v.platformPrivateKey).toString('base64'),
          'Request-ID': 'first-query',
        },
      })
    },
  }
  const query = create(transport)
  const call = query({ out_trade_no: orderNo }, { timeout: 5_000, maxRetries: 1 })
  assert(call instanceof v3.APIPromise)
  const { data, response } = await call.withResponse()
  assert.equal(data, await call)
  assert.equal(calls, 1)
  assert.equal(data.trade_state, 'NOTPAY')
  assert.equal(response.headers.get('request-id'), 'first-query')
}

// 单独使用支付产品，无需导入根入口、其他产品或 V2 协议。
const loaders = [(name) => import(name), require]
for (const load of loaders) {
  const { Client } = await load('wechatpay-next/v3')
  const { OrderAPI } = await load('wechatpay-next/v3/api/pay')
  await verifyQuery(
    (transport) => new OrderAPI(new Client({ credentials: v3Credentials, transport })).query,
  )
}
for (const name of ['wechatpay-next', 'wechatpay-next/v2', 'wechatpay-next/v3/api/transfer']) {
  assert(!require.cache[require.resolve(name)], name)
}

for (const [name, entries] of [
  [
    'wechatpay-next',
    [
      'WeChatPay',
      'PartnerClient',
      'PayV2Client',
      'parseV2Promotions',
      'V2SandboxClient',
      'APIPromise',
      'isPaidTransaction',
      'matchesRefundAmount',
    ],
  ],
  ['wechatpay-next/x402', ['X402Client', 'X402APIError', 'APIPromise', 'Credentials', 'Client']],
  ['wechatpay-next/callbacks', ['Notifications']],
  ['wechatpay-next/v3', ['V3Credentials', 'Client', 'PartnerClient', 'APIPromise']],
  [
    'wechatpay-next/v2',
    [
      'PayV2Client',
      'parseV2Promotions',
      'V2SandboxClient',
      'V2Notifications',
      'Notifications',
      'APIPromise',
      'findV2Refund',
      'validateV2Bill',
      'parseV2SharingReceivers',
      'Credentials',
      'Client',
      'PartnerClient',
      'SandboxClient',
    ],
  ],
]) {
  const esm = await import(name)
  const cjs = require(name)
  if (name !== 'wechatpay-next/callbacks' && name !== 'wechatpay-next/v3') {
    const main = entries[0]
    assert.equal(esm.default, esm[main])
    assert.equal(cjs.default, cjs[main])
  }
  for (const key of entries) {
    assert.equal(typeof esm[key], 'function', name + '.' + key)
    assert.equal(esm[key], cjs[key], name + '.' + key)
  }
}
assert.equal(v3.APIPromise, require('wechatpay-next').APIPromise)
const v2 = require('wechatpay-next/v2')
const x402 = require('wechatpay-next/x402')
const { developerPlatform, developerId, pubKeyId, developerPrivateKey } = require('./x402.json')
const v2Credentials = new v2.Credentials({
  mchId: v.mchId,
  appId: v.appId,
  apiV2Key: 'a'.repeat(32),
})
assert.equal(new v2.Notifications({ credentials: v2Credentials }).acknowledge().status, 200)
const clients = {
  v3: new v3.Client({ credentials: v3Credentials }),
  partner: new v3.PartnerClient({ credentials: v3Credentials }),
  v2: new v2.Client({ credentials: v2Credentials }),
  partnerV2: new v2.PartnerClient({ credentials: v2Credentials }),
  sandbox: new v2.SandboxClient({ credentials: v2Credentials }),
  x402: new x402.Client({
    credentials: new x402.Credentials({
      developerPlatform,
      developerId,
      pubKeyId,
      developerPrivateKey,
    }),
  }),
}
function clientFor(path, name) {
  if (path === 'x402') return clients.x402
  const partner = /^Partner[A-Z]/.test(name)
  if (path === 'v2') {
    if (['SignKeyAPI', 'SandboxOrderAPI'].includes(name)) return clients.sandbox
    return partner ? clients.partnerV2 : clients.v2
  }
  return partner ? clients.partner : clients.v3
}
for (const [path, classes] of Object.entries(require('./entities.json'))) {
  const entry = 'wechatpay-next/' + path
  const esm = await import(entry)
  const common = require(entry)
  assert.equal(esm.APIPromise, v3.APIPromise, entry)
  assert.equal(common.APIPromise, v3.APIPromise, entry)
  const names = Object.keys(esm).filter((name) => name.endsWith('API'))
  assert.deepEqual(new Set(names), new Set(Object.keys(classes)), entry)
  assert.deepEqual(Object.keys(esm).sort(), Object.keys(common).sort(), entry)
  for (const [name, methods] of Object.entries(classes)) {
    assert.equal(esm[name], common[name], entry + '.' + name)
    const api = new esm[name](clientFor(path, name))
    assert(api instanceof common[name])
    for (const method of methods)
      assert.equal(typeof api[method], 'function', entry + '.' + name + '.' + method)
  }
}
for (const load of loaders) {
  const { default: WeChatPay } = await load('wechatpay-next')
  const { OrderAPI } = await load('wechatpay-next/v3/api/pay')
  await verifyQuery((transport) => new WeChatPay({ ...identity, transport }).pay.transactions)
  await verifyQuery((transport) => new OrderAPI(new WeChatPay({ ...identity, transport })).query)
}
console.log('Verified ESM and CommonJS entries for wechatpay-next@' + version)
