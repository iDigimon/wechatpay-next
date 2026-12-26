import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml } from '../../src/v2/xml.js'
import { base, clientFor, config, digest, xml } from '../v2-helpers.js'

const prefix = 'weixin://wxpay/bizpayurl'
const success = { ...base, return_msg: 'OK', short_url: 'weixin://wxpay/s/Test_12-3' }

test('Native 短链对原串签名，XML 只编码一次，保留查询顺序、百分号、加号与多字节值', async () => {
  const raw =
    prefix +
    '?sign=AB12&appid=wxExample&mch_id=1900000001&product_id=茶%2B+x&time_stamp=123&nonce_str=q'
  for (const signType of ['MD5', 'HMAC-SHA256'] as const) {
    const requests: V2TransportRequest[] = []
    const pay = new PayV2Client({
      ...config,
      signType,
      transport: {
        async send(r) {
          requests.push(r)
          return new Response(xml(success, signType))
        },
      },
    })
    const { shortUrl } = pay.tools
    for (const long_url of [
      raw,
      prefix + '/up?pr=p%2Fx&groupid=00',
      'weixin://pay.weixin.qq.com/bizpayurl?pr=abc',
      'weixin://pay.wechatpay.cn/bizpayurl/up?pr=abc&groupid=00',
      (prefix + '?sr=').padEnd(512, '1'),
    ]) {
      const { data } = await shortUrl(Object.freeze({ long_url })).withResponse()
      assert.equal(data.short_url, success.short_url)
      const { fields } = parseXml(requests.shift()!.body)
      assert.equal(fields.long_url, encodeURIComponent(long_url))
      assert.equal(fields.sign_type, signType)
      assert.equal(fields.sign, digest({ ...fields, long_url }, signType))
      assert.notEqual(fields.sign, digest(fields, signType))
    }
    assert.equal(requests.length, 0)
  }
})

test('短链拒绝预编码整串、错源、重复参数及其他商户的二维码，错误不回显链接', async () => {
  let sent = 0
  const pay = new PayV2Client({
    ...config,
    transport: {
      async send() {
        sent++
        return new Response('')
      },
    },
  })
  for (const long_url of [
    null,
    '',
    123,
    prefix,
    prefix + '?',
    prefix + '?a=',
    prefix + '?=A',
    prefix + '?abc',
    prefix + '?pr=bad%2',
    prefix + '?sr=123#frag',
    prefix + '?pr=a b',
    prefix + '?sr=abc\n',
    prefix + '?appid=foreign',
    prefix + '?mch_id=123',
    prefix + '?pr=1&pr=2',
    prefix + '?pr=1&sr=2',
    prefix + '?pr=1&%6dch_id=123',
    prefix + '?pr=abc&sub_mch_id=123',
    (prefix + '?sr=').padEnd(513, '1'),
    encodeURIComponent(prefix + '?sr=1'),
    'https://wxpay/bizpayurl?pr=x',
    'weixin://wxpay.evil/bizpayurl?pr=x',
    'weixin://wxpay/s/abc',
    'weixin://other@wxpay/bizpayurl?sr=1',
  ]) {
    await assert.rejects(
      pay.tools.shortUrl({ long_url } as never),
      (err) =>
        err instanceof RequestValidationError &&
        err.field === 'long_url' &&
        !JSON.stringify(err).includes('wxpay/'),
    )
  }
  await assert.rejects(
    pay.tools.shortUrl({ long_url: prefix + '?pr=1', mch_id: config.mchId } as never),
    RequestValidationError,
  )
  assert.equal(sent, 0)
})

test('短链验签后校验商户及返回链接，拒绝替换、跳转和超长值', async () => {
  for (const patch of [
    { appid: 'wxOther' },
    { mch_id: '1900000002' },
    ...[
      'https://example.test',
      'weixin://wxpay/s/',
      'weixin://wxpay/s/a/b',
      'weixin://wxpay/s/..',
      'weixin://wxpay/s/abc?x=y',
      'weixin://wxpay/s/abc#123',
      success.short_url.padEnd(65, 'x'),
    ].map((short_url) => ({ short_url })),
  ]) {
    await assert.rejects(
      clientFor(xml({ ...success, ...patch }, 'MD5')).tools.shortUrl({
        long_url: prefix + '?sr=123',
      }),
      ResponseValidationError,
    )
  }
})
