import assert from 'node:assert/strict'
import { test } from 'node:test'
import { privateDecrypt } from 'node:crypto'
import {
  APIError,
  ConfigurationError,
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type EcommerceRefund,
  type EcommerceRefundAbnormalParams,
  type EcommerceRefundCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, v, verifyRequest } from '../helpers.js'
import {
  checkAdvanceReturn,
  checkEcommerceRefund,
  handleAbnormalEcommerceRefund,
  returnEcommerceAdvance,
  submitEcommerceRefund,
  type SavedEcommerceRefund,
} from '../../examples/ecommerce-refunds.js'

const fixture = (name: string, variant = 'default') =>
  routes.find((r) => r.id === 'v3.partner.ecommerce.refunds.' + name && r.variant === variant)!
const input = fixture('create').params as EcommerceRefundCreateParams
const split = fixture('create', 'sources').params as EcommerceRefundCreateParams
const record = fixture('getByRefundId').success as EcommerceRefund
const { refund_id, out_refund_no, transaction_id, out_trade_no, amount } = record
const sub_mchid = input.sub_mchid!
const key = { refund_id, sub_mchid }
const byNo = { out_refund_no, sub_mchid }
const accepted = fixture('create').success!
const returned = fixture('returnAdvance').success!
const settled = fixture('getReturnAdvance').success!
const failed = fixture('getReturnAdvance', 'failed').success!
const merchant = fixture('applyAbnormal').params as EcommerceRefundAbnormalParams
const user = fixture('applyAbnormal', 'user').params as Extract<
  EcommerceRefundAbnormalParams,
  { type: 'USER_BANK_CARD' }
>
const rerouted = fixture('applyAbnormal').success!
const abnormal = { ...rerouted, status: 'ABNORMAL' }
const advance = 'REFUND_SOURCE_PARTNER_ADVANCE'
const seller = 'REFUND_SOURCE_SUB_MERCHANT'

function sequence(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const logs: unknown[] = []
  const platform = new PartnerClient({
    ...config,
    partnerType: 'platform',
    maxRetries: 2,
    onRequest: (event) => {
      logs.push(event)
    },
    transport: {
      async send(request) {
        calls.push(request)
        const row = responses.shift()
        if (row instanceof Error) throw row
        if (row instanceof Response) return row
        return reply(row)
      },
    },
  })
  return { platform, calls, logs, api: platform.ecommerce.refunds }
}

test('平台电商退款只在申请时从配置注入平台应用标识，普通服务商和缺配置的申请均不发送', async () => {
  const { appId: _, ...withoutApp } = config
  const calls: TransportRequest[] = []
  const transport = {
    async send(request: TransportRequest) {
      calls.push(request)
      return reply(record)
    },
  }
  const provider = new PartnerClient({ ...config, transport }).ecommerce.refunds
  for (const operation of [
    provider.apply(input),
    provider.get(key),
    provider.get(byNo),
    provider.returnAdvance.create(key),
    provider.returnAdvance.get(key),
    provider.applyAbnormalRefund(user),
  ])
    await assert.rejects(operation, PermissionError)
  const api = new PartnerClient({ ...withoutApp, partnerType: 'platform', transport }).ecommerce
    .refunds
  await assert.rejects(api.apply(input), ConfigurationError)
  assert.equal(calls.length, 0)
  assert.deepEqual(await api.get(key), record)
  assert.equal(calls[0]!.target, fixture('getByRefundId').target)
  const created = sequence(accepted)
  await created.api.apply(input)
  assert.deepEqual(JSON.parse(created.calls[0]!.body!.toString()), { ...input, sp_appid: v.appId })
  assert(!('sp_appid' in input))
})

test('电商退款原交易标识二选一，二级商户资料、出资渠道及可退金额在请求前核对', async () => {
  const { api, calls } = sequence()
  const common = { ...byNo, amount: input.amount }
  const from = split.amount.from!
  const invalid = [
    common,
    { ...input, out_trade_no },
    { ...input, sub_mchid: 'X' },
    { ...input, sub_mchid: undefined },
    { ...split, sub_mchid: undefined },
    { ...input, sp_appid: config.appId },
    { ...input, goods_detail: [] },
    { ...input, out_refund_no: 'a'.repeat(65) },
    { ...input, out_refund_no: 'a#b' },
    { ...input, reason: 'a'.repeat(81) },
    { ...input, notify_url: 'https://platform.example/?x=1' },
    { ...input, refund_account: 'AVAILABLE' },
    { ...input, funds_account: 'UNAVAILABLE' },
    { ...split, refund_account: advance },
    { ...split, funds_account: 'AVAILABLE' },
    ...[
      { total: 0 },
      { refund: 0 },
      { refund: 201, total: 200 },
      { total: Number.MAX_SAFE_INTEGER + 1 },
      { refund: 1.5 },
      { currency: 'USD' },
      { from: [] },
      { from: [from[0]] },
      { from: [{ account: 'OTHER', amount: 200 }] },
      {
        from: [
          { ...from[0], amount: 120 },
          { ...from[0], amount: 80 },
        ],
      },
    ].map((patch) => ({ ...split, amount: { ...split.amount, ...patch } })),
  ]
  for (const item of invalid) await assert.rejects(api.apply(item as never), RequestValidationError)
  assert.equal(calls.length, 0)
})

test('申请可允许垫付，实际可能由二级商户出资或暂未扣款。申请应答不保证提供退款状态', async () => {
  const source = { ...accepted, refund_account: seller, amount: { refund: 200, payer_refund: 200 } }
  const pending = {
    refund_id,
    out_refund_no,
    create_time: record.create_time,
    amount: source.amount,
  }
  const { api } = sequence(source, pending, source)
  assert.deepEqual(await api.apply(input), source)
  assert.deepEqual(await api.apply(input), pending)
  assert.deepEqual(
    await api.apply({ ...input, refund_account: seller, funds_account: 'PREPAID' }),
    source,
  )
})

test('二级商户退款拒绝显式空商户号，个人收款有意省略时不得回显其他商户', async () => {
  const personal = fixture('create', 'personal')
  const sellerInput = { ...input, refund_account: seller } as const
  const source = {
    ...accepted,
    refund_account: seller,
    amount: { refund: 200, payer_refund: 200 },
    sub_mchid,
  }
  const { api, calls } = sequence(
    source,
    { ...source, sub_mchid: '1900000999' },
    personal.success,
    { ...personal.success, sub_mchid },
  )
  for (const params of [sellerInput, personal.params])
    await assert.rejects(api.apply({ ...params, sub_mchid: undefined } as never), {
      name: 'RequestValidationError',
      field: 'sub_mchid',
    })
  assert.equal(calls.length, 0)
  assert.deepEqual(await api.apply(sellerInput), source)
  assert.equal(JSON.parse(calls[0]!.body!.toString()).sub_mchid, sub_mchid)
  await assert.rejects(api.apply(sellerInput), ResponseValidationError)
  const individual = personal.params as EcommerceRefundCreateParams
  assert.deepEqual(await api.apply(individual), personal.success)
  assert(!Object.hasOwn(JSON.parse(calls[2]!.body!.toString()), 'sub_mchid'))
  await assert.rejects(api.apply(individual), ResponseValidationError)
})

test('退款及回补查询要求带上二级商户号和相应单号，防止跨端点复用', async () => {
  const { api, calls } = sequence()
  for (const item of [
    { sub_mchid },
    { refund_id },
    { out_refund_no },
    { ...key, out_refund_no },
    { ...key, refund_id: '..' },
    { ...key, refund_id: 'x'.repeat(33) },
    { ...byNo, out_refund_no: 'a/b' },
  ])
    await assert.rejects(api.get(item as never), RequestValidationError)
  for (const item of [
    { refund_id },
    { sub_mchid },
    byNo,
    { ...key, refund_id: 'bad/number' },
    { ...key, return_amount: 1 },
  ]) {
    await assert.rejects(api.returnAdvance.get(item as never), RequestValidationError)
    await assert.rejects(api.returnAdvance.create(item as never), RequestValidationError)
  }
  assert.equal(calls.length, 0)
})

test('受理时拒收同退款号串原单、未授权垫付及与请求不符的总额、出资明细', async () => {
  for (const patch of [
    { out_refund_no: 'WRONG' },
    { transaction_id: '1' },
    { sub_mchid: '1' },
    { sp_appid: 'wx_other' },
    { amount: { ...amount, refund: 210 } },
    { amount: { ...amount, total: 700 } },
  ])
    await assert.rejects(
      sequence({ ...accepted, ...patch }).api.apply(input),
      ResponseValidationError,
    )
  for (const value of [accepted, { ...accepted, refund_account: undefined }]) {
    await assert.rejects(
      sequence(value).api.apply({ ...input, refund_account: seller }),
      ResponseValidationError,
    )
  }
  const result = fixture('create', 'sources').success!
  const expected = split.amount.from!
  for (const from of [
    [{ account: 'AVAILABLE', amount: 200 }],
    [
      { ...expected[0], amount: 100 },
      { ...expected[1], amount: 100 },
    ],
  ]) {
    await assert.rejects(
      sequence({
        ...result,
        amount: { refund: 200, payer_refund: 200, from },
        promotion_detail: undefined,
      }).api.apply(split),
      ResponseValidationError,
    )
  }
  await assert.rejects(
    sequence({ ...result, sub_appid: 'wx_other' }).api.apply(split),
    ResponseValidationError,
  )
  assert.deepEqual(await sequence(result).api.apply(split), result)
})

test('电商退款验签后核对订单、时间、实退、垫付和各券金额，保留未来状态和新增字段', async () => {
  const promo = {
    promotion_id: 'p1',
    type: 'DISCOUNT',
    scope: 'SINGLE',
    amount: 50,
    refund_amount: 50,
  }
  const discounted = { refund: 200, payer_refund: 150, discount_refund: 50 }
  const withPromo = { ...record, amount: discounted, promotion_detail: [promo] }
  for (const patch of [
    { refund_id: 'BAD' },
    { sub_mchid: '1' },
    { sp_mchid: '1' },
    { transaction_id: '' },
    { out_trade_no: undefined },
    { success_time: undefined },
    { success_time: '2026-06-01T07:00:00+08:00' },
    { status: 'PROCESSING' },
    { create_time: 'yesterday' },
    { refund_account: seller, amount },
    { promotion_detail: [promo, promo] },
    { promotion_detail: [{ ...promo, amount: 49 }] },
    ...[
      { payer_refund: 201 },
      { discount_refund: 51 },
      { advance: 201 },
      { advance: -1 },
      { advance: 10, from: split.amount.from },
      { from: [] },
      { currency: 'USD' },
    ].map((change) => ({ amount: { ...discounted, ...change } })),
  ])
    await assert.rejects(sequence({ ...withPromo, ...patch }).api.get(key), ResponseValidationError)
  await assert.rejects(
    sequence(record).api.get({ ...byNo, out_refund_no: 'other' }),
    ResponseValidationError,
  )
  const future = { ...withPromo, status: 'ON_HOLD', success_time: undefined, more: 1 }
  const result = await sequence(future).api.get(byNo)
  assert.equal(result.status, 'ON_HOLD')
  assert.equal(result.more, 1)
  assert.deepEqual(await sequence(withPromo).api.get(key), withPromo)
})

test('回补只能从原二级商户向当前平台付款，结果和金额必须可信，成功时间可选', async () => {
  for (const patch of [
    { refund_id: 'BAD' },
    { payer_mchid: config.mchId },
    { payee_mchid: '1900000009' },
    { advance_return_id: '' },
    { return_amount: 0 },
    { return_amount: 0.5 },
    { success_time: 'bad' },
    { result: 'FAILED' },
  ]) {
    const value = { ...settled, ...patch }
    await assert.rejects(sequence(value).api.returnAdvance.get(key), ResponseValidationError)
    await assert.rejects(sequence(value).api.returnAdvance.create(key), ResponseValidationError)
  }
  assert.equal(
    (await sequence({ ...settled, success_time: undefined }).api.returnAdvance.get(key)).result,
    'SUCCESS',
  )
  assert.deepEqual(await sequence(failed).api.returnAdvance.get(key), failed)
})

test('异常退款至用户限指定借记卡，商户账户禁止提供用户资料，银行卡与姓名按实际密文签名', async () => {
  const { api, calls, logs } = sequence(rerouted, rerouted)
  for (const patch of [
    { type: 'MERCHANT_BANK_CARD' },
    { type: 'OTHER' },
    { bank_type: 'CMB_CREDIT' },
    { bank_account: undefined },
    { bank_type: undefined },
    { real_name: undefined },
    { bank_account: '6222-1234' },
    { sub_mchid: undefined },
    { refund_id: undefined },
    { out_refund_no: undefined },
  ])
    await assert.rejects(
      api.applyAbnormalRefund({ ...user, ...patch } as never),
      RequestValidationError,
    )
  assert.equal(calls.length, 0)
  const original = structuredClone(user)
  await api.applyAbnormalRefund(user)
  assert.deepEqual(user, original)
  await api.applyAbnormalRefund(merchant)
  const signed = calls[0]!
  assert.equal(signed.headers['Wechatpay-Serial'], v.platformId)
  verifyRequest(signed)
  const raw = signed.body!.toString()
  const wire = JSON.parse(raw)
  for (const field of ['bank_account', 'real_name'] as const) {
    assert(!raw.includes(user[field]))
    assert(!JSON.stringify(logs).includes(user[field]))
    assert.equal(
      privateDecrypt(
        { key: v.platformPrivateKey, oaepHash: 'sha1' },
        Buffer.from(wire[field], 'base64'),
      ).toString(),
      user[field],
    )
  }
  assert.equal(wire.bank_type, user.bank_type)
  assert.equal(wire.refund_id, undefined)
  assert.deepEqual(JSON.parse(calls[1]!.body!.toString()), fixture('applyAbnormal').body)
  await assert.rejects(
    sequence({ ...rerouted, out_refund_no: 'other' }).api.applyAbnormalRefund(user),
    ResponseValidationError,
  )
})

test('写操作断线不重放，回补查询可显式重试，拒绝缺少签名的退款应答', async () => {
  const error = () => new ConnectionError('refund', true)
  const { api, calls } = sequence(error(), error(), error(), error(), settled)
  await assert.rejects(api.apply(input), ConnectionError)
  await assert.rejects(api.returnAdvance.create(key), ConnectionError)
  await assert.rejects(api.applyAbnormalRefund(user), ConnectionError)
  assert.equal(calls.length, 3)
  assert.deepEqual(await api.returnAdvance.get(key), settled)
  assert.equal(calls.length, 5)
  assert.equal(calls[3]!.target, calls[4]!.target)
  await assert.rejects(sequence(new Response(JSON.stringify(record))).api.get(key), SignatureError)
})

const saved: SavedEcommerceRefund = {
  sub_mchid,
  out_refund_no,
  out_trade_no,
  transaction_id,
  total: 800,
  refund: 200,
}
const savedWithId = { ...saved, refund_id }
const advanced = { ...savedWithId, advance: 200 }
const history = { paidAtMs: 1000, nowMs: 1200000, count: 1, refunded: 50, lastAttemptAtMs: 1140000 }
const allow = async () => true
const duplicate = async () => false

test('退款示例按原单补查受理、断线和限频结果，明确拒绝时直接暴露业务错误', async () => {
  for (const first of [accepted, new Error('lost'), reply({ code: 'FREQUENCY_LIMITED' }, 429)]) {
    const { platform, calls } = sequence(first, record)
    const result = await submitEcommerceRefund(platform, saved, input, history, allow)
    assert.deepEqual(result, record)
    assert.deepEqual(
      calls.map((c) => c.method),
      ['POST', 'GET'],
    )
    assert.equal(
      calls[1]!.target,
      first === accepted
        ? fixture('getByRefundId').target
        : '/v3/ecommerce/refunds/out-refund-no/' + out_refund_no + '?sub_mchid=' + sub_mchid,
    )
  }
  const { platform, calls } = sequence(reply({ code: 'NOT_ENOUGH' }, 403))
  await assert.rejects(
    submitEcommerceRefund(platform, saved, input, history, allow),
    (e: unknown) => e instanceof APIError && e.status === 403 && e.code === 'NOT_ENOUGH',
  )
  assert.equal(calls.length, 1)
})

test('示例拒绝超过 365 天、第 51 笔、超额或重复申请，补查必须核对原交易和金额', async () => {
  const { platform, calls } = sequence()
  for (const delta of [
    { nowMs: history.paidAtMs + 365 * 86400000 + 1 },
    { nowMs: 0 },
    { lastAttemptAtMs: history.nowMs - 59999 },
    { count: 50 },
    { refunded: 601 },
    { count: 1.5 },
  ])
    await assert.rejects(
      submitEcommerceRefund(platform, saved, input, { ...history, ...delta }, allow),
      /期限/,
    )
  await assert.rejects(
    submitEcommerceRefund(platform, savedWithId, input, history, allow),
    /本地记录/,
  )
  await assert.rejects(
    submitEcommerceRefund(platform, saved, input, history, duplicate),
    /已有申请/,
  )
  assert.equal(calls.length, 0)
  for (const patch of [
    { transaction_id: 'other' },
    { out_trade_no: 'other' },
    { out_refund_no: 'other' },
    { amount: { refund: 100, payer_refund: 100 } },
  ]) {
    await assert.rejects(
      checkEcommerceRefund(sequence({ ...record, ...patch }).platform, savedWithId),
      ResponseValidationError,
    )
  }
})

test('回补示例复核实际出资、垫付金额与余额。余额不足、退款未完成、未实际垫付均不提交', async () => {
  for (const patch of [
    { status: 'PROCESSING', success_time: undefined },
    { refund_account: seller, amount: { refund: 200, payer_refund: 200 } },
    { refund_account: undefined },
    { amount: { ...amount, advance: 110 } },
  ]) {
    const { platform, calls } = sequence({ ...record, ...patch })
    await assert.rejects(returnEcommerceAdvance(platform, advanced, 200, allow), /确认平台垫付/)
    assert.deepEqual(
      calls.map((c) => c.method),
      ['GET'],
    )
  }
  for (const balance of [199, Number.NaN, 200.5]) {
    const { platform, calls } = sequence(record)
    await assert.rejects(returnEcommerceAdvance(platform, advanced, balance, allow), /余额不足/)
    assert.deepEqual(
      calls.map((c) => c.method),
      ['GET'],
    )
  }
  const { platform, calls } = sequence(record, returned, settled)
  const result = await returnEcommerceAdvance(platform, advanced, 200, allow)
  assert.equal(result.result, 'PROCESSING')
  const confirmed = await checkAdvanceReturn(platform, {
    ...advanced,
    advance_return_id: result.advance_return_id,
  })
  assert.equal(confirmed.result, 'SUCCESS')
  assert.deepEqual(
    calls.map((c) => c.method),
    ['GET', 'POST', 'GET'],
  )
})

test('回补断线保留原退款号，已有回补或 90 天重试后失败时仅查原记录，防止重复出款', async () => {
  const { platform, calls } = sequence(record, new Error('lost'), returned, failed)
  const result = await returnEcommerceAdvance(platform, advanced, 200, allow)
  const known = { ...advanced, advance_return_id: result.advance_return_id }
  assert.deepEqual(await returnEcommerceAdvance(platform, known, 200, allow), failed)
  assert.deepEqual(
    calls.map((c) => c.method),
    ['GET', 'POST', 'GET', 'GET'],
  )
  assert.equal(calls[2]!.target, fixture('getReturnAdvance').target)
  assert.deepEqual(
    await returnEcommerceAdvance(sequence(record, settled).platform, advanced, 200, duplicate),
    settled,
  )
  await assert.rejects(checkAdvanceReturn(platform, saved), /垫付记录/)
  for (const change of [{ return_amount: 1 }, { advance_return_id: 'other' }])
    await assert.rejects(
      checkAdvanceReturn(sequence({ ...settled, ...change }).platform, known),
      ResponseValidationError,
    )
})

test('异常退款示例先核实原单状态、个人收款和授权，处理中断后只补查原微信退款号', async () => {
  const { platform, calls } = sequence(record, abnormal)
  await assert.rejects(
    handleAbnormalEcommerceRefund(platform, savedWithId, merchant, true, allow),
    /收款账户/,
  )
  await assert.rejects(
    handleAbnormalEcommerceRefund(platform, savedWithId, user, true, allow),
    /退款状态/,
  )
  await assert.rejects(
    handleAbnormalEcommerceRefund(platform, savedWithId, user, true, duplicate),
    /退款状态/,
  )
  assert.deepEqual(
    calls.map((c) => c.method),
    ['GET', 'GET'],
  )
  const { platform: client, calls: sent } = sequence(abnormal, new Error('lost'), rerouted)
  assert.deepEqual(
    await handleAbnormalEcommerceRefund(client, savedWithId, user, true, allow),
    rerouted,
  )
  assert.deepEqual(
    sent.map((c) => c.method),
    ['GET', 'POST', 'GET'],
  )
  assert.deepEqual(
    await handleAbnormalEcommerceRefund(
      sequence(abnormal, rerouted).platform,
      savedWithId,
      merchant,
      false,
      allow,
    ),
    rerouted,
  )
})
