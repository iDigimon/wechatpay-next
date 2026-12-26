import assert from 'node:assert/strict'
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
console.log('Verified ESM and CommonJS entries for wechatpay-next@' + version)
