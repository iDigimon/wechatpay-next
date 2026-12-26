import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import {
  checkWithdrawal,
  submitWithdrawal,
  type WithdrawalOrder,
} from '../../examples/ecommerce-withdrawals.js'
import { config, reply, routes, run, verifyRequest } from '../helpers.js'

const prefix = 'v3.partner.ecommerce.withdrawals.'
const withdrawals = routes.filter((row) => row.id.startsWith(prefix))
const sample = (method: string) => withdrawals.find((row) => row.id === prefix + method)!
const own = sample('create')
const sub = sample('subMerchants.create')
const day = sample('dayEnd.create')
const byNumber = sample('getByOutRequestNo')
const byId = sample('getByWithdrawId')
const subByNumber = sample('subMerchants.getByOutRequestNo')
const subById = sample('subMerchants.getByWithdrawId')
const dayQuery = sample('dayEnd.get')
const maximum = 80_000_000_000
function platform(send: (request: TransportRequest) => Promise<Response>) {
  return new PartnerClient({ ...config, partnerType: 'platform', transport: { send } })
}

test('仅平台商户可调用八条提现路由，按出款主体及单号选择路径和签名参数', async () => {
  assert.equal(withdrawals.length, 8)
  for (const row of withdrawals) {
    const sent: TransportRequest[] = []
    for (const partnerType of partnerTypes) {
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send(request) {
            sent.push(request)
            return reply(row.success)
          },
        },
      })
      const call = run(client, row.id, row.params)
      if (partnerType === 'platform') assert.deepEqual(await call, row.success)
      else await assert.rejects(call, PermissionError)
    }
    assert.equal(sent.length, 1)
    const req = sent[0]!
    verifyRequest(req)
    assert.equal(req.target, row.target)
    assert.equal(req.method, row.body ? 'POST' : 'GET')
    assert.deepEqual(req.body ? JSON.parse(req.body.toString()) : null, row.body)
  }
})

test('预约提现以分传入，单笔最高八亿元，平台须指定账户，二级商户可省略', async () => {
  const sent: Record<string, unknown>[] = []
  const api = platform(async (req) => {
    const body = JSON.parse(req.body!.toString())
    sent.push(body)
    return reply(
      body.calculate_amount_type ? day.success : body.sub_mchid ? sub.success : own.success,
    )
  }).merchant.fund.withdraw
  const number = String(own.params.out_request_no)
  for (const account_type of ['BASIC', 'FEES', 'OPERATION'] as const)
    await api.create({
      amount: maximum,
      out_request_no: number,
      account_type,
      bank_memo: 'a9汉'.padEnd(32, '汉'),
    })
  const sub_mchid = String(sub.params.sub_mchid)
  await platform(async (req) => {
    const body = JSON.parse(req.body!.toString())
    sent.push(body)
    return reply(
      body.calculate_amount_type ? day.success : body.sub_mchid ? sub.success : own.success,
    )
  }).ecommerce.fund.withdraw.create({
    sub_mchid,
    out_request_no: String(sub.params.out_request_no),
    amount: 1,
  })
  await platform(async (req) => {
    const body = JSON.parse(req.body!.toString())
    sent.push(body)
    return reply(
      body.calculate_amount_type ? day.success : body.sub_mchid ? sub.success : own.success,
    )
  }).platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create({
    sub_mchid,
    out_request_no: String(day.params.out_request_no),
    calculate_amount_type: 'ONLY_DAY_END_BALANCE',
    reserve_amount: 0,
  })
  assert.equal(sent[0]?.amount, maximum)
  assert(!('account_type' in sent[3]!))
  assert.equal(sent[4]?.reserve_amount, 0)
})

test('拒绝错用账户、金额、附言、通知地址和单号，日终预约不可指定提现金额', async () => {
  let calls = 0
  const client = platform(async () => {
    calls++
    return reply({})
  })
  for (const row of withdrawals) {
    const invalid: Record<string, unknown>[] = [{ sp_mchid: config.mchId }]
    if (row.params.sub_mchid) invalid.push({ sub_mchid: undefined }, { sub_mchid: 'abc' })
    else invalid.push({ sub_mchid: '123' })
    if (row.params.out_request_no)
      for (const out_request_no of ['', 'A_B', 'W/1', '1'.repeat(33), undefined])
        invalid.push({ out_request_no })
    if (row.params.withdraw_id)
      for (const withdraw_id of ['', '.', '..', 'W/1', 'W 1', '1'.repeat(129), undefined])
        invalid.push({ withdraw_id })
    if (!row.body) invalid.push({ withdraw_id: '123', out_request_no: '456' })
    else {
      invalid.push(
        { remark: '字'.repeat(57) },
        { bank_memo: 'a b' },
        { bank_memo: '提现!' },
        { bank_memo: '字'.repeat(33) },
        { notify_url: 'http://merchant.example' },
        { notify_url: 'https://merchant.example?secret=1' },
      )
      if (row === day)
        invalid.push(
          { account_type: 'BASIC' },
          { amount: 1 },
          { calculate_amount_type: 'CURRENT' },
          { reserve_amount: -1 },
          { reserve_amount: 1.5 },
        )
      else {
        for (const amount of [0, -1, 1.5, '1', maximum + 1, Number.MAX_SAFE_INTEGER + 1])
          invalid.push({ amount })
        invalid.push({ account_type: 'AVAILABLE' }, { reserve_amount: 1 })
        if (row === own) invalid.push({ account_type: undefined })
      }
    }
    for (const patch of invalid)
      await assert.rejects(run(client, row.id, { ...row.params, ...patch }), RequestValidationError)
  }
  assert.equal(calls, 0)
})

test('验签通过仍须核对平台、二级商户、两种单号、金额、卡号后四位和更新时间', async () => {
  let response: object = {}
  const client = platform(async () => reply(response))
  for (const row of withdrawals) {
    const invalid: Record<string, unknown>[] = [
      { sp_mchid: '1999999999' },
      { sub_mchid: '1999999999' },
      { sub_appid: 'wx9999999999999999' },
      { sp_appid: config.appId },
      { out_request_no: 'bad_no' },
      { withdraw_id: 'bad/id' },
      { withdraw_id: undefined },
    ]
    if (row.params.withdraw_id) invalid.push({ withdraw_id: 'other' })
    else invalid.push({ out_request_no: 'other' })
    if (row === own || row === sub)
      invalid.push({ amount: 2 }, { account_type: 'FEES' }, { total_amount: 500 })
    else {
      invalid.push(
        { status: 'UNKNOWN' },
        { account_number: '12AB' },
        { account_number: '123' },
        { account_type: 'UNKNOWN' },
        { update_time: '2026-12-01T00:00:00Z' },
        { create_time: '2026-02-29T00:00:00Z' },
      )
      if (row === day || row === dayQuery)
        invalid.push(
          { total_amount: 0 },
          { amount: 500 },
          { status: 'CREATED', reason: '银行退票' },
          { status: 'FINISHED', success_amount: 500, reason: '银行退票' },
          { total_amount: maximum + 1 },
          { success_amount: -1 },
          { fail_amount: 0.5 },
          { refund_amount: 501 },
          { success_amount: 400, fail_amount: 100, refund_amount: 1 },
          { status: 'FINISHED', success_amount: 499 },
          { status: 'ABNORMAL' },
          { status: 'CREATED', success_amount: 1 },
        )
      else
        invalid.push(
          { amount: 0 },
          { total_amount: 500 },
          { refund_amount: 500 },
          { amount: maximum + 1 },
          { reason: '银行退票' },
          { solution: '修改银行资料' },
          { reason: undefined },
        )
    }
    for (const patch of invalid) {
      response = { ...row.success, ...patch }
      await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
    }
  }
})

test('普通预约成功后仍可退票，日终预约退票冲减成功额，允许分项缺省及新增字段', async () => {
  let response: object = {}
  const client = platform(async () => reply(response))
  for (const row of [byNumber, byId, subByNumber, subById]) {
    for (const status of ['INIT', 'CREATE_SUCCESS', 'SUCCESS', 'REFUND', 'FAIL', 'CLOSE']) {
      const failed = ['REFUND', 'FAIL', 'CLOSE'].includes(status)
      response = {
        ...row.success,
        status,
        reason: failed ? '账户异常' : '',
        ...(failed && !row.params.sub_mchid ? { solution: '请核实账户' } : {}),
        extra: true,
      }
      assert.deepEqual(await run(client, row.id, row.params), response)
    }
  }
  for (const patch of [
    { status: 'CREATED' },
    { status: 'PROCESSING', success_amount: 100 },
    { status: 'FINISHED', success_amount: 500 },
    {
      status: 'ABNORMAL',
      success_amount: 300,
      fail_amount: 100,
      refund_amount: 100,
      reason: '失败及退票',
    },
    {
      status: 'ABNORMAL',
      success_amount: undefined,
      fail_amount: undefined,
      refund_amount: undefined,
    },
  ]) {
    response = JSON.parse(JSON.stringify({ ...dayQuery.success, ...patch }))
    assert.deepEqual(await run(client, dayQuery.id, dayQuery.params), response)
  }
})

test('三种预约写超时均不重放', async () => {
  await Promise.all(
    [own, sub, day].map(async (row) => {
      let sent = 0
      const client = platform(async () => {
        sent++
        return new Promise<Response>(() => {})
      })
      await assert.rejects(
        run(client, row.id, row.params, { timeout: 250, maxRetries: 2 }),
        TimeoutError,
      )
      assert.equal(sent, 1)
    }),
  )
})

const orders: [WithdrawalOrder, typeof own, typeof own, typeof own][] = [
  [{ kind: 'platform', request: own.params } as WithdrawalOrder, own, byNumber, byId],
  [{ kind: 'subMerchant', request: sub.params } as WithdrawalOrder, sub, subByNumber, subById],
  [{ kind: 'dayEnd', request: day.params } as WithdrawalOrder, day, dayQuery, day],
]

test('示例先持久化，拒绝重复提交，断线或系统错误只按原商户单号补查', async () => {
  for (const [order, write, recover, normal] of orders) {
    for (const issue of ['断线', '系统错误', '受理']) {
      const targets: string[] = []
      const client = platform(async (req) => {
        targets.push(req.target)
        if (req.method === 'GET') return reply(issue === '受理' ? normal.success : recover.success)
        if (issue === '断线') throw new Error('断线')
        if (issue === '系统错误') return reply({ code: 'SYSTEM_ERROR', message: '系统错误' }, 500)
        return reply(write.success)
      })
      await assert.rejects(
        submitWithdrawal(client, order, async () => false),
        /已有预约/,
      )
      assert.equal(targets.length, 0)
      const row = await submitWithdrawal(client, order, async (saved) => {
        assert.deepEqual(saved, order)
        return true
      })
      const expected = issue === '受理' ? normal : recover
      assert.deepEqual(row, expected.success)
      assert.deepEqual(
        targets,
        expected === write ? [write.target] : [write.target, expected.target],
      )
    }
  }
})

test('示例补查同时比对本地单号、微信单号、金额及指定账户，失败时保留未决记录', async () => {
  for (const [order, , query] of orders) {
    for (const patch of order.kind === 'dayEnd'
      ? [{ withdraw_id: 'other' }]
      : [{ out_request_no: 'other' }, { account_type: 'FEES' }, { amount: 1 }]) {
      const client = platform(async () => reply({ ...query.success, ...patch }))
      await assert.rejects(
        checkWithdrawal(client, order, String(query.success!.withdraw_id)),
        ResponseValidationError,
      )
    }
  }
})
