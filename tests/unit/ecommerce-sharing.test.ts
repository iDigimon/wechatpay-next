import { test } from 'node:test'
import assert from 'node:assert/strict'
import { privateDecrypt } from 'node:crypto'
import {
  ConfigurationError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  type EcommerceSharingCreateParams,
  type EcommerceSharingGetParams,
  type EcommerceSharingUnfreezeParams,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, run, v, verifyRequest } from '../helpers.js'
import {
  submitOrCheckEcommerceSharing,
  returnOrCheckEcommerceSharing,
} from '../../examples/ecommerce-sharing.js'

const options = { ...config, partnerType: 'platform' as const }
const prefix = 'v3.partner.ecommerce.profitSharing.'
function sample(key: string, variant = 'default') {
  return routes.find((r) => r.id === prefix + key && r.variant === variant)!
}
const key = sample('get').params as EcommerceSharingGetParams
const order = sample('get').success!
const split = sample('create').params as EcommerceSharingCreateParams
const [shop, user] = [split.receivers[0]!, split.receivers[1]!]
const [credited, closed] = order.receivers as [Record<string, unknown>, Record<string, unknown>]
const recovery = sample('returns.create')
const byOrder = sample('returns.get')
const byOriginal = sample('returns.get', 'outOrderNo')
const receive = sample('receivers.add')
const personal = sample('receivers.delete')
const rows = routes.filter((row) => row.id.startsWith(prefix) && row.variant === 'default')

function platformWith(payload: unknown) {
  return new PartnerClient({
    ...options,
    transport: {
      async send() {
        return reply(payload)
      },
    },
  })
}

test('平台分账 8 条接口均拒绝服务商、身份覆盖及普通分账的凭据', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply({})
    },
  }
  const provider = new PartnerClient({ ...config, transport })
  const platform = new PartnerClient({ ...options, transport })
  assert.equal(rows.length, 8)
  for (const row of rows) {
    await assert.rejects(run(provider, row.id, row.params), PermissionError)
    await assert.rejects(
      run(platform, row.id, { ...row.params, sp_mchid: config.mchId }),
      RequestValidationError,
    )
  }
  await assert.rejects(platform.profitSharing.orders.create(split as never), PermissionError)
  await assert.rejects(provider.profitSharing.orders.create(split as never), RequestValidationError)
  assert.equal(sends, 0)
})

test('分账前拒绝重复接收方、无效账号、无姓名商户和溢出总额', async () => {
  let sends = 0
  const sharing = new PartnerClient({
    ...options,
    transport: {
      async send() {
        sends++
        return reply({})
      },
    },
  }).ecommerce.profitSharing
  for (const receivers of [
    [],
    [shop, shop],
    [user, user],
    Array(51).fill(shop),
    [{ ...shop, receiver_name: undefined }],
    [{ ...shop, receiver_account: 'x' }],
    [{ ...user, receiver_account: 'a b' }],
    [{ ...user, type: 'PERSONAL_SUB_OPENID' }],
    [{ ...user, amount: 0 }],
    [{ ...user, amount: 1.5 }],
    [{ ...user, amount: Number.MAX_SAFE_INTEGER }, shop],
    [{ ...shop, description: 'a'.repeat(81) }],
    [{ ...shop, receiver_name: '商'.repeat(100) }],
  ]) {
    await assert.rejects(
      sharing.orders.create({ ...split, receivers } as never),
      RequestValidationError,
    )
  }
  for (const override of [
    { appid: 'wxA' },
    { sub_appid: 'wxA' },
    { finish: 1 },
    { finish: undefined },
    { out_order_no: 'ERR/1' },
    { transaction_id: 'x'.repeat(33) },
  ])
    await assert.rejects(
      sharing.orders.create({ ...split, ...override } as never),
      RequestValidationError,
    )
  await assert.rejects(sharing.finishOrder({ ...key, description: '' }), RequestValidationError)
  await assert.rejects(sharing.orders.amounts({ transaction_id: '../a' }), RequestValidationError)
  await assert.rejects(sharing.orders.get({ ...key, sub_mchid: 'INVALID' }), RequestValidationError)
  assert.equal(sends, 0)
})

test('单次允许 50 名接收方，不完结时允许分给出资商户，个人不必传姓名', async () => {
  const receivers = Array.from({ length: 49 }, (_, i) => ({
    ...user,
    receiver_account: 'person-' + i,
  }))
  const personal = receivers.map(({ type, receiver_account, amount, description }) => ({
    type,
    receiver_account,
    amount,
    description,
  }))
  const allocations = [{ ...shop, receiver_account: key.sub_mchid }, ...personal]
  const success = { ...order, status: 'PROCESSING', receivers: [] }
  const client = new PartnerClient({
    ...options,
    transport: {
      async send(req) {
        verifyRequest(req)
        const body = JSON.parse(req.body!.toString())
        assert.equal(body.receivers.length, 50)
        assert.equal(body.receivers[0].receiver_account, key.sub_mchid)
        assert.equal(body.receivers[1].receiver_name, undefined)
        assert.equal(body.appid, config.appId)
        return reply(success)
      },
    },
  })
  assert.deepEqual(
    await client.ecommerce.profitSharing.orders.create({
      ...split,
      receivers: allocations,
    } as EcommerceSharingCreateParams),
    success,
  )
})

test('finish 为真仅可分给平台商户，拒绝分给出资方、其他商户或个人', async () => {
  const row = sample('create', 'final')
  const sharing = platformWith(row.success).ecommerce.profitSharing
  for (const params of [
    { ...row.params, receivers: [user] },
    { ...row.params, receivers: [{ ...shop, receiver_account: '1900000017' }] },
    { ...row.params, sub_mchid: config.mchId },
  ])
    await assert.rejects(sharing.orders.create(params as never), RequestValidationError)
  assert.deepEqual(
    await sharing.orders.create(row.params as EcommerceSharingCreateParams),
    row.success,
  )
})

test('平台接收方增删和个人分账共用平台 AppID，商户不依赖 AppID', async () => {
  const { appId: _, ...withoutApp } = options
  let sends = 0
  const client = new PartnerClient({
    ...withoutApp,
    transport: {
      async send() {
        sends++
        return reply(receive.success)
      },
    },
  })
  for (const row of [sample('create'), sample('receivers.add', 'personal'), personal])
    await assert.rejects(run(client, row.id, row.params), ConfigurationError)
  for (const payload of [
    { account: 'bad' },
    { name: undefined },
    { relation_type: 'CUSTOM' },
    { sub_mchid: key.sub_mchid },
    { appid: 'wx123' },
  ])
    await assert.rejects(
      run(client, receive.id, { ...receive.params, ...payload }),
      RequestValidationError,
    )
  for (const payload of [
    { account: 'invalid account' },
    { name: '不传姓名' },
    { type: 'PERSONAL_SUB_OPENID' },
  ])
    await assert.rejects(
      run(client, personal.id, { ...personal.params, ...payload }),
      RequestValidationError,
    )
  assert.equal(sends, 0)
  assert.deepEqual(await run(client, receive.id, receive.params), receive.success)
  assert.equal(sends, 1)
})

test('按平台 FAQ 加密添加接收方姓名，签名覆盖实际密文，不记录姓名与账号', async () => {
  const events: unknown[] = []
  const ciphers: string[] = []
  const client = new PartnerClient({
    ...options,
    onRequest: (event) => {
      events.push(event)
    },
    transport: {
      async send(req) {
        verifyRequest(req)
        assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
        const { name, appid } = JSON.parse(req.body!.toString())
        ciphers.push(name)
        assert.equal(appid, config.appId)
        assert.equal(
          privateDecrypt(
            { key: v.platformPrivateKey, oaepHash: 'sha1' },
            Buffer.from(name, 'base64'),
          ).toString(),
          '个人姓名',
        )
        return reply(personal.success)
      },
    },
  })
  const input = { ...personal.params, relation_type: 'DISTRIBUTOR', name: '个人姓名' }
  for (let i = 0; i < 2; i++) await run(client, receive.id, input)
  assert.equal(input.name, '个人姓名')
  assert.equal(events.length, 2)
  assert.notEqual(ciphers[0], ciphers[1])
  assert.doesNotMatch(JSON.stringify(events), /个人姓名|openid_cat/)
})

test('回退申请与查询都要求唯一的原分账标识，单号、金额与回退商户须合法', async () => {
  const client = platformWith(null)
  for (const row of [recovery, byOrder]) {
    for (const override of [
      { order_id: undefined },
      { order_id: 'x x' },
      { order_id: 'x'.repeat(65) },
      { out_order_no: key.out_order_no },
      { out_return_no: 'r/1' },
      { out_return_no: 'R'.repeat(65) },
      { sub_mchid: 'bad' },
    ])
      await assert.rejects(
        run(client, row.id, { ...row.params, ...override }),
        RequestValidationError,
      )
  }
  for (const override of [
    { return_mchid: 'openid' },
    { amount: 0 },
    { amount: -1 },
    { amount: 1.4 },
    { description: '' },
    { transaction_id: 'x'.repeat(33) },
  ])
    await assert.rejects(
      run(client, recovery.id, { ...recovery.params, ...override }),
      RequestValidationError,
    )
})

async function invalid(row: ReturnType<typeof sample>, ...patches: Record<string, unknown>[]) {
  for (const patch of patches) {
    const client = platformWith({ ...row.success, ...patch })
    await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
  }
}

test('分账返回须核对原交易、二级商户、分账单号、接收账户、金额与描述', async () => {
  const create = sample('create')
  for (const row of [create, sample('get'), sample('unfreeze')]) {
    await invalid(
      row,
      { sub_mchid: '1' },
      { transaction_id: 'T1' },
      { out_order_no: 'S1' },
      { sub_appid: 'wx1' },
      { sp_mchid: '1' },
    )
  }
  await invalid(
    create,
    { receivers: [{ ...credited, receiver_account: '1' }] },
    { receivers: [{ ...credited, amount: 9 }] },
    { receivers: [{ ...credited, description: '篡改' }] },
    { status: 'FINISHED', receivers: [credited] },
  )
  const ok = { ...order, extra: true }
  assert.deepEqual(await run(platformWith(ok), create.id, create.params), ok)
})

test('明细按账户及明细单号去重。完结查询允许仅返回解冻金额和描述', async () => {
  const get = sample('get')
  await invalid(
    get,
    { status: undefined },
    { receivers: [] },
    {
      receivers: Array.from({ length: 51 }, (_, i) => ({
        ...credited,
        receiver_account: String(200 + i),
        detail_id: 'detail-' + i,
      })),
    },
    { receivers: [{ ...credited, result: 'PENDING' }] },
    { receivers: [{ ...credited, fail_reason: 'ACCOUNT_ABNORMAL' }] },
    { receivers: [credited, { ...closed, detail_id: credited.detail_id }] },
    { receivers: [credited, { ...credited, detail_id: 'different' }] },
    { receivers: [{ ...credited, receiver_account: 'x' }] },
    { receivers: [credited, { ...closed, amount: Number.MAX_SAFE_INTEGER }] },
    { receivers: [{ ...credited, amount: 0 }] },
    { receivers: [{ ...credited, finish_time: '2026-13-01' }] },
  )
  const row = sample('get', 'unfreeze')
  await invalid(row, { finish_amount: -1 }, { finish_amount: undefined })
  const extension = { ...order, status: 'FUTURE', unrecognized: true }
  assert.deepEqual(await run(platformWith(extension), get.id, get.params), extension)
})

test('回退响应核对两个原单号、回退单、金额与已知的原交易号，失败原因只随失败返回', async () => {
  for (const row of [byOrder, recovery]) {
    await invalid(
      row,
      { order_id: 'WRONG' },
      { out_return_no: 'WRONG' },
      { sub_mchid: '1' },
      { return_no: undefined },
      { fail_reason: 'TIME_OUT_CLOSED' },
    )
  }
  await invalid(byOriginal, { out_order_no: 'WRONG' })
  await invalid(
    recovery,
    { transaction_id: '1' },
    { amount: 9 },
    { return_mchid: '1' },
    { description: '变更说明' },
  )
})

test('全平台接收方与交易余额查询拒绝子商户串入和身份错配', async () => {
  await invalid(
    sample('remaining'),
    { transaction_id: '1' },
    { sub_mchid: key.sub_mchid },
    { unsplit_amount: -1 },
  )
  await invalid(
    receive,
    { account: 'x' },
    { account: '1900000108' },
    { type: 'PERSONAL_OPENID' },
    { relation_type: 'PLATFORM' },
    { sub_mchid: key.sub_mchid },
  )
  await invalid(
    personal,
    { account: 'another' },
    { account: 'a b' },
    { type: 'PERSONAL_SUB_OPENID' },
  )
})

function sequence(...results: unknown[]) {
  const calls: TransportRequest[] = []
  const client = new PartnerClient({
    ...options,
    maxRetries: 0,
    transport: {
      async send(req) {
        calls.push(req)
        const result = results.shift()
        if (result instanceof Error) throw result
        return reply(result)
      },
    },
  })
  return { client, calls }
}
const permitted = async () => true
const checkOnly = undefined
const balance = sample('remaining').success
const savedReturn = { ...recovery.params, out_order_no: key.out_order_no } as Parameters<
  typeof returnOrCheckEcommerceSharing
>[1]

test('示例先核对冻结金额和预占，分账超时只查原单，FINISHED 仍可能有失败明细', async () => {
  const { client, calls } = sequence(balance, new Error('socket closed'), order, order)
  const reserve = async (entry: { amount: number; number: string }) => {
    assert.equal(entry.amount, 23)
    assert.equal(entry.number, key.out_order_no)
    return true
  }
  for (let i = 0; i < 2; i++) {
    const row = await submitOrCheckEcommerceSharing(client, split, i === 0 ? reserve : checkOnly)
    assert.equal(row.status, 'FINISHED')
    assert.deepEqual(
      row.receivers.map((r) => r.result),
      ['SUCCESS', 'CLOSED'],
    )
  }
  assert.deepEqual(
    calls.map((r) => r.method),
    ['GET', 'POST', 'GET', 'GET'],
  )
  assert.equal(calls[2]!.target, calls[3]!.target)
  const insufficient = sequence({ ...balance, unsplit_amount: 22 })
  await assert.rejects(
    submitOrCheckEcommerceSharing(insufficient.client, split, permitted),
    /余额不足/,
  )
  assert.equal(insufficient.calls.length, 1)
})

test('示例补查核对已保存的明细，解冻回查另用完结单号', async () => {
  for (const receivers of [[credited], [{ ...credited, amount: 21 }, closed]]) {
    await assert.rejects(
      submitOrCheckEcommerceSharing(platformWith({ ...order, receivers }), split, checkOnly),
      ResponseValidationError,
    )
  }
  const row = sample('unfreeze')
  const answer = sample('get', 'unfreeze').success
  const { client, calls } = sequence(balance, row.success, answer)
  const params = row.params as EcommerceSharingUnfreezeParams
  assert.deepEqual(await submitOrCheckEcommerceSharing(client, params, permitted), answer)
  assert.equal(calls[1]!.target, row.target)
  assert.equal(
    new URL(calls[2]!.target, 'https://example.com').searchParams.get('out_order_no'),
    params.out_order_no,
  )
  await assert.rejects(
    submitOrCheckEcommerceSharing(
      platformWith({ ...answer, finish_description: '其他原因' }),
      params,
      checkOnly,
    ),
    ResponseValidationError,
  )
})

test('示例回退先核查已完成的商户明细，断线后只补查并按原申请核对金额', async () => {
  const { client, calls } = sequence(
    order,
    new Error('socket closed'),
    byOrder.success,
    byOrder.success,
  )
  assert.deepEqual(
    await returnOrCheckEcommerceSharing(client, savedReturn, permitted),
    byOrder.success,
  )
  assert.deepEqual(
    await returnOrCheckEcommerceSharing(client, savedReturn, checkOnly),
    byOrder.success,
  )
  assert.deepEqual(
    calls.map((r) => r.method),
    ['GET', 'POST', 'GET', 'GET'],
  )
  assert.equal(JSON.parse(calls[1]!.body!.toString()).transaction_id, key.transaction_id)
  const changed = sequence({ ...byOrder.success, amount: 9 })
  await assert.rejects(
    returnOrCheckEcommerceSharing(changed.client, savedReturn, checkOnly),
    ResponseValidationError,
  )
  const accepted = sequence(order, recovery.success)
  assert.equal(
    (await returnOrCheckEcommerceSharing(accepted.client, savedReturn, permitted)).result,
    'PROCESSING',
  )
})

test('示例阻止尚未完成、无法核对、个人、已关闭或超额的回退', async () => {
  for (const current of [
    { ...order, status: 'PROCESSING' },
    { ...order, order_id: 'DIFFERENT' },
    { ...order, receivers: [{ ...credited, type: 'PERSONAL_OPENID' }] },
    { ...order, receivers: [{ ...credited, result: 'CLOSED' }] },
    { ...order, receivers: [{ ...credited, amount: 7 }] },
  ]) {
    const { client, calls } = sequence(current)
    await assert.rejects(returnOrCheckEcommerceSharing(client, savedReturn, permitted), /原分账单/)
    assert.equal(calls.length, 1)
  }
})

test('示例在预占竞争中未取得提交权时只查原单', async () => {
  const { client, calls } = sequence(balance, order, order, byOrder.success)
  const alreadyReserved = async () => false
  assert.deepEqual(await submitOrCheckEcommerceSharing(client, split, alreadyReserved), order)
  assert.deepEqual(
    await returnOrCheckEcommerceSharing(client, savedReturn, async (entry) => {
      assert.equal(entry.kind, 'return')
      assert.equal(entry.creditedAmount, 20)
      assert.equal(entry.return_mchid, shop.receiver_account)
      return false
    }),
    byOrder.success,
  )
  assert.deepEqual(
    calls.map((req) => req.method),
    ['GET', 'GET', 'GET', 'GET'],
  )
})
