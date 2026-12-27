import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  WeChatPay,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  HTTPError,
  type FavorFlow,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { Resources } from '../../src/generated/api.js'
import { config, fixed, reply, verifyRequest } from '../helpers.js'
import { saveFavorFlow } from '../../examples/marketing.js'

const stock = { stock_id: '80901' }
const content = Buffer.from('核销时间,金额\n2026-01-01,123\n')
const target = '/v3/billdownload/file?token=A%2Fb%3D&x=3&x=%25'
const info: FavorFlow = {
  url: 'https://api.mch.weixin.qq.com' + target,
  hash_type: 'sha1',
  hash_value: createHash('sha1').update(content).digest('hex').toUpperCase(),
}
const binary = (data = content) => new Response(Uint8Array.from(data))

test('明细 200 可无签名，原查询串参与签名且按明文校验摘要，其他营销资源仍须验签', async () => {
  const sent: string[] = []
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        sent.push(req.target)
        return req.target === target ? binary() : Response.json(info)
      },
    },
  })
  const { stocks: flows } = client.marketing.favor
  const flow = await flows.useFlow(stock)
  assert.deepEqual(flow, info)
  assert.deepEqual(await flows.download(flow), content)
  assert.deepEqual(sent, ['/v3/marketing/favor/stocks/80901/use-flow', target])
  await assert.rejects(
    client.marketing.partnerships.list({
      authorized_data: { ...stock, business_type: 'FAVOR_STOCK' },
    }),
    SignatureError,
  )
})
test('有任何平台签名头必须完整验签，明细申请非 200 和非法下载地址不能获得下载凭证', async () => {
  let response: Response
  const { refundFlow } = new PartnerClient({
    ...config,
    partnerType: 'bank',
    transport: {
      async send() {
        return response
      },
    },
  }).marketing.favor.stocks
  for (const header of ['Serial', 'Nonce', 'Timestamp', 'Signature', 'Signature-Type', 'Other']) {
    response = Response.json(info, { headers: { ['Wechatpay-' + header]: 'x' } })
    await assert.rejects(refundFlow(stock), SignatureError)
  }
  response = reply(info)
  response.headers.set('Wechatpay-Signature', 'x')
  await assert.rejects(refundFlow(stock), SignatureError)
  response = Response.json(info, { status: 201 })
  await assert.rejects(refundFlow(stock), SignatureError)
  response = Response.json(info, { status: 404 })
  await assert.rejects(refundFlow(stock), HTTPError)
  for (const bad of [
    { hash_type: 'MD5' },
    { hash_value: 'a'.repeat(39) },
    { hash_value: 'z'.repeat(40) },
    { mchid: '1900099999' },
    { sub_mchid: '101' },
    ...[
      info.url.replace('https:', 'http:'),
      info.url.replace('com/', 'com.evil/'),
      info.url.replace('file', 'other'),
      info.url + '#a',
      info.url + '&token=extra',
      info.url.replace('token=', 'id='),
    ].map((url) => ({ url })),
  ]) {
    response = Response.json({ ...info, ...bad })
    await assert.rejects(refundFlow(stock), ResponseValidationError)
  }
})
test('授权只随当前客户端的原始结果使用，不能复制、修改、串到账单或伪造链接', async () => {
  let count = 0
  const options = {
    ...config,
    transport: {
      async send() {
        count++
        return reply(info)
      },
    },
  }
  const client = new WeChatPay(options)
  const { stocks: flows } = client.marketing.favor
  const flow = await flows.refundFlow(stock)
  await assert.rejects(flows.download({ ...flow }), RequestValidationError)
  await assert.rejects(
    new WeChatPay(options).marketing.favor.stocks.download(flow),
    RequestValidationError,
  )
  await assert.rejects(client.bill.download(flow as never), RequestValidationError)
  flow.url += '&again=1'
  await assert.rejects(flows.download(flow), RequestValidationError)
  assert.equal(count, 1)
})
test('申请时间或已验签的平台时间起算 30 秒，读取不会续期', async () => {
  for (const signed of [false, true]) {
    let now = fixed.now()
    let calls = 0
    const { stocks: flows } = new Resources(
      new Executor(
        {
          ...config,
          transport: {
            async send() {
              if (++calls === 1) return signed ? reply(info, 200, now - 5) : Response.json(info)
              return binary()
            },
          },
        },
        new Merchant(config),
        { ...fixed, now: () => now },
      ),
    ).marketing.favor
    const flow = await flows.useFlow(stock)
    now += signed ? 24 : 29
    assert.deepEqual(await flows.download(flow), content)
    now++
    await assert.rejects(flows.download(flow), RequestValidationError)
    assert.equal(calls, 2)
  }
})
test('文件下载不跟随重定向、不重试，长度、摘要或上限校验失败不落盘，成功不覆盖目标', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wx-marketing-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, '使用.csv')
  let download = () => binary()
  let attempts = 0
  const client = new PartnerClient({
    ...config,
    partnerType: 'channel',
    maxRetries: 2,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (req.target !== target) return reply(info)
        attempts++
        return download()
      },
    },
  })
  const { stocks: flows } = client.marketing.favor
  const data = await flows.refundFlow(stock)
  download = () => new Response(null, { status: 302, headers: { location: 'https://example.com' } })
  await assert.rejects(flows.download(data), HTTPError)
  download = () => new Response(null, { status: 503 })
  await assert.rejects(flows.download(data), HTTPError)
  assert.equal(attempts, 2)
  for (const altered of [Buffer.alloc(0), Buffer.from('bad')]) {
    download = () => binary(altered)
    await assert.rejects(flows.downloadToFile(data, path), ResponseValidationError)
  }
  download = () => binary()
  for (const limits of [{ maxDownloadBytes: 1 }, { maxOutputBytes: 1 }])
    await assert.rejects(flows.downloadToFile(data, path, limits), ResponseValidationError)
  assert.deepEqual(await readdir(dir), [])
  assert.equal(await saveFavorFlow(client, stock.stock_id, 'refund', path), content.length)
  await assert.rejects(saveFavorFlow(client, stock.stock_id, 'use', path))
  assert.deepEqual(await readFile(path), content)
  assert.deepEqual(await readdir(dir), ['使用.csv'])
})
