import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { sign, verify } from 'node:crypto'

const require = createRequire(import.meta.url)
const start = performance.now()
const sdk = await import('wechatpay-next')
const loadMs = (performance.now() - start).toFixed(1)
const callbacks = await import('wechatpay-next/callbacks')
const cjs = require('wechatpay-next')
const commonCallbacks = require('wechatpay-next/callbacks')
assert.equal(sdk.default, sdk.WeChatPay)
assert.equal(cjs.default, cjs.WeChatPay)
assert.equal(cjs.CallbackError, commonCallbacks.CallbackError)
assert.equal(sdk.CallbackError, callbacks.CallbackError)
assert.throws(() => require('wechatpay-next/dist/index.cjs'), {
  code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
})

const v = JSON.parse(readFileSync('vectors.json', 'utf8'))
const rows = (name) =>
  readFileSync(name + '.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x))
const routes = rows('routes')
const events = rows('callback_samples')
const platformKeys = [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }]
const options = {
  mchId: v.mchId,
  appId: v.appId,
  merchantSerialNo: v.merchantSerialNo,
  merchantPrivateKey: v.merchantPrivateKey,
  platformKeys,
}
const trust = { mchId: v.mchId, platformKeys, apiV3Key: v.apiV3Key }
const byId = (id) => routes.find((x) => x.id === 'v3.' + id)
const native = byId('transactions.native.prepay')
const jsapi = byId('transactions.jsapi.prepay')
const query = byId('transactions.getByOutTradeNo')
const find = byId('transactions.getByTransactionId')
const close = byId('transactions.close')
const refund = byId('refunds.create')
const getRefund = byId('refunds.get')
// 订单 A 未支付，订单 B 成功并部分退款。
const queries = [
  native,
  {
    ...query,
    target: query.target.replace(jsapi.params.out_trade_no, native.params.out_trade_no),
    success: { ...query.success, out_trade_no: native.params.out_trade_no },
  },
  close,
  jsapi,
  find,
  refund,
  getRefund,
]
function signed(body) {
  const now = Math.floor(Date.now() / 1000).toString(),
    nonce = 'integration'
  return {
    'Wechatpay-Nonce': nonce,
    'Wechatpay-Serial': v.platformId,
    'Wechatpay-Timestamp': now,
    'Wechatpay-Signature': sign(
      'sha256',
      Buffer.from([now, nonce, body, ''].join('\n')),
      v.platformPrivateKey,
    ).toString('base64'),
    'Request-ID': 'loopback-1',
    'Content-Type': 'application/json',
  }
}
async function notify(service, sample) {
  const event = await service.parse({
    scenario: sample.scenario,
    headers: signed(sample.raw),
    rawBody: Buffer.from(sample.raw),
  })
  assert.deepEqual(event.plaintext, sample.plaintext)
  assert.equal(service.acknowledge().status, 204)
  return event.plaintext
}

let count = 0
let serverFailure
const server = createServer(async (req, res) => {
  try {
    const row = queries[count++]
    assert.equal(req.url, row.target)
    assert.equal(req.method, row.body ? 'POST' : 'GET')
    const parts = []
    for await (const part of req) parts.push(part)
    const raw = Buffer.concat(parts).toString()
    assert.deepEqual(raw ? JSON.parse(raw) : null, row.body)
    const auth = Object.fromEntries(
      [...req.headers.authorization.matchAll(/(\w+)="([^"]+)"/g)].map(([, key, value]) => [
        key,
        value,
      ]),
    )
    assert.equal(auth.mchid, v.mchId)
    assert.equal(auth.serial_no, v.merchantSerialNo)
    assert.equal(req.headers['wechatpay-serial'], v.platformId)
    const message = [req.method, req.url, auth.timestamp, auth.nonce_str, raw, ''].join('\n')
    assert(
      verify(
        'sha256',
        Buffer.from(message),
        v.merchantPublicKey,
        Buffer.from(auth.signature, 'base64'),
      ),
    )
    const body = row.success ? JSON.stringify(row.success) : ''
    res.writeHead(row.success ? 200 : 204, signed(body))
    res.end(body)
  } catch (error) {
    serverFailure = error
    res.writeHead(500).end()
  }
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const realFetch = globalThis.fetch
try {
  // 仅在测试进程替换目标源，验证默认传输的实际编码。guard 仍禁止非回环连接。
  globalThis.fetch = (url, init) => {
    const expected = 'https://api.mch.weixin.qq.com'
    assert.equal(new URL(url).origin, expected)
    assert.equal(init.redirect, 'manual')
    return realFetch('http://127.0.0.1:' + server.address().port + url.slice(expected.length), init)
  }
  for (const [Pay, Receiver] of [
    [sdk.default, callbacks.Notifications],
    [cjs.WeChatPay, commonCallbacks.Notifications],
  ]) {
    count = 0
    const client = new Pay(options)
    const notifications = new Receiver(trust)
    assert.deepEqual(await client.transactions.native.prepay(native.params), native.success)
    const call = client.transactions.get({ out_trade_no: native.params.out_trade_no })
    const { response, data } = await call.withResponse()
    assert.equal(response.headers.get('request-id'), 'loopback-1')
    assert.equal(data, await call)
    assert.equal(data.trade_state, 'NOTPAY')
    assert.equal(
      (await client.transactions.close(close.params).withResponse()).response.status,
      204,
    )
    const prepay = await client.transactions.jsapi.prepay(jsapi.params)
    for (const channel of ['miniapp', 'jsapi']) {
      const launch = await client.frontend.payment({ channel, prepay_id: prepay.prepay_id })
      assert.equal('appId' in launch, channel === 'jsapi')
      assert(
        verify(
          'sha256',
          Buffer.from([v.appId, launch.timeStamp, launch.nonceStr, launch.package, ''].join('\n')),
          v.merchantPublicKey,
          Buffer.from(launch.paySign, 'base64'),
        ),
      )
    }
    const paid = await notify(notifications, events[0])
    assert.equal(paid.out_trade_no, jsapi.params.out_trade_no)
    assert.equal(
      (await client.transactions.get({ transaction_id: paid.transaction_id })).trade_state,
      'SUCCESS',
    )
    assert.equal((await client.refunds.create(refund.params)).status, 'PROCESSING')
    const done = await client.refunds.get(getRefund.params)
    assert.equal(done.status, 'SUCCESS')
    const result = await notify(notifications, events[1])
    assert.equal(result.refund_id, done.refund_id)
    assert.equal(result.amount.refund, done.amount.refund)
    await assert.rejects(client.transactions.get({}), { name: 'RequestValidationError' })
    await assert.rejects(
      notifications.parse({
        scenario: 'refund',
        headers: signed(events[1].raw),
        rawBody: Buffer.from(events[1].invalidRaw),
      }),
      { code: 'SIGNATURE' },
    )
    assert.equal(count, 7)
  }
  console.log(
    process.version,
    'ESM + CJS, 7 requests each, 2 notifications each, import',
    loadMs,
    'ms',
  )
} catch (error) {
  throw serverFailure ?? error
} finally {
  globalThis.fetch = realFetch
  server.closeAllConnections()
  server.close()
}
