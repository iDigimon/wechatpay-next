import assert from 'node:assert/strict'
import {
  createCipheriv,
  createHash,
  getCipherInfo,
  publicEncrypt,
  randomBytes,
  type CipherGCM,
} from 'node:crypto'
import { mkdtemp, open, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { gzipSync } from 'node:zlib'
import {
  AbortError,
  APIPromise,
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  WeChatPay,
  WeChatPayError,
  type Bill,
  type BillPart,
  type RequestDetails,
  type SubMerchantBill,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { Resources } from '../../src/generated/api.js'
import { saveAllSubMerchantFunds } from '../../examples/ecommerce-bills.js'
import { subMerchantFundFlowBill, tradeBill } from '../../examples/bills.js'
import { config, fixed, reply, v, verifyRequest } from '../helpers.js'

const date = { bill_date: '2026-12-24' }
const sub = {
  ...date,
  sub_mchid: '1900000109',
  algorithm: 'AEAD_AES_256_GCM',
  account_type: 'BASIC',
} as const
const origin = 'https://api.mch.weixin.qq.com'
const target = '/v3/billdownload/file?token=secret%2Fabc%3D+x&x=%25&x=1'
const contents = Buffer.from('日期,收入金额,支出金额\n2026-12-24,12.50,2.25\n')
const sha1 = (data: Buffer) => createHash('sha1').update(data).digest('hex')
const metadata: Bill = {
  download_url: origin + target,
  hash_type: 'SHA1',
  hash_value: sha1(contents),
}
const binary = (data: Buffer, headers: Record<string, string> = {}) =>
  new Response(Uint8Array.from(data), { headers })
function clientFor(file: () => Response | Promise<Response>, info: unknown = metadata) {
  const sent: TransportRequest[] = []
  const client = new WeChatPay({
    ...config,
    maxRetries: 2,
    transport: {
      async send(r) {
        sent.push(r)
        if (r.target.startsWith('/v3/bill/')) return reply(info)
        return file()
      },
    },
  })
  return { client, sent }
}

test('账单申请检查日期、交易/账户类型和角色，非法请求零发送', async () => {
  let count = 0
  const transport = {
    async send() {
      count++
      return reply(metadata)
    },
  }
  const merchant = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, transport })
  for (const bill_date of [
    '20261224',
    '2026-02-29',
    '2026-12-32',
    '2026-13-24',
    ' 2026-1-01',
    '',
  ]) {
    await assert.rejects(merchant.bill.tradeBill({ bill_date }), RequestValidationError)
  }
  for (const params of [
    { ...date, sub_mchid: sub.sub_mchid },
    { ...date, bill_type: 'RECHARGE_REFUND' },
    { ...date, tar_type: 'ZIP' },
  ])
    await assert.rejects(merchant.bill.tradeBill(params as never), RequestValidationError)
  await assert.rejects(
    partner.bill.tradeBill({ ...date, sub_mchid: '1234567890123' }),
    RequestValidationError,
  )
  await assert.rejects(
    partner.bill.tradeBill({ ...date, sub_mchid: undefined } as never),
    RequestValidationError,
  )
  await assert.rejects(
    partner.bill.fundFlowBill({ ...date, sub_mchid: sub.sub_mchid } as never),
    RequestValidationError,
  )
  await assert.rejects(
    merchant.bill.fundFlowBill({ ...date, account_type: 'Basic' } as never),
    RequestValidationError,
  )
  for (const params of [
    date,
    { ...sub, sub_mchid: '' },
    { ...sub, algorithm: 'RSA' },
    { ...sub, algorithm: undefined },
    { ...sub, account_type: undefined },
  ])
    await assert.rejects(
      partner.bill.subMerchantFundFlowBill(params as never),
      RequestValidationError,
    )
  assert.equal(count, 0)
  await partner.bill.tradeBill({ bill_date: '2024-02-29' })
  assert.equal(count, 1)
})

test('申请结果仅允许官方地址、非空唯一 token 与 SHA1 元数据', async () => {
  const urls = [
    'http://api.mch.weixin.qq.com' + target,
    origin + ':443' + target,
    origin + '.invalid' + target,
    origin + '@example.test' + target,
    origin + target + '#fragment',
    origin + '/v3/billdownload/file',
    origin + '/v3/billdownload/file?token=',
    origin + '/v3/billdownload/file?token=+padded',
    origin + '/v3/billdownload/file?token=invalid%ff',
    origin + '/v3/billdownload/file?token=hidden%00suffix',
    origin + '/v3/billdownload/file?token=' + 'x'.repeat(3001),
    origin + target + '&token=second',
    origin + target + '%xy',
    origin + '/v3/%2E%2E' + target,
    origin + '/v3/other?token=test',
    origin + target + '\n',
    origin + target + '\\',
  ]
  for (const bad of [
    { hash_type: 'MD5' },
    { hash_value: 'a'.repeat(39) },
    { hash_value: 'z'.repeat(40) },
    ...urls.map((download_url) => ({ download_url })),
  ]) {
    const { client, sent } = clientFor(() => binary(contents), { ...metadata, ...bad })
    await assert.rejects(client.bill.tradeBill(date), ResponseValidationError)
    assert.equal(sent.length, 1)
  }
})

test('动态下载保留原始查询串，验证商户签名、同一客户端和快照，复用一次请求', async () => {
  const { client, sent } = clientFor(() =>
    binary(contents, {
      'Request-Id': 'file-1',
      'Set-Cookie': 'secret',
      'Content-Length': String(contents.length),
    }),
  )
  const { tradeBill, download } = client.bill
  const bill = await tradeBill(date)
  const another = clientFor(() => binary(contents))
  await assert.rejects(another.client.bill.download(bill), RequestValidationError)
  assert.equal(another.sent.length, 0)
  for (const fake of [metadata, bill.download_url, structuredClone(bill), { ...bill }, null])
    await assert.rejects(download(fake as never), RequestValidationError)
  for (const invalid of ['', ' ', 'private\0file', null, undefined])
    await assert.rejects(client.bill.downloadToFile(bill, invalid as never), RequestValidationError)
  for (const options of [
    { maxDownloadBytes: 0 },
    { maxOutputBytes: -1 },
    { maxOutputBytes: Infinity },
    { signal: {} },
    { timeout: 0 },
    { maxRetries: 1 },
    {
      get maxOutputBytes() {
        throw new Error('secret')
      },
    },
  ])
    await assert.rejects(download(bill, options as never), RequestValidationError)
  assert.equal(sent.length, 1)
  const call = download(bill)
  assert(call instanceof APIPromise)
  const { data, response } = await call.withResponse()
  assert.equal(await call, data)
  assert.deepEqual(data, contents)
  assert.deepEqual([...response.headers], [['request-id', 'file-1']])
  assert.equal(sent.length, 2)
  const request = sent[1]!
  assert.equal(request.method, 'GET')
  assert.equal(request.target, target)
  assert.equal(request.headers.Accept, 'application/json')
  assert.equal(request.body, undefined)
  verifyRequest(request)
  bill.download_url = origin + '/v3/billdownload/file?token=other'
  await assert.rejects(download(bill), RequestValidationError)
  assert.equal(sent.length, 2)
})

test('下载链接过期按平台签名时间判断，未使用时也不会续期', async () => {
  let now = fixed.now()
  let calls = 0
  const executor = new Executor(
    {
      ...config,
      transport: {
        async send() {
          if (++calls === 1) return reply(metadata, 200, fixed.now() - 100)
          return binary(contents)
        },
      },
    },
    new Merchant(config),
    { ...fixed, now: () => now },
  )
  const { bill: bills } = new Resources(executor)
  const bill = await bills.fundFlowBill(date)
  now += 199
  assert.deepEqual(await bills.download(bill), contents)
  now++
  await assert.rejects(bills.download(bill), RequestValidationError)
  assert.equal(calls, 2)
})

test('下载响应不可重定向或重试，拒绝摘要不符、超限、截断与错误报文', async () => {
  for (const [file, error] of [
    [() => new Response(null, { status: 302, headers: { Location: origin + target } }), HTTPError],
    [() => Object.defineProperty(binary(contents), 'redirected', { value: true }), HTTPError],
    [() => new Response(null, { status: 503 }), HTTPError],
    [() => new Response(null), ResponseValidationError],
    [() => binary(contents.subarray(1)), ResponseValidationError],
    [() => binary(contents, { 'content-length': 'abc' }), ResponseValidationError],
    [
      () => binary(contents, { 'content-length': String(contents.length + 1) }),
      ResponseValidationError,
    ],
    [() => reply({ code: 'NO_AUTH' }), ResponseValidationError],
    [
      () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new Error('secret'))
            },
          }),
        ),
      ConnectionError,
    ],
    [
      () => {
        throw new Error('secret')
      },
      ConnectionError,
    ],
  ] as const) {
    const { client, sent } = clientFor(file)
    const bill = await client.bill.fundFlowBill(date)
    await assert.rejects(client.bill.download(bill), (e) => {
      assert(e instanceof error)
      assert(!JSON.stringify(e).includes('secret'))
      return true
    })
    assert.equal(sent.length, 2)
  }
  const { client } = clientFor(() => binary(contents))
  const bill = await client.bill.tradeBill(date)
  await assert.rejects(
    client.bill.download(bill, { maxDownloadBytes: contents.length - 1 }),
    ResponseValidationError,
  )
  await assert.rejects(
    client.bill.download(bill, { maxOutputBytes: contents.length - 1 }),
    ResponseValidationError,
  )
})

test('GZIP 下载限制传输和解压后字节数，核对原文摘要和 CRC', async () => {
  const gzip = gzipSync(contents)
  const { client } = clientFor(() => binary(gzip))
  assert.equal(await tradeBill(client, date.bill_date), contents.toString())
  const bill = await client.bill.tradeBill({ ...date, tar_type: 'GZIP' })
  await assert.rejects(
    client.bill.download(bill, { maxDownloadBytes: gzip.length - 1 }),
    ResponseValidationError,
  )
  await assert.rejects(
    client.bill.download(bill, { maxOutputBytes: contents.length - 1 }),
    ResponseValidationError,
  )
  const bad = Buffer.from(gzip)
  bad.writeUInt32LE(0, bad.length - 8)
  for (const data of [contents, gzip.subarray(0, -1), bad]) {
    const { client } = clientFor(() => binary(data))
    const bill = await client.bill.tradeBill({ ...date, tar_type: 'GZIP' })
    await assert.rejects(client.bill.download(bill), ResponseValidationError)
  }
})

function stalledFile(bytes: Buffer) {
  let cancelled = 0
  const { client } = clientFor(
    () =>
      new Response(
        new ReadableStream({
          start(stream) {
            stream.enqueue(bytes)
          },
          cancel() {
            cancelled++
          },
        }),
      ),
  )
  return { bills: client.bill, cancelled: () => cancelled }
}

test('GZIP 超限或解压失败立即终止仍等待下一块的读取器，保留原始错误', async () => {
  for (const bytes of [gzipSync(Buffer.alloc(80000)), Buffer.from('bad gzip')]) {
    const { bills, cancelled } = stalledFile(bytes)
    const grant = await bills.tradeBill({ ...date, tar_type: 'GZIP' })
    await assert.rejects(
      bills.download(grant, { maxOutputBytes: 200, timeout: 2000 }),
      ResponseValidationError,
    )
    assert.equal(cancelled(), 1)
  }
})

test('GZIP 写入失败时终止等待中的源流并清理临时目录', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-bill-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const handle = await open(new URL(import.meta.url), 'r')
  const prototype = Object.getPrototypeOf(handle)
  await handle.close()
  t.mock.method(prototype, 'writeFile', async () => {
    throw new Error('模拟磁盘已满')
  })
  const { bills, cancelled } = stalledFile(gzipSync(contents))
  const grant = await bills.tradeBill({ ...date, tar_type: 'GZIP' })
  await assert.rejects(bills.downloadToFile(grant, join(dir, 'bill.csv'), { timeout: 2000 }), {
    name: 'WeChatPayError',
    message: '下载文件写入失败',
  })
  assert.equal(cancelled(), 1)
  assert.deepEqual(await readdir(dir), [])
})

test('文件流可超过普通 JSON 限额，压缩率很高时仍按实际输出限流', async () => {
  const large = Buffer.alloc(2 * 1024 ** 2 + 1, 'A')
  const gzip = gzipSync(large)
  const info = { ...metadata, hash_value: sha1(large) }
  const full = clientFor(() => binary(large), info)
  const bill = await full.client.bill.tradeBill(date)
  assert.deepEqual(await full.client.bill.download(bill), large)
  const compressed = clientFor(() => binary(gzip), info)
  const gzBill = await compressed.client.bill.tradeBill({ ...date, tar_type: 'GZIP' })
  await assert.rejects(
    compressed.client.bill.download(gzBill, { maxOutputBytes: 32 * 1024 }),
    ResponseValidationError,
  )
  assert.deepEqual(await compressed.client.bill.download(gzBill), large)
})

test('下载取消与超时使正文读取终止，未读完的响应会释放', async () => {
  let cancelled = 0
  const { client } = clientFor(
    () =>
      new Response(
        new ReadableStream({
          cancel() {
            cancelled++
          },
        }),
      ),
  )
  for (const params of [date, { ...date, tar_type: 'GZIP' as const }]) {
    const bill = await client.bill.tradeBill(params)
    await assert.rejects(client.bill.download(bill, { timeout: 100 }), TimeoutError)
    const controller = new AbortController()
    const downloading = client.bill.download(bill, { signal: controller.signal })
    await nextTurn()
    controller.abort(new Error('secret'))
    await assert.rejects(downloading, AbortError)
  }
  assert.equal(cancelled, 4)
})

function encryptedPart(sequence: number, plain: Buffer, gzip = true, sm4 = false) {
  const key = randomBytes(sm4 ? 16 : 32)
  const nonce = '1234567890abcdef'
  const cipher = createCipheriv(
    sm4 ? 'sm4-gcm' : 'aes-256-gcm',
    key,
    Buffer.from(nonce),
  ) as CipherGCM
  const bytes = Buffer.concat([
    cipher.update(gzip ? gzipSync(plain) : plain),
    cipher.final(),
    cipher.getAuthTag(),
  ])
  const target = '/v3/bill/downloadurl?token=secret%3D' + sequence
  const info: BillPart = {
    download_url: origin + target,
    bill_sequence: sequence,
    nonce,
    hash_type: 'SHA1',
    hash_value: sha1(plain),
    encrypt_key: publicEncrypt(v.merchantPublicKey, key).toString('base64'),
  }
  return { bytes, target, info }
}
function splitTag(bytes: Buffer) {
  return new ReadableStream<Uint8Array>({
    start(c) {
      c.enqueue(bytes.subarray(0, 4))
      c.enqueue(bytes.subarray(4, -5))
      c.enqueue(bytes.subarray(-5))
      c.close()
    },
  })
}
function subClient(
  parts: ReturnType<typeof encryptedPart>[],
  info: SubMerchantBill = {
    download_bill_count: parts.length,
    download_bill_list: parts.map((p) => p.info),
  },
) {
  const sent: TransportRequest[] = []
  const observed: RequestDetails[] = []
  const client = new PartnerClient({
    ...config,
    onRequest: (r) => {
      observed.push(r)
    },
    transport: {
      async send(r) {
        sent.push(r)
        if (r.target.startsWith('/v3/bill/sub-merchant-fundflowbill?')) return reply(info)
        const p = parts.find((item) => item.target === r.target)!
        if (p.info.bill_sequence === 1) await nextTurn()
        return new Response(splitTag(p.bytes), {
          headers: { 'Request-ID': 'part-' + p.info.bill_sequence },
        })
      },
    },
  })
  return { client, sent, observed }
}

test('子商户资金账单拒绝缺片、重复、无效密钥和非法资源，空清单禁止下载', async () => {
  const a = encryptedPart(1, contents)
  const b = encryptedPart(2, contents)
  for (const info of [
    { download_bill_count: 1 },
    { download_bill_count: 2, download_bill_list: [a.info] },
    ...[
      { bill_sequence: 1 },
      { bill_sequence: 3 },
      { bill_sequence: 0 },
      { download_url: a.info.download_url },
      { nonce: 'bad' },
      { encrypt_key: 'test' },
      { hash_value: 'bad' },
    ].map((bad) => ({
      download_bill_count: 2,
      download_bill_list: [a.info, { ...b.info, ...bad }],
    })),
  ]) {
    const { client, sent } = subClient([a, b], info)
    await assert.rejects(client.bill.subMerchantFundFlowBill(sub), ResponseValidationError)
    assert.equal(sent.length, 1)
  }
  const { client, sent } = subClient([], { download_bill_count: 0 })
  await assert.rejects(
    client.bill.download(await client.bill.subMerchantFundFlowBill(sub)),
    RequestValidationError,
  )
  assert.equal(sent.length, 1)
})

test('乱序分片通过 GCM、GZIP 与摘要校验后按编号合并；上限覆盖总量', async () => {
  const a = encryptedPart(1, contents.subarray(0, 13))
  const b = encryptedPart(2, contents.subarray(13))
  const { client, sent, observed } = subClient([b, a])
  const { subMerchantFundFlowBill, download } = client.bill
  const grant = await subMerchantFundFlowBill({ ...sub, tar_type: 'GZIP' })
  const { data, response } = await download(grant).withResponse()
  assert.deepEqual(data, contents)
  assert.equal(response.headers.get('request-id'), 'part-1')
  assert.equal(sent.length, 3)
  for (const req of sent) verifyRequest(req)
  assert.equal(observed.length, 3)
  assert(!JSON.stringify(observed).includes('secret'))
  await assert.rejects(
    download(grant, { maxDownloadBytes: a.bytes.length + b.bytes.length - 1 }),
    ResponseValidationError,
  )
  await assert.rejects(
    download(grant, { maxOutputBytes: contents.length - 1 }),
    ResponseValidationError,
  )
  grant.download_bill_list![0]!.bill_sequence = 1
  await assert.rejects(download(grant), RequestValidationError)
})

test('密文、标签、分片密钥或摘要错误均不交付数据', async () => {
  const a = encryptedPart(1, contents, false)
  for (const bytes of [
    a.bytes.subarray(0, -1),
    a.bytes.subarray(0, 15),
    Buffer.alloc(a.bytes.length),
    Buffer.from([...a.bytes.subarray(0, -1), a.bytes.at(-1)! ^ 1]),
  ]) {
    const { client } = subClient([{ ...a, bytes }])
    await assert.rejects(
      client.bill.download(await client.bill.subMerchantFundFlowBill(sub)),
      ResponseValidationError,
    )
  }
  for (const bad of [
    { hash_value: sha1(Buffer.alloc(10)) },
    { encrypt_key: randomBytes(256).toString('base64') },
  ]) {
    const { client } = subClient([{ ...a, info: { ...a.info, ...bad } }])
    await assert.rejects(
      client.bill.download(await client.bill.subMerchantFundFlowBill(sub)),
      ResponseValidationError,
    )
  }
})

test('任一加密分片校验失败时终止所有在途请求，不再发起新请求', async () => {
  const parts = Array.from({ length: 5 }, (_, i) => encryptedPart(i + 1, contents))
  const pending: AbortSignal[] = []
  let released = 0
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(r) {
        if (r.target.startsWith('/v3/bill/sub-merchant-fundflowbill?'))
          return reply({
            download_bill_count: parts.length,
            download_bill_list: parts.map((part) => part.info),
          })
        if (r.target === parts[0]!.target) {
          await nextTurn()
          return binary(parts[0]!.bytes.subarray(0, -1))
        }
        pending.push(r.signal)
        return new Response(
          new ReadableStream({
            cancel() {
              released++
            },
          }),
        )
      },
    },
  })
  const grant = await client.bill.subMerchantFundFlowBill({ ...sub, tar_type: 'GZIP' })
  await assert.rejects(client.bill.download(grant, { timeout: 1000 }), ResponseValidationError)
  assert.equal(pending.length, 3)
  assert(pending.every((signal) => signal.aborted))
  assert.equal(released, pending.length)
})

test('SM4_GCM 按运行环境支持情况解密，算法不可用时零发送', async () => {
  const params = { ...sub, algorithm: 'SM4_GCM' } as const
  if (!getCipherInfo('sm4-gcm')) {
    const { client, sent } = subClient([])
    await assert.rejects(client.bill.subMerchantFundFlowBill(params), ConfigurationError)
    assert.equal(sent.length, 0)
    return
  }
  const { client } = subClient([encryptedPart(1, contents, false, true)])
  const grant = await client.bill.subMerchantFundFlowBill(params)
  assert.deepEqual(await client.bill.download(grant), contents)
})

test('文件下载先完整校验，再按序创建。校验失败清理临时文件，不覆盖已有文件', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-bill-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, 'bill.csv')
  const a = encryptedPart(1, contents.subarray(0, 13))
  const b = encryptedPart(2, contents.subarray(13))
  const { client } = subClient([b, a])
  const run = () => subMerchantFundFlowBill(client, sub.sub_mchid, date.bill_date, path)
  const tag = b.bytes.at(-1)!
  b.bytes[b.bytes.length - 1] = tag ^ 1
  await assert.rejects(run(), ResponseValidationError)
  assert.deepEqual(await readdir(dir), [])
  b.bytes[b.bytes.length - 1] = tag
  assert.equal(await run(), contents.length)
  assert.deepEqual(await readFile(path), contents)
  await writeFile(path, 'keep')
  await assert.rejects(run(), WeChatPayError)
  assert.equal(await readFile(path, 'utf8'), 'keep')
  assert.deepEqual(await readdir(dir), ['bill.csv'])
})

test('平台汇总资金账单只接受 ALL，乱序密文逐片解密并校验，单片损坏时不发布文件', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ecommerce-bills-'))
  try {
    const path = join(dir, 'fund-flow.csv')
    const a = encryptedPart(1, contents.subarray(0, 11))
    const b = encryptedPart(2, contents.subarray(11))
    const parts = [b, a]
    let fault = false
    let empty = false
    const sent: TransportRequest[] = []
    const client = new PartnerClient({
      ...config,
      partnerType: 'platform',
      transport: {
        async send(r) {
          sent.push(r)
          verifyRequest(r)
          if (r.target.startsWith('/v3/ecommerce/bill/fundflowbill?')) {
            assert.equal(
              r.target,
              '/v3/ecommerce/bill/fundflowbill?bill_date=2026-12-24&account_type=ALL&tar_type=GZIP&algorithm=AEAD_AES_256_GCM',
            )
            return reply(
              empty
                ? { download_bill_count: 0 }
                : { download_bill_count: 2, download_bill_list: parts.map((p) => p.info) },
            )
          }
          const part = parts.find((p) => p.target === r.target)!
          const data = Buffer.from(part.bytes)
          if (fault && part === b) data[0] = data[0]! ^ 1
          return new Response(splitTag(data))
        },
      },
    })
    const save = () => saveAllSubMerchantFunds(client, date.bill_date, path)
    empty = true
    assert.equal(await save(), 0)
    assert.equal(sent.length, 1)
    empty = false
    fault = true
    await assert.rejects(save(), ResponseValidationError)
    assert.deepEqual(await readdir(dir), [])
    fault = false
    assert.equal(await save(), contents.length)
    assert.deepEqual(await readFile(path), contents)
    assert.deepEqual(await readdir(dir), ['fund-flow.csv'])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
