import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sign } from 'node:crypto'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  SignatureError,
  AbortError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  complaintImageId,
  type TransportRequest,
} from '../../src/index.js'
import { loadComplaintImage } from '../../examples/complaint-images.js'
import {
  config,
  contracts,
  expectedResponse,
  reply,
  routes,
  run,
  successfulResponse,
  v,
  verifyRequest,
} from '../helpers.js'

const image = routes.find((row) => row.id === 'v3.complaints.images.download')!
const png = Buffer.from(image.success!.base64 as string, 'base64')
const path = '/v3/merchant-service/images/'
const prefix = 'https://api.mch.weixin.qq.com' + path
const params = { media_id: 'id+234==' }

test('投诉业务逐路由验证普通服务商、渠道商、两类从业机构和清算机构的准入，平台商户不发送', async () => {
  const rows = routes.filter(
    (row) => row.id.startsWith('v3.partner.complaints.') && row.variant === 'default',
  )
  assert.equal(rows.length, 13)
  for (const row of rows) {
    const contract = contracts.find((c) => c.id === row.id)!
    for (const partnerType of [
      'service_provider',
      'channel',
      'bank',
      'payment_institution',
      'clearing',
      'platform',
    ] as const) {
      let sent = 0
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send(req) {
            sent++
            assert.equal(req.method, contract.method)
            assert.equal(req.target, row.target)
            return successfulResponse(row, contract.status)
          },
        },
      })
      const call = run(client, row.id, row.params)
      if (partnerType === 'platform') {
        await assert.rejects(call, PermissionError)
        assert.equal(sent, 0)
      } else {
        assert.deepEqual(await call, expectedResponse(row))
        assert.equal(sent, 1)
      }
    }
  }
})

test('只从主备域名的原始图片路径提取媒体标识，拒绝重复解码、路径穿越和任意 URL', async () => {
  assert.equal(complaintImageId(prefix + 'id%2B234%3D%3d'), params.media_id)
  assert.equal(complaintImageId(prefix.replace('api.', 'api2.') + params.media_id), params.media_id)
  assert.equal(complaintImageId(prefix + 'A_-42'), 'A_-42')
  for (const bad of [
    undefined,
    '',
    prefix,
    prefix.replace('https', 'http') + 'test',
    prefix.replace('api.', 'username@api.') + 'test',
    prefix.replace('qq.com', 'qq.com.example.test') + 'test',
    prefix + 'abc?x=1',
    prefix + 'abc#foo',
    prefix + 'abc/../id',
    prefix + '../abc',
    prefix + '%252F',
    prefix + 'a%2Fz',
    prefix + 'a%5Cz',
    prefix + 'x'.repeat(257),
    prefix + '%%',
    prefix + 'f===',
  ]) {
    assert.equal(complaintImageId(bad as string), undefined)
  }
  let sent = 0
  const { download } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        sent++
        return reply({})
      },
    },
  }).merchantService.images
  for (const media_id of [
    '',
    '.',
    '..',
    123,
    'a/b',
    'a\\\\b',
    'a&b',
    'a=1',
    'a%3D',
    'a'.repeat(257),
    prefix + 'test',
  ])
    await assert.rejects(download({ media_id } as never), RequestValidationError)
  assert.equal(sent, 0)
})

test('反馈图片独立限制 2 MiB，复用签名逻辑，禁止视频、PDF、注入文件名及伪造摘要', async () => {
  for (const Client of [WeChatPay, PartnerClient]) {
    let sent = 0
    let response: unknown = { media_id: 'file123_2' }
    const { upload } = new Client({
      ...config,
      transport: {
        async send() {
          sent++
          return reply(response)
        },
      },
    }).merchantService.images
    for (const filename of ['a.png', 'test.JPG', 'a.bmp'])
      assert.deepEqual(await upload({ filename, file: png }), response)
    await upload({ filename: 'x.jpg', file: Buffer.alloc(2 * 1024 * 1024) })
    for (const filename of [
      'a.mp4',
      'file.pdf',
      'a.gif',
      'a.jpeg',
      'a.webp',
      '../x.png',
      'a.jpg\r\nX:h.png',
      'a".jpg',
      'a'.repeat(125) + '.jpg',
    ])
      await assert.rejects(upload({ filename, file: png }), RequestValidationError)
    for (const file of [null, 'URL', new Uint8Array(), Buffer.alloc(2 * 1024 * 1024 + 1)])
      await assert.rejects(upload({ filename: 'a.png', file } as never), RequestValidationError)
    await assert.rejects(
      upload({ filename: 'a.jpg', file: png, sha256: 'override' } as never),
      RequestValidationError,
    )
    assert.equal(sent, 4)
    for (response of [
      { media_id: prefix + 'abc' },
      { media_id: 'x'.repeat(513) },
      { media_id: 'x', mchid: '1' },
      { media_id: 'x', complainted_mchid: '2' },
      { media_id: 'x', sub_mchid: '3' },
    ])
      await assert.rejects(upload({ filename: 'proof.png', file: png }), ResponseValidationError)
  }
})

test('图片分块接收并保留原始字节，文件响应无签名也可读取，响应头只保留类型和请求标识', async () => {
  for (const Client of [WeChatPay, PartnerClient]) {
    const client = new Client({
      ...config,
      transport: {
        async send(req: TransportRequest) {
          verifyRequest(req)
          assert.equal(req.target, path + 'id%2B234%3D%3D')
          assert.equal(req.headers.Accept, '*/*')
          assert.equal(req.body, undefined)
          return new Response(
            new ReadableStream({
              start(c) {
                c.enqueue(png.subarray(0, 3))
                c.enqueue(png.subarray(3))
                c.close()
              },
            }),
            {
              headers: {
                'content-type': 'application/octet-stream',
                'request-id': 'id-7',
                'set-cookie': 'private',
                'content-length': String(png.length),
              },
            },
          )
        },
      },
    })
    const { data, response } = await client.merchantService.images.download(params).withResponse()
    assert.deepEqual(data, png)
    assert.equal(response.headers.get('content-type'), 'image/png')
    assert.equal(response.headers.get('request-id'), 'id-7')
    assert.equal(response.headers.has('set-cookie'), false)
  }
})

test('返回签名头时必须校验二进制原文。图片例外不能用于 JSON、错误响应和其他路由', async () => {
  const stamp = String(Math.floor(Date.now() / 1000))
  const signature = sign(
    'sha256',
    Buffer.concat([Buffer.from(stamp + '\nimg-nonce\n'), png, Buffer.from('\n')]),
    v.platformPrivateKey,
  ).toString('base64')
  const headers = {
    'Wechatpay-Serial': v.platformId,
    'Wechatpay-Timestamp': stamp,
    'Wechatpay-Nonce': 'img-nonce',
    'Wechatpay-Signature': signature,
    'Content-Type': 'image/png',
  }
  let result = new Response(png, { headers })
  const { images, complaintsV2 } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return result
      },
    },
  }).merchantService
  const { get } = complaintsV2
  assert.deepEqual(await images.download(params), png)
  for (result of [
    new Response(Buffer.concat([png, Buffer.of(0)]), { headers }),
    new Response(png, { headers: { 'Wechatpay-Serial': v.platformId } }),
  ])
    await assert.rejects(images.download(params), SignatureError)
  result = new Response(png)
  await assert.rejects(get({ complaint_id: '1' }), SignatureError)
  for (const status of [302, 403, 500]) {
    result = new Response(png, { status })
    await assert.rejects(images.download(params), HTTPError)
  }
  for (result of [
    new Response(null),
    new Response('<html>error</html>'),
    new Response(png, { headers: { 'Content-Type': 'image/jpeg' } }),
    new Response(png, { headers: { 'content-range': 'bytes 1-3/9' } }),
    new Response(png, { headers: { 'content-length': '400' } }),
    reply({ code: 'OK' }),
    new Response('{"code":"ERROR"}', { headers: { 'Content-Type': 'image/png' } }),
  ])
    await assert.rejects(images.download(params), ResponseValidationError)
})

test('图片下载限制声明和实际长度，超限和主动中止都会释放底层流', async () => {
  for (const reason of ['length', 'read', 'abort']) {
    let cancelled = false
    const controller = new AbortController()
    const body = new ReadableStream({
      start(c) {
        c.enqueue(png)
        if (reason === 'read') c.enqueue(new Uint8Array(10 * 1024 * 1024))
      },
      cancel() {
        cancelled = true
      },
    })
    const client = new PartnerClient({
      ...config,
      transport: {
        async send() {
          if (reason === 'abort') setImmediate(() => controller.abort())
          return new Response(
            body,
            reason === 'length'
              ? { headers: { 'content-length': String(10 * 1024 * 1024 + 1) } }
              : {},
          )
        },
      },
    })
    await assert.rejects(
      client.merchantService.images.download(params, { signal: controller.signal }),
      reason === 'abort' ? AbortError : ResponseValidationError,
    )
    assert(cancelled)
  }
})

test('凭证示例先查详情并核对归属，跨商户和越界都不会继续下载', async () => {
  const row = routes.find((item) => item.id === 'v3.partner.complaints.get')!
  let downloads = 0
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        if (req.target === row.target) return reply(row.success)
        downloads++
        assert.equal(req.target, path + 'CMPL_IMG_001')
        return successfulResponse(image, 200)
      },
    },
  })
  const owner = {
    kind: 'partner' as const,
    client,
    complainted_mchid: row.success!.complainted_mchid as string,
  }
  const id = row.params.complaint_id as string
  await assert.rejects(loadComplaintImage({ ...owner, complainted_mchid: '2' }, id), /商户不匹配/)
  await assert.rejects(loadComplaintImage(owner, id, 1), /图片凭证/)
  assert.equal(downloads, 0)
  assert.deepEqual(await loadComplaintImage(owner, id), { bytes: png, type: 'image/png' })
  assert.equal(downloads, 1)
})

test('投诉图片按文件头识别媒体类型，保留已验证的原始字节，无需猜测文件扩展名', async () => {
  const formats = [
    ['image/jpeg', 'image/jpg', Buffer.from('ffd8ffe000104a46494600010100ffd9', 'hex')],
    ['image/bmp', 'image/bmp', Buffer.from('424d0e000000000000000e000000', 'hex')],
    ['image/gif', '', Buffer.from('GIF87a123456')],
    ['image/gif', 'image/gif', Buffer.from('GIF89a123456')],
    ['image/webp', 'application/octet-stream', Buffer.from('RIFF1234WEBP1234')],
  ] as const
  for (const [expected, type, bytes] of formats) {
    const { images } = new PartnerClient({
      ...config,
      transport: {
        async send() {
          return new Response(bytes, { headers: type ? { 'content-type': type } : {} })
        },
      },
    }).merchantService
    const { data, response } = await images.download(params).withResponse()
    assert.deepEqual(data, bytes)
    assert.equal(response.headers.get('content-type'), expected)
    assert.equal(response.headers.has('request-id'), false)
  }
})

test('投诉下载只对显式允许的暂时故障重新签名，图片验证失败不重试', async () => {
  const nonces = new Set<string>()
  let calls = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        nonces.add(verifyRequest(req).nonce_str!)
        calls++
        if (calls === 1) return new Response(null, { status: 503 })
        if (calls === 2) return successfulResponse(image, 200)
        return new Response('unexpected content')
      },
    },
  })
  const { download } = client.merchantService.images
  assert.deepEqual(await download(params, { maxRetries: 1 }), png)
  assert.equal(nonces.size, 2)
  await assert.rejects(download(params, { maxRetries: 1 }), ResponseValidationError)
  assert.equal(calls, 3)
})
