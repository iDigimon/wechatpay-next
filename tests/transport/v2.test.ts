import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import type { IncomingHttpHeaders } from 'node:http'
import https from 'node:https'
import { test, type TestContext } from 'node:test'
import type { TLSSocket } from 'node:tls'
import type { AddressInfo } from 'node:net'
import { PayV2Client, ConfigurationError, ResponseValidationError } from '../../src/index.js'
import { parseXml, encodeXml } from '../../src/v2/xml.js'
import { sign } from '../../src/v2/sign.js'
import { v } from '../helpers.js'
import {
  bankSamples,
  miniSamples,
  config,
  digest,
  identity,
  ok,
  sharingSamples,
  v2Contracts,
  xml,
} from '../v2-helpers.js'

const credentials = { mchId: v.mchId, appId: v.appId, apiV2Key: 'a'.repeat(32) }
const certificate = { cert: v.certificate, key: v.platformPrivateKey }
async function connectLoopback(t: TestContext, server: https.Server) {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  const native = https.request
  // 仅测试替换固定源及本地信任根，证书连接由 SDK 自己选择并建立。
  t.mock.method(
    https,
    'request',
    (
      origin: string,
      options: https.RequestOptions,
      callback: (res: import('node:http').IncomingMessage) => void,
    ) => {
      assert.equal(
        origin,
        options.path === '/risk/getpublickey'
          ? 'https://fraud.mch.weixin.qq.com'
          : 'https://api.mch.weixin.qq.com',
      )
      return native(
        'https://127.0.0.1:' + (server.address() as AddressInfo).port,
        {
          ...options,
          ca: v.certificate,
          servername: 'localhost',
          checkServerIdentity: (_, cert) =>
            cert.serialNumber === 'ABCD1234' ? undefined : new Error('unexpected test peer'),
        },
        callback,
      )
    },
  )
}

test('V2 仅向双向 TLS 端点发送证书，原生传输保留资金账单摘要并拒绝重复头', async (t) => {
  const peer: Record<string, string | undefined> = {}
  const bill = Buffer.from('记账时间,金额\n2026-12-01 00:00:00,1.00\n')
  const digest = 'SHA=' + createHash('sha1').update(bill).digest('hex')
  let downloads = 0
  const server = https.createServer(
    { ...certificate, ca: v.certificate, requestCert: true, rejectUnauthorized: false },
    async (req, res) => {
      const tls = req.socket as TLSSocket
      peer[req.url!] = tls.getPeerCertificate().serialNumber
      const parts: Buffer[] = []
      for await (const chunk of req) parts.push(chunk)
      const { fields } = parseXml(Buffer.concat(parts))
      if (req.url === '/pay/downloadfundflow') {
        assert.equal(fields.sign, sign(fields, credentials.apiV2Key, 'HMAC-SHA256'))
        res.setHeader('Digest', ++downloads === 1 ? digest : [digest, digest])
        res.end(bill)
        return
      }
      assert.equal(fields.sign, sign(fields, credentials.apiV2Key, 'MD5'))
      const result = {
        appid: v.appId,
        mch_id: v.mchId,
        nonce_str: 'server',
        return_code: 'SUCCESS',
        result_code: 'SUCCESS',
        out_trade_no: 'ORDER1',
        trade_state: 'NOTPAY',
      }
      res.end(encodeXml({ ...result, sign: sign(result, credentials.apiV2Key, 'MD5') }))
    },
  )
  await connectLoopback(t, server)
  const pay = new PayV2Client({ ...credentials, certificate })
  const order = { out_trade_no: 'ORDER1' }
  await Promise.all([pay.secapi.pay.reverse(order), pay.pay.orderQuery(order)])
  await pay.pay.closeOrder(order)
  const options = { bill_date: '20261201', account_type: 'Basic' } as const
  const { data, response } = await pay.pay.downloadFundFlow(options).withResponse()
  assert.deepEqual(data, bill)
  assert.equal(response.headers.get('digest'), digest)
  await assert.rejects(pay.pay.downloadFundFlow(options), ResponseValidationError)
  assert.equal(downloads, 2)
  assert.equal(peer['/pay/downloadfundflow'], 'ABCD1234')
  assert.equal(peer['/secapi/pay/reverse'], 'ABCD1234')
  assert.equal(peer['/pay/orderquery'], undefined)
  assert.equal(peer['/pay/closeorder'], undefined)
  assert.equal(Object.keys(peer).length, 4)
  assert.throws(
    () =>
      new PayV2Client({
        ...credentials,
        certificate: { ...certificate, key: v.merchantPrivateKey },
      }),
    ConfigurationError,
  )
})

test('V2 本地 HTTPS 验证分账四条双向证书路由，其余五条和短链不泄露证书', async (t) => {
  const peers = new Map<string, string | undefined>()
  const server = https.createServer(
    { ...certificate, ca: v.certificate, requestCert: true, rejectUnauthorized: false },
    async (req, res) => {
      const route = v2Contracts.find((c) => c.path === req.url)!
      const sample = sharingSamples.find((s) => s.name === route.name)!
      peers.set(route.path, (req.socket as TLSSocket).getPeerCertificate().serialNumber)
      const parts: Buffer[] = []
      for await (const chunk of req) parts.push(chunk)
      const { fields } = parseXml(Buffer.concat(parts))
      const short = route.name === 'tools.shortUrl'
      const algorithm = short ? 'MD5' : 'HMAC-SHA256'
      if (short) fields.long_url = decodeURIComponent(fields.long_url!)
      assert.equal(fields.sign, digest(fields, algorithm))
      res.end(xml(sample.success, algorithm))
    },
  )
  await connectLoopback(t, server)
  const pay = new PayV2Client({ ...config, certificate })
  for (const { name, params } of sharingSamples) {
    const call = name
      .split('.')
      .reduce((resource, k) => Reflect.get(resource, k), pay as object) as (
      input: object,
    ) => Promise<unknown>
    await call(params)
  }
  const certified = [...peers].filter(([, serial]) => serial !== undefined)
  assert.equal(peers.size, 10)
  assert.deepEqual(certified.sort(), [
    ['/secapi/pay/multiprofitsharing', 'ABCD1234'],
    ['/secapi/pay/profitsharing', 'ABCD1234'],
    ['/secapi/pay/profitsharingfinish', 'ABCD1234'],
    ['/secapi/pay/profitsharingreturn', 'ABCD1234'],
  ])
})

test('V2 两个固定域名的取钥、付款、发放和两种查单均通过商户双向 TLS', async (t) => {
  const rows = [...bankSamples, ...miniSamples]
  const paths: string[] = []
  const server = https.createServer(
    { ...certificate, ca: v.certificate, requestCert: true, rejectUnauthorized: true },
    async (req, res) => {
      const socket = req.socket as TLSSocket
      assert(socket.authorized)
      assert.equal(socket.getPeerCertificate().serialNumber, 'ABCD1234')
      const row = rows[paths.length]!
      assert.equal(req.url, v2Contracts.find((c) => c.name === row.name)!.path)
      paths.push(req.url!)
      const parts: Buffer[] = []
      for await (const chunk of req) parts.push(chunk)
      const { fields } = parseXml(Buffer.concat(parts))
      const algorithm = row.name === 'risk.getPublicKey' ? 'HMAC-SHA256' : 'MD5'
      assert.equal(fields.sign, digest(fields, algorithm))
      res.end(xml(row.success, algorithm))
    },
  )
  await connectLoopback(t, server)
  const pay = new PayV2Client({ ...config, signType: 'HMAC-SHA256', certificate })
  const key = await pay.risk.getPublicKey()
  const run = (name: string, params: object) =>
    (
      name.split('.').reduce((obj, k) => Reflect.get(obj, k), pay as object) as (
        input: object,
      ) => Promise<unknown>
    )(params)
  for (const { name, params, success } of rows.slice(1)) {
    const result = await run(
      name,
      name === 'mmpaysptrans.payBank' ? { ...params, public_key: key } : params,
    )
    assert.deepEqual({ ...(result as object), sign: undefined }, { ...success, sign: undefined })
  }
  assert.equal(new Set(paths).size, 5)
})

test('V2 H5 签约通过普通 HTTPS GET 发送原值签名和单次编码的查询串，不跟随跳转', async (t) => {
  const params = {
    plan_id: '123',
    contract_code: 'MEMBER01',
    request_serial: '9223372036854775807',
    contract_display_account: '会员 A+B',
    notify_url: 'https://merchant.example/contract%2Ftest',
    clientip: '2001:db8::1',
    return_appid: config.appId,
  }
  const redirect_url = 'https://payapp.weixin.qq.com/papay/entrustweb?ticket=a%2Bb'
  const requests: {
    method: string | undefined
    target: string
    headers: IncomingHttpHeaders
    body: Buffer
    peer: string | undefined
  }[] = []
  const server = https.createServer(
    { ...certificate, ca: v.certificate, requestCert: true, rejectUnauthorized: false },
    async (req, res) => {
      const parts: Buffer[] = []
      for await (const chunk of req) parts.push(chunk)
      requests.push({
        method: req.method,
        target: req.url!,
        headers: req.headers,
        body: Buffer.concat(parts),
        peer: (req.socket as TLSSocket).getPeerCertificate().serialNumber,
      })
      if (requests.length === 2) res.writeHead(302, { Location: '/never-follow' }).end()
      else res.end(xml({ ...ok, redirect_url }))
    },
  )
  await connectLoopback(t, server)
  const pay = new PayV2Client({ ...config, certificate })
  assert.equal((await pay.papay.h5EntrustWeb(params)).redirect_url, redirect_url)
  await assert.rejects(pay.papay.h5EntrustWeb(params), {
    name: 'HTTPError',
    operation: 'v2.papay.h5EntrustWeb',
    status: 302,
  })
  assert.equal(requests.length, 2)
  for (const { method, target, headers, body, peer } of requests) {
    assert.equal(method, 'GET')
    assert.equal(body.length, 0)
    assert.equal(peer, undefined)
    assert.equal(headers['content-type'], undefined)
    assert.equal(headers['transfer-encoding'], undefined)
    const timestamp = new URL(target, 'https://api.mch.weixin.qq.com').searchParams.get(
      'timestamp',
    )!
    assert.match(timestamp, /^\d{10}$/)
    const raw = { ...identity, ...params, timestamp, version: '1.0', sign_type: 'HMAC-SHA256' }
    const query = Object.entries({ ...raw, sign: digest(raw, raw.sign_type) })
      .map(([key, value]) => key + '=' + encodeURIComponent(value))
      .sort()
      .join('&')
    assert.equal(target, '/papay/h5entrustweb?' + query)
  }
})
