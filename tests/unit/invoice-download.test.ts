import assert from 'node:assert/strict'
import { getHashes } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { downloadInvoice } from '../../examples/invoice-download.js'
import {
  AbortError,
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { PartnerResources } from '../../src/generated/api.js'
import { RequestsTransport } from '../../src/transport/requests.js'
import sample from '../fixtures/invoice-download.json' with { type: 'json' }
import { config, fixed, reply, verifyRequest } from '../helpers.js'

const { files, query, target, download: params, success } = sample
const info = files.fapiao_download_info_list[0]!
const content = Buffer.from(success.base64, 'base64')
const origin = 'https://pay.wechatpay.cn'
const supportsSM3 = getHashes().includes('sm3')
const needsSM3 = { skip: !supportsSM3 }
const binary = () => new Response(Uint8Array.from(content), { headers: success.headers })

test('发票示例先验签查单和取链接，再免签下载并校验 SM3，查询串原样保留 token', async () => {
  const sent: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const partner = new PartnerClient({
    ...config,
    onRequest: (event) => logs.push(event),
    transport: {
      async send(req) {
        sent.push(req)
        if (sent.length === 1) return reply(sample.application)
        if (sent.length === 2) return reply(files)
        return binary()
      },
    },
  })
  const result = downloadInvoice(partner, query)
  if (!supportsSM3) {
    await assert.rejects(result, ConfigurationError)
    assert.equal(sent.length, 2)
    return
  }
  assert.deepEqual(await result, content)
  assert.equal(sent.length, 3)
  const [application, lookup, file] = sent
  verifyRequest(application!)
  verifyRequest(lookup!)
  assert.match(application!.target, /\/fapiao-applications\/apply-001\?/)
  assert.match(lookup!.target, /\/fapiao-applications\/apply-001\/fapiao-files\?/)
  assert.equal(file!.origin, origin)
  assert.equal(file!.target, target)
  assert.equal(file!.method, 'GET')
  assert.equal(file!.body, undefined)
  assert.deepEqual(Object.keys(file!.headers).sort(), ['Accept', 'User-Agent'])
  assert.equal(file!.headers.Accept, 'application/octet-stream')
  assert.equal(logs.length, 3)
  assert.equal(logs[2]!.operation, 'v3.partner.invoice.files.download')
  assert.doesNotMatch(
    JSON.stringify(logs.map((entry) => ({ ...entry, durationMs: 0 }))),
    /grant|openid|invoice-001|00000001/,
  )
})

test('发票示例缺少插卡 OpenID 或尚未开票时不申请短期链接', async () => {
  for (const change of [{ card_information: undefined }, { status: 'REVERSE_ACCEPTED' }]) {
    let calls = 0
    const pay = new PartnerClient({
      ...config,
      transport: {
        async send() {
          calls++
          return reply({
            total_count: 1,
            fapiao_information: [{ ...sample.application.fapiao_information[0], ...change }],
          })
        },
      },
    })
    await assert.rejects(downloadInvoice(pay, query), /开票|插卡/)
    assert.equal(calls, 1)
  }
})

test('发票链接必须通过验签，限定官方 HTTPS 主机、原始路径及唯一 token，并核对请求归属', async () => {
  let data: unknown
  const { get } = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return data ? reply(data) : new Response(JSON.stringify(files))
      },
    },
  }).newTaxControlFapiao.fapiaoApplications.fapiaoFiles
  await assert.rejects(get(query), SignatureError)
  const url = info.download_url
  const prefix = url.slice(0, url.indexOf('=') + 1)
  for (const download_url of [
    url.replace('https:', 'http:'),
    url.replace(origin, 'https://pay.wechatpay.cn.example.test'),
    url.replace(origin, 'https://user@pay.wechatpay.cn'),
    url.replace(origin, origin + ':443'),
    url.replace('/invoicing/', '/foo/../invoicing/'),
    url.replace('/invoicing/', '/v3/'),
    url.replace('/fapiao-file', '/fapiao-file/other'),
    url + '#fragment',
    url + '&token=duplicate',
    url + '&mchid=123',
    url + '&%74oken=duplicate',
    prefix,
    prefix + '%20',
    prefix + '%xx',
    prefix + 'x'.repeat(513),
  ]) {
    data = { fapiao_download_info_list: [{ ...info, download_url }] }
    await assert.rejects(get(query), ResponseValidationError)
  }
  for (data of [
    { ...files, sub_mchid: '1900000999' },
    { ...files, fapiao_apply_id: 'other' },
    { fapiao_download_info_list: [{ ...info, fapiao_id: 'other' }] },
    { fapiao_download_info_list: [{ ...info, sp_mchid: '1900000999' }] },
    { fapiao_download_info_list: [{ ...info, fapiao_id: undefined }] },
    { fapiao_download_info_list: [{ ...info, status: 'ISSUE_FAILED' }] },
    { fapiao_download_info_list: [info, info] },
  ]) {
    await assert.rejects(get(query), ResponseValidationError)
  }
  data = {
    fapiao_download_info_list: [
      info,
      { ...info, fapiao_id: 'another', download_url: url.replace('%2f', '%2F') },
    ],
  }
  await assert.rejects(
    get({ sub_mchid: query.sub_mchid, fapiao_apply_id: query.fapiao_apply_id }),
    ResponseValidationError,
  )
})

test('只接受本客户端查询的未变更原件，禁止覆盖商户、token、请求头或重放选项', async () => {
  let calls = 0
  const client = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(files)
      },
    },
  })
  const { get, download } = client.newTaxControlFapiao.fapiaoApplications.fapiaoFiles
  const result = await get(query)
  const platform = new PartnerClient({ ...config, partnerType: 'platform' })
  await assert.rejects(
    platform.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download(result, params),
    PermissionError,
  )
  await assert.rejects(download({ ...result }, params), RequestValidationError)
  await assert.rejects(
    new PartnerClient(config).newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download(
      result,
      params,
    ),
    RequestValidationError,
  )
  for (const fields of [
    { mchid: config.mchId },
    { sub_mchid: query.sub_mchid },
    { token: 'forged' },
    { download_url: info.download_url },
    { fapiao_id: 'not-found' },
    { openid: '' },
    { openid: 'x'.repeat(33) },
    { openid: '\ud800' },
    { invoice_no: undefined },
    { invoice_no: '1'.repeat(21) },
    { invoice_code: '1'.repeat(13) },
    { file_format: 'JSON' },
  ]) {
    await assert.rejects(
      download(result, { ...params, ...fields } as never),
      RequestValidationError,
    )
  }
  for (const options of [
    { headers: {} },
    { maxRetries: 1 },
    { maxDownloadBytes: 0 },
    { timeout: -1 },
  ])
    await assert.rejects(download(result, params, options as never), RequestValidationError)
  result.fapiao_download_info_list![0]!.download_url = info.download_url + 'changed'
  await assert.rejects(download(result, params), RequestValidationError)
  assert.equal(calls, 1)
})

test('获取信息可包含冲红或未就绪的发票，下载入口仅接受有链接的 ISSUED 发票', async () => {
  let calls = 0
  const { get, download } = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply({
          fapiao_download_info_list: [
            { ...info, status: 'REVERSED' },
            { fapiao_id: 'waiting', status: 'ISSUE_ACCEPTED' },
            { fapiao_id: 'missing', status: 'ISSUED' },
          ],
        })
      },
    },
  }).newTaxControlFapiao.fapiaoApplications.fapiaoFiles
  const result = await get({ sub_mchid: query.sub_mchid, fapiao_apply_id: query.fapiao_apply_id })
  for (const fapiao_id of [query.fapiao_id, 'waiting', 'missing'])
    await assert.rejects(download(result, { ...params, fapiao_id }), RequestValidationError)
  assert.equal(calls, 1)
})

test(
  '下载只认原始响应签名与本地时间较早者起算的 30 秒，选择指定发票并支持三种格式',
  needsSM3,
  async () => {
    for (const skew of [-10, 10]) {
      let now = fixed.now()
      const targets: string[] = []
      const executor = new Executor(
        {
          ...config,
          transport: {
            async send(req) {
              if (!req.origin)
                return reply(
                  {
                    fapiao_download_info_list: [
                      { ...info, fapiao_id: 'other', download_url: info.download_url + '2' },
                      info,
                    ],
                  },
                  200,
                  now + skew,
                )
              targets.push(req.target)
              return binary()
            },
          },
        },
        new Merchant(config, 'partner'),
        { ...fixed, now: () => now },
      )
      const { get, download } = new PartnerResources(executor).newTaxControlFapiao
        .fapiaoApplications.fapiaoFiles
      const result = await get({
        sub_mchid: query.sub_mchid,
        fapiao_apply_id: query.fapiao_apply_id,
      })
      now += Math.min(0, skew) + 29
      const withoutCode = {
        fapiao_id: query.fapiao_id,
        openid: params.openid,
        invoice_no: params.invoice_no,
      }
      for (const file_format of ['PDF', 'OFD', 'XML'] as const) {
        assert.deepEqual(await download(result, { ...withoutCode, file_format }), content)
        assert.equal(
          targets.at(-1),
          target.replace('&invoice_code=010123456789', '') + '&file_format=' + file_format,
        )
      }
      now++
      await assert.rejects(download(result, params), RequestValidationError)
      assert.equal(targets.length, 3)
    }
  },
)

test(
  '发票只交付通过 SM3 和长度校验的原始字节，HTTP 错误、非文件及传输失败不泄漏身份或重试',
  needsSM3,
  async () => {
    let response: Response | undefined
    let calls = 0
    const { get, download } = new PartnerClient({
      ...config,
      maxRetries: 3,
      transport: {
        async send(req) {
          if (!req.origin) return reply(files)
          calls++
          if (!response) throw Object.assign(new Error(req.target), { code: 'ECONNRESET' })
          return response
        },
      },
    }).newTaxControlFapiao.fapiaoApplications.fapiaoFiles
    const result = await get(query)
    async function failure(
      r: Response | undefined,
      error: typeof ConnectionError | typeof HTTPError | typeof ResponseValidationError,
      maxDownloadBytes = content.length,
    ) {
      response = r
      const count = calls
      await assert.rejects(download(result, params, { maxDownloadBytes }), (e) => {
        assert(e instanceof error)
        assert.doesNotMatch(String(e) + JSON.stringify(e), /grant|openid|INVALID_REQUEST|已失效/)
        return true
      })
      assert.equal(calls, count + 1)
    }
    await failure(undefined, ConnectionError)
    await failure(Response.json(sample.failure, { status: 400 }), HTTPError)
    await failure(Response.json(sample.failure, { status: 503 }), HTTPError)
    await failure(Response.json(sample.failure), ResponseValidationError)
    await failure(binary(), ResponseValidationError, content.length - 1)
    const redirected = binary()
    Object.defineProperty(redirected, 'redirected', { value: true })
    await failure(redirected, HTTPError)
    await failure(new Response(null, { headers: success.headers }), ResponseValidationError)
    for (const [header, value] of [
      ['SM3-Digest', ''],
      ['SM3-Digest', 'f'.repeat(64)],
      ['SM3-Digest', success.headers['SM3-Digest'] + ', ' + success.headers['SM3-Digest']],
      ['Content-Length', String(content.length - 1)],
      ['Content-Length', String(content.length + 1)],
      ['Content-Type', 'application/json'],
      ['Content-Encoding', 'gzip'],
    ] as const) {
      const r = binary()
      if (value) r.headers.set(header, value)
      else r.headers.delete(header)
      await failure(r, ResponseValidationError)
    }
  },
)

test('下载可以在请求前取消，并在传输层忽略 signal 时按时结束', needsSM3, async () => {
  let calls = 0
  const { get, download } = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        if (!req.origin) return reply(files)
        calls++
        return new Promise<Response>(() => {})
      },
    },
  }).newTaxControlFapiao.fapiaoApplications.fapiaoFiles
  const result = await get(query)
  await assert.rejects(download(result, params, { signal: AbortSignal.abort() }), AbortError)
  assert.equal(calls, 0)
  await assert.rejects(download(result, params, { timeout: 20 }), TimeoutError)
  assert.equal(calls, 1)
})

test('传输层仅放行专用主机的免签 GET 请求', async () => {
  const transport = new RequestsTransport()
  const request: TransportRequest = {
    method: 'GET',
    origin,
    target,
    headers: {},
    signal: new AbortController().signal,
  }
  for (const change of [
    { origin: 'https://example.test' },
    { method: 'POST' },
    { headers: { Authorization: 'secret' } },
    { headers: { 'wechatpay-serial': 'sensitive' } },
    { body: content },
    { target: '/v3/billdownload/file?token=abc' },
  ]) {
    await assert.rejects(
      async () => transport.send({ ...request, ...change } as TransportRequest),
      ConfigurationError,
    )
  }
})

test('回环验证发票文件专用传输保留 token，不发送签名头且禁止跟随 302', needsSM3, async (t) => {
  const requests: Array<{ url?: string | undefined; headers: string[] }> = []
  const server = createServer((req, res) => {
    requests.push({ url: req.url, headers: Object.keys(req.headers) })
    if (requests.length === 1) {
      res.writeHead(302, { Location: '/redirected' })
      res.end()
    } else {
      res.writeHead(200, success.headers)
      res.write(content.subarray(0, 9))
      res.end(content.subarray(9))
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  const address = server.address()
  assert(address && typeof address === 'object')
  const transport = new RequestsTransport('http://127.0.0.1:' + address.port)
  const { get, download } = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        return req.origin ? transport.send(req) : reply(files)
      },
    },
  }).newTaxControlFapiao.fapiaoApplications.fapiaoFiles
  const result = await get(query)
  await assert.rejects(download(result, params), HTTPError)
  assert.equal(requests.length, 1)
  assert.deepEqual(await download(result, params), content)
  assert.equal(requests.length, 2)
  for (const req of requests) {
    assert.equal(req.url, target)
    assert(!req.headers.includes('authorization'))
    assert(!req.headers.includes('wechatpay-serial'))
  }
})
