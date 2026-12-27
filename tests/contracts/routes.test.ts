import { caller } from '../v3-entries.js'
import { createHash, privateDecrypt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  APIError,
  APIPromise,
  PartnerClient,
  ConnectionError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import {
  config,
  contracts,
  expectedResponse,
  successfulResponse,
  reply,
  routes,
  run,
  verifyRequest,
  v,
} from '../helpers.js'

test('API 正文和小程序红包提示引用公开方法，与路由表保持一致', () => {
  const prose = readFileSync('API.md', 'utf8')
    .split('\n')
    .filter((line) => !line.startsWith('|'))
    .join('\n')
  for (const [id, old] of [
    ['v3.marketing.favor.flows.use', 'flows.use'],
    ['v3.marketing.favor.flows.refund', 'flows.refund'],
    ['v3.partner.ecommerce.cancellations.validate', 'cancellations.validate'],
    ['v3.transfers.createAuthorized', 'createAuthorized'],
  ] as const) {
    const name = contracts.find((c) => c.id === id)!.name.replace(/^partner\./, '')
    assert(prose.includes('`' + name + '`'), name)
    assert(!prose.includes('`' + old + '`'), old)
  }
  const frontend = readFileSync('src/v2/frontend.ts', 'utf8')
  assert.doesNotMatch(frontend, /\bsendMiniProgram\b/)
  assert.match(frontend, /仅接受同一客户端 mmpaymkttransfers\.sendMiniProgramHb/)
})

test('仅含错误的已签名 200 应答不能被可空成功模型接收，仍允许空对象与扩展字段', async () => {
  for (const id of [
    'v3.partner.ecommerce.subjectChanges.create',
    'v3.marketing.payGifts.merchants.add',
    'v3.partner.marketing.payGifts.merchants.add',
    'v3.partner.invoice.files.get',
    'v3.partner.legacyViolationCallbacks.get',
  ]) {
    const row = routes.find((r) => r.id === id && r.variant === 'default')!
    const Client = id.startsWith('v3.partner.') ? PartnerClient : WeChatPay
    const call = (body: unknown) =>
      run(
        new Client({
          ...config,
          transport: {
            async send() {
              return reply(body)
            },
          },
        }),
        id,
        row.params,
      )
    const error = { code: 'PARAM_ERROR', message: '模拟失败' }
    await assert.rejects(call(error), ResponseValidationError, id)
    await assert.rejects(call({ ...error, detail: { field: 'test' } }), ResponseValidationError, id)
    for (const ok of [{}, { future: true }, { ...row.success, code: 'FUTURE', message: '扩展' }])
      assert.deepEqual(await call(ok), ok, id)
  }
})

for (const entry of ['资源树', '业务类'] as const) {
  for (const row of routes) {
    const contract = contracts.find((x) => x.id === row.id)!
    const identity = row.partnerType ? { partnerType: row.partnerType } : {}
    test(entry + ' ' + row.id + ' ' + row.variant + ' 精确路由、签名与共享执行', async () => {
      const requests: TransportRequest[] = []
      const invoke = caller(entry, contract.role, {
        ...identity,
        transport: {
          async send(r) {
            requests.push(r)
            return successfulResponse(row, contract.status)
          },
        },
      })
      const original = structuredClone(row.params)
      const call = invoke(row.id, row.params)
      assert(call instanceof APIPromise)
      const wrapped = await call.withResponse()
      assert.equal(await call, wrapped.data)
      assert.deepEqual(wrapped.data, expectedResponse(row))
      assert.equal(wrapped.response.status, contract.status)
      assert.equal(wrapped.response.headers.get('request-id'), 'req-1')
      assert.deepEqual([...wrapped.response.headers.keys()], ['content-type', 'request-id'])
      assert(!('url' in wrapped.response))
      assert.equal(requests.length, 1)
      const request = requests[0]!
      assert.equal(request.method, contract.method)
      if (row.encryptedQuery) {
        const [path, query] = request.target.split('?')
        const params = new URLSearchParams(query)
        for (const key of row.encryptedQuery) {
          assert.equal(params.getAll(key).length, 1)
          const cipher = Buffer.from(params.get(key)!, 'base64')
          assert.equal(cipher.length, 256)
          assert(!request.target.includes(String(row.params[key])))
          params.set(
            key,
            privateDecrypt({ key: v.platformPrivateKey, oaepHash: 'sha1' }, cipher).toString(),
          )
        }
        assert.equal(path + '?' + params.toString(), row.target)
      } else assert.equal(request.target, row.target)
      assert.equal(request.headers['Idempotency-Key'], row.idempotencyKey)
      assert.equal(request.headers['Wechatpay-Serial'], v.platformId)
      assert.equal(request.headers.Accept, row.binary ? '*/*' : 'application/json')
      if (row.multipart) {
        const type = request.headers['Content-Type']!
        assert.match(type, /^multipart\/form-data; boundary=[A-Za-z0-9-]+$/)
        const form = await new Response(Uint8Array.from(request.body!), {
          headers: { 'Content-Type': type },
        }).formData()
        assert.deepEqual([...form.keys()], ['meta', 'file'])
        const meta = form.get('meta')
        const file = form.get('file')
        assert(typeof meta === 'string' && file instanceof File)
        assert.deepEqual(JSON.parse(meta), row.body)
        assert.equal(file.name, row.params.filename)
        assert.equal(file.type, row.multipart)
        const bytes = new Uint8Array(await file.arrayBuffer())
        assert.deepEqual(bytes, row.params.file)
        if (row.id === 'v3.partner.invoice.files.upload')
          assert.equal(createHash('sm3').update(bytes).digest('hex'), row.body!.digest)
        else if (row.id === 'v3.partner.ecommerce.legacyCancellations.upload')
          assert.deepEqual(row.body, {
            file_name: file.name,
            file_digest: createHash('sha256').update(bytes).digest('hex'),
          })
        else assert.equal(createHash('sha256').update(bytes).digest('hex'), row.body!.sha256)
        verifyRequest({ ...request, body: Buffer.from(meta) })
      } else {
        assert.equal(request.headers['Content-Type'], row.body ? 'application/json' : undefined)
        verifyRequest(request)
        const actual = request.body ? JSON.parse(request.body.toString()) : null
        for (const path of row.encryptedFields ?? []) {
          const keys = path.split('.')
          const leaf = keys.pop()!
          const parent = keys.reduce((obj, k) => obj[k], actual)
          const cipher = Buffer.from(parent[leaf], 'base64')
          assert.equal(cipher.length, 256)
          parent[leaf] = privateDecrypt(
            { key: v.platformPrivateKey, oaepHash: 'sha1' },
            cipher,
          ).toString()
        }
        assert.deepEqual(actual, row.body)
      }
      assert.deepEqual(row.params, original)
    })
    test(entry + ' ' + row.id + ' ' + row.variant + ' 平台拒绝不会重放', async () => {
      let calls = 0
      const invoke = caller(entry, contract.role, {
        ...identity,
        maxRetries: 2,
        transport: {
          async send() {
            calls++
            return reply(row.failure.body, row.failure.status)
          },
        },
      })
      await assert.rejects(
        invoke(row.id, row.params).withResponse(),
        (e: unknown) =>
          e instanceof APIError &&
          e.code === row.failure.body.code &&
          e.operation === row.id &&
          e.status === row.failure.status &&
          e.requestId === 'req-1',
      )
      assert.equal(calls, 1)
    })
    test(
      entry +
        ' ' +
        row.id +
        ' ' +
        row.variant +
        (row.binary
          ? ' 不接受空图片或 JSON 伪装的图片'
          : contract.verify === 'favorFlow'
            ? ' 无签名仍校验明细模型'
            : ' 不接受缺签响应或错误模型'),
      async () => {
        for (const invalid of [
          new Response(null, { status: contract.status }),
          // 应答字段全部可选时，使用类型错误的字段构造反例。
          reply(
            row.id === 'v3.partner.legacyViolationCallbacks.get'
              ? { notify_url: 123 }
              : /payGifts\.(?:list|merchants\.add)$/.test(row.id)
                ? { data: false, invalid_merchant_id_list: false }
                : row.id === 'v3.partner.invoice.files.get'
                  ? { fapiao_download_info_list: 123 }
                  : row.id.endsWith('mobilePlus.contracts.terminate')
                    ? { error_message: 123 }
                    : row.id.endsWith('mobilePlus.orders.create')
                      ? { appid: 123 }
                      : row.id.includes('parking.reminders.')
                        ? { code: 'INVALID_REQUEST', message: '模拟失败' }
                        : row.id === 'v3.partner.ecommerce.subjectChanges.create'
                          ? { apply_id: 123 }
                          : /productCoupons\.(?:stocks\.(?:list|listStores)|users\.list)$/.test(
                                row.id,
                              )
                            ? { total_count: 'invalid' }
                            : row.id.endsWith('smartGuide.guides.list')
                              ? { data: false }
                              : row.id.endsWith('businessCircle.getPointsStatus')
                                ? { points_commit_status: 'INVALID' }
                                : {},
            contract.status,
          ),
        ]) {
          const invoke = caller(entry, contract.role, {
            ...identity,
            transport: {
              async send() {
                return invalid
              },
            },
          })
          if (contract.status === 204 && invalid.headers.has('wechatpay-signature')) {
            // 使用非空报文的签名验证空应答
            await assert.rejects(invoke(row.id, row.params), SignatureError)
          } else
            await assert.rejects(
              invoke(row.id, row.params),
              row.binary ||
                contract.verify === 'favorFlow' ||
                invalid.headers.has('wechatpay-signature')
                ? ResponseValidationError
                : SignatureError,
            )
        }
      },
    )
    if (!contract.retry)
      test(entry + ' ' + row.id + ' 写请求断连只发一次', async () => {
        let calls = 0
        const invoke = caller(entry, contract.role, {
          ...identity,
          maxRetries: 3,
          transport: {
            async send() {
              calls++
              throw new Error('socket closed')
            },
          },
        })
        await assert.rejects(invoke(row.id, row.params), ConnectionError)
        assert.equal(calls, 1)
      })
  }
}
test('V3 普通与合单查询直接调用，同一资源包含下单和关单方法', () => {
  const merchant = new WeChatPay(config)
  const partner = new PartnerClient(config)
  for (const query of [
    merchant.pay.transactions,
    merchant.combineTransactions,
    partner.pay.partner.transactions,
    partner.combineTransactions,
    partner.pay.partner.transactions.ecommerce,
    partner.combineTransactions.ecommerce,
  ]) {
    assert.equal(typeof query, 'function')
    assert(!('get' in query))
    assert(!('query' in query))
    assert(!('invoke' in query))
    for (const method of ['app', 'h5', 'native', 'jsapi', 'close'] as const)
      assert.equal(typeof query[method], 'function')
  }
  assert.equal(merchant.pay.transactions, merchant.pay.transactions)
  assert.equal(
    partner.pay.partner.transactions.ecommerce,
    partner.pay.partner.transactions.ecommerce,
  )
  assert(!('partner' in merchant.pay))
  assert(!('transactions' in partner.pay))
  for (const client of [merchant, partner]) {
    for (const old of ['transaction', 'transactions', 'combineTransaction', 'refunds', 'bills'])
      assert(!(old in client), old)
  }
})

test('V3 每个操作只公开契约中的调用名', () => {
  const clients = { merchant: new WeChatPay(config), partner: new PartnerClient(config) }
  for (const { id, role, name } of contracts) {
    const segments = name.split('.')
    const method = segments.pop()!
    let resource: object = clients[role]
    for (const segment of segments) resource = Reflect.get(resource, segment)
    assert.equal(typeof Reflect.get(resource, method), 'function', id)
    // 单一操作改名后，不应从同一资源的旧操作 ID 找到兼容入口。
    const original = id.replace(/^v3\.(?:partner\.)?/, '')
    const oldMethod = original.split('.').at(-1)!
    if (original !== name && original.slice(0, original.lastIndexOf('.')) === segments.join('.')) {
      assert(!(oldMethod in resource), original)
    }
  }
})

test('解构 V3 资源方法后可直接调用或传作回调，保留客户端身份和响应包装', async () => {
  const options = {
    ...config,
    transport: {
      async send(request: TransportRequest) {
        verifyRequest(request)
        const row = routes.find((entry) => entry.target === request.target)
        assert(row)
        return reply(row.success, contracts.find((c) => c.id === row.id)!.status)
      },
    },
  }
  const merchant = new WeChatPay(options)
  const partner = new PartnerClient(options)
  const { transactions } = merchant.pay
  const { close } = transactions
  const { transactions: partnerGet } = partner.pay.partner
  const { native } = merchant.pay.transactions
  const { jsapi } = partner.pay.partner.transactions
  const query = { out_trade_no: 'T2026122501' }
  const sub = { sub_mchid: '1900000109' }
  const order = {
    ...query,
    description: '示例商品',
    amount: { total: 125 },
    notify_url: 'https://example.test/notify',
  }
  const call = transactions(query)
  assert(call instanceof APIPromise)
  assert.equal((await call.withResponse()).data.out_trade_no, query.out_trade_no)
  const result = await Promise.resolve({ ...query, ...sub }).then(partnerGet)
  assert.equal(result.sub_mchid, sub.sub_mchid)
  assert.equal(await close({ out_trade_no: 'T2026122502' }), undefined)
  assert((await native(order)).code_url)
  const { prepay_id } = await jsapi({ ...order, ...sub, payer: { sp_openid: 'payer' } })
  const { payment } = partner.frontend
  assert.equal((await payment({ channel: 'jsapi', prepay_id })).appId, config.appId)
})
