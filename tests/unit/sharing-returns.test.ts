import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  APIError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type ProfitSharingOrder,
  type TransportRequest,
} from '../../src/index.js'
import { ExampleSharingReturns } from '../../examples/sharing-returns.js'
import { config, reply, routes, verifyRequest } from '../helpers.js'

const sub_mchid = '1900000109'
const order_id = '3008450000202612260000000001'
const out_order_no = 'Split_1@20261226'
const out_return_no = 'Return_1@20261226'
const intent = { out_return_no, return_mchid: '1900000123', amount: 25, description: '顾客退款' }
const receiver = {
  type: 'MERCHANT_ID' as const,
  account: intent.return_mchid,
  amount: 30,
  description: '分账',
  result: 'SUCCESS',
  detail_id: '560001',
  create_time: '2026-12-26T07:30:00+08:00',
  finish_time: '2026-12-26T07:30:01+08:00',
}
const order: ProfitSharingOrder = {
  order_id,
  out_order_no,
  transaction_id: '4200000000202612250000000001',
  state: 'FINISHED',
  receivers: [receiver],
}
function expected(partner = false) {
  const id = partner ? 'v3.partner.profitSharing.returns.create' : 'v3.profitSharing.returns.create'
  return routes.find((row) => row.id === id && row.variant === 'default')!.success!
}

for (const partner of [false, true]) {
  const role = partner ? '服务商' : '直连'
  const Client = partner ? PartnerClient : WeChatPay
  const owner = partner ? { sub_mchid } : {}
  const create = { ...intent, ...owner, out_order_no }
  const query = { ...owner, out_order_no, out_return_no }
  const row = expected(partner)

  test(role + '分账回退只接受一种原单标识，拒绝越权、非法单号及非整数金额', async () => {
    let sends = 0
    const client = new Client({
      ...config,
      transport: {
        async send() {
          sends++
          return reply(row)
        },
      },
    })
    const returns = client.profitSharing.returnOrders
    const badIdentifier = ['', 'A'.repeat(65), 'A|B', 'A/B', '单号', 'A B', 'A&B', 'A?B']
    for (const patch of [
      { order_id },
      { out_order_no: undefined },
      { out_order_no: undefined, order_id: 'x'.repeat(65) },
      ...badIdentifier.map((out_order_no) => ({ out_order_no })),
      ...[0, -1, 1.2, Number.MAX_SAFE_INTEGER + 1, '1'].map((amount) => ({ amount })),
      { return_mchid: 'openid' },
      { return_mchid: '' },
      { description: '' },
      { description: 'a'.repeat(81) },
      { sub_mchid: partner ? undefined : sub_mchid },
      { mchid: '1900000001' },
    ])
      await assert.rejects(returns.create({ ...create, ...patch } as never), RequestValidationError)
    for (const value of badIdentifier) {
      await assert.rejects(
        returns.create({ ...create, out_return_no: value } as never),
        RequestValidationError,
      )
      await assert.rejects(
        returns.get({ ...query, out_return_no: value } as never),
        RequestValidationError,
      )
    }
    for (const patch of [
      { order_id },
      { out_order_no: undefined },
      { out_order_no: 'A/B' },
      { sub_mchid: partner ? '' : sub_mchid },
    ])
      await assert.rejects(returns.get({ ...query, ...patch } as never), RequestValidationError)
    assert.equal(sends, 0)
  })

  test(role + '分账回退核对已验签的单号、商户、金额、描述，接受后续状态与扩展字段', async () => {
    let patch: Record<string, unknown> = {}
    const client = new Client({
      ...config,
      transport: {
        async send() {
          return reply({ ...row, ...patch })
        },
      },
    })
    const { create: apply, get } = client.profitSharing.returnOrders
    for (patch of [
      { order_id: undefined },
      { return_id: '' },
      { return_mchid: 'open-id' },
      { out_order_no: 'other' },
      { out_return_no: 'other' },
      { amount: 0 },
      { amount: 1.5 },
      { amount: '25' },
      { result: '' },
      { fail_reason: 42 },
      { create_time: '2026-02-29T01:20:00Z' },
      { finish_time: 'invalid' },
      { sub_mchid: partner ? '999' : sub_mchid },
      ...(partner ? [{ sub_mchid: undefined }] : [{ sp_mchid: '1900000001' }]),
    ]) {
      await assert.rejects(apply(create as never), ResponseValidationError)
      await assert.rejects(get(query as never), ResponseValidationError)
    }
    for (patch of [{ amount: 26 }, { description: '其他原因' }, { return_mchid: '1900000999' }])
      await assert.rejects(apply(create as never), ResponseValidationError)
    patch = { order_id: 'other' }
    await assert.rejects(apply({ ...intent, ...owner, order_id } as never), ResponseValidationError)
    for (const result of ['PROCESSING', 'SUCCESS', 'FAILED', 'NEW_STATE']) {
      patch = {
        result,
        extra: true,
        ...(result === 'FAILED' ? { fail_reason: 'BALANCE_NOT_ENOUGH' } : {}),
      }
      assert.deepEqual(await get(query as never), { ...row, ...patch })
    }
  })

  test(role + '原分账单号含竖线可用微信分账单号申请，再用原商户单号查询', async () => {
    const original = 'Split|1@20261226'
    const requests: TransportRequest[] = []
    const { appId: _app, ...without } = config
    const pay = new Client({
      ...without,
      transport: {
        async send(req) {
          requests.push(req)
          return reply({ ...row, out_order_no: original })
        },
      },
    })
    const returns = pay.profitSharing.returnOrders
    await returns.create({ ...owner, ...intent, order_id } as never)
    await returns.get({ ...query, out_order_no: original } as never)
    assert.equal(requests.length, 2)
    assert.equal(
      requests[1]!.target,
      '/v3/profitsharing/return-orders/Return_1%4020261226?' +
        (partner ? 'sub_mchid=1900000109&' : '') +
        'out_order_no=Split%7C1%4020261226',
    )
    for (const req of requests) verifyRequest(req)
  })
}

test('分账回退示例只允许已完成的成功商户接收方，重复请求只查询且计入累计回退额', async () => {
  const calls: string[] = []
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.method)
        return reply(expected())
      },
    },
  })
  assert.throws(
    () => new ExampleSharingReturns({ client, order: { ...order, state: 'PROCESSING' } }),
    /未完成/,
  )
  for (const patch of [
    { result: 'CLOSED' },
    { type: 'PERSONAL_OPENID' as const },
    { account: '1900000234' },
  ]) {
    const ledger = new ExampleSharingReturns({
      client,
      order: { ...order, receivers: [{ ...receiver, ...patch }] },
    })
    await assert.rejects(ledger.submitOrCheck(intent), /成功分账/)
  }
  assert.equal(calls.length, 0)
  const ledger = new ExampleSharingReturns({ client, order })
  const identical = await Promise.all([
    ledger.submitOrCheck(intent),
    ledger.submitOrCheck({ ...intent }),
  ])
  assert.deepEqual(identical, [expected(), expected()])
  await assert.rejects(ledger.submitOrCheck({ ...intent, amount: 12 }), /冲突/)
  await assert.rejects(ledger.submitOrCheck({ ...intent, out_return_no: 'new', amount: 6 }), /超出/)
  assert.deepEqual(calls, ['POST', 'GET'])
})

test('服务商示例按原单补查，不重复发起超时或处理中的分账回退', async () => {
  for (const timeout of [false, true]) {
    const requests: TransportRequest[] = []
    const client = new PartnerClient({
      ...config,
      maxRetries: 2,
      timeout: 1_000,
      transport: {
        async send(req) {
          requests.push(req)
          if (req.method === 'POST') {
            if (timeout) return new Promise<Response>(() => {})
            return reply({ ...expected(true), result: 'PROCESSING' })
          }
          return reply(expected(true))
        },
      },
    })
    const child = { ...order, sub_mchid }
    assert.throws(
      () => new ExampleSharingReturns({ client, order: child, sub_mchid: '999' }),
      /归属/,
    )
    const ledger = new ExampleSharingReturns({ client, order: child, sub_mchid })
    const local = { ...intent }
    const result = ledger.submitOrCheck(local)
    local.amount = 99
    child.out_order_no = 'other'
    assert.equal((await result).result, 'SUCCESS')
    assert.deepEqual(
      requests.map((req) => req.method),
      ['POST', 'GET'],
    )
    assert.deepEqual(JSON.parse(requests[0]!.body!.toString()), { ...intent, sub_mchid, order_id })
    assert.equal(
      requests[1]!.target,
      '/v3/profitsharing/return-orders/Return_1%4020261226?sub_mchid=1900000109&out_order_no=Split_1%4020261226',
    )
  }
})

test('分账回退补查失败或与原申请冲突时仍保留额度与原单号', async () => {
  const calls: string[] = []
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.method)
        if (req.method === 'POST') throw new Error('断连')
        if (calls.length === 2) return reply({ code: 'RESOURCE_NOT_EXISTS' }, 404)
        if (calls.length === 3) return reply({ ...expected(), amount: 26 })
        return reply(expected())
      },
    },
  })
  const ledger = new ExampleSharingReturns({ client, order })
  await assert.rejects(ledger.submitOrCheck(intent), APIError)
  await assert.rejects(ledger.submitOrCheck(intent), ResponseValidationError)
  await assert.rejects(ledger.submitOrCheck({ ...intent, out_return_no: 'another' }), /超出/)
  assert.equal((await ledger.submitOrCheck(intent)).result, 'SUCCESS')
  assert.deepEqual(calls, ['POST', 'GET', 'GET', 'GET'])
})

test('分账回退按商户回退单号绑定微信回退单号，终态不可倒退', async () => {
  let patch: Record<string, unknown> = {}
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply({ ...expected(), ...patch })
      },
    },
  })
  const ledger = new ExampleSharingReturns({ client, order })
  await assert.rejects(ledger.submitOrCheck({ ...intent, description: '' }), RequestValidationError)
  await ledger.submitOrCheck(intent)
  for (patch of [{ return_id: 'another' }, { result: 'PROCESSING' }, { result: 'FAILED' }])
    await assert.rejects(ledger.submitOrCheck(intent), ResponseValidationError)
})

test('分账回退每笔原分账单最多发起 50 次，同号复查不消耗次数', async () => {
  let sends = 0
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        if (req.method === 'POST') sends++
        const no =
          req.method === 'GET'
            ? req.target.split('?')[0]!.split('/').at(-1)!
            : JSON.parse(req.body!.toString()).out_return_no
        return reply({ ...expected(), amount: 1, out_return_no: no, return_id: 'WX' + no })
      },
    },
  })
  const ledger = new ExampleSharingReturns({
    client,
    order: { ...order, receivers: [{ ...receiver, amount: 100 }] },
  })
  const request = { ...intent, amount: 1 }
  for (let n = 1; n <= 50; n++) await ledger.submitOrCheck({ ...request, out_return_no: 'R' + n })
  assert.equal((await ledger.submitOrCheck({ ...request, out_return_no: 'R50' })).result, 'SUCCESS')
  await assert.rejects(ledger.submitOrCheck({ ...request, out_return_no: 'R51' }), /超出/)
  assert.equal(sends, 50)
})

test('未知结果保留预留金额，只有确认 FAILED 才可换单号重试超时关闭的回退', async () => {
  const writes: string[] = []
  let result = 'NEW_STATE'
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        if (req.method === 'POST') {
          const no = JSON.parse(req.body!.toString()).out_return_no
          writes.push(no)
          if (no === 'next') return reply({ ...expected(), out_return_no: no, return_id: 'second' })
        }
        return reply({ ...expected(), result, fail_reason: 'TIME_OUT_CLOSED' })
      },
    },
  })
  const ledger = new ExampleSharingReturns({ client, order })
  const next = { ...intent, out_return_no: 'next' }
  assert.equal((await ledger.submitOrCheck(intent)).result, 'NEW_STATE')
  await assert.rejects(ledger.submitOrCheck(next), /超出/)
  result = 'PROCESSING'
  assert.equal((await ledger.submitOrCheck(intent)).result, 'PROCESSING')
  await assert.rejects(ledger.submitOrCheck(next), /超出/)
  result = 'FAILED'
  assert.equal((await ledger.submitOrCheck(intent)).fail_reason, 'TIME_OUT_CLOSED')
  assert.equal((await ledger.submitOrCheck(intent)).result, 'FAILED')
  assert.equal((await ledger.submitOrCheck(next)).result, 'SUCCESS')
  assert.deepEqual(writes, [out_return_no, 'next'])
})
