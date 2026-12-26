import assert from 'node:assert/strict'
import { sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const version = require('wechatpay-next/package.json').version
assert.equal(version, process.argv[2])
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
  ['wechatpay-next/x402', ['X402Client', 'X402APIError', 'APIPromise']],
  ['wechatpay-next/callbacks', ['Notifications']],
  [
    'wechatpay-next/v2',
    [
      'PayV2Client',
      'parseV2Promotions',
      'V2SandboxClient',
      'V2Notifications',
      'APIPromise',
      'findV2Refund',
      'validateV2Bill',
      'parseV2SharingReceivers',
    ],
  ],
]) {
  const esm = await import(name)
  const cjs = require(name)
  if (name !== 'wechatpay-next/callbacks') {
    const main = entries[0]
    assert.equal(esm.default, esm[main])
    assert.equal(cjs.default, cjs[main])
  }
  for (const key of entries) {
    assert.equal(typeof esm[key], 'function', name + '.' + key)
    assert.equal(esm[key], cjs[key], name + '.' + key)
  }
}
assert.equal(require('wechatpay-next/v2').APIPromise, require('wechatpay-next').APIPromise)
// 在独立应用中实际执行首次查单，不连接支付服务。
const v = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'))
const orderNo = 'T2026122501'
const body = JSON.stringify({
  appid: v.appId,
  mchid: v.mchId,
  out_trade_no: orderNo,
  trade_state: 'NOTPAY',
  trade_state_desc: '待支付',
})
for (const { default: WeChatPay } of [await import('wechatpay-next'), require('wechatpay-next')]) {
  let calls = 0
  const client = new WeChatPay({
    mchId: v.mchId,
    appId: v.appId,
    merchantSerialNo: v.merchantSerialNo,
    merchantPrivateKey: v.merchantPrivateKey,
    platformKeys: [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }],
    transport: {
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
    },
  })
  const { data, response } = await client.pay
    .transactions({ out_trade_no: orderNo }, { timeout: 5_000, maxRetries: 1 })
    .withResponse()
  assert.equal(calls, 1)
  assert.equal(data.trade_state, 'NOTPAY')
  assert.equal(response.headers.get('request-id'), 'first-query')
}
console.log('Verified ESM and CommonJS entries for wechatpay-next@' + version)
