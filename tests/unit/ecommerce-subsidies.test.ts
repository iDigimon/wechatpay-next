import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PartnerClient,
  ResponseValidationError,
  RequestValidationError,
  ConnectionError,
  APIError,
  type EcommerceSubsidyReturnParams,
  type EcommerceSubsidyCreateParams,
} from '../../src/index.js'
import { config, reply, routes, run, verifyRequest } from '../helpers.js'
import { decideSubsidy, returnSubsidy } from '../../examples/ecommerce-subsidies.js'

const sample = (op: string) =>
  routes.find((row) => row.id === 'v3.partner.ecommerce.subsidies.' + op)!
const create = sample('create'),
  reverse = sample('return'),
  cancel = sample('cancel')
const original = create.params as EcommerceSubsidyCreateParams
const reversal = reverse.params as EcommerceSubsidyReturnParams

test('补差、回退、取消使用独立字段，金额按分校验，指定出资只能是一个足额账户', async () => {
  let calls = 0
  const provider = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply({})
      },
    },
  })
  const invalid = [
    ...[0, 1.5, -1, 500001, '1', NaN].map((amount) => ({ amount })),
    { description: 'x'.repeat(81) },
    { transaction_id: '1'.repeat(65) },
    { sub_mchid: 'no' },
    { subsidy_id: 'x' },
  ]
  for (const change of [...invalid, { out_subsidy_no: 'S/01' }, { out_subsidy_no: '\n' }])
    await assert.rejects(
      run(provider, create.id, { ...original, ...change }),
      RequestValidationError,
    )
  const account = { account: 'AVAILABLE', amount: 25 }
  for (const change of [
    { out_order_no: 'bad#id' },
    { refund_id: '' },
    { subsidy_id: '' },
    ...[
      [],
      [{}],
      [account, account],
      [{ ...account, amount: 24 }],
      [{ ...account, account: 'UNSETTLED' }],
    ].map((from) => ({ from })),
  ])
    await assert.rejects(
      run(provider, reverse.id, { ...reversal, ...change }),
      RequestValidationError,
    )
  for (const change of [{ amount: 1 }, { subsidy_id: 'S1' }, { description: ' ' }])
    await assert.rejects(
      run(provider, cancel.id, { ...cancel.params, ...change }),
      RequestValidationError,
    )
  assert.equal(calls, 0)
})

test('签名正确也要拒收跨单、错账、错误出资、不可能的结果和无效完成时间', async () => {
  let response: object = {}
  const provider = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(response)
      },
    },
  })
  const common = [
    { sub_mchid: '1234' },
    { sub_appid: 'wx9999999999999999' },
    { transaction_id: 'TX1' },
    { description: '其他订单' },
    { result: 'UNKNOWN' },
  ]
  const account = { account: 'UNAVAILABLE', amount: 25 }
  for (const [row, invalid] of [
    [
      create,
      [
        { amount: 76 },
        { amount: 500001 },
        { out_subsidy_no: 'OTHER' },
        { out_subsidy_no: 'S/01' },
        { success_time: '2026-02-29T00:00:00Z' },
        { subsidy_id: '' },
        { from: [null] },
      ],
    ],
    [
      reverse,
      [
        { out_order_no: 'NO' },
        { refund_id: '2222' },
        { refund_id: undefined },
        { subsidy_id: '999' },
        { from: [] },
        { from: [account, account] },
        { from: [{ ...account, amount: 24 }] },
        { from: [{ ...account, account: 'AVAILABLE' }] },
        { result: 'REFUND' },
      ],
    ],
    [cancel, [{ result: 'REFUND' }]],
  ] as const) {
    for (const patch of [...common, ...invalid]) {
      response = { ...row.success, ...patch }
      await assert.rejects(run(provider, row.id, row.params), ResponseValidationError)
    }
    for (const result of row === create ? ['SUCCESS', 'FAIL', 'REFUND'] : ['SUCCESS', 'FAIL']) {
      response = { ...row.success, result }
      assert.deepEqual(await run(provider, row.id, row.params), response)
    }
  }
})

test('补差写操作遇断线或系统异常不自动重放，业务方重入须保持原单号和原始参数', async () => {
  for (const row of [create, reverse, cancel]) {
    const sent: unknown[] = []
    const provider = new PartnerClient({
      ...config,
      maxRetries: 2,
      transport: {
        async send(req) {
          verifyRequest(req)
          sent.push(JSON.parse(req.body!.toString()))
          if (sent.length === 1) throw new Error('断线')
          if (sent.length === 2) return reply({ code: 'SYSTEM_ERROR', message: '系统错误' }, 500)
          return reply(row.success)
        },
      },
    })
    await assert.rejects(run(provider, row.id, row.params), ConnectionError)
    assert.equal(sent.length, 1)
    await assert.rejects(run(provider, row.id, row.params), APIError)
    assert.equal(sent.length, 2)
    assert.deepEqual(await run(provider, row.id, row.params), row.success)
    assert.deepEqual(sent, [row.body, row.body, row.body])
  }
})

const order = {
  sub_mchid: original.sub_mchid,
  transaction_id: original.transaction_id,
  maximum: 75,
  settled: true,
  refunded: false,
  sharingStarted: false,
  unfrozen: false,
}
const action = { amount: 75, out_subsidy_no: 'S-01', description: original.description }
const cancelAction = { cancel: true, description: '已退款取消补差' } as const

test('示例在结算后分账前锁定首次补差，发生退款后才可减额或取消', async () => {
  let calls = 0
  const provider = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        calls++
        const request = JSON.parse(req.body!.toString())
        if (req.target === cancel.target) return reply(cancel.success)
        return reply({ ...create.success, ...request })
      },
    },
  })
  const reserve = async () => true
  for (const patch of [
    { settled: false },
    { sharingStarted: true },
    { unfrozen: true },
    { maximum: 0 },
    { maximum: 500001 },
  ]) {
    await assert.rejects(decideSubsidy(provider, { ...order, ...patch }, action, reserve), /状态/)
  }
  for (const amount of [1, 76, 0])
    await assert.rejects(decideSubsidy(provider, order, { ...action, amount }, reserve), /金额/)
  await assert.rejects(decideSubsidy(provider, order, cancelAction, reserve), /未发生退款/)
  const refunded = { ...order, refunded: true }
  for (const item of [action, cancelAction])
    await assert.rejects(
      decideSubsidy(provider, refunded, item, async () => false),
      /已有申请/,
    )
  assert.equal(calls, 0)
  assert.deepEqual(await decideSubsidy(provider, order, action, reserve), create.success)
  assert.deepEqual(await decideSubsidy(provider, refunded, cancelAction, reserve), cancel.success)
  assert.equal(
    (await decideSubsidy(provider, refunded, { ...action, amount: 1 }, reserve)).result,
    'SUCCESS',
  )
  assert.equal(calls, 3)
})

test('补差可分批回退，按微信退款单去重，计入在途回退并核对出资账户余额', async () => {
  let calls = 0
  const provider = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return reply(reverse.success)
      },
    },
  })
  const settled = { ...original, result: 'SUCCESS' as const, subsidy_id: '3301' }
  const state = { reserved: 50, available: 25, refund_id: '3001' }
  const reserve = async () => true
  for (const patch of [
    { transaction_id: 'wrong' },
    { sub_mchid: '111' },
    { subsidy_id: 'other' },
    { result: 'FAIL' as const },
    { result: 'REFUND' as const },
  ]) {
    await assert.rejects(
      returnSubsidy(provider, { ...settled, ...patch }, reversal, state, reserve),
      /原补差单/,
    )
  }
  for (const patch of [
    { reserved: 51 },
    { reserved: -1 },
    { available: 24 },
    { refund_id: '' },
    { refund_id: 'wrong' },
  ]) {
    await assert.rejects(
      returnSubsidy(provider, settled, reversal, { ...state, ...patch }, reserve),
    )
  }
  assert.equal(calls, 0)
  const used = new Set<string>()
  const reserveOnce = async () => {
    if (used.has(state.refund_id)) return false
    used.add(state.refund_id)
    return true
  }
  const results = await Promise.allSettled([
    returnSubsidy(provider, settled, reversal, state, reserveOnce),
    returnSubsidy(provider, settled, reversal, state, reserveOnce),
  ])
  assert.equal(results.filter((item) => item.status === 'fulfilled').length, 1)
  assert.equal(calls, 1)
})
