import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash, createCipheriv } from 'node:crypto'
import { V2Notifications } from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, base, identity, order, paid, xml } from '../v2-helpers.js'

test('支付通知验签、子商户隔离、退款解密和统一 XML 应答', async () => {
  const receiver = new V2Notifications(config)
  const data = { ...base, ...paid, sub_mch_id: '123', sub_appid: 'wxSub' }
  const request = {
    scenario: 'payment' as const,
    rawBody: Buffer.from(xml(data, 'MD5')),
    subMchId: '123',
    subAppId: 'wxSub',
  }
  assert.equal((await receiver.parse(request)).total_fee, '100')
  await assert.rejects(receiver.parse({ ...request, subMchId: '456' }), { code: 'RESOURCE' })
  await assert.rejects(
    receiver.parse({
      ...request,
      rawBody: Buffer.from(xml(data, 'MD5').replace('ORDER123', 'OTHER')),
    }),
    { code: 'SIGNATURE' },
  )
  await assert.rejects(
    receiver.parse({
      ...request,
      rawBody: Buffer.from(xml({ ...data, result_code: 'FAIL' }, 'MD5')),
    }),
    { code: 'RESOURCE' },
  )
  await assert.rejects(
    receiver.parse({ ...request, rawBody: Buffer.from('<!DOCTYPE xml><xml/>') }),
    { code: 'ENVELOPE' },
  )
  function message(patch: Fields = {}, outer: Fields = {}) {
    const info = {
      ...order,
      transaction_id: 'TX',
      refund_id: '5001',
      out_refund_no: 'REF01',
      refund_fee: '50',
      total_fee: '100',
      refund_status: 'SUCCESS',
      ...patch,
    }
    const cipher = createCipheriv(
      'aes-256-ecb',
      Buffer.from(createHash('md5').update(config.apiV2Key).digest('hex')),
      null,
    )
    const plaintext = xml(info).replaceAll('xml>', 'root>')
    const req_info = Buffer.concat([cipher.update(plaintext), cipher.final()]).toString('base64')
    return {
      scenario: 'refund' as const,
      rawBody: Buffer.from(
        xml({ ...identity, return_code: 'SUCCESS', nonce_str: 'n', req_info, ...outer }),
      ),
    }
  }
  for (const refund_status of ['SUCCESS', 'CHANGE', 'REFUNDCLOSE']) {
    const value = await receiver.parse(message({ refund_status }))
    assert.equal(value.refund_status, refund_status)
    assert.equal(value.mch_id, identity.mch_id)
    assert.equal(value.refund_fee, '50')
  }
  for (const patch of [
    { refund_fee: '101' },
    { refund_id: '' },
    { refund_status: 'OTHER' },
  ] as const)
    await assert.rejects(receiver.parse(message(patch)), { code: 'RESOURCE' })
  await assert.rejects(receiver.parse(message({}, { mch_id: '123' })), { code: 'RESOURCE' })
  const subRefund = message({}, { sub_mch_id: '123', sub_appid: 'wxSub' })
  await assert.rejects(receiver.parse(subRefund), { code: 'RESOURCE' })
  await assert.rejects(receiver.parse({ ...subRefund, subMchId: '123', subAppId: 'wxOther' }), {
    code: 'RESOURCE',
  })
  const subEvent = await receiver.parse({ ...subRefund, subMchId: '123', subAppId: 'wxSub' })
  assert.equal(subEvent.sub_mch_id, '123')
  assert.equal(subEvent.sub_appid, 'wxSub')
  await assert.rejects(receiver.parse(message({}, { req_info: 'bad' })), { code: 'DECRYPTION' })
  await assert.rejects(
    new V2Notifications({ ...config, apiV2Key: 'b'.repeat(32) }).parse(message()),
    { code: 'DECRYPTION' },
  )
  assert.equal(parseXml(Buffer.from(receiver.acknowledge().body)).fields.return_code, 'SUCCESS')
  assert.equal(parseXml(Buffer.from(receiver.reject().body)).fields.return_code, 'FAIL')
})

test('V2 通知拒绝错误字段、空身份和访问器，错误标明 V2 操作', async () => {
  const { parse } = new V2Notifications(config)
  const request = {
    scenario: 'payment' as const,
    rawBody: Buffer.from(xml({ ...base, ...paid }, 'MD5')),
  }
  assert.equal((await parse(request)).transaction_id, paid.transaction_id)
  for (const patch of [
    { sub_mchid: '123' },
    { subMchId: undefined },
    { subAppId: 'wxSub' },
    { subMchId: 'bad' },
    { subMchId: '123', subAppId: undefined },
  ]) {
    await assert.rejects(parse({ ...request, ...patch } as never), {
      operation: 'v2.notifications.parse',
      code: 'INPUT',
    })
  }
  await assert.rejects(
    parse({
      ...request,
      get subMchId(): string {
        throw new Error('getter called')
      },
    }),
    { operation: 'v2.notifications.parse', code: 'INPUT' },
  )
  await assert.rejects(parse({ ...request, rawBody: Buffer.from('bad') }), {
    operation: 'v2.notifications.parse',
    code: 'ENVELOPE',
  })
})
