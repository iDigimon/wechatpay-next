import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import {
  PayV2Client,
  ResponseValidationError,
  type V2Operation,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml } from '../../src/v2/xml.js'
import { v2Routes } from '../../src/generated/v2.js'
import { config, digest, examples, xml } from '../v2-helpers.js'

function lookup(pay: PayV2Client, name: V2Operation) {
  return name.split('.').reduce((node, k) => Reflect.get(node, k), pay as object) as (
    p: object,
  ) => import('../../src/index.js').APIPromise<unknown>
}
for (const name of Object.keys(examples) as V2Operation[]) {
  test('V2 ' + name + ' 路由、证书隔离、签名和响应', async () => {
    const [path, cert, params, success, format = 'signed'] = examples[name]
    const requests: { r: V2TransportRequest; certified: boolean }[] = []
    const algorithm = name === 'bills.fundFlow' ? 'HMAC-SHA256' : 'MD5'
    const expected = Buffer.isBuffer(success) ? success : { ...success, future: 'A&B' }
    const transport = (certified: boolean) => ({
      async send(r: V2TransportRequest) {
        requests.push({ r, certified })
        return new Response(
          Buffer.isBuffer(expected)
            ? new Uint8Array(expected)
            : xml(expected, format === 'signed' ? algorithm : undefined),
        )
      },
    })
    const pay = new PayV2Client({
      ...config,
      workSecret: 'test-work',
      transport: transport(false),
      certificateTransport: transport(true),
    })
    const method = lookup(pay, name)
    const call = method(params)
    assert.deepEqual(
      await call,
      format === 'signed' && !Buffer.isBuffer(expected)
        ? { ...expected, sign: digest(expected, algorithm) }
        : expected,
    )
    assert.equal((await call.withResponse()).data, await call)
    assert.equal(requests.length, 1)
    const { r, certified } = requests[0]!
    assert.equal(
      r.origin,
      name.startsWith('face.') ? 'https://payapp.weixin.qq.com' : 'https://api.mch.weixin.qq.com',
    )
    assert.equal(r.target, path)
    assert.equal(r.method, 'POST')
    assert.equal(certified, cert)
    const fields = parseXml(r.body).fields
    assert.equal(fields.sign, digest(fields, algorithm))
    assert.equal(fields.mch_id, config.mchId)
    assert.equal(fields[name.endsWith('Packets.send') ? 'wxappid' : 'appid'], config.appId)
    if (name.startsWith('customs.')) assert.equal(fields.nonce_str, undefined)
    else assert.match(fields.nonce_str!, /^[a-f0-9]{32}$/)
    for (const [k, v] of Object.entries(params))
      assert.equal(fields[k], typeof v === 'object' ? JSON.stringify(v) : String(v))
    if (name === 'bills.fundFlow') assert.equal(fields.sign_type, 'HMAC-SHA256')
    if (name === 'face.getAuthInfo') assert.equal(fields.version, '1')
    if (name === 'work.payments.create' || name === 'work.redPackets.send') {
      const message =
        name === 'work.payments.create'
          ? 'amount=100&appid=wxExample&desc=付款&mch_id=1900000001&nonce_str=' +
            fields.nonce_str +
            '&openid=payer&partner_trade_no=WORK01&ww_msg_type=NORMAL_MSG'
          : 'act_name=活动&mch_billno=B123&mch_id=1900000001&nonce_str=' +
            fields.nonce_str +
            '&re_openid=payer&total_amount=200&wxappid=wxExample'
      assert.equal(
        fields.workwx_sign,
        createHash('md5')
          .update(message + '&secret=test-work')
          .digest('hex')
          .toUpperCase(),
      )
    }
    assert(!r.body.toString().includes(config.apiV2Key))
  })
}
test('V2 每个方法均有独立端点样例', () =>
  assert.deepEqual(Object.keys(v2Routes).sort(), Object.keys(examples).sort()))

const contracts = readFileSync('tests/fixtures/v2-contracts.jsonl', 'utf8').trim().split('\n')
for (const line of contracts) {
  const { name, required }: { name: V2Operation; required: string[] } = JSON.parse(line)
  const [, , params, success, format = 'signed'] = examples[name]
  if (Buffer.isBuffer(success)) continue
  test('V2 ' + name + ' 删除任一必填响应字段均拒绝交付', async () => {
    const fields = [...required, 'return_code']
    if (name !== 'face.getAuthInfo') fields.push('result_code')
    for (const field of fields) {
      assert(Object.hasOwn(success, field), field)
      const missing = { ...success }
      delete missing[field]
      const transport = {
        async send() {
          return new Response(xml(missing, format === 'signed' ? 'MD5' : undefined))
        },
      }
      const pay = new PayV2Client({
        ...config,
        workSecret: 'test-work',
        transport,
        certificateTransport: transport,
      })
      await assert.rejects(lookup(pay, name)(params), ResponseValidationError, field)
    }
  })
}
