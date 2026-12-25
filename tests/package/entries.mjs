import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const version = require('wechatpay-next/package.json').version
assert.equal(version, process.argv[2])
for (const [name, entries] of [
  ['wechatpay-next', ['WeChatPay', 'PartnerClient', 'PayV2Client', 'isPaidTransaction']],
  ['wechatpay-next/callbacks', ['Notifications']],
  ['wechatpay-next/v2', ['PayV2Client', 'V2Notifications', 'findV2Refund', 'validateV2Bill']],
]) {
  const esm = await import(name)
  const cjs = require(name)
  if (name !== 'wechatpay-next/callbacks') {
    const main = name === 'wechatpay-next' ? 'WeChatPay' : 'PayV2Client'
    assert.equal(esm.default, esm[main])
    assert.equal(cjs.default, cjs[main])
  }
  for (const key of entries) {
    assert.equal(typeof esm[key], 'function', name + '.' + key)
    assert.equal(esm[key], cjs[key], name + '.' + key)
  }
}
console.log('Verified ESM and CommonJS entries for wechatpay-next@' + version)
