import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import { test } from 'node:test'
import { submitInvoice } from '../../examples/invoice-issue.js'
import {
  APIError,
  HTTPError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type InvoiceIssueGeneralParams,
  type InvoiceIssuePassengerTransportParams,
  type InvoiceIssueRealEstateLeasingParams,
  type InvoiceIssueRefinedOilParams,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, reply, routes, run, v, verifyRequest } from '../helpers.js'

type Row = (typeof routes)[number]
type Fields = Record<string, unknown>
const rows = routes.filter((r) => r.id.startsWith('v3.partner.invoice.applications.issue'))
const find = (industry: string) => rows.find((r) => r.id.endsWith('.issue' + industry))!
const general = find('General')
const lease = find('RealEstateLeasing')
const oil = find('RefinedOil')
const passenger = find('PassengerTransport')
const info = (row: Row) => row.params.fapiao_information as Fields
const items = (row: Row) => info(row).items as Fields[]
const line = (row: Row) => items(row)[0]!
const patch = (row: Row, changes: Fields) => ({
  ...row.params,
  fapiao_information: { ...info(row), ...changes },
})
const invalid = new PartnerClient({
  ...config,
  transport: {
    async send() {
      assert.fail('校验失败时不可发出请求')
    },
  },
})
function deny(row: Row, changes: Fields) {
  return assert.rejects(run(invalid, row.id, patch(row, changes)), RequestValidationError)
}
function denyLine(row: Row, changes: Fields) {
  return deny(row, { items: [{ ...line(row), ...changes }, ...items(row).slice(1)] })
}

test('四行业开票限定普通服务商，禁止覆盖签名方或冒充子商户', async () => {
  assert.equal(rows.length, 4)
  let count = 0
  for (const partnerType of partnerTypes) {
    const client = new PartnerClient({
      ...config,
      partnerType,
      transport: {
        async send() {
          count++
          return reply(null, 202)
        },
      },
    })
    for (const row of rows) {
      if (partnerType !== 'service_provider') {
        await assert.rejects(run(client, row.id, row.params), PermissionError)
        continue
      }
      for (const extra of [
        { sub_mchid: v.mchId },
        { sub_mchid: undefined },
        { sp_mchid: '123' },
        { appid: v.appId },
      ])
        await assert.rejects(
          run(client, row.id, { ...row.params, ...extra }),
          RequestValidationError,
        )
    }
  }
  assert.equal(count, 0)
})

test('逐行加密证件号及抬头联系方式，签名覆盖密文，202 仅返回受理结果', async () => {
  const events: unknown[] = []
  const sent: TransportRequest[] = []
  const client = new PartnerClient({
    ...config,
    onRequest: (e) => events.push(e),
    transport: {
      async send(req) {
        sent.push(req)
        return reply(null, 202)
      },
    },
  })
  for (const row of rows) {
    const input = structuredClone(row.params)
    const response = await run(client, row.id, input).withResponse()
    assert.equal(response.data, undefined)
    assert.equal(response.response.status, 202)
    assert.deepEqual(input, row.params)
    const req = sent.at(-1)!
    verifyRequest(req)
    assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
    assert.equal(req.target, row.target)
    const raw = req.body!.toString()
    const body = JSON.parse(raw)
    for (const field of row.encryptedFields ?? []) {
      const path = field.split('.')
      const last = path.pop()!
      const target = path.reduce((obj, key) => obj[key], body)
      const plain = privateDecrypt(
        { key: v.platformPrivateKey, oaepHash: 'sha1' },
        Buffer.from(target[last], 'base64'),
      ).toString()
      assert(!raw.includes(plain))
      target[last] = plain
    }
    assert.deepEqual(body, row.body)
  }
  assert.equal(sent.length, 4)
  assert.doesNotMatch(JSON.stringify(events), /测试旅客|TEST-PASS|示例产权证|13000000001|buyer@/)
})

test('202 必须验签且无正文，错误状态拒收，系统错误不重放开票请求', async () => {
  for (const [response, error] of [
    [new Response(null, { status: 202 }), SignatureError],
    [reply({ status: 'ISSUED' }, 202), ResponseValidationError],
    [reply(null, 204), HTTPError],
    [reply({ code: 'SYSTEM_ERROR', message: '测试' }, 500), APIError],
  ] as const) {
    let sent = 0
    const client = new PartnerClient({
      ...config,
      maxRetries: 2,
      transport: {
        async send() {
          sent++
          return response
        },
      },
    })
    await assert.rejects(run(client, general.id, general.params), error)
    assert.equal(sent, 1)
  }
})

test('单位抬头、交易二选一、合并笔数及开票人脱敏格式', async () => {
  const tx = { pay_channel: 'WECHAT_PAY', amount: 5000 }
  for (const row of rows) {
    await assert.rejects(
      run(invalid, row.id, {
        ...row.params,
        buyer_information: { type: 'ORGANIZATION', name: '示例单位' },
      }),
      RequestValidationError,
    )
    for (const transaction_information of [
      [],
      [tx],
      [{ ...tx, transaction_id: 'A', out_trade_no: 'A' }],
      Array.from({ length: 11 }, (_, i) => ({ ...tx, out_trade_no: 'B' + i })),
    ])
      await deny(row, { transaction_information })
    await deny(row, { fapiao_id: 'BAD/ID' })
    await deny(row, { billing_person: '测试姓名 1234' })
  }
})

test('含税金额按分精确求和，折扣紧跟原行并核对优惠政策与金额上限', async () => {
  const [base, discount] = items(general)
  for (const changes of [
    { total_amount: 4999 },
    { export_business_policy_code: 4 },
    { vat_refund_levy_code: 13 },
    { transaction_information: [{ pay_channel: 'WECHAT_PAY', transaction_id: 'A', amount: 4999 }] },
    { items: [discount, base] },
    { items: [base, discount, discount], total_amount: 4780 },
  ])
    await deny(general, changes)
  for (const change of [
    { total_amount: 0 },
    { total_amount: 1.2 },
    { total_amount: Number.MAX_SAFE_INTEGER + 1 },
    { tax_rate: 130 },
    { preferential_policy_code: 21 },
    { quantity: 0 },
  ])
    await denyLine(general, change)
  for (const change of [
    { unit: '份' },
    { quantity: 1 },
    { specification: '套餐' },
    { goods_name: '其他' },
    { tax_code: 'OTHER' },
    { tax_rate: 300 },
    { preferential_policy_code: 2 },
  ])
    await deny(general, { items: [base, { ...discount, ...change }] })
  await deny(general, {
    items: [base, { ...base, total_amount: 100 }, discount],
    total_amount: 5100,
    transaction_information: [{ pay_channel: 'WECHAT_PAY', transaction_id: 'A', amount: 5100 }],
  })
  // 中间和超过安全整数上限，再折回安全范围。浮点累加会少一分。
  const amount = Number.MAX_SAFE_INTEGER
  const client = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(null, 202)
      },
    },
  })
  await run(
    client,
    general.id,
    patch(general, {
      items: [
        { ...base, total_amount: amount },
        { ...base, total_amount: 2 },
        { ...discount, total_amount: -2 },
      ],
      total_amount: amount,
      transaction_information: [{ pay_channel: 'WECHAT_PAY', transaction_id: 'A', amount }],
    }),
  )
})

test('租赁校验面积单位、车位车牌、同省、行政区后缀、详细地址及租赁期', async () => {
  const detail = line(lease).real_estate_leasing_information as Fields
  for (const changes of [
    { unit: undefined },
    { unit: 'METER' },
    { real_estate_leasing_information: undefined },
    { tax_code: '3040502020101000000' },
    { tax_code: '3040502020102000000' },
  ])
    await denyLine(lease, changes)
  for (const change of [
    { province: '广东' },
    { city: undefined },
    { city: '某县' },
    { address: '小区' },
    { plate_no: undefined },
    { plate_no: ['A', 'B', 'C', 'D'] },
    { lease_period_end: '2026-01-01T00:00:00Z' },
  ])
    await denyLine(lease, { real_estate_leasing_information: { ...detail, ...change } })
  const half = { ...line(lease), total_amount: 3250 }
  await deny(lease, {
    items: [
      half,
      {
        ...half,
        real_estate_leasing_information: { ...detail, province: '海南省', city: '示例县' },
      },
    ],
  })
})

test('成品油限制税收编码、数量、燃料油单位以及须单独开具的油品', async () => {
  for (const changes of [
    { unit: undefined },
    { quantity: undefined },
    { quantity: 1.25 },
    { tax_code: '301' },
    { tax_code: '1070101040100000000' },
    { refined_oil_information: { station: '示例' } },
  ])
    await denyLine(oil, changes)
  const half = { ...line(oil), total_amount: 11250 }
  for (const tax_code of ['1070101020100000000', '1070101040200000000', '1070101050200000000']) {
    const separate = { ...half, tax_code, unit: 'TON' }
    await deny(oil, { items: [half, separate] })
    await deny(oil, { items: [separate, half] })
  }
})

test('旅客运输只允许 301 编码，乘船须指定舱位，其他工具禁填舱位', async () => {
  const detail = line(passenger).passenger_information as Fields
  await denyLine(passenger, { tax_code: '1070101010100000000' })
  for (const changes of [
    { certificate_number: undefined },
    { transportation_type: 'CAR' },
    { transportation_classes: undefined },
    { departure_date: '2026-12-01' },
  ])
    await denyLine(passenger, { passenger_information: { ...detail, ...changes } })
  await denyLine(general, { passenger_information: detail })
})

test('示例支持免填城市、海南省县名、按吨单开和非船舶出行', async () => {
  const targets: string[] = []
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        targets.push(req.target)
        return reply(null, 202)
      },
    },
  })
  const detail = line(lease).real_estate_leasing_information as Fields
  const { city: _city, plate_no: _plates, ...rest } = detail
  for (const address of [{ province: '台湾省' }, { province: '海南省', city: '示例县' }]) {
    const item = {
      ...line(lease),
      tax_code: '3040502020101000000',
      real_estate_leasing_information: { ...rest, ...address },
    }
    await submitInvoice(client, {
      industry: 'realEstateLeasing',
      input: patch(lease, { items: [item] }) as InvoiceIssueRealEstateLeasingParams,
    })
  }
  const fuel = { ...line(oil), tax_code: '1070101040200000000', unit: 'TON', quantity: 2356000 }
  await submitInvoice(client, {
    industry: 'refinedOil',
    input: patch(oil, { items: [fuel] }) as InvoiceIssueRefinedOilParams,
  })
  const { transportation_classes: _cabin, ...travel } = line(passenger)
    .passenger_information as Fields
  const car = {
    ...line(passenger),
    total_amount: 16000,
    passenger_information: { ...travel, transportation_type: 'CAR' },
  }
  await submitInvoice(client, {
    industry: 'passengerTransport',
    input: patch(passenger, { items: [car] }) as InvoiceIssuePassengerTransportParams,
  })
  assert.deepEqual(targets, [lease.target, lease.target, oil.target, passenger.target])
})

test('示例遇超时或重复申请只查原发票，金额或抬头不匹配时不采纳补查结果', async () => {
  const input = general.params as InvoiceIssueGeneralParams
  const { fapiao_id, total_amount } = input.fapiao_information
  const result = {
    fapiao_id,
    status: 'ISSUE_ACCEPTED',
    total_amount,
    amount: 4717,
    tax_amount: 283,
    seller_information: { name: '示例商户', taxpayer_id: 'T1' },
    buyer_information: { type: 'ORGANIZATION', name: '示例企业', taxpayer_id: 'TESTTAX0001' },
    extra_information: { drawer: '**明 1234' },
  }
  for (const [reason, changed] of [
    ['accepted', {}],
    ['timeout', {}],
    ['duplicate', {}],
    ['duplicate', { amount: 4716, total_amount: 4999 }],
    ['duplicate', { buyer_information: { ...result.buyer_information, name: '其他' } }],
  ] as const) {
    const sent: TransportRequest[] = []
    const client = new PartnerClient({
      ...config,
      maxRetries: 2,
      transport: {
        async send(req) {
          sent.push(req)
          if (reason === 'accepted') return reply(null, 202)
          if (req.method === 'POST' && reason === 'timeout') throw new TimeoutError(general.id)
          if (req.method === 'POST') return reply(general.failure.body, general.failure.status)
          return reply({ total_count: 1, fapiao_information: [{ ...result, ...changed }] })
        },
      },
    })
    const call = submitInvoice(client, { industry: 'general', input })
    if (reason === 'accepted') assert.deepEqual(await call, { source: 'accepted' })
    else if (Object.keys(changed).length) await assert.rejects(call, APIError)
    else assert.deepEqual(await call, { source: 'query', status: 'ISSUE_ACCEPTED' })
    assert.deepEqual(
      sent.map((r) => r.method),
      reason === 'accepted' ? ['POST'] : ['POST', 'GET'],
    )
    if (reason !== 'accepted')
      assert.equal(
        sent[1]!.target,
        '/v3/new-tax-control-fapiao/fapiao-applications/APPLY-TEST-000?sub_mchid=1900000101&fapiao_id=BILL-TEST-000',
      )
  }
})
