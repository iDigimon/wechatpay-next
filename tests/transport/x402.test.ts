import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { IncomingMessage } from 'node:http'
import https from 'node:https'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import type { TLSSocket } from 'node:tls'
import { ConfigurationError } from '../../src/core/errors.js'
import { RequestsTransport } from '../../src/transport/requests.js'
import { X402RequestsTransport, type X402TransportRequest } from '../../src/x402/transport.js'
import tls from '../fixtures/vectors.json' with { type: 'json' }
import vector from '../fixtures/x402.json' with { type: 'json' }

const request: X402TransportRequest = {
  origin: 'https://aipay.wxpapp.weixin.qq.com',
  target: '/aipay/preorder',
  method: 'POST',
  headers: {
    Authorization: vector.authorization,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  body: Buffer.from(vector.body),
  signal: new AbortController().signal,
}

test('x402 与商户传输互斥，目标、身份和请求头不匹配时禁止联网', (t) => {
  const calls = t.mock.method(https, 'request', () => assert.fail('unexpected request'))
  const transport = new X402RequestsTransport()
  assert.throws(() => new RequestsTransport().send(request as never), ConfigurationError)
  for (const patch of [
    { origin: 'https://api.mch.weixin.qq.com' },
    { origin: 'http://aipay.wxpapp.weixin.qq.com' },
    { origin: undefined },
    { target: '/v3/pay/transactions/native' },
    { target: '/aipay/preorder?extra=value' },
    { method: 'GET' },
    { body: undefined },
    { headers: { ...request.headers, Host: 'other.example' } },
    { headers: { ...request.headers, 'Wechatpay-Serial': 'ABCD1234' } },
    { headers: { ...request.headers, Authorization: 'WECHATPAY2-SHA256-RSA2048 test' } },
    { headers: { ...request.headers, Authorization: undefined } },
    { headers: { ...request.headers, Accept: '*/*' } },
    { headers: { ...request.headers, 'Content-Type': 'text/xml' } },
  ])
    assert.throws(() => transport.send({ ...request, ...patch } as never), ConfigurationError)
  assert.equal(calls.mock.callCount(), 0)
})

test('x402 独立 HTTPS 传输保留签名和正文，不发送商户证书、不跳转、不重放', async (t) => {
  const statuses = [200, 307, 421, 403, 500, 600]
  let count = 0
  const server = https.createServer(
    {
      cert: tls.certificate,
      key: tls.platformPrivateKey,
      requestCert: true,
      rejectUnauthorized: false,
    },
    async (req, res) => {
      const status = statuses[count++]!
      assert.equal((req.socket as TLSSocket).getPeerCertificate().serialNumber, undefined)
      assert.equal(req.method, request.method)
      assert.equal(req.url, request.target)
      assert.equal(req.headers.authorization, vector.authorization)
      assert.equal(req.headers.accept, 'application/json')
      assert.equal(req.headers['content-type'], 'application/json')
      assert.equal(req.headers['accept-encoding'], 'identity')
      assert.equal(req.headers['wechatpay-serial'], undefined)
      const chunks: Buffer[] = []
      for await (const chunk of req) chunks.push(chunk)
      assert.deepEqual(Buffer.concat(chunks), Buffer.from(vector.body))
      if (status === 307) res.setHeader('Location', '/never-follow')
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(status === 200 ? vector.success : vector.error))
    },
  )
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })

  // 仅在测试进程将固定 HTTPS 源映射到回环，使用合成的服务端证书。
  const native = https.request
  let trust = true
  t.mock.method(
    https,
    'request',
    (origin: string, options: https.RequestOptions, callback: (res: IncomingMessage) => void) => {
      assert.equal(origin, request.origin)
      assert.equal(options.agent, false)
      assert.equal(options.rejectUnauthorized, true)
      return native(
        'https://127.0.0.1:' + (server.address() as AddressInfo).port,
        {
          ...options,
          ca: tls.certificate,
          servername: 'localhost',
          checkServerIdentity: (_, cert) =>
            trust && cert.serialNumber === 'ABCD1234' ? undefined : new Error('unexpected peer'),
        },
        callback,
      )
    },
  )
  const transport = new X402RequestsTransport()
  for (const status of statuses) {
    if (status === 600) {
      await assert.rejects(transport.send(request), RangeError)
      continue
    }
    const response = await transport.send(request)
    assert.equal(response.status, status)
    assert.equal(response.bodyUsed, false)
    assert.deepEqual(await response.json(), status === 200 ? vector.success : vector.error)
  }
  await assert.rejects(transport.send({ ...request, signal: AbortSignal.abort() }), {
    name: 'AbortError',
  })
  trust = false
  await assert.rejects(transport.send(request), /unexpected peer/)
  assert.equal(count, statuses.length)
})
