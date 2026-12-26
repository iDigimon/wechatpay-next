import assert from 'node:assert/strict'
import { createHash, getHashes } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { Resources } from '../../src/generated/api.js'
import {
  APIPromise,
  ConfigurationError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  WeChatPayError,
  type RequestDetails,
} from '../../src/index.js'
import { config, fixed, reply, verifyRequest } from '../helpers.js'

const batch = { out_batch_no: 'B202612260001' }
const detail = { ...batch, out_detail_no: 'D202612260001', accept_type: 'BATCH_TRANSFER' } as const
const signature_no = '1050000010509999485212026122600058820001'
const contents = Buffer.from('%PDF-1.7\nlegacy batch receipt\n%%EOF\n')
const origin = 'https://api.mch.weixin.qq.com'
const target = '/v3/billdownload/file?token=old%2B%2F%3D&a=3&a=1'
const other = '/v3/transferdownload/signfile?token=old+signature%2F'
const ready = {
  signature_status: 'FINISHED',
  signature_no,
  hash_type: 'SHA256',
  hash_value: createHash('sha256').update(contents).digest('hex').toUpperCase(),
  download_url: origin + target,
}
const binary = (content = contents) =>
  new Response(Uint8Array.from(content), {
    headers: { 'Request-ID': 'batch-1', 'Set-Cookie': 'secret' },
  })

test('存量批次和明细回单接受官方受理样例，只有完成状态可下载', async () => {
  const sent: string[] = []
  const logs: RequestDetails[] = []
  let metadata: unknown
  const pay = new WeChatPay({
    ...config,
    onRequest: (event) => logs.push(event),
    transport: {
      async send(req) {
        verifyRequest(req)
        sent.push(req.target)
        if (req.target !== target && req.target !== other) return reply(metadata)
        assert.equal(req.method, 'GET')
        assert.equal(req.body, undefined)
        return binary()
      },
    },
  })
  const { apply, get, download } = pay.transfer.billReceipt
  const { apply: applyDetail, get: getDetail } = pay.transferDetail.electronicReceipts
  metadata = { ...batch, signature_no }
  await assert.rejects(download(await apply(batch)), RequestValidationError)
  metadata = { ...batch, ...ready, signature_status: 'ACCEPTED' }
  await assert.rejects(download(await get(batch)), RequestValidationError)
  metadata = { ...detail, signature_no, signature_status: 'ACCEPTED' }
  await assert.rejects(download(await applyDetail(detail)), RequestValidationError)
  metadata = { ...detail, ...ready, signature_status: 'ACCEPTED' }
  await assert.rejects(download(await getDetail(detail)), RequestValidationError)
  assert.equal(sent.length, 4)

  metadata = { ...batch, ...ready }
  const receipt = await get(batch)
  for (const invalid of [receipt.download_url, metadata, { ...receipt }])
    await assert.rejects(download(invalid as never), RequestValidationError)
  await assert.rejects(pay.bill.download(receipt as never), RequestValidationError)
  await assert.rejects(
    pay.fundApp.mchTransfer.elecSign.download(receipt as never),
    RequestValidationError,
  )
  await assert.rejects(
    new WeChatPay(config).transfer.billReceipt.download(receipt),
    RequestValidationError,
  )
  assert.equal(sent.length, 5)
  const promise = download(receipt)
  assert(promise instanceof APIPromise)
  const { data, response } = await promise.withResponse()
  assert.equal(await promise, data)
  assert.deepEqual(data, contents)
  assert.deepEqual([...response.headers], [['request-id', 'batch-1']])
  assert.equal(sent.at(-1), target)
  assert.equal(logs.at(-1)!.operation, 'v3.transferBatches.receipts.download')
  assert(!JSON.stringify(logs).includes('old%2B'))
  receipt.hash_value = 'f'.repeat(64)
  await assert.rejects(download(receipt), RequestValidationError)
  assert.equal(sent.length, 6)

  metadata = {
    ...detail,
    ...ready,
    download_url: origin + other,
    hash_type: 'SHA1',
    hash_value: createHash('sha1').update(contents).digest('hex'),
  }
  assert.deepEqual(await download(await getDetail(detail)), contents)
  assert.equal(sent.at(-1), other)
})

test('批次、企业付款到零钱和银行卡申请直接返回完成状态时可下载，受理类型不可替换', async () => {
  let metadata: unknown = { ...batch, ...ready }
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        return req.target === target ? binary() : reply(metadata)
      },
    },
  })
  const { apply, download } = client.transfer.billReceipt
  const { apply: applyDetail } = client.transferDetail.electronicReceipts
  assert.deepEqual(await download(await apply(batch)), contents)
  for (const accept_type of ['TRANSFER_TO_POCKET', 'TRANSFER_TO_BANK'] as const) {
    const source = { accept_type, out_detail_no: 'D202612260002' }
    metadata = { ...source, ...ready }
    const receipt = await applyDetail(source)
    assert.deepEqual(await download(receipt), contents)
    receipt.accept_type = 'BATCH_TRANSFER'
    await assert.rejects(download(receipt), RequestValidationError)
  }
})

test('旧转账回单仅认可官方两条路径及匹配算法的完整摘要，拒绝新版专用地址', async () => {
  let metadata: unknown
  const { get } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(metadata)
      },
    },
  }).transfer.billReceipt
  for (const invalid of [
    { signature_status: undefined },
    { signature_status: 'ACCEPTED', hash_value: undefined },
    { hash_type: undefined },
    { hash_type: 'MD5' },
    { hash_type: 'SHA1' },
    { hash_value: 'Z'.repeat(64) },
    { hash_value: undefined },
    { download_url: undefined },
    ...[
      'http://api.mch.weixin.qq.com' + target,
      'https://example.test' + target,
      origin + '/v3/transferbilldownload/file?token=t',
      origin + '/v3/transferdownload/elecvoucherfile?token=t',
      origin + '/v3/bill/downloadurl?token=t',
      origin + '/v3/billdownload/file',
      origin + target + '&token=other',
      origin + other + '#fragment',
    ].map((download_url) => ({ download_url })),
  ]) {
    metadata = { ...batch, ...ready, ...invalid }
    await assert.rejects(get(batch), ResponseValidationError, JSON.stringify(invalid))
  }
})

test('旧转账回单自验签时间起 600 秒失效，重新查询后可再下载，禁用 SM3 时不发下载请求', async () => {
  let now = fixed.now()
  let calls = 0
  const supported = getHashes().includes('sm3')
  const sm3 = supported ? createHash('sm3').update(contents).digest('hex') : 'a'.repeat(64)
  let metadata = { ...detail, ...ready }
  const resources = new Resources(
    new Executor(
      {
        ...config,
        transport: {
          async send(req) {
            calls++
            return req.target === target ? binary() : reply(metadata, 200, now - 10)
          },
        },
      },
      new Merchant(config),
      { ...fixed, now: () => now },
    ),
  )
  const { get: getDetail } = resources.transferDetail.electronicReceipts
  const { download } = resources.transfer.billReceipt
  const receipt = await getDetail(detail)
  now += 589
  assert.deepEqual(await download(receipt), contents)
  now++
  await assert.rejects(download(receipt), RequestValidationError)
  assert.deepEqual(await download(await getDetail(detail)), contents)
  assert.equal(calls, 4)
  metadata = { ...metadata, hash_type: 'SM3', hash_value: sm3 }
  const updated = await getDetail(detail)
  if (supported) assert.deepEqual(await download(updated), contents)
  else await assert.rejects(download(updated), ConfigurationError)
  assert.equal(calls, supported ? 6 : 5)
})

test('存量回单核验原始字节后才发布文件，失败不留文件，不跟随跳转或覆盖目标', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-batch-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'legacy.pdf')
  let response = () => binary()
  let calls = 0
  const client = new WeChatPay({
    ...config,
    maxRetries: 2,
    transport: {
      async send(req) {
        calls++
        return req.target === target ? response() : reply({ ...detail, ...ready })
      },
    },
  })
  const { get: getDetail } = client.transferDetail.electronicReceipts
  const { downloadToFile } = client.transfer.billReceipt
  const receipt = await getDetail(detail)
  await assert.rejects(
    downloadToFile(receipt, file, { maxOutputBytes: 1 }),
    ResponseValidationError,
  )
  response = () =>
    new Response(null, { status: 302, headers: { location: 'https://example.test' } })
  await assert.rejects(downloadToFile(receipt, file), HTTPError)
  response = () => binary(contents.subarray(1))
  await assert.rejects(downloadToFile(receipt, file), ResponseValidationError)
  assert.deepEqual(await readdir(dir), [])
  response = () => binary()
  assert.equal(await downloadToFile(receipt, file), contents.length)
  await assert.rejects(downloadToFile(receipt, file), WeChatPayError)
  assert.equal(calls, 6)
  assert.deepEqual(await readdir(dir), ['legacy.pdf'])
  assert.deepEqual(await readFile(file), contents)
})
