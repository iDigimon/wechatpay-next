import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { gzipSync } from 'node:zlib'
import * as sdk from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, digest, examples, v2Contracts, xml } from '../v2-helpers.js'
import bindings from '../fixtures/v2-entities.json' with { type: 'json' }

type Case = {
  name: sdk.MerchantOperation
  role: 'merchant' | 'partner'
  path: string
  method?: 'GET'
  algorithm: string
  cert: boolean
  params: Record<string, unknown>
  success: Fields | Buffer
  response: string
  invalid?: Record<string, unknown>
}

const extras: Case[] = readFileSync(
  new URL('../fixtures/v2-entity-cases.jsonl', import.meta.url),
  'utf8',
)
  .trim()
  .split('\n')
  .map((line) => {
    const row = JSON.parse(line)
    if (row.response === 'bill')
      row.success =
        row.params.tar_type === 'GZIP' ? gzipSync(row.success) : Buffer.from(row.success)
    return row
  })

const cases: Case[] = [...extras]
for (const route of v2Contracts) {
  const [, , params, success, response = 'signed'] = examples[route.name]
  cases.push({ ...route, role: 'merchant', params: { ...params }, success, response })
}

test('V2 业务入口按身份精确覆盖正式、仿真与共用路径，额外暴露的方法也会失败', () => {
  const expected = new Map<string, string[]>()
  for (const [type, method, partner] of Object.values(bindings)) {
    for (const name of partner ? [String(type), 'Partner' + type] : [String(type)]) {
      if (!expected.has(name)) expected.set(name, [])
      expected.get(name)!.push(String(method))
    }
  }
  assert.deepEqual(
    Object.keys(sdk)
      .filter((k) => k.endsWith('API'))
      .sort(),
    [...expected.keys()].sort(),
  )
  const credentials = new sdk.Credentials(config)
  const merchant = new sdk.Client({ credentials })
  const partner = new sdk.PartnerClient({ credentials })
  const sandbox = new sdk.SandboxClient({ credentials })
  const clients = [merchant, partner, sandbox]
  for (const [name, methods] of expected) {
    const API = Reflect.get(sdk, name)
    const client =
      name === 'SignKeyAPI' || name === 'SandboxOrderAPI'
        ? sandbox
        : name.startsWith('Partner')
          ? partner
          : merchant
    const api = new API(client)
    assert.deepEqual(Object.keys(api).sort(), methods.sort(), name)
    for (const wrong of [
      ...clients.filter((c) => c !== client),
      Object.create(Object.getPrototypeOf(client)),
      {},
      null,
    ])
      assert.throws(() => new API(wrong), sdk.ConfigurationError)
  }
  const ids = cases.map((row) => row.role + ':' + row.name)
  assert.equal(new Set(ids).size, 76)
  assert.deepEqual(
    ids.sort(),
    Object.entries(bindings)
      .flatMap(([k, [, , p]]) =>
        k.startsWith('xdc.') ? [] : p ? ['merchant:' + k, 'partner:' + k] : ['merchant:' + k],
      )
      .sort(),
  )
})

for (const row of cases) {
  test('V2 业务类 ' + row.role + ' ' + row.name + ' 校验签名、身份、证书和单次调用', async () => {
    const { name, role, params, success } = row
    const [type, method] = bindings[name]
    const API = Reflect.get(sdk, (role === 'partner' ? 'Partner' : '') + type)
    const requests: { cert: boolean; request: sdk.V2TransportRequest }[] = []
    const seen: sdk.RequestDetails[] = []
    const sig = row.algorithm === 'select' ? 'HMAC-SHA256' : row.algorithm
    const signed = row.response === 'signed'
    const transport = (cert: boolean) => ({
      async send(request: sdk.V2TransportRequest) {
        if (name === 'mmpaysptrans.payBank' && request.target === '/risk/getpublickey') {
          assert(cert)
          return new Response(xml(examples['risk.getPublicKey'][3] as Fields))
        }
        requests.push({ cert, request })
        return new Response(
          Buffer.isBuffer(success)
            ? new Uint8Array(success)
            : xml(success, signed ? sig : undefined),
        )
      },
    })
    const options = {
      credentials: new sdk.Credentials({
        ...config,
        signType: 'HMAC-SHA256',
        workSecret: 'test-work',
      }),
      transport: transport(false),
      certificateTransport: transport(true),
      onRequest: (event: sdk.RequestDetails) => seen.push(event),
    }
    const client = role === 'partner' ? new sdk.PartnerClient(options) : new sdk.Client(options)
    const call = new API(client)[String(method)] as (p: object) => sdk.APIPromise<unknown>
    const input =
      name === 'mmpaysptrans.payBank'
        ? { ...params, public_key: await new sdk.BankAPI(client as sdk.Client).getPublicKey() }
        : params
    const snapshot = structuredClone(input)
    const result = call(input)
    assert(result instanceof sdk.APIPromise)
    const { data, response } = await result.withResponse()
    assert.equal(data, await result)
    assert.equal(response.status, 200)
    assert.deepEqual(
      data,
      signed && !Buffer.isBuffer(success) ? { ...success, sign: digest(success, sig) } : success,
    )
    assert.deepEqual(input, snapshot)
    assert.equal(requests.length, 1)
    assert.equal(seen.at(-1)?.operation, 'v2.' + name)
    const { cert, request } = requests[0]!
    assert.equal(cert, row.cert)
    assert.equal(request.target.split('?')[0], row.path)
    assert.equal(request.method, row.method ?? 'POST')
    const fields =
      request.method === 'GET'
        ? Object.fromEntries(new URL(request.origin + request.target).searchParams)
        : parseXml(request.body).fields
    if (name === 'tools.shortUrl') fields.long_url = decodeURIComponent(fields.long_url!)
    assert.equal(fields.sign, digest(fields, sig))
    assert.equal(fields.mch_id, config.mchId)
    for (const k of ['sub_mch_id', 'sub_appid', 'sub_openid', 'msgappid', 'brand_mch_id'])
      assert.equal(fields[k], params[k])
    if (row.invalid)
      await assert.rejects(call({ ...params, ...row.invalid }), sdk.RequestValidationError)
    if (role === 'merchant' || params.sub_mch_id === undefined) {
      await assert.rejects(
        call({ ...params, sub_mch_id: '1900000222' }),
        sdk.RequestValidationError,
      )
    } else if (name !== 'pay.downloadBill') {
      const { sub_mch_id: _, ...withoutSub } = params
      await assert.rejects(call(withoutSub), sdk.RequestValidationError)
    }
    assert.equal(requests.length, 1)
  })
}
