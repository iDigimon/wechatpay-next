import assert from 'node:assert/strict'
import { createHash, getHashes } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { saveTransferReceipt } from '../../examples/transfer-receipts.js'
import {
  APIPromise,
  ConfigurationError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  WeChatPayError,
  type RequestDetails,
  type Transfer,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { Resources } from '../../src/generated/api.js'
import { config, fixed, reply, routes, v, verifyRequest } from '../helpers.js'

const out_bill_no = 'B202612251'
const transfer_bill_no = '1330000071100999991182026122500019480001'
const metadata = routes.find(
  (r) => r.id === 'v3.transfers.receipts.getByOutBillNo' && r.variant === 'default',
)!.success!
const create_time = '2026-12-25T19:40:01.120+08:00'
const update_time = '2026-12-25T19:42:12.220+08:00'
const transfer: Transfer = {
  out_bill_no,
  transfer_bill_no,
  create_time,
  update_time,
  state: 'SUCCESS',
  user_name: '合成测试姓名',
  mch_id: v.mchId,
  appid: v.appId,
  transfer_amount: 125,
  transfer_remark: '返现',
}
const origin = 'https://api.mch.weixin.qq.com'
const target = '/v3/transferbilldownload/file?token=receipt%2Fpart%3D&k=1&k=2'
const contents = Buffer.from('%PDF-1.7\nsynthetic transfer receipt\n%%EOF\n')
const binary = (content = contents) =>
  new Response(Uint8Array.from(content), {
    headers: { 'Request-Id': 'receipt-1', 'Set-Cookie': 'secret' },
  })

test('电子回单两种标识互斥，拒绝越权或无效的申请和查询', async () => {
  let calls = 0
  const { apply, get } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(metadata)
      },
    },
  }).fundApp.mchTransfer.elecSign
  for (const input of [
    {},
    { out_bill_no, transfer_bill_no },
    { out_bill_no: '' },
    { out_bill_no: 'a'.repeat(33) },
    { out_bill_no: 'bad-id' },
    { transfer_bill_no: '' },
    { transfer_bill_no: 'a'.repeat(65) },
    { transfer_bill_no: 123 },
    { out_bill_no, sub_mchid: '1900000133' },
    { out_bill_no, appid: v.appId },
  ]) {
    await assert.rejects(apply(input as never), RequestValidationError)
    await assert.rejects(get(input as never), RequestValidationError)
  }
  assert.equal(calls, 0)
})

test('只有查询已完成且元数据完整时才接受电子回单下载，未就绪与申请响应都无法下载', async () => {
  let data: unknown = { state: 'FINISHED', create_time }
  let calls = 0
  const { apply, get, download } = new WeChatPay({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(data)
      },
    },
  }).fundApp.mchTransfer.elecSign
  const application = await apply({ out_bill_no })
  await assert.rejects(download(application as never), RequestValidationError)
  for (const state of ['GENERATING', 'FAILED', 'FUTURE']) {
    data = { state, create_time, update_time }
    const receipt = await get({ out_bill_no })
    assert.equal(receipt.state, state)
    await assert.rejects(download(receipt), RequestValidationError)
  }
  assert.equal(calls, 4)
  for (const invalid of [
    { state: 'GENERATING' },
    { state: 'FAILED' },
    { state: '' },
    { create_time: 'not a date' },
    { update_time: undefined },
    { download_url: undefined },
    { hash_type: undefined },
    { hash_value: undefined },
    { hash_type: 'MD5' },
    { hash_type: 'SHA1' },
    { hash_value: '0'.repeat(63) },
    { hash_value: 'x'.repeat(64) },
    { sub_mchid: '1900000111' },
    { mch_id: '1900000999' },
    { out_bill_no: 'ANOTHER' },
    ...[
      'http://api.mch.weixin.qq.com' + target,
      'https://example.test' + target,
      origin + '/v3/billdownload/file?token=other',
      origin + '/v3/transferdownload/signfile',
      origin + '/v3/transferdownload/elecvoucherfile?source=elecsign',
      origin + '/v3/transferdownload/elecvoucherfile/?source=elecsign&token=receipt',
      origin + '/v3/transferdownload/elecvoucherfile?source=elecsign&token=a&token=b',
      origin + target + '&token=second',
      origin + target + '#fragment',
      origin + target + '%yz',
    ].map((download_url) => ({ download_url })),
  ]) {
    data = { ...metadata, ...invalid }
    await assert.rejects(get({ out_bill_no }), ResponseValidationError, JSON.stringify(invalid))
  }
})

test('下载回单保留签名串，隔离账单与回单凭证，日志和响应不泄漏 token', async () => {
  const sent: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const pay = new WeChatPay({
    ...config,
    onRequest(event) {
      logs.push(event)
    },
    transport: {
      async send(req) {
        sent.push(req)
        if (req.target.startsWith('/v3/fund-app/')) return reply(metadata)
        if (req.target.startsWith('/v3/bill/'))
          return reply(routes.find((r) => r.id === 'v3.bills.trade')!.success)
        verifyRequest(req)
        return binary()
      },
    },
  })
  const { get, download } = pay.fundApp.mchTransfer.elecSign
  const bill = await pay.bill.tradeBill({ bill_date: '2026-12-24' })
  const receipt = await get({ transfer_bill_no })
  await assert.rejects(download(bill as never), RequestValidationError)
  await assert.rejects(pay.bill.download(receipt as never), RequestValidationError)
  await assert.rejects(
    new WeChatPay(config).fundApp.mchTransfer.elecSign.download(receipt),
    RequestValidationError,
  )
  for (const invalid of [receipt.download_url, metadata, { ...receipt }, null]) {
    await assert.rejects(download(invalid as never), RequestValidationError)
  }
  assert.equal(sent.length, 2)
  const call = download(receipt)
  assert(call instanceof APIPromise)
  const { data, response } = await call.withResponse()
  assert.equal(await call, data)
  assert.deepEqual(data, contents)
  assert.deepEqual([...response.headers], [['request-id', 'receipt-1']])
  assert.equal(sent[2]!.target, target)
  assert.equal(sent[2]!.method, 'GET')
  assert.equal(sent[2]!.body, undefined)
  assert.equal(logs[2]!.operation, 'v3.transfers.receipts.download')
  assert(!JSON.stringify(logs).includes('receipt%2F'))
  receipt.hash_value = '0'.repeat(64)
  await assert.rejects(download(receipt), RequestValidationError)
  assert.equal(sent.length, 3)
})

test('业务示例中的电子回单地址保留 source 和 token 原文参与签名，禁止用其他客户端或裸链接下载', async () => {
  const path = '/v3/transferdownload/elecvoucherfile?source=elecsign&token=sample%2B%2F%3D'
  const download_url = origin + path
  const hash_value = createHash('sha256').update(contents).digest('hex')
  let calls = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (++calls === 1)
          return reply({ ...metadata, hash_type: 'SHA256', hash_value, download_url })
        assert.equal(req.target, path)
        assert.equal(req.method, 'GET')
        return binary(calls === 2 ? contents : contents.subarray(1))
      },
    },
  })
  const { get, download } = client.fundApp.mchTransfer.elecSign
  const receipt = await get({ out_bill_no })
  await assert.rejects(download(download_url as never), RequestValidationError)
  await assert.rejects(
    new WeChatPay(config).fundApp.mchTransfer.elecSign.download(receipt),
    RequestValidationError,
  )
  await assert.rejects(client.bill.download(receipt as never), RequestValidationError)
  assert.equal(calls, 1)
  assert.deepEqual(await download(receipt), contents)
  await assert.rejects(download(receipt), ResponseValidationError)
  assert.equal(calls, 3)
})

test('电子回单按原文核验 SHA256、SM3 和下载文档中的 SHA1，不能切换算法', async () => {
  for (const hash_type of ['SHA256', 'SM3', 'SHA1'] as const) {
    const supported = getHashes().includes(hash_type.toLowerCase())
    const hash_value = supported
      ? createHash(hash_type).update(contents).digest('hex')
      : '0'.repeat(64)
    const path = hash_type === 'SHA1' ? '/v3/transferdownload/signfile?token=sample' : target
    let calls = 0,
      corrupt = false
    const { get, download } = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          if (++calls === 1)
            return reply({ ...metadata, hash_type, hash_value, download_url: origin + path })
          assert.equal(req.target, path)
          return binary(corrupt ? contents.subarray(1) : contents)
        },
      },
    }).fundApp.mchTransfer.elecSign
    const receipt = await get({ out_bill_no })
    if (!supported) {
      await assert.rejects(download(receipt), ConfigurationError)
      assert.equal(calls, 1)
      continue
    }
    assert.deepEqual(await download(receipt), contents)
    corrupt = true
    await assert.rejects(download(receipt), ResponseValidationError)
  }
})

test('回单链接按签名时间起算 600 秒，过期只重新查询并取得新链接', async () => {
  let now = fixed.now()
  const sent: string[] = []
  const executor = new Executor(
    {
      ...config,
      transport: {
        async send(req) {
          sent.push(req.target)
          if (req.target.startsWith('/v3/fund-app/')) return reply(metadata, 200, now - 10)
          return binary()
        },
      },
    },
    new Merchant(config),
    { ...fixed, now: () => now },
  )
  const { get, download } = new Resources(executor).fundApp.mchTransfer.elecSign
  const old = await get({ out_bill_no })
  now += 589
  assert.deepEqual(await download(old), contents)
  now++
  await assert.rejects(download(old), RequestValidationError)
  assert.deepEqual(await download(await get({ out_bill_no })), contents)
  assert.equal(sent.length, 4)
  assert.equal(sent[0], sent[2])
})

test('回单流式下载仅在摘要核对后发布文件，不覆盖、不跟随跳转、不重放', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-receipt-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'test.pdf')
  let calls = 0
  let response = () => binary()
  const { get, downloadToFile } = new WeChatPay({
    ...config,
    maxRetries: 3,
    transport: {
      async send() {
        if (++calls === 1) return reply(metadata)
        return response()
      },
    },
  }).fundApp.mchTransfer.elecSign
  const receipt = await get({ out_bill_no })
  await assert.rejects(
    downloadToFile(receipt, file, { maxOutputBytes: 2 }),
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
  assert.deepEqual(await readdir(dir), ['test.pdf'])
  assert.deepEqual(await readFile(file), contents)
})

test('转账回单示例校验原单，处理中按建议间隔查询，写请求超时仅按原微信转账单号补查', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-receipt-example-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'test.pdf')
  const calls: string[] = []
  let state = 'GENERATING'
  const pay = new WeChatPay({
    ...config,
    maxRetries: 2,
    timeout: 1000,
    transport: {
      async send(req) {
        calls.push(req.method)
        if (req.method === 'POST') {
          assert.deepEqual(JSON.parse(req.body!.toString()), { transfer_bill_no })
          if (state === 'TIMEOUT') return new Promise<Response>(() => {})
          return reply({ state, create_time })
        }
        if (req.target === target) return binary()
        assert.equal(
          req.target,
          '/v3/fund-app/mch-transfer/elecsign/transfer-bill-no/' + transfer_bill_no,
        )
        return reply(state === 'TIMEOUT' ? metadata : { state, create_time, update_time })
      },
    },
  })
  for (const patch of [{ state: 'WAIT_USER_CONFIRM' }, { user_name: '' }])
    await assert.rejects(
      saveTransferReceipt(pay, { ...transfer, ...patch }, true, file),
      /转账成功/,
    )
  assert.deepEqual(calls, [])
  assert.deepEqual(await saveTransferReceipt(pay, transfer, true, file), {
    state: 'GENERATING',
    retryAfterSeconds: 120,
  })
  state = 'FAILED'
  assert.deepEqual(await saveTransferReceipt(pay, transfer, false, file), { state: 'FAILED' })
  assert.deepEqual(calls.splice(0), ['POST', 'GET'])
  state = 'TIMEOUT'
  assert.deepEqual(await saveTransferReceipt(pay, transfer, true, file), {
    state: 'FINISHED',
    bytes: contents.length,
  })
  assert.deepEqual(calls, ['POST', 'GET', 'GET'])
  assert.deepEqual(await readFile(file), contents)
})
