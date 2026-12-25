import assert from 'node:assert/strict'
import { once } from 'node:events'
import https from 'node:https'
import { test } from 'node:test'
import type { TLSSocket } from 'node:tls'
import type { AddressInfo } from 'node:net'
import { PayV2Client, ConfigurationError } from '../../src/index.js'
import { parseXml, encodeXml } from '../../src/v2/xml.js'
import { sign } from '../../src/v2/sign.js'
import { v } from '../helpers.js'

const credentials = { mchId: v.mchId, appId: v.appId, apiV2Key: 'a'.repeat(32) }
const certificate = { cert: v.certificate, key: v.platformPrivateKey }
test('V2 商户证书仅发送给双向 TLS 端点，普通请求没有客户端证书', async (t) => {
  const peer: Record<string, string | undefined> = {}
  const server = https.createServer(
    { ...certificate, ca: v.certificate, requestCert: true, rejectUnauthorized: false },
    async (req, res) => {
      const tls = req.socket as TLSSocket
      peer[req.url!] = tls.getPeerCertificate().serialNumber
      const parts: Buffer[] = []
      for await (const chunk of req) parts.push(chunk)
      const { fields } = parseXml(Buffer.concat(parts))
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
      assert.equal(origin, 'https://api.mch.weixin.qq.com')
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
  const pay = new PayV2Client({ ...credentials, certificate })
  const order = { out_trade_no: 'ORDER1' }
  await Promise.all([pay.transactions.reverse(order), pay.transactions.get(order)])
  await pay.transactions.close(order)
  assert.equal(peer['/secapi/pay/reverse'], 'ABCD1234')
  assert.equal(peer['/pay/orderquery'], undefined)
  assert.equal(peer['/pay/closeorder'], undefined)
  assert.equal(Object.keys(peer).length, 3)
  assert.throws(
    () =>
      new PayV2Client({
        ...credentials,
        certificate: { ...certificate, key: v.merchantPrivateKey },
      }),
    ConfigurationError,
  )
})
