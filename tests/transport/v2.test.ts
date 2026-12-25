import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import https from 'node:https'
import { test } from 'node:test'
import type { TLSSocket } from 'node:tls'
import type { AddressInfo } from 'node:net'
import { PayV2Client, ConfigurationError, ResponseValidationError } from '../../src/index.js'
import { parseXml, encodeXml } from '../../src/v2/xml.js'
import { sign } from '../../src/v2/sign.js'
import { v } from '../helpers.js'

const credentials = { mchId: v.mchId, appId: v.appId, apiV2Key: 'a'.repeat(32) }
const certificate = { cert: v.certificate, key: v.platformPrivateKey }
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
  const options = { bill_date: '20261201', account_type: 'Basic' } as const
  const { data, response } = await pay.bills.fundFlow(options).withResponse()
  assert.deepEqual(data, bill)
  assert.equal(response.headers.get('digest'), digest)
  await assert.rejects(pay.bills.fundFlow(options), ResponseValidationError)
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
