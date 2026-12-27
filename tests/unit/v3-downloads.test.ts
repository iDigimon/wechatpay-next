import assert from 'node:assert/strict'
import { createHash, getHashes, sign } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { gzipSync } from 'node:zlib'
import {
  APIPromise,
  ConfigurationError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  WeChatPay,
  type Transport,
} from '../../src/index.js'
import { Client, PartnerClient, V3Credentials } from '../../src/v3/index.js'
import { BillAPI, PartnerBillAPI } from '../../src/generated/v3-api-pay.js'
import { PartnerBillAPI as PlatformBillAPI } from '../../src/generated/v3-api-pay-ecommerce.js'
import { StockAPI, PartnerStockAPI } from '../../src/generated/v3-api-marketing-favor.js'
import { ReceiptAPI } from '../../src/generated/v3-api-transfer.js'
import { ReceiptAPI as BatchReceiptAPI } from '../../src/generated/v3-api-transfer-batch.js'
import { PartnerFileAPI } from '../../src/generated/v3-api-invoice.js'
import invoice from '../fixtures/invoice-download.json' with { type: 'json' }
import { config, reply, routes, v, verifyRequest } from '../helpers.js'

const credentials = new V3Credentials(config)
const day = { bill_date: '2026-12-24' }
const stock = { stock_id: '90088' }
const contents = Buffer.from('合成下载样例\n')

function signedHeaders(body: Uint8Array) {
  const now = String(Math.floor(Date.now() / 1000))
  const message = Buffer.concat([Buffer.from(now + '\n' + v.nonce + '\n'), body, Buffer.from('\n')])
  return {
    'Wechatpay-Serial': v.platformId,
    'Wechatpay-Timestamp': now,
    'Wechatpay-Nonce': v.nonce,
    'Wechatpay-Signature': sign('sha256', message, v.platformPrivateKey).toString('base64'),
  }
}

// 复用出站契约的授权响应，只替换合成文件的摘要。两个客户端共享凭据和模拟传输。
function fileTransport(id: string): Transport {
  const sample = routes.find((r) => r.id === id && r.variant === 'default')!.success!
  const hash_value = createHash(String(sample.hash_type)).update(contents).digest('hex')
  const url = String(sample.download_url ?? sample.url)
  const file = url.slice('https://api.mch.weixin.qq.com'.length)
  return {
    async send(request) {
      verifyRequest(request)
      if (request.target === file) return new Response(Uint8Array.from(contents))
      return reply({ ...sample, hash_value })
    },
  }
}

interface Downloads<T> {
  download(grant: T): APIPromise<Buffer>
  downloadToFile(grant: T, path: string): APIPromise<number>
}

async function checkDownloads<T>(
  t: TestContext,
  grant: T,
  owner: Downloads<T>,
  other: Downloads<T>,
) {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-v3-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'download')
  const { download, downloadToFile } = owner
  await assert.rejects(download(structuredClone(grant)), RequestValidationError)
  await assert.rejects(downloadToFile(structuredClone(grant), file), RequestValidationError)
  await assert.rejects(other.download(grant), RequestValidationError)
  await assert.rejects(other.downloadToFile(grant, file), RequestValidationError)
  assert.deepEqual(await readdir(dir), [])
  const call = download(grant)
  assert(call instanceof APIPromise)
  assert.equal(await call, (await call.withResponse()).data)
  assert.deepEqual(await call, contents)
  const write = downloadToFile(grant, file)
  assert(write instanceof APIPromise)
  assert.equal((await write.withResponse()).data, contents.length)
  assert.deepEqual(await readFile(file), contents)
}

test('普通商户账单在同一客户端的多个 API 间共享授权', async (t) => {
  const options = { credentials, transport: fileTransport('v3.bills.trade') }
  const client = new Client(options)
  const grant = await new BillAPI(client).applyTrade(day)
  await checkDownloads(t, grant, new BillAPI(client), new BillAPI(new Client(options)))
})

test('兼容入口和业务 API 双向复用同一客户端的原始授权', async () => {
  const client = new WeChatPay({ ...config, transport: fileTransport('v3.bills.trade') })
  const api = new BillAPI(client)
  assert.deepEqual(await api.download(await client.bill.tradeBill(day)), contents)
  assert.deepEqual(await client.bill.download(await api.applyTrade(day)), contents)
})

for (const [id, API, OtherProduct] of [
  ['v3.partner.bills.trade', PartnerBillAPI, PlatformBillAPI],
  ['v3.partner.ecommerce.bills.trade', PlatformBillAPI, PartnerBillAPI],
] as const) {
  test(id + ' 账单拒绝跨产品或跨客户端使用授权', async (t) => {
    const options = { credentials, transport: fileTransport(id) }
    const client = new PartnerClient(options)
    const grant = await new API(client).applyTrade(day)
    await assert.rejects(new OtherProduct(client).download(grant), RequestValidationError)
    await checkDownloads(t, grant, new API(client), new API(new PartnerClient(options)))
  })
}

test('普通商户代金券明细授权只在本客户端有效', async (t) => {
  const options = { credentials, transport: fileTransport('v3.marketing.favor.flows.use') }
  const api = new StockAPI(new Client(options))
  await checkDownloads(t, await api.applyUseFlow(stock), api, new StockAPI(new Client(options)))
})

test('合作伙伴代金券明细授权只在本客户端有效', async (t) => {
  const options = { credentials, transport: fileTransport('v3.partner.marketing.favor.flows.use') }
  const api = new PartnerStockAPI(new PartnerClient(options))
  await checkDownloads(
    t,
    await api.applyUseFlow(stock),
    api,
    new PartnerStockAPI(new PartnerClient(options)),
  )
})

test('商家转账电子回单授权只在本客户端有效', async (t) => {
  const options = { credentials, transport: fileTransport('v3.transfers.receipts.getByOutBillNo') }
  const api = new ReceiptAPI(new Client(options))
  const grant = await api.query({ out_bill_no: 'B202612251' })
  await checkDownloads(t, grant, api, new ReceiptAPI(new Client(options)))
})

test('存量批次电子回单授权只在本客户端有效', async (t) => {
  const options = { credentials, transport: fileTransport('v3.transferBatches.receipts.get') }
  const api = new BatchReceiptAPI(new Client(options))
  const grant = await api.query({ out_batch_no: 'TESTBATCH20261226' })
  await checkDownloads(t, grant, api, new BatchReceiptAPI(new Client(options)))
})

test('发票文件下载只用原始授权，独立域名不携带商户签名', async () => {
  const data = Buffer.from(invoice.success.base64, 'base64')
  let sent = 0
  const transport: Transport = {
    async send(request) {
      sent++
      if (sent === 1) {
        verifyRequest(request)
        return reply(invoice.files)
      }
      assert.equal(request.origin, 'https://pay.wechatpay.cn')
      assert.equal(request.target, invoice.target)
      assert.deepEqual(Object.keys(request.headers).sort(), ['Accept', 'User-Agent'])
      return new Response(Uint8Array.from(data), { headers: invoice.success.headers })
    },
  }
  const client = new PartnerClient({ credentials, transport })
  const files = await new PartnerFileAPI(client).query(invoice.query)
  const other = new PartnerFileAPI(new PartnerClient({ credentials, transport }))
  const { download } = new PartnerFileAPI(client)
  await assert.rejects(other.download(files, invoice.download), RequestValidationError)
  await assert.rejects(download(structuredClone(files), invoice.download), RequestValidationError)
  assert.equal(sent, 1)
  const call = download(files, invoice.download)
  assert(!(call instanceof APIPromise))
  if (getHashes().includes('sm3')) {
    assert.deepEqual(await call, data)
    assert.equal(sent, 2)
  } else {
    await assert.rejects(call, ConfigurationError)
    assert.equal(sent, 1)
  }
})

test('账单下载按分块传输的原文验签，核对最终 URL 和完整文件，失败不发布文件', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wechatpay-signed-bill-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, 'bill.csv')
  const compressed = gzipSync(contents)
  const url = 'https://api.mch.weixin.qq.com/v3/billdownload/file?token=secret%2Fdemo'
  const metadata = {
    hash_type: 'SHA1',
    hash_value: createHash('sha1').update(contents).digest('hex'),
    download_url: url,
  }
  let headers: Record<string, string> = {}
  let finalURL = url
  const api = new BillAPI(
    new Client({
      credentials,
      transport: {
        async send(request) {
          verifyRequest(request)
          if (!request.target.startsWith('/v3/billdownload/')) return reply(metadata)
          const stream = new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(compressed.subarray(0, 8))
              controller.enqueue(compressed.subarray(8))
              controller.close()
            },
          })
          return Object.defineProperty(new Response(stream, { headers }), 'url', {
            value: finalURL,
          })
        },
      },
    }),
  )
  const bill = await api.applyTrade({ ...day, tar_type: 'GZIP' })
  for (headers of [
    { 'Content-Encoding': 'gzip' },
    { 'Content-Range': 'bytes 0-9/20' },
    { 'Content-Length': '0'.repeat(20) + compressed.length },
  ]) {
    await assert.rejects(api.download(bill), ResponseValidationError)
  }
  headers = signedHeaders(compressed)
  finalURL = url.replace('%2F', '/')
  await assert.rejects(api.download(bill), ResponseValidationError)
  finalURL = url
  for (headers of [
    { 'Wechatpay-Serial': v.platformId },
    { 'Wechatpay-Extra': 'unknown' },
    signedHeaders(contents),
  ]) {
    await assert.rejects(api.downloadToFile(bill, path), SignatureError)
    assert.deepEqual(await readdir(dir), [])
  }
  headers = { ...signedHeaders(compressed), 'Content-Encoding': 'identity' }
  assert.deepEqual(await api.download(bill), contents)
  assert.equal(await api.downloadToFile(bill, path), contents.length)
  assert.deepEqual(await readFile(path), contents)
})

test(
  '发票文件保持独立下载域名，拒绝不同的最终地址、范围响应或不完整签名',
  { skip: !getHashes().includes('sm3') },
  async () => {
    const bytes = Buffer.from(invoice.success.base64, 'base64')
    const url = 'https://pay.wechatpay.cn' + invoice.target
    let finalURL = url
    let headers: Record<string, string> = {}
    const api = new PartnerFileAPI(
      new PartnerClient({
        credentials,
        transport: {
          async send(request) {
            if (!request.origin) return reply(invoice.files)
            const response = new Response(Uint8Array.from(bytes), {
              headers: { ...invoice.success.headers, ...headers },
            })
            return Object.defineProperty(response, 'url', { value: finalURL })
          },
        },
      }),
    )
    const files = await api.query(invoice.query)
    const download = () => api.download(files, invoice.download)
    finalURL = url + '&another=1'
    await assert.rejects(download(), ResponseValidationError)
    finalURL = url
    headers = { 'Content-Range': 'bytes 0-9/20' }
    await assert.rejects(download(), ResponseValidationError)
    headers = { 'Wechatpay-Nonce': 'partial' }
    await assert.rejects(download(), SignatureError)
    headers = signedHeaders(contents)
    await assert.rejects(download(), SignatureError)
    headers = signedHeaders(bytes)
    assert.deepEqual(await download(), bytes)
  },
)
