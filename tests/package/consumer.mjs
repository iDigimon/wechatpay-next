import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import http, { createServer } from 'node:http'
import https from 'node:https'
import { once } from 'node:events'
import { createHash, sign, verify } from 'node:crypto'

const require = createRequire(import.meta.url)
const legacy = await import('wechatpay-next/v2')
const legacyCjs = require('wechatpay-next/v2')
// 先单独加载 V2，记录它真正用到的 CJS 模块。
const loaded = Object.keys(require.cache)
const paths = loaded.map((path) => path.replaceAll('\\', '/'))
assert(!paths.some((name) => name.includes('/node_modules/zod/')), 'V2 不应加载 Zod')
assert(paths.some((name) => name.includes('/node_modules/saxes/')))
for (const path of loaded.filter((path) => path.endsWith('.cjs'))) {
  assert(!readFileSync(path, 'utf8').includes('PartnerJsapiPrepayParams'), path)
}
const start = performance.now()
const sdk = await import('wechatpay-next')
const loadMs = (performance.now() - start).toFixed(1)
const callbacks = await import('wechatpay-next/callbacks')
const cjs = require('wechatpay-next')
const commonCallbacks = require('wechatpay-next/callbacks')
assert.equal(legacy.default, sdk.PayV2Client)
assert.equal(legacyCjs.PayV2Client, cjs.PayV2Client)
assert.equal(legacy.V2APIError, cjs.V2APIError)
assert.equal(legacy.V2Notifications, sdk.V2Notifications)
assert.equal(sdk.default, sdk.WeChatPay)
for (const [esm, common] of [
  [sdk, cjs],
  [callbacks, commonCallbacks],
  [legacy, legacyCjs],
]) {
  assert.deepEqual(Object.keys(esm).sort(), Object.keys(common).sort())
  for (const key of Object.keys(common)) assert.equal(esm[key], common[key], key)
}
assert(sdk.isKnownTradeState('SUCCESS') && !sdk.isKnownTradeState('FUTURE'))
assert(cjs.isKnownRefundStatus('PROCESSING') && !cjs.isKnownRefundStatus('FUTURE'))
assert.deepEqual(await sdk.APIPromise.all([]), [])
assert.equal(await cjs.APIPromise.resolve(1), 1)
assert.equal(cjs.default, cjs.WeChatPay)
assert.equal(cjs.CallbackError, commonCallbacks.CallbackError)
assert.equal(sdk.CallbackError, callbacks.CallbackError)
assert.throws(() => require('wechatpay-next/dist/index.cjs'), {
  code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
})

const v = JSON.parse(readFileSync('vectors.json', 'utf8'))
const apiV2Key = 'a'.repeat(32)
const v2 = new legacy.default({
  mchId: v.mchId,
  appId: v.appId,
  apiV2Key,
  transport: {
    async send({ target, body }) {
      assert.equal(target, '/pay/orderquery')
      assert.match(body.toString(), /<sign>[0-9A-F]{32}<\/sign>/)
      const fields = {
        appid: v.appId,
        mch_id: v.mchId,
        nonce_str: 'test',
        out_trade_no: 'TEST1234',
        result_code: 'SUCCESS',
        return_code: 'SUCCESS',
        trade_state: 'NOTPAY',
      }
      const pairs = Object.entries(fields)
        .map(([k, value]) => k + '=' + value)
        .join('&')
      fields.sign = createHash('md5')
        .update(pairs + '&key=' + apiV2Key)
        .digest('hex')
        .toUpperCase()
      const xml = Object.entries(fields)
        .map(([k, value]) => '<' + k + '>' + value + '</' + k + '>')
        .join('')
      return new Response('<xml>' + xml + '</xml>')
    },
  },
})
const { get: getV2 } = v2.transactions
const lookup = getV2({ out_trade_no: 'TEST1234' })
assert(lookup instanceof sdk.APIPromise)
assert.equal((await lookup).trade_state, 'NOTPAY')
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
const partnerPrepay = routes.find(
  (x) => x.id === 'v3.partner.transactions.jsapi.prepay' && x.variant === 'miniapp',
)
const partnerQuery = byId('partner.transactions.getByOutTradeNo')
const partnerRefund = byId('partner.refunds.create')
const partnerLookup = byId('partner.refunds.get')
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
  partnerPrepay,
  partnerQuery,
  partnerRefund,
  partnerLookup,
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

for (const [caller, catcher] of [
  [sdk, cjs],
  [cjs, sdk],
]) {
  const client = new caller.WeChatPay({
    ...options,
    transport: {
      async send() {
        const body = JSON.stringify({ code: 'FREQUENCY_LIMITED' })
        return new Response(body, { status: 429, headers: signed(body) })
      },
    },
  })
  await assert.rejects(
    client.refunds.create(refund.params),
    (e) =>
      e instanceof catcher.APIError &&
      e instanceof catcher.WeChatPayError &&
      e.code === 'FREQUENCY_LIMITED',
  )
  const receiver = new callbacks.Notifications(trust)
  await assert.rejects(
    receiver.parse({ scenario: 'payment', rawBody: Buffer.alloc(0), headers: {} }),
    catcher.CallbackError,
  )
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
    assert.equal(
      req.headers['user-agent'],
      'wechatpay-next/' + require('wechatpay-next/package.json').version,
    )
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
const realRequest = https.request
try {
  // 仅在测试进程将固定的 HTTPS 源替换为本地回环，仍由 SDK 组装并发送请求。
  https.request = (url, options, callback) => {
    assert.equal(url, 'https://api.mch.weixin.qq.com')
    return http.request('http://127.0.0.1:' + server.address().port, options, callback)
  }
  for (const [Pay, Partner, Receiver] of [
    [sdk.default, sdk.PartnerClient, callbacks.Notifications],
    [cjs.WeChatPay, cjs.PartnerClient, commonCallbacks.Notifications],
  ]) {
    count = 0
    const client = new Pay(options)
    let sent = 0
    const timed = new Pay({
      ...options,
      transport: {
        async send() {
          sent++
          return new Response(null, { status: 400 })
        },
      },
    })
    for (const time of ['12:45+08:00', '12:45:00+0800', '12:45:00+88:88']) {
      await assert.rejects(
        timed.transactions.native.prepay({ ...native.params, time_expire: '2030-10-10T' + time }),
        { name: 'RequestValidationError', field: 'time_expire' },
      )
    }
    assert.equal(sent, 0)
    await assert.rejects(
      timed.transactions.native.prepay({
        ...native.params,
        time_expire: '2030-10-10T12:45:00+08:00',
        attach: 'ok',
      }),
      { name: 'HTTPError' },
    )
    assert.equal(sent, 1)
    const notifications = new Receiver(trust)
    assert.deepEqual(await client.transactions.native.prepay(native.params), native.success)
    const { get } = client.transactions
    const call = get({ out_trade_no: native.params.out_trade_no })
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
    const partner = new Partner(options)
    const { sub_appid, ...missingApp } = partnerPrepay.params
    await assert.rejects(partner.transactions.jsapi.prepay(missingApp), {
      name: 'RequestValidationError',
      field: 'sub_appid',
    })
    await assert.rejects(
      partner.transactions.jsapi.prepay({ ...partnerPrepay.params, payer: {} }),
      {
        name: 'RequestValidationError',
        code: 'invalid_combination',
      },
    )
    const { prepay_id } = await partner.transactions.jsapi.prepay(partnerPrepay.params)
    const launch = await partner.frontend.payment({ channel: 'miniapp', prepay_id, sub_appid })
    assert(
      verify(
        'sha256',
        Buffer.from([sub_appid, launch.timeStamp, launch.nonceStr, launch.package, ''].join('\n')),
        v.merchantPublicKey,
        Buffer.from(launch.paySign, 'base64'),
      ),
    )
    const { get: getPartner } = partner.transactions
    assert.deepEqual(await getPartner(partnerQuery.params), partnerQuery.success)
    assert.deepEqual(await partner.refunds.create(partnerRefund.params), partnerRefund.success)
    assert.deepEqual(await partner.refunds.get(partnerLookup.params), partnerLookup.success)
    for (const scenario of ['partner_payment', 'partner_refund']) {
      const event = await notify(
        notifications,
        events.find((x) => x.scenario === scenario),
      )
      assert.equal(event.sp_mchid, options.mchId)
      assert.equal(event.sub_mchid, partnerQuery.params.sub_mchid)
    }
    assert.equal(count, queries.length)
  }
  console.log(
    process.version,
    'ESM + CJS, 11 requests each, 4 notifications each, import',
    loadMs,
    'ms',
  )
} catch (error) {
  throw serverFailure ?? error
} finally {
  https.request = realRequest
  server.closeAllConnections()
  server.close()
}
