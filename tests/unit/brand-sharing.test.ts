import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  ConfigurationError,
  ResponseValidationError,
  RequestValidationError,
  ConnectionError,
  type BrandSharingCreateParams,
  type BrandSharingCreated,
  type BrandSharingOrder,
} from '../../src/index.js'
import { config, reply, verifyRequest, routes } from '../helpers.js'
import {
  submitBrandSharing,
  checkBrandSharing,
  returnBrandSharing,
} from '../../examples/brand-sharing.js'

const sample = (suffix: string, variant = 'default') =>
  routes.find((r) => r.id === 'v3.partner.brand.profitSharing.' + suffix && r.variant === variant)!
const split = sample('create').params as BrandSharingCreateParams
const { sub_mchid, out_order_no, transaction_id, brand_mchid } = split
const key = { sub_mchid, out_order_no, transaction_id }
const order = sample('get').success as BrandSharingOrder
const credited = order.receivers[0]!
const supplier = split.receivers[0]!
const req = {
  sub_mchid,
  out_order_no,
  out_return_no: 'R2026121401',
  return_mchid: supplier.account,
  amount: 200,
  description: '退货',
}
const subUser = {
  type: 'PERSONAL_SUB_OPENID',
  account: 'oBrand01',
  description: '服务',
  amount: 1,
} as const
const user = { ...subUser, type: 'PERSONAL_OPENID', account: 'oPartner' } as const
test('品牌分账按原收款方校验，接收方限额、互斥应用、加密名称和完结标记在发出前检查', async () => {
  let calls = 0
  const transport = {
    async send() {
      calls++
      return reply({})
    },
  }
  const { profitSharing: api } = new PartnerClient({ ...config, transport }).brand
  for (const bad of [
    { brand_mchid: config.mchId },
    { sub_mchid: config.mchId },
    { appid: 'wx1' },
    { transaction_id: 'a/b' },
    { out_order_no: 'a b' },
    { finish: true, receivers: [{ ...supplier, account: sub_mchid }] },
    { receivers: [subUser] },
    { receivers: [user, subUser], sub_appid: 'wxBrand' },
    { receivers: [user, { ...subUser, account: user.account }], sub_appid: config.appId },
    { receivers: [supplier, supplier] },
    { receivers: Array.from({ length: 51 }, (_, i) => ({ ...user, account: 'o' + i })) },
    { receivers: [{ ...supplier, amount: Number.MAX_SAFE_INTEGER }, user] },
    ...[
      { amount: 0 },
      { amount: 0.1 },
      { account: 'openid' },
      { name: undefined },
      { name: '名'.repeat(200) },
    ].map((extra) => ({ receivers: [{ ...supplier, ...extra }] })),
  ])
    await assert.rejects(api.orders.create({ ...split, ...bad } as never), RequestValidationError)
  for (const bad of [
    { ...req, order_id: order.order_id },
    { ...req, order_id: 'bad id', out_order_no: undefined },
    { ...req, out_order_no: undefined },
    { ...req, out_return_no: 'bad|id' },
  ])
    await assert.rejects(api.returnOrders.create(bad as never), RequestValidationError)
  await assert.rejects(
    api.receivers.delete({ brand_mchid, type: 'MERCHANT_ID', account: 'oops' }),
    RequestValidationError,
  )
  const { appId: _, ...noApp } = config
  const without = new PartnerClient({ ...noApp, transport }).brand.profitSharing
  await assert.rejects(
    without.orders.create({ ...split, receivers: [user] } as never),
    ConfigurationError,
  )
  await assert.rejects(
    without.receivers.delete({ brand_mchid, type: 'MERCHANT_ID', account: '123' }),
    ConfigurationError,
  )
  assert.equal(calls, 0)
})
test('分账可将品牌主作为收款方，未完结可分给原出资方，按接收账号比对回包不依赖顺序', async () => {
  const input = {
    ...split,
    sub_mchid: brand_mchid,
    receivers: [supplier, { ...supplier, account: brand_mchid }],
  }
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        return reply({
          ...order,
          brand_mchid,
          sub_mchid: brand_mchid,
          receivers: [{ ...credited, detail_id: 'T2', account: brand_mchid }, credited],
        })
      },
    },
  })
  const result = await client.brand.profitSharing.orders.create(input as BrandSharingCreateParams)
  assert.equal(result.receivers.length, 2)
})
test('正确签名下仍拒绝原单、品牌、接收方明细或回退结果错误', async () => {
  let body: unknown
  const api = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(body)
      },
    },
  }).brand.profitSharing
  for (const bad of [
    { sub_mchid: '9' },
    { brand_mchid: '888' },
    { sp_mchid: '1' },
    { transaction_id: 'wrong' },
    { sub_appid: 'wxFake' },
    { receivers: [] },
    { receivers: [credited, credited] },
    ...[
      { result: 'PENDING' },
      { amount: 501 },
      { account: '1999' },
      { account: 'o2' },
      { description: 'changed' },
      { fail_reason: 'NO_AUTH' },
    ].map((x) => ({ receivers: [{ ...credited, ...x }] })),
  ]) {
    body = { ...order, brand_mchid, ...bad }
    await assert.rejects(api.orders.create(split), ResponseValidationError)
  }
  for (const bad of [
    { status: undefined },
    { status: 'FINISHED', receivers: [] },
    { out_order_no: 'X' },
    { receivers: [credited, { ...credited, account: '128' }] },
  ]) {
    body = { ...order, ...bad }
    await assert.rejects(api.orders.get(key), ResponseValidationError)
  }
  for (const bad of [
    { amount: 201 },
    { return_mchid: '123' },
    { out_return_no: 'R2' },
    { fail_reason: 'ACCOUNT_ABNORMAL' },
    { result: 'FAILED' },
  ]) {
    body = { ...sample('returns.create').success, ...bad }
    await assert.rejects(api.returnOrders.create(req), ResponseValidationError)
  }
  body = { brand_mchid, max_ratio: 10001 }
  await assert.rejects(api.brandConfigs({ brand_mchid }), ResponseValidationError)
  body = { transaction_id: 'wrong', unsplit_amount: 1 }
  await assert.rejects(api.orders.amounts({ transaction_id }), ResponseValidationError)
})
test('品牌分账处理中允许部分明细，终态须逐笔匹配，关闭与成功可乱序返回', async () => {
  const row = sample('create', 'brand-openid')
  const input = row.params as BrandSharingCreateParams
  const result = row.success as BrandSharingCreated
  const first = result.receivers[0]!
  const closed = { ...result.receivers[1]!, result: 'CLOSED', fail_reason: 'NO_AUTH' }
  let body: unknown
  const api = new PartnerClient({
    ...config,
    transport: { send: async () => reply(body) },
  }).brand.profitSharing
  for (const receivers of [
    [first],
    [first, { ...first, detail_id: closed.detail_id }],
    [first, { ...closed, detail_id: first.detail_id }],
    [first, { ...closed, amount: closed.amount + 1 }],
    [first, { ...closed, type: 'PERSONAL_OPENID' }],
  ]) {
    body = { ...result, status: 'FINISHED', receivers }
    await assert.rejects(api.orders.create(input), ResponseValidationError)
  }
  for (body of [
    { ...result, receivers: [first] },
    { ...result, status: 'FINISHED', receivers: [closed, first] },
  ])
    assert.deepEqual(await api.orders.create(input), body)
})
test('示例先查余额、比例和原交易，断线后保留提交权，不自动重新执行分账', async () => {
  let posted = 0
  const client = new PartnerClient({
    ...config,
    maxRetries: 2,
    transport: {
      async send(r) {
        verifyRequest(r)
        if (r.target.includes('brand-configs')) return reply({ brand_mchid, max_ratio: 3000 })
        if (r.target.endsWith('amounts')) return reply({ transaction_id, unsplit_amount: 500 })
        if (r.method === 'GET') return reply(order)
        posted++
        if (r.target.endsWith('finish-order')) return reply(sample('unfreeze').success)
        throw new ConnectionError('brand')
      },
    },
  })
  await assert.rejects(
    submitBrandSharing(client, split, async () => false),
    /未获/,
  )
  await assert.rejects(
    submitBrandSharing(
      client,
      { ...split, receivers: [{ ...supplier, amount: 501 }] } as BrandSharingCreateParams,
      async () => true,
    ),
    /超出/,
  )
  await assert.rejects(
    submitBrandSharing(client, split, async (request, ratio) => {
      assert.deepEqual(request, split)
      assert.equal(ratio, 3000)
      return true
    }),
    ConnectionError,
  )
  assert.deepEqual(await checkBrandSharing(client, key), order)
  assert.equal(posted, 1)
  assert.deepEqual(
    await submitBrandSharing(
      client,
      { ...key, out_order_no: 'F20261214', description: '解冻' },
      async () => true,
    ),
    sample('unfreeze').success,
  )
})
test('仅向已成功的原商户接收方回退，重复提交时保留单号查询金额', async () => {
  const sent: string[] = []
  let answer = sample('returns.get').success!
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(r) {
        sent.push(r.method)
        return reply(answer)
      },
    },
  })
  for (const bad of [{ amount: 501 }, { return_mchid: '111' }, { out_order_no: 'S2' }])
    await assert.rejects(
      returnBrandSharing(client, order, { ...req, ...bad }, async () => true),
      /不一致/,
    )
  await assert.rejects(
    returnBrandSharing(client, { ...order, status: 'PROCESSING' }, req, async () => true),
    /不一致/,
  )
  assert.deepEqual(
    await returnBrandSharing(client, order, req, async (_, amount) => amount === 500),
    answer,
  )
  assert.deepEqual(await returnBrandSharing(client, order, req, async () => false), answer)
  answer = { ...answer, amount: 201 }
  await assert.rejects(
    returnBrandSharing(client, order, req, async () => false),
    /不一致/,
  )
  assert.deepEqual(sent, ['POST', 'GET', 'GET'])
})
