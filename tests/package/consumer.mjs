import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import http, { createServer } from 'node:http'
import https from 'node:https'
import { once } from 'node:events'
import { createHash, createHmac, privateDecrypt, sign, verify } from 'node:crypto'

const require = createRequire(import.meta.url)
const x402 = await import('wechatpay-next/x402')
const x402Cjs = require('wechatpay-next/x402')
assert(
  !Object.keys(require.cache).some((path) => /[/\\]node_modules[/\\](zod|saxes)[/\\]/.test(path)),
)
const legacy = await import('wechatpay-next/v2')
const legacyCjs = require('wechatpay-next/v2')
// 单独加载 x402 和 V2，确保不依赖商户 V3 的模型。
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
for (const [v2, root] of [
  [legacy, sdk],
  [legacyCjs, cjs],
]) {
  assert.equal(typeof v2.V2SandboxClient.xdc.apiV2GetSignKey.sign.getSignKey, 'function')
  assert(!('open' in v2.V2SandboxClient))
  assert.equal(typeof v2.parseV2Promotions, 'function')
  assert.equal(v2.V2SandboxClient, root.V2SandboxClient)
  assert.equal(v2.parseV2Promotions, root.parseV2Promotions)
}
assert.equal(sdk.default, sdk.WeChatPay)
for (const [esm, common] of [
  [sdk, cjs],
  [callbacks, commonCallbacks],
  [legacy, legacyCjs],
  [x402, x402Cjs],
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

assert.equal(x402.APIPromise, sdk.APIPromise)
assert.equal(x402.RequestValidationError, sdk.RequestValidationError)
assert(!('X402Client' in sdk) && !('WeChatPay' in x402) && !('PartnerClient' in x402))
{
  const { developerPlatform, developerId, pubKeyId, developerPrivateKey, params, success } =
    JSON.parse(readFileSync('x402.json', 'utf8'))
  params.payment_required.expires_at = String(Math.floor(Date.now() / 1000) + 300)
  let sent
  const identity = { developerPlatform, developerId, pubKeyId, developerPrivateKey }
  const transport = {
    async send(request) {
      sent = request
      return Response.json(success)
    },
  }
  const credentials = new x402.Credentials(identity)
  const session = new x402Cjs.Client({ credentials, transport })
  for (const { preorder, paymentRequired } of [
    new x402Cjs.default({ ...identity, transport }),
    new x402.OrderAPI(session),
  ]) {
    sent = undefined
    const pending = preorder(params)
    assert(pending instanceof sdk.APIPromise)
    const result = await pending
    assert.equal(sent.origin, 'https://aipay.wxpapp.weixin.qq.com')
    assert.equal(sent.target, '/aipay/preorder')
    assert.match(sent.headers.Authorization, /^SKILLHUB-SHA256-RSA2048 /)
    assert.deepEqual(JSON.parse(sent.body.toString()), params)
    assert.equal(result.payment_code, success.payment_code)
    assert.equal(paymentRequired(result).headers.get('WeixinPay-Required'), success.payment_code)
    assert.throws(() => paymentRequired(result), sdk.RequestValidationError)
  }
}
const v = JSON.parse(readFileSync('vectors.json', 'utf8'))
const apiV2Key = 'a'.repeat(32)
const v2Identity = { mchId: v.mchId, appId: v.appId, apiV2Key }
const orderTransport = {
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
}
const v2 = new legacy.default({ ...v2Identity, transport: orderTransport })
const v2Session = new legacyCjs.Client({
  credentials: new legacy.Credentials(v2Identity),
  transport: orderTransport,
})
const { orderQuery } = v2.pay
for (const query of [orderQuery, new legacy.OrderAPI(v2Session).query]) {
  const lookup = query({ out_trade_no: 'TEST1234' })
  assert(lookup instanceof sdk.APIPromise)
  assert.equal((await lookup).trade_state, 'NOTPAY')
}
const rows = (name) =>
  readFileSync(name + '.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x))
// 按独立端点和报文样例逐一调用已安装的 V2 入口，校验证书分流和 JSON 明细导出。
const v2Contracts = new Map(rows('v2-contracts').map((c) => [c.name, c]))
const v2Method = (client, name) => name.split('.').reduce((item, key) => item[key], client)
for (const name of v2Contracts.keys()) assert.equal(typeof v2Method(v2, name), 'function', name)
for (const key of [
  'v2',
  'transactions',
  'refunds',
  'bills',
  'profitSharing',
  'bankTransfers',
  'redPackets',
  'reports',
  'customs',
  'work',
])
  assert(!(key in v2), key)
const v2Samples = rows('v2-sharing')
const miniRows = rows('v2-mini-red-packet')
const bankRows = rows('v2-bank-transfers')
const [claimVector] = rows('v2-mini-red-packet-launches')
const d1Rows = [...miniRows, ...bankRows]
assert.equal(d1Rows.length, 5)
const papaySamples = rows('v2-papay')
const papayEvents = rows('v2-papay-notifications')
const papayLaunches = rows('v2-papay-launches')
const couponLaunches = rows('marketing-launches')
assert.equal(v2Samples.length, 10)
assert.equal(papaySamples.length, 6)
assert.equal(papayEvents.length, 4)
assert.equal(papayLaunches.length, 7)
assert.deepEqual(couponLaunches.map(({ role, channel }) => role + '.' + channel).sort(), [
  'merchant.h5',
  'merchant.miniapp',
  'partner.h5',
  'partner.miniapp',
])
const v2Config = {
  mchId: '1900000001',
  appId: 'wxExample',
  apiV2Key: '0123456789abcdef'.repeat(2),
  signType: 'HMAC-SHA256',
}
for (const api of [legacy, legacyCjs]) {
  assert.equal(api.parseV2SharingReceivers, sdk.parseV2SharingReceivers)
  for (const { name, params, success } of [...v2Samples, ...papaySamples]) {
    const route = v2Contracts.get(name)
    const md5 = route.algorithm === 'MD5'
    function digest(values) {
      const pairs = Object.keys(values)
        .sort()
        .map((k) => k + '=' + values[k])
        .join('&')
      const hash = md5 ? createHash('md5') : createHmac('sha256', v2Config.apiV2Key)
      return hash
        .update(pairs + '&key=' + v2Config.apiV2Key)
        .digest('hex')
        .toUpperCase()
    }
    let calls = 0
    const transport = (cert) => ({
      async send({ target, method, body }) {
        calls++
        assert.equal(cert, route.cert)
        assert.equal(method, route.method ?? 'POST')
        if (method === 'GET') {
          const [path, query] = target.split('?')
          assert.equal(path, route.path)
          assert.equal(body.length, 0)
          const { sign, ...fields } = Object.fromEntries(new URLSearchParams(query))
          assert.equal(fields.notify_url, params.notify_url)
          assert.equal(fields.sign_type, v2Config.signType)
          assert.equal(sign, digest(fields))
        } else {
          assert.equal(target, route.path)
          if (md5) {
            assert.doesNotMatch(body.toString(), /<sign_type>/)
            assert.match(body.toString(), /<sign>[0-9A-F]{32}<\/sign>/)
          } else assert.match(body.toString(), /<sign_type>HMAC-SHA256<\/sign_type>/)
        }
        const reply =
          route.response === 'optional' ? success : { ...success, sign: digest(success) }
        const fields = Object.entries(reply).map(
          ([k, value]) => '<' + k + '><![CDATA[' + value + ']]></' + k + '>',
        )
        return new Response('<xml>' + fields.join('') + '</xml>')
      },
    })
    const client = new api.PayV2Client({
      ...v2Config,
      transport: transport(false),
      certificateTransport: transport(true),
    })
    const method = v2Method(client, name)
    const result = await method(params)
    assert.equal(calls, 1)
    if (route.response === 'optional') assert.equal(result.sign, undefined)
    else assert.equal(result.sign, digest(success))
    assert.deepEqual({ ...result, sign: undefined }, { ...success, sign: undefined })
    if (success.receivers) assert.equal(api.parseV2SharingReceivers(result)[0].amount, 75)
  }
  // 在安装包中贯通两条依赖同一实例的流程，独立复算实际 XML 和领取签名。
  const calls = []
  const direct = new api.PayV2Client({
    ...v2Config,
    certificateTransport: {
      async send({ origin, target, method, body }) {
        const row = d1Rows[calls.length]
        calls.push(row.name)
        const route = v2Contracts.get(row.name)
        assert.equal(origin, route.origin ?? 'https://api.mch.weixin.qq.com')
        assert.equal(target, route.path)
        assert.equal(method, 'POST')
        const { sign, ...fields } = Object.fromEntries(
          Array.from(body.toString().matchAll(/<(\w+)>([^<]*)<\/\1>/g), ([, key, value]) => [
            key,
            value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'),
          ]),
        )
        const hmac = row.name === 'risk.getPublicKey'
        assert.equal(fields.sign_type, hmac ? 'HMAC-SHA256' : undefined)
        assert.equal(fields.mch_id, v2Config.mchId)
        const pairs = Object.keys(fields)
          .sort()
          .map((k) => k + '=' + fields[k])
          .join('&')
        const hash = hmac ? createHmac('sha256', v2Config.apiV2Key) : createHash('md5')
        assert.equal(
          sign,
          hash
            .update(pairs + '&key=' + v2Config.apiV2Key)
            .digest('hex')
            .toUpperCase(),
        )
        if (row.wire) assert.deepEqual(fields, { ...row.wire, nonce_str: fields.nonce_str })
        else assert.equal(fields.appid, undefined)
        if (row.name === 'mmpaysptrans.payBank') {
          for (const k of ['bank_no', 'true_name']) {
            assert.equal(fields[k], undefined)
            const plain = privateDecrypt(
              { key: v.platformPrivateKey, oaepHash: 'sha1' },
              Buffer.from(fields['enc_' + k], 'base64'),
            )
            assert.equal(plain.toString(), row.params[k])
          }
        }
        const xml = Object.entries(row.success)
          .map(([k, value]) => '<' + k + '><![CDATA[' + value + ']]></' + k + '>')
          .join('')
        return new Response('<xml>' + xml + '</xml>')
      },
    },
  })
  const packet = await direct.mmpaymkttransfers.sendMiniProgramHb(miniRows[0].params)
  const claim = await direct.frontend.redPacket(packet)
  assert.equal(claim.package, claimVector.result.package)
  assert.equal(claim.signType, 'MD5')
  const message =
    'appId=' +
    v2Config.appId +
    '&nonceStr=' +
    claim.nonceStr +
    '&package=' +
    claim.package +
    '&timeStamp=' +
    claim.timeStamp +
    '&key=' +
    v2Config.apiV2Key
  assert.equal(claim.paySign, createHash('md5').update(message).digest('hex'))
  assert.equal((await direct.mmpaymkttransfers.getHbInfo(miniRows[1].params)).status, 'RECEIVED')
  const public_key = await direct.risk.getPublicKey()
  const accepted = await direct.mmpaysptrans.payBank({ ...bankRows[1].params, public_key })
  const bank = await direct.mmpaysptrans.queryBank(bankRows[2].params)
  assert.equal(bank.payment_no, accepted.payment_no)
  assert.equal(bank.status, bankRows[2].success.status)
  assert.deepEqual(
    calls,
    d1Rows.map((row) => row.name),
  )
  const { notifications } = new api.PayV2Client(v2Config)
  for (const { scenario, raw, data } of papayEvents) {
    assert.deepEqual(await notifications.parse({ scenario, rawBody: Buffer.from(raw) }), data)
  }
  // 即使 V2 客户端配置 MD5，两种发券方式也固定使用 HMAC-SHA256。
  for (const { channel, mchId, params, expected } of couponLaunches) {
    const { frontend } = new api.PayV2Client({
      ...v2Config,
      mchId,
      signType: 'MD5',
      transport: {
        async send() {
          assert.fail('发券调起参数只能在本地生成')
        },
      },
    })
    const launch =
      channel === 'miniapp' ? frontend.couponPlugin(params) : frontend.couponUrl(params)
    assert.deepEqual(await launch, expected)
  }
  // 固定时间，逐字对照独立签名向量，随后恢复时钟供 V3 回环验签使用。
  const now = Date.now
  try {
    for (const { channel, params, timestamp, algorithm, result } of papayLaunches) {
      Date.now = () => (timestamp ?? 0) * 1000
      const front = new api.PayV2Client({
        ...v2Config,
        signType: algorithm ?? v2Config.signType,
      }).frontend.papay
      const launch =
        channel === 'ios' || channel === 'android'
          ? front.legacyApp(params, channel)
          : front[channel](params)
      assert.deepEqual(await launch, result)
    }
  } finally {
    Date.now = now
  }
}
const productLaunches = rows('product-frontend')
assert.deepEqual(productLaunches.map((x) => x.mode + '-' + x.action).sort(), [
  'bundle-receive',
  'bundle-use',
  'single-receive',
  'single-use',
])
for (const api of [sdk, cjs]) {
  for (const { action, params, expected } of productLaunches)
    assert.deepEqual(
      action === 'receive'
        ? api.productCouponReceiveLaunch(params)
        : api.productCouponUseLaunch(params),
      expected,
    )
}
const medicalLaunches = rows('medical-frontend')
assert.equal(medicalLaunches.length, 18)
for (const api of [sdk, cjs]) {
  assert.equal(
    api.medicalIdDigest('ID_CARD', '44030019000101123x'),
    '09eb26e839ff3a2e3980352ae45ef09e',
  )
  for (const { params, expected } of medicalLaunches)
    assert.deepEqual(api.medicalPaymentLaunch(params), expected)
}
const scoreLaunches = rows('pay-score-frontend')
const trafficLaunches = rows('traffic-frontend')
assert.equal(scoreLaunches.length, 24)
assert.equal(trafficLaunches.length, 12)
for (const api of [sdk, cjs]) {
  for (const { method, params, expected } of trafficLaunches)
    assert.deepEqual(api[method](params), expected)
  for (const { purpose, params, expected, config } of scoreLaunches) {
    if (purpose === 'confirm') {
      assert.deepEqual(api.payScoreConfirmLaunch(params), expected)
      continue
    }
    const launch = await new api.PayV2Client(config).frontend.scoreDetail(params)
    const { sign, ...fields } =
      launch.extraData ??
      Object.fromEntries(new URLSearchParams(launch.query ?? launch.queryString))
    assert.equal(fields.out_order_no, params.out_order_no)
    assert.equal(fields.mch_id, config.mchId)
    const pairs = Object.keys(fields)
      .sort()
      .map((key) => key + '=' + fields[key])
      .join('&')
    assert.equal(
      sign,
      createHmac('sha256', config.apiV2Key)
        .update(pairs + '&key=' + config.apiV2Key)
        .digest('hex')
        .toUpperCase(),
    )
  }
}
const brandLaunches = rows('brand-frontend')
assert.deepEqual(
  brandLaunches.map((x) => x.channel),
  ['miniapp', 'h5', 'attach', 'attach'],
)
for (const api of [sdk, cjs])
  for (const { channel, params, expected } of brandLaunches) {
    assert.deepEqual(
      channel === 'attach' ? api.brandMemberAttach(params) : api.brandMemberLaunch(params),
      expected,
    )
  }
const v3Contracts = new Map(rows('contracts').map((c) => [c.id, c]))
const routes = rows('routes')
const events = rows('callback_samples')
const addedEvents = events.filter(
  (e) =>
    /^(?:partner_)?(?:medical_payment|pay_score_order|parking_|mobile_plus_|traffic_refund)/.test(
      e.scenario,
    ) ||
    e.scenario.includes('business_circle_') ||
    e.scenario.endsWith('favor_use') ||
    e.scenario === 'partner_product_coupon' ||
    e.scenario === 'partner_delivery_plan' ||
    e.scenario.startsWith('partner_invoice_') ||
    e.scenario.startsWith('partner_brand_') ||
    e.scenario.startsWith('partner_ecommerce_') ||
    e.scenario.endsWith('complaint') ||
    e.scenario === 'partner_legacy_violation' ||
    e.scenario === 'partner_merchant_notify' ||
    e.scenario.startsWith('transfer') ||
    e.scenario.endsWith('profitsharing') ||
    e.scenario.endsWith('security') ||
    e.scenario.endsWith('combine'),
)
assert.equal(addedEvents.length, 81)
assert.equal(addedEvents.filter((e) => e.scenario === 'transfer_batch').length, 2)
assert.equal(addedEvents.filter((e) => e.scenario === 'partner_legacy_violation').length, 3)
const platformKeys = [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }]
const options = {
  mchId: v.mchId,
  appId: v.appId,
  merchantSerialNo: v.merchantSerialNo,
  merchantPrivateKey: v.merchantPrivateKey,
  platformKeys,
}
const trust = { mchId: v.mchId, appId: v.appId, platformKeys, apiV3Key: v.apiV3Key }
const byId = (id) => routes.find((x) => x.id === 'v3.' + id)
const native = byId('transaction.native')
const jsapi = byId('transaction.jsapi')
const query = byId('transactions.getByOutTradeNo')
const find = byId('transactions.getByTransactionId')
const close = byId('transactions.close')
const refund = byId('refunds.create')
const getRefund = byId('refunds.get')
const partnerPrepay = routes.find(
  (x) => x.id === 'v3.partner.transaction.jsapi' && x.variant === 'miniapp',
)
const partnerQuery = byId('partner.transactions.getByOutTradeNo')
const partnerRefund = byId('partner.refunds.create')
const partnerLookup = byId('partner.refunds.get')
const added = routes.filter(
  (row) =>
    (row.variant === 'default' || /\.(?:payGifts|legacyCancellations)\./.test(row.id)) &&
    /\.(?:legacyViolationCallbacks|invoice|payScore|parking|mobilePlus|brand|marketing|businessCircle|smartGuide|combineTransactions?|security|certificates|bills|profitSharing|transfers|media|banks|subMerchants|complaints|papay|ecommerce)\.|\.refunds\.applyAbnormal$|\.transaction\.(?:app|h5)$/.test(
      row.id,
    ),
)
// 医保对服务商、银行、支付机构分别请求，三种支付类型及代亲属场景逐个核对。
const medical = routes.filter((row) => row.id.includes('.medical.'))
assert.equal(medical.length, 40)
added.push(...medical)
const confirmations = routes.filter((row) => row.id.startsWith('v3.partner.openingConfirmations.'))
assert.equal(confirmations.length, 16)
added.push(...confirmations)
const batches = routes.filter((r) => r.id.startsWith('v3.transferBatches.'))
assert.equal(batches.length, 15)
added.push(...batches)
assert.equal(added.length, 492)
assert.equal(
  added.filter((r) => /\.(?:payGifts|legacyCancellations|legacyViolationCallbacks)\./.test(r.id))
    .length,
  34,
)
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
  ...added,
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
  if (sample.scenario.startsWith('partner_invoice_')) {
    const shared = await service.parseInvoice({
      headers: signed(sample.raw),
      rawBody: Buffer.from(sample.raw),
    })
    assert.deepEqual(shared, event)
  }
  if (sample.scenario.includes('business_circle_')) {
    const ack = service.acknowledgeBusinessCircle()
    assert.equal(ack.status, 200)
    assert.equal(JSON.parse(ack.body).code, 'SUCCESS')
  } else if (sample.scenario !== 'partner_parking_fee')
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
    client.refund.domestic.refunds.create(refund.params),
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

const invoiceFile = Buffer.from('%PDF-1.7 test')
const downloadURL =
  '/invoicing/fapiao/fapiao-file?token=example%2Btoken&mchid=' +
  v.mchId +
  '&sub_mchid=1900000109&openid=oExample&invoice_no=20261226000000000001&fapiao_id=FP_01&file_format=PDF'
let count = 0
let downloads = 0
let serverFailure
const server = createServer(async (req, res) => {
  try {
    if (req.url === downloadURL) {
      assert.equal(req.method, 'GET')
      assert.equal(req.headers.authorization, undefined)
      assert.equal(req.headers['wechatpay-serial'], undefined)
      assert.equal(req.headers.accept, 'application/octet-stream')
      downloads++
      res
        .writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'SM3-Digest': createHash('sm3').update(invoiceFile).digest('hex'),
        })
        .end(invoiceFile)
      return
    }
    const row = queries[count++]
    if (row.encryptedQuery) {
      const [path, query] = req.url.split('?')
      const params = new URLSearchParams(query)
      for (const key of row.encryptedQuery) {
        assert.equal(params.getAll(key).length, 1)
        const cipher = Buffer.from(params.get(key), 'base64')
        assert.equal(cipher.length, 256)
        assert(!req.url.includes(row.params[key]))
        params.set(
          key,
          privateDecrypt({ key: v.platformPrivateKey, oaepHash: 'sha1' }, cipher).toString(),
        )
      }
      assert.equal(path + '?' + params.toString(), row.target)
    } else assert.equal(req.url, row.target)
    assert.equal(req.headers['idempotency-key'], row.idempotencyKey)
    const { method } = v3Contracts.get(row.id)
    assert.equal(req.method, method)
    assert.equal(req.headers.accept, row.binary ? '*/*' : 'application/json')
    if (row.body === null) assert.equal(req.headers['content-type'], undefined)
    const parts = []
    for await (const part of req) parts.push(part)
    const bytes = Buffer.concat(parts)
    let raw
    if (row.multipart) {
      const form = await new Response(bytes, {
        headers: { 'Content-Type': req.headers['content-type'] },
      }).formData()
      const file = form.get('file')
      assert.equal(file.name, row.params.filename)
      assert.equal(file.type, row.multipart)
      assert.deepEqual(
        Buffer.from(await file.arrayBuffer()),
        Buffer.from(row.params.file, 'base64'),
      )
      raw = form.get('meta')
    } else raw = bytes.toString()
    const data = raw ? JSON.parse(raw) : null
    for (const path of row.encryptedFields ?? []) {
      const keys = path.split('.')
      const leaf = keys.pop()
      const parent = keys.reduce((o, k) => o[k], data)
      parent[leaf] = privateDecrypt(
        { key: v.platformPrivateKey, oaepHash: 'sha1' },
        Buffer.from(parent[leaf], 'base64'),
      ).toString()
    }
    assert.deepEqual(data, row.body)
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
    if (row.binary) {
      res
        .writeHead(200, { 'Content-Type': row.binary })
        .end(Buffer.from(row.success.base64, 'base64'))
      return
    }
    const body = row.success ? JSON.stringify(row.success) : ''
    res.writeHead(v3Contracts.get(row.id).status, signed(body))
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
    assert.equal(
      url,
      options.path === downloadURL ? 'https://pay.wechatpay.cn' : 'https://api.mch.weixin.qq.com',
    )
    return http.request('http://127.0.0.1:' + server.address().port, options, callback)
  }
  for (const [Pay, Partner, Receiver] of [
    [sdk.default, sdk.PartnerClient, callbacks.Notifications],
    [cjs.WeChatPay, cjs.PartnerClient, commonCallbacks.Notifications],
  ]) {
    downloads = 0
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
        timed.pay.transactions.native({ ...native.params, time_expire: '2030-10-10T' + time }),
        { name: 'RequestValidationError', field: 'time_expire' },
      )
    }
    assert.equal(sent, 0)
    await assert.rejects(
      timed.pay.transactions.native({
        ...native.params,
        time_expire: '2030-10-10T12:45:00+08:00',
        attach: 'ok',
      }),
      { name: 'HTTPError' },
    )
    assert.equal(sent, 1)
    const notifications = new Receiver(trust)
    assert.deepEqual(await client.pay.transactions.native(native.params), native.success)
    const { transactions } = client.pay
    const call = transactions({ out_trade_no: native.params.out_trade_no })
    const { response, data } = await call.withResponse()
    assert.equal(response.headers.get('request-id'), 'loopback-1')
    assert.equal(data, await call)
    assert.equal(data.trade_state, 'NOTPAY')
    assert.equal(
      (await client.pay.transactions.close(close.params).withResponse()).response.status,
      204,
    )
    const prepay = await client.pay.transactions.jsapi(jsapi.params)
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
      (await client.pay.transactions({ transaction_id: paid.transaction_id })).trade_state,
      'SUCCESS',
    )
    assert.equal((await client.refund.domestic.refunds.create(refund.params)).status, 'PROCESSING')
    const done = await client.refund.domestic.refunds.get(getRefund.params)
    assert.equal(done.status, 'SUCCESS')
    const result = await notify(notifications, events[1])
    assert.equal(result.refund_id, done.refund_id)
    assert.equal(result.amount.refund, done.amount.refund)
    await assert.rejects(client.pay.transactions({}), { name: 'RequestValidationError' })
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
    await assert.rejects(partner.pay.partner.transactions.jsapi(missingApp), {
      name: 'RequestValidationError',
      field: 'sub_appid',
    })
    await assert.rejects(
      partner.pay.partner.transactions.jsapi({ ...partnerPrepay.params, payer: {} }),
      {
        name: 'RequestValidationError',
        code: 'invalid_combination',
      },
    )
    const { prepay_id } = await partner.pay.partner.transactions.jsapi(partnerPrepay.params)
    const launch = await partner.frontend.payment({ channel: 'miniapp', prepay_id, sub_appid })
    assert(
      verify(
        'sha256',
        Buffer.from([sub_appid, launch.timeStamp, launch.nonceStr, launch.package, ''].join('\n')),
        v.merchantPublicKey,
        Buffer.from(launch.paySign, 'base64'),
      ),
    )
    for (const [pay, appid, params] of [
      [client, v.appId, { prepay_id: prepay.prepay_id }],
      [partner, sub_appid, { prepay_id, sub_appid }],
    ]) {
      const js = await pay.frontend.chooseWXPay(params)
      assert(!('timeStamp' in js || 'appId' in js))
      assert(
        verify(
          'sha256',
          Buffer.from([appid, js.timestamp, js.nonceStr, js.package, ''].join('\n')),
          v.merchantPublicKey,
          Buffer.from(js.paySign, 'base64'),
        ),
      )
    }
    assert.deepEqual(
      await partner.pay.partner.transactions(partnerQuery.params),
      partnerQuery.success,
    )
    assert.deepEqual(
      await partner.refund.domestic.refunds.create(partnerRefund.params),
      partnerRefund.success,
    )
    assert.deepEqual(
      await partner.refund.domestic.refunds.get(partnerLookup.params),
      partnerLookup.success,
    )
    for (const scenario of ['partner_payment', 'partner_refund']) {
      const event = await notify(
        notifications,
        events.find((x) => x.scenario === scenario),
      )
      assert.equal(event.sp_mchid, options.mchId)
      assert.equal(event.sub_mchid, partnerQuery.params.sub_mchid)
    }
    const actors = {
      channel: new Partner({ ...options, partnerType: 'channel' }),
      bank: new Partner({ ...options, partnerType: 'bank' }),
      payment_institution: new Partner({ ...options, partnerType: 'payment_institution' }),
      platform: new Partner({ ...options, partnerType: 'platform' }),
      service_provider: partner,
    }
    for (const orders of [
      client.pay.transactions,
      client.combineTransactions,
      partner.pay.partner.transactions,
      partner.combineTransactions,
      actors.platform.pay.partner.transactions.ecommerce,
      actors.platform.combineTransactions.ecommerce,
    ]) {
      assert.equal(typeof orders, 'function')
      assert.equal(typeof orders.close, 'function')
      assert(!('get' in orders || 'query' in orders || 'invoke' in orders))
      for (const channel of ['jsapi', 'native', 'app', 'h5']) {
        assert.equal(typeof orders[channel], 'function')
        assert(!('prepay' in orders[channel]))
      }
    }
    for (const instance of [client, partner]) {
      for (const key of ['transactions', 'transaction', 'combineTransaction', 'refunds', 'bills'])
        assert(!(key in instance), key)
    }
    assert(!('partner' in client.pay))
    assert(!('transactions' in partner.pay))
    for (const row of added) {
      const pay = row.id.startsWith('v3.partner.')
        ? actors[row.partnerType ?? 'service_provider']
        : client
      const method = v3Contracts
        .get(row.id)
        .name.split('.')
        .reduce((object, name) => object[name], pay)
      const result = await method(
        row.multipart
          ? { ...row.params, file: Buffer.from(row.params.file, 'base64') }
          : row.params,
      )
      assert.deepEqual(
        result,
        row.binary ? Buffer.from(row.success.base64, 'base64') : (row.success ?? undefined),
      )
      if (row.id.endsWith('.medical.orders.create')) {
        const launch = await pay.frontend.medicalPayment(result, { channel: 'jsapi' })
        assert.equal(launch.mixTradeNo, result.mix_trade_no)
        assert.equal(launch.appid, row.params.sub_openid ? row.params.sub_appid : options.appId)
        assert.equal('paySign' in launch, row.params.mix_pay_type !== 'INSURANCE_ONLY')
      }
      if (row.id === 'v3.partner.invoice.files.get') {
        const { download } = pay.newTaxControlFapiao.fapiaoApplications.fapiaoFiles
        assert.deepEqual(
          await download(result, {
            fapiao_id: 'FP_01',
            openid: 'oExample',
            invoice_no: '20261226000000000001',
            file_format: 'PDF',
          }),
          invoiceFile,
        )
      }
      if (row.id.endsWith('.app')) {
        const result = await pay.frontend.payment({
          channel: 'app',
          platform: 'ios',
          prepay_id: row.success.prepay_id,
        })
        assert.equal(result.package, 'Sign=WXPay')
        assert.equal(result.partnerId, options.mchId)
      }
    }
    assert.equal(downloads, 1)
    assert(!('newTaxControlFapiao' in client))
    assert(!('apply4subject' in client))
    await assert.rejects(
      partner.apply4subject.applyment.merchants.state({ sub_mchid: '1900000002' }),
      {
        name: 'PermissionError',
      },
    )
    assert(!('merchantRiskManage' in client))
    assert(!('create' in partner.merchantRiskManage.violationNotifications))
    assert(!('update' in partner.merchantRiskManage.violationNotifications))
    assert(!('brand' in client))
    assert(!('ecommerce' in client))
    assert(!('fundApp' in partner))
    assert(!('papay' in partner))
    assert(!('transfer' in partner.frontend))
    assert.deepEqual(client.frontend.transfer({ channel: 'miniapp', package_info: 'pkg+/=' }), {
      mchId: v.mchId,
      appId: v.appId,
      package: 'pkg+/=',
    })
    for (const sample of addedEvents) await notify(notifications, sample)
    assert(!('parking' in client))
    const { ParkingFeeResponder } =
      Receiver === callbacks.Notifications ? callbacks : commonCallbacks
    const { respond } = new ParkingFeeResponder({
      ...options,
      ...trust,
      parkingInfoScvUrl: 'https://parking.example/query',
    })
    const { raw, plaintext } = addedEvents.find((e) => e.scenario === 'partner_parking_fee')
    const feeReply = await respond({ rawBody: Buffer.from(raw), headers: signed(raw) }, (event) => {
      assert.deepEqual(event.plaintext, plaintext)
      return {
        code: 'SUCCESS',
        message: '',
        total_amount: 200,
        paid_amount: 0,
        payable_amount: 200,
        parking_timestamp: 1200,
        parking_state: 'PARKING_STATUS_PARKING',
        pay_state: 'PAY_STATUS_UNPAID',
      }
    })
    assert.equal(feeReply.status, 200)
    const auth = Object.fromEntries(
      [...feeReply.headers.Authorization.matchAll(/(\w+)="([^"]+)"/g)].map((m) => [m[1], m[2]]),
    )
    assert.equal(auth.serial_no, v.merchantSerialNo)
    const message = ['POST', '/query', auth.timestamp, auth.nonce_str, feeReply.body, ''].join('\n')
    assert(
      verify(
        'sha256',
        Buffer.from(message),
        v.merchantPublicKey,
        Buffer.from(auth.signature, 'base64'),
      ),
    )
    assert.equal(count, queries.length)
  }
  console.log(
    process.version,
    `ESM + CJS, ${queries.length} V3 requests + 1 invoice download + ${v2Samples.length} B5 and ${papaySamples.length} B6 + ${d1Rows.length} D1 V2 requests + 1 red packet launch each, ${4 + addedEvents.length} V3 + ${papayEvents.length} V2 notifications each, ${papayLaunches.length} papay + ${couponLaunches.length} coupon launches and ${brandLaunches.length} brand vectors and ${productLaunches.length} product vectors + ${scoreLaunches.length} score and ${trafficLaunches.length} traffic vectors + ${medicalLaunches.length} medical vectors + signed parking fee each, import`,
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
