import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkOverseasOrder, submitOverseasOrder } from '../../examples/ecommerce-overseas.js'
import {
  APIError,
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type EcommerceOverseasCreateParams,
  type EcommerceOverseasOrder,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, verifyRequest } from '../helpers.js'

const fixture = (name: string, variant = 'default') =>
  routes.find(
    (row) => row.id === 'v3.partner.ecommerce.overseas.' + name && row.variant === variant,
  )!
const createParams = (variant = 'default') =>
  fixture('create', variant).params as EcommerceOverseasCreateParams
const input = createParams()
const deposit = createParams('deposit')
const balance = createParams('balance')
const { sub_mchid, transaction_id, out_order_id, amount, goods_info } = input
const payment = { sub_mchid, transaction_id }
const key = { ...payment, out_order_id }
const available = fixture('remaining').success!
const accepted = fixture('create').success!
const success = fixture('get').success as EcommerceOverseasOrder
const failed = fixture('get', 'failed').success!

function sequence(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const logs: unknown[] = []
  const { appId: _, ...merchant } = config
  const transport = {
    async send(request: TransportRequest) {
      calls.push(request)
      const row = responses.shift()
      if (row instanceof Error) throw row
      return row instanceof Response ? row : reply(row)
    },
  }
  const platform = new PartnerClient({
    ...merchant,
    partnerType: 'platform',
    maxRetries: 2,
    onRequest: (event) => {
      logs.push(event)
    },
    transport,
  })
  return { platform, calls, logs, transport, api: platform.fundsToOversea }
}

test('跨境付款仅限平台商户，签名请求不注入应用标识，日志不含订单、收款人和物流明细', async () => {
  const { api, transport, calls, logs } = sequence(accepted)
  const provider = new PartnerClient({ ...config, transport }).fundsToOversea
  await assert.rejects(provider.transactions.availableAbroadAmounts(payment), PermissionError)
  await assert.rejects(provider.orders.create(input), PermissionError)
  await assert.rejects(provider.orders.get(key), PermissionError)
  assert.equal(calls.length, 0)
  assert.deepEqual(await api.orders.create(input), accepted)
  const sent = calls[0]!
  verifyRequest(sent)
  assert.deepEqual(JSON.parse(sent.body!.toString()), input)
  for (const value of [
    transaction_id,
    out_order_id,
    input.payee_info.payee_id,
    input.express_info!.courier_number,
    input.seller_info.oversea_shop_name,
  ])
    assert(!JSON.stringify(logs).includes(value))
})

test('额度与出境单分别允许 32、64 位二级商户号，均不能使用签名商户身份', async () => {
  const id32 = '1'.repeat(32)
  const id64 = '2'.repeat(64)
  const { api, calls } = sequence(
    { ...available, sub_mchid: id32 },
    { ...accepted, sub_mchid: id64 },
    { ...success, sub_mchid: id64, charge_mchid: id64 },
  )
  for (const id of [config.mchId, '123abc', '9'.repeat(65)]) {
    await assert.rejects(
      api.transactions.availableAbroadAmounts({ ...payment, sub_mchid: id }),
      RequestValidationError,
    )
    await assert.rejects(api.orders.create({ ...input, sub_mchid: id }), RequestValidationError)
    await assert.rejects(api.orders.get({ ...key, sub_mchid: id }), RequestValidationError)
  }
  await assert.rejects(
    api.transactions.availableAbroadAmounts({ ...payment, sub_mchid: id32 + '1' }),
    RequestValidationError,
  )
  assert.equal(calls.length, 0)
  await api.transactions.availableAbroadAmounts({ ...payment, sub_mchid: id32 })
  await api.orders.create({ ...input, sub_mchid: id64 })
  await api.orders.get({ ...key, sub_mchid: id64 })
  assert.equal(calls.length, 3)
})

test('跨境付款请求按接口分别限制标识长度，拒绝非法金额、商品、卖家、物流或收款人', async () => {
  const { api, calls } = sequence(accepted)
  const goods = (patch: object) => [{ ...goods_info[0]!, ...patch }]
  for (const id of ['.', '..', '/x', 'A B', 'x'.repeat(33)])
    await assert.rejects(
      api.transactions.availableAbroadAmounts({ ...payment, transaction_id: id }),
      RequestValidationError,
    )
  for (const patch of [
    { sub_mchid: '' },
    { transaction_id: 'x'.repeat(65) },
    { out_order_id: 'a@b' },
    { out_order_id: 'a|b' },
    { out_order_id: 'x'.repeat(65) },
    { mchid: config.mchId },
  ]) {
    await assert.rejects(api.orders.get({ ...key, ...patch }), RequestValidationError)
    await assert.rejects(api.orders.create({ ...input, ...patch }), RequestValidationError)
  }
  for (const patch of [
    { amount: 0 },
    { amount: 1.5 },
    { amount: 2 ** 53 },
    { foreign_currency: 'usd' },
    { goods_info: undefined },
    { goods_info: [] },
    { goods_info: Array(11).fill(goods_info[0]) },
    { goods_info: goods({ goods_name: '豆,茶' }) },
    { goods_info: goods({ goods_unit_price: 0 }) },
    { goods_info: goods({ goods_quantity: -1 }) },
    { goods_info: goods({ goods_name: '茶'.repeat(129) }) },
    ...['1/2/3', '/2', '1/ ', 'A|B'].map((goods_category) => ({
      goods_info: goods({ goods_category }),
    })),
    { seller_info: { ...input.seller_info, seller_id: ' ' } },
    { payee_info: { payee_id: 'x'.repeat(129) } },
    { express_info: undefined },
    { express_info: { courier_number: 'T001' } },
  ])
    await assert.rejects(api.orders.create({ ...input, ...patch } as never), RequestValidationError)
  assert.equal(calls.length, 0)
  await api.orders.create({
    ...input,
    transaction_id: 'x'.repeat(64),
    goods_info: Array(10).fill(goods_info[0]),
  })
})

test('预售按定金、尾款区分关联单和物流，定金低于千元且不超过总额两成', async () => {
  const { api, calls } = sequence(fixture('create', 'deposit').success)
  const d = deposit.presale_info!
  const b = balance.presale_info!
  for (const invalid of [
    { ...input, presale_info: { type: 'BALANCE', total_amount: amount } },
    { ...deposit, express_info: input.express_info },
    { ...deposit, presale_info: { ...d, deposit_transaction_id: 'T01' } },
    { ...deposit, presale_info: { ...d, balance_transaction_id: 'T01' } },
    {
      ...deposit,
      express_info: input.express_info,
      presale_info: { ...d, balance_transaction_id: transaction_id },
    },
    { ...deposit, presale_info: { ...d, total_amount: 4999 } },
    { ...deposit, amount: 100000, presale_info: { ...d, total_amount: 500000 } },
    { ...balance, express_info: undefined },
    { ...balance, amount: b.total_amount + 1 },
    { ...balance, presale_info: { ...b, deposit_transaction_id: balance.transaction_id } },
    { ...balance, presale_info: { ...b, balance_transaction_id: 'T02' } },
  ])
    await assert.rejects(api.orders.create(invalid as never), RequestValidationError)
  assert.equal(calls.length, 0)
  await api.orders.create({ ...deposit, presale_info: { ...d, total_amount: 5000 } })
})

test('额度可为零，申请与查询响应须匹配原支付单、商户出境单、商户及手续费承担方', async () => {
  const zero = { transaction_id, available_abroad_amount: 0, future: true }
  assert.deepEqual(await sequence(zero).api.transactions.availableAbroadAmounts(payment), zero)
  for (const patch of [
    { transaction_id: '4202' },
    { sub_mchid: '1902' },
    { sub_appid: 'wx02' },
    { mchid: config.mchId },
    { sp_mchid: '1903' },
  ]) {
    await assert.rejects(
      sequence({ ...available, ...patch }).api.transactions.availableAbroadAmounts(payment),
      ResponseValidationError,
    )
    await assert.rejects(
      sequence({ ...success, ...patch }).api.orders.get(key),
      ResponseValidationError,
    )
  }
  for (const n of [-1, 0.5, 2 ** 53])
    await assert.rejects(
      sequence({
        ...available,
        available_abroad_amount: n,
      }).api.transactions.availableAbroadAmounts(payment),
      ResponseValidationError,
    )
  for (const patch of [
    { out_order_id: 'wrong' },
    { amount: amount + 1 },
    { foreign_currency: 'HKD' },
    { order_id: ' ' },
    { charge_mchid: '1908' },
    { charge_account_type: 'CASH' },
  ])
    await assert.rejects(
      sequence({ ...accepted, ...patch }).api.orders.create(input),
      ResponseValidationError,
    )
})

test('购汇结果按状态验证汇率、外币金额、时间、原因和实际人民币金额', async () => {
  const deducted = {
    ...success,
    charge_mchid: sub_mchid,
    charge_account_type: 'BASIC',
    departure_amount: amount - success.fee!,
  }
  for (const row of [
    { ...accepted, result: 'PENDING' },
    { ...accepted, rate: 1 },
    { ...accepted, fail_reason: 'FAIL' },
    { ...failed, fail_reason: undefined },
    { ...failed, foreign_amount: 10 },
    { ...success, rate: undefined },
    { ...success, rate: 0 },
    { ...success, foreign_amount: undefined },
    { ...success, exchange_rate_time: undefined },
    { ...success, exchange_rate_time: '2026-12-26' },
    { ...success, estimate_exchange_rate_time: success.exchange_rate_time },
    { ...success, departure_amount: amount + 1 },
    { ...success, fee: -1 },
    { ...success, departure_amount: deducted.departure_amount },
    { ...deducted, fee: 1 },
  ])
    await assert.rejects(sequence(row).api.orders.get(key), ResponseValidationError)
  for (const row of [accepted, failed, success, deducted, { ...success, charge_mchid: sub_mchid }])
    assert.deepEqual(await sequence(row).api.orders.get(key), row)
})

test('申请断线不重放，查询可按配置重试', async () => {
  const lost = new ConnectionError('overseas', true)
  const { calls, api } = sequence(lost, lost, available, lost, success)
  await assert.rejects(api.orders.create(input), ConnectionError)
  assert.equal(calls.length, 1)
  await api.transactions.availableAbroadAmounts(payment)
  await api.orders.get(key)
  assert.deepEqual(
    calls.map((c) => c.method),
    ['POST', 'GET', 'GET', 'GET', 'GET'],
  )
})

const history = { payment: { ...payment, paidAtMs: 1000, payer: 'user' }, nowMs: 2000 }
const reserve = async () => true

test('出境示例先核实预售支付记录和额度，重复或超额申请不会发送写请求', async () => {
  const { calls, platform } = sequence(
    { ...available, available_abroad_amount: amount - 1 },
    available,
  )
  const current = { ...history.payment, transaction_id: balance.transaction_id }
  for (const related of [
    { ...history.payment, payer: 'other' },
    { ...history.payment, transaction_id: 'other' },
    { ...history.payment, sub_mchid: '123' },
    { ...history.payment, paidAtMs: history.nowMs + 1 },
  ])
    await assert.rejects(
      submitOverseasOrder(platform, balance, { ...history, payment: current, related }, reserve),
      /支付人/,
    )
  await assert.rejects(
    submitOverseasOrder(platform, input, { ...history, nowMs: 1097 * 86400000 }, reserve),
    /支付时间/,
  )
  assert.equal(calls.length, 0)
  await assert.rejects(submitOverseasOrder(platform, input, history, reserve), /金额不足/)
  await assert.rejects(
    submitOverseasOrder(platform, input, history, async () => false),
    /已有申请/,
  )
  assert.deepEqual(
    calls.map((c) => c.method),
    ['GET', 'GET'],
  )
})

test('出境受理、超时、限频和验签失败时只补查原单，确定拒绝时保留错误', async () => {
  for (const first of [
    accepted,
    new TimeoutError('create'),
    new ConnectionError('create', true),
    reply({ code: 'FREQUENCY_LIMITED' }, 429),
    reply({ code: 'SYSTEM_ERROR' }, 500),
    new Response(JSON.stringify(accepted)),
    { ...accepted, amount: 5 },
  ]) {
    const { platform, calls } = sequence(available, first, success)
    assert.deepEqual(await submitOverseasOrder(platform, input, history, reserve), success)
    assert.deepEqual(
      calls.map((c) => c.target),
      ['remaining', 'create', 'get'].map((name) => fixture(name).target),
    )
  }
  const { platform, calls } = sequence(available, reply({ code: 'NO_AUTH' }, 403))
  await assert.rejects(submitOverseasOrder(platform, input, history, reserve), APIError)
  assert.deepEqual(
    calls.map((c) => c.method),
    ['GET', 'POST'],
  )
})

test('补查原单复核本地出境金额、外币币种和微信出境单号，失败和受理不视为成功', async () => {
  for (const row of [accepted, failed])
    assert.deepEqual(await checkOverseasOrder(sequence(row).platform, input), row)
  for (const patch of [{ amount: 1 }, { foreign_currency: 'HKD' }, { order_id: 'other' }])
    await assert.rejects(
      checkOverseasOrder(sequence(accepted).platform, { ...input, ...patch }),
      ResponseValidationError,
    )
})
