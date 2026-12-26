import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  WeChatPay,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
} from '../../src/index.js'
import { config, reply, verifyRequest } from '../helpers.js'
import {
  buildPartnership,
  findPartnership,
  uploadMarketingImage,
} from '../../examples/marketing.js'

const media_url = 'https://wxpaylogo.qpic.cn/example/logo.png'
test('营销图片限定 JPG/PNG/BMP 和 2 MiB，响应须为验签通过的 HTTPS 图片地址', async () => {
  const file = new Uint8Array([1, 2])
  let calls = 0
  let result: unknown = { media_url }
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        calls++
        assert.equal(req.target, '/v3/marketing/favor/media/image-upload')
        return result === null ? Response.json({ media_url }) : reply(result)
      },
    },
  })
  const { imageUpload } = client.marketing.favor.media
  for (const filename of [
    'a.jpeg',
    'a.pdf',
    '../a.jpg',
    'a"b.png',
    'a\nb.png',
    'x'.repeat(125) + '.png',
  ])
    await assert.rejects(imageUpload({ filename, file }), RequestValidationError)
  for (const bad of [new Uint8Array(), new Uint8Array(2 * 1024 * 1024 + 1), 'fake'])
    await assert.rejects(
      imageUpload({ filename: 'a.png', file: bad as never }),
      RequestValidationError,
    )
  assert.equal(calls, 0)
  for (const ext of ['JPG', 'bmp', 'png'])
    assert.equal(
      await uploadMarketingImage(client, '营销.' + ext, new Uint8Array(2 * 1024 * 1024)),
      media_url,
    )
  for (result of [
    { media_id: '123' },
    { media_url, mchid: '191' },
    ...[
      'http://img.com/x',
      'https://img.com',
      'https://x:y@img.com/a',
      'https://img.com/a#b',
      'https://img.com/a b',
      'https:////img.com/a',
      'https://[broken/a',
    ].map((media_url) => ({ media_url })),
  ])
    await assert.rejects(imageUpload({ filename: 'a.jpg', file }), ResponseValidationError)
  result = null
  await assert.rejects(imageUpload({ filename: 'a.bmp', file }), SignatureError)
})
const authorized_data = { business_type: 'FAVOR_STOCK', stock_id: '9012' } as const
const partner = { type: 'APPID', appid: 'wx123' } as const
const request = { authorized_data, partner, idempotency_key: 'aa|b_c-8*' }
const time = '2026-04-20T01:02:03Z'
const entry = { authorized_data, partner, build_time: time, create_time: time, update_time: time }
const accepted = { ...entry, state: 'ESTABLISHED' }
test('委托营销先保存授权，幂等标识仅写入请求头，查询时各对象只编码一次', async () => {
  let reserved = false
  let calls = 0
  const client = new PartnerClient({
    ...config,
    partnerType: 'channel',
    transport: {
      async send(req) {
        assert.ok(reserved)
        verifyRequest(req)
        calls++
        if (req.method === 'POST') {
          assert.equal(req.headers['Idempotency-Key'], request.idempotency_key)
          assert.deepEqual(JSON.parse(req.body!.toString()), { partner, authorized_data })
          return reply(accepted)
        }
        assert.equal(req.body, undefined)
        assert.equal(req.headers['Idempotency-Key'], undefined)
        const query = new URL(req.target, 'https://example.org').searchParams
        assert.deepEqual([...query.keys()], ['limit', 'offset', 'authorized_data', 'partner'])
        assert.deepEqual(JSON.parse(query.get('partner')!), partner)
        assert.deepEqual(JSON.parse(query.get('authorized_data')!), authorized_data)
        return reply({ limit: 50, offset: 0, data: [{ ...entry, terminate_time: time }, entry] })
      },
    },
  })
  await assert.rejects(
    buildPartnership(client, request, async () => false),
    /已经申请/,
  )
  assert.deepEqual(
    await buildPartnership(client, request, async (record) => {
      assert.deepEqual(request, record)
      record.authorized_data.stock_id = 'bad'
      return (reserved = true)
    }),
    accepted,
  )
  assert.deepEqual(await findPartnership(client, request), entry)
  assert.equal(calls, 2)
})
test('合作方类型与标识互斥，缺少批次、页数越界或非法请求头不发送', async () => {
  let calls = 0
  const { build, list } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(accepted)
      },
    },
  }).marketing.partnerships
  for (const bad of [
    undefined,
    { type: 'MERCHANT', appid: 'wx123' },
    { ...partner, merchant_id: '200' },
    { type: 'MERCHANT', merchant_id: '1'.repeat(16) },
  ]) {
    await assert.rejects(build({ ...request, partner: bad } as never), RequestValidationError)
    await assert.rejects(list({ authorized_data, partner: bad } as never), RequestValidationError)
  }
  for (const idempotency_key of [
    '',
    undefined,
    'abcd\r\nTest: abc',
    '含中文',
    '?',
    'key with space',
  ])
    await assert.rejects(build({ ...request, idempotency_key } as never), RequestValidationError)
  for (const val of [
    { limit: 0 },
    { limit: 51 },
    { offset: -1 },
    { authorized_data: { ...authorized_data, stock_id: '../x' } },
    { authorized_data: undefined },
  ])
    await assert.rejects(list({ authorized_data, ...val } as never), RequestValidationError)
  assert.equal(calls, 0)
})
test('核对合作方、资源归属、起止时间和分页，终止状态不作有效授权', async () => {
  let response: unknown
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(response)
      },
    },
  })
  const { build, list } = client.marketing.partnerships
  response = { ...accepted, state: 'TERMINATED' }
  await assert.rejects(
    buildPartnership(client, request, async () => true),
    /未生效/,
  )
  for (const bad of [
    { partner: { type: 'APPID' } },
    { partner: { ...partner, appid: 'wx999' } },
    { partner: { type: 'MERCHANT', merchant_id: '10' } },
    { authorized_data: { ...authorized_data, stock_id: '321' } },
    { authorized_data: { ...authorized_data, business_type: 'BUSIFAVOR_STOCK' } },
    { update_time: '2025-01-01T00:00:00Z' },
  ]) {
    response = { ...accepted, ...bad }
    await assert.rejects(build(request), ResponseValidationError)
    response = { limit: 20, offset: 0, data: [{ ...entry, ...bad }] }
    await assert.rejects(list({ partner, authorized_data }), ResponseValidationError)
  }
  for (const bad of [
    { total_count: 0 },
    { limit: 30 },
    { limit: 51 },
    { offset: 1 },
    { data: Array(21).fill(entry) },
    { sp_mchid: config.mchId },
  ]) {
    response = { limit: 20, offset: 0, data: [entry], ...bad }
    await assert.rejects(list({ authorized_data }), ResponseValidationError)
  }
  response = { limit: 20, offset: 0 }
  assert.deepEqual(await list({ authorized_data }), response)
  response = { limit: 50, offset: 0, data: [{ ...entry, terminate_time: time }] }
  assert.equal(await findPartnership(client, request), undefined)
})
