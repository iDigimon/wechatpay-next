import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type TransportRequest,
} from '../../src/index.js'
import { uploadApplicationMaterial } from '../../examples/partner-media.js'
import { config, reply, verifyRequest } from '../helpers.js'

const success = { media_id: 'MEDIA_token-123' }
const file = Uint8Array.of(0, 255, 13, 10, 34, 92, 42)
test('上传只签名同一份 meta 原文，保留中文文件名和二进制内容，调用后修改视图不会改写请求', async () => {
  const seen: TransportRequest[] = []
  const observed: unknown[] = []
  const partner = new PartnerClient({
    ...config,
    onRequest: (entry) => observed.push(entry),
    transport: {
      async send(req) {
        seen.push(req)
        return reply(success)
      },
    },
  })
  const original = Buffer.from(file).subarray(1, -1)
  const snapshot = Buffer.from(original)
  const filename = '执照-测试.jpg'
  const call = uploadApplicationMaterial(partner, 'document', { filename, file: original })
  original.fill(0)
  assert.equal(await call, success.media_id)
  const req = seen[0]!
  const boundary = req.headers['Content-Type']!.split('boundary=')[1]!
  const meta = Buffer.from(
    JSON.stringify({ filename, sha256: createHash('sha256').update(snapshot).digest('hex') }),
  )
  const [prefix, suffix] = [
    '--' +
      boundary +
      '\r\nContent-Disposition: form-data; name="meta"\r\nContent-Type: application/json\r\n\r\n',
    '\r\n--' +
      boundary +
      '\r\nContent-Disposition: form-data; name="file"; filename="' +
      filename +
      '"\r\nContent-Type: image/jpeg\r\n\r\n',
  ]
  assert.deepEqual(
    req.body,
    Buffer.concat([
      Buffer.from(prefix),
      meta,
      Buffer.from(suffix),
      snapshot,
      Buffer.from('\r\n--' + boundary + '--\r\n'),
    ]),
  )
  verifyRequest({ ...req, body: meta })
  assert.throws(() => verifyRequest(req), assert.AssertionError)
  assert.doesNotMatch(JSON.stringify(observed), /执照|filename|sha256|MEDIA_token|Authorization/)
  assert.equal(
    await uploadApplicationMaterial(partner, 'video', { filename: 'store.mp4', file }),
    success.media_id,
  )
  assert.notEqual(seen[1]!.headers['Content-Type'], req.headers['Content-Type'])
})

test('图片、进件 PDF 和视频按各自的格式和大小限制上传，拒绝 URL、路径、头注入及伪造摘要', async () => {
  let calls = 0
  const { upload, videoUpload } = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(success)
      },
    },
  }).merchant.media
  for (const ext of ['jpg', 'JPEG', 'bmp', 'PNG', 'pdf'])
    await upload({ file, filename: 'file.' + ext })
  for (const ext of ['avi', 'wmv', 'mpeg', 'MP4', 'mov', 'mkv', 'flv', 'f4v', 'm4v', 'rmvb'])
    await videoUpload({ file, filename: 'file.' + ext })
  const mb = 1024 * 1024
  for (const [method, filename, limit] of [
    [upload, 'a.jpg', 5],
    [upload, 'a.pdf', 7.5],
    [videoUpload, 'abc.mov', 5],
  ] as const) {
    await method({ filename, file: new Uint8Array(limit * mb) })
    await assert.rejects(method({ filename, file: new Uint8Array(limit * mb + 1) }), {
      field: 'file',
    })
  }
  for (const filename of [
    '',
    'x',
    'x.',
    '.jpg',
    '  .jpg',
    'a.gif',
    'x.mp4',
    'x.unknown',
    'constructor',
    'x.constructor',
    '"param.jpg',
    '\r\nX: a.jpg',
    '../x.png',
    'dir\\x.jpg',
    'x'.repeat(125) + '.jpg',
    '📂.pdf',
  ])
    await assert.rejects(upload({ filename, file }), RequestValidationError)
  for (const filename of ['x.pdf', 'a.png', 'x.webm', 'x.avi\r\n'])
    await assert.rejects(videoUpload({ filename, file }), RequestValidationError)
  let access = 0
  const good = { filename: 'test.png', file }
  for (const invalid of [
    null,
    {},
    { ...good, file: new Uint8Array() },
    { ...good, file: new Uint16Array(1) },
    { ...good, file: 'https://invalid.example/test' },
    { ...good, sha256: 'override' },
    {
      ...good,
      get file() {
        access++
        return file
      },
    },
  ])
    await assert.rejects(upload(invalid as never), RequestValidationError)
  assert.equal(access, 0)
  assert.equal(calls, 18)
})

test('带有效签名的上传结果仍须返回媒体标识，拒收文件路径和链接', async () => {
  for (const media_id of [
    '',
    null,
    'https://example.test/photo',
    '/tmp/a.jpg',
    '../photo',
    'x'.repeat(513),
  ]) {
    const partner = new PartnerClient({
      ...config,
      transport: {
        async send() {
          return reply({ media_id })
        },
      },
    })
    await assert.rejects(
      partner.merchant.media.upload({ filename: 'x.jpg', file }),
      ResponseValidationError,
    )
  }
})
