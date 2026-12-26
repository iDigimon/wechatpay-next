import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  APIError,
  ConfigurationError,
  HTTPError,
  PartnerClient,
  RequestValidationError,
  TimeoutError,
  type RequestDetails,
} from '../../src/index.js'
import { ExamplePapayCycle } from '../../examples/papay-notify.js'
import { config, reply, verifyRequest } from '../helpers.js'

const notice = { contract_id: 'Wx1234', estimated_amount: { amount: 125 } }
const current = {
  contract_id: notice.contract_id,
  contract_state: '0',
  mode: 'pre_notify',
  charge: 'ready',
} as const
const at = (date: string) => new Date(date + '+08:00')

test('预扣费通知仅限直连 V3 客户端，拒绝覆盖身份、错误金额、路径和持续时间', async () => {
  let count = 0
  const transport = {
    async send() {
      count++
      return reply(null, 204)
    },
  }
  assert(!('papay' in new PartnerClient({ ...config, transport })))
  const { appId: _, ...missing } = config
  await assert.rejects(
    new WeChatPay({ ...missing, transport }).papay.contracts.notify(notice),
    ConfigurationError,
  )
  const { notify } = new WeChatPay({ ...config, transport }).papay.contracts
  for (const patch of [
    { appid: config.appId },
    { mchid: config.mchId },
    { sub_mchid: '1900000234' },
    { sign: 'test' },
    ...['', ' ', 1234, '/', '..', '.', 'A\\B', 'x\n', 'x'.repeat(33)].map((contract_id) => ({
      contract_id,
    })),
    ...[0, -1, 1.5, '75', NaN, 2 ** 31, 2 ** 53].map((amount) => ({
      estimated_amount: { amount },
    })),
    { estimated_amount: undefined },
    { estimated_amount: { amount: 75, currency: 'USD' } },
    { estimated_amount: { amount: 75, other: 'bad' } },
    ...[
      {},
      { count: 2, unit: 'HOUR' },
      { count: '2' },
      { count: 1.1 },
      { count: 0 },
      { count: 4 },
      { count: 7 },
    ].map((deduct_duration) => ({ deduct_duration })),
  ])
    await assert.rejects(notify({ ...notice, ...patch } as never), RequestValidationError)
  assert.equal(count, 0)
  for (const days of [1, 2, 3] as const)
    await notify({ ...notice, contract_id: 'x'.repeat(32), deduct_duration: { count: days } })
  assert.equal(count, 3)
})

test('预扣费通知签名覆盖实际路径和 JSON，观测与错误对象不携带协议号，超时不重放', async () => {
  const events: RequestDetails[] = []
  let calls = 0
  const pay = new WeChatPay({
    ...config,
    maxRetries: 3,
    onRequest(event) {
      events.push(event)
    },
    transport: {
      async send(request) {
        calls++
        verifyRequest(request)
        assert.equal(request.target, '/v3/papay/contracts/Wx1234/notify')
        assert.deepEqual(JSON.parse(request.body!.toString()), {
          mchid: config.mchId,
          appid: config.appId,
          estimated_amount: notice.estimated_amount,
        })
        if (calls === 1) return reply({ code: 'RULELIMIT', message: notice.contract_id }, 403)
        if (calls === 2) return reply({}, 200)
        return new Promise<Response>(() => {})
      },
    },
  })
  const { notify } = pay.papay.contracts
  await assert.rejects(
    notify(notice),
    (error) =>
      error instanceof APIError &&
      error.code === 'RULELIMIT' &&
      !JSON.stringify(error).includes(notice.contract_id),
  )
  await assert.rejects(notify(notice), HTTPError)
  await assert.rejects(notify(notice, { timeout: 200 }), TimeoutError)
  assert.equal(calls, 3)
  assert.deepEqual(
    events.map(({ operation, attempt, status }) => [operation, attempt, status]),
    [403, 200, undefined].map((status) => ['v3.papay.notify', 1, status]),
  )
  assert(!JSON.stringify(events).includes(notice.contract_id))
})

test('预扣费示例按北京自然日计算，默认第 3 至 9 天，显式时长从第 3 天开始', async () => {
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(null, 204)
      },
    },
  })
  const sent = at('2026-12-31T21:59:59')
  const next = at('2027-01-01T12:00:00')
  const start = at('2027-01-02T07:00:00')
  const cycle = new ExamplePapayCycle(notice)
  assert.throws(() => cycle.assertCanDeduct(current, 125, start), /未确认/)
  for (const time of ['06:59:59', '22:00:00'])
    await assert.rejects(cycle.notify(pay, current, at('2026-12-31T' + time)), /北京时间/)
  await cycle.notify(pay, current, sent)
  for (const time of [sent, next, at('2027-01-09T07:00:00')])
    assert.throws(() => cycle.assertCanDeduct(current, 125, time), /可扣费期/)
  cycle.assertCanDeduct(current, 125, start)
  cycle.assertCanDeduct(current, 100, at('2027-01-08T21:59:59'))
  for (const cents of [0, -1, 1.5, 126])
    assert.throws(() => cycle.assertCanDeduct(current, cents, start), /扣款金额/)
  const oneDay = new ExamplePapayCycle({ ...notice, deduct_duration: { count: 1 } })
  await oneDay.notify(pay, current, sent)
  oneDay.assertCanDeduct(current, 125, start)
  assert.throws(() => oneDay.assertCanDeduct(current, 125, at('2027-01-03T07:00:00')), /可扣费期/)
})

test('预扣费示例在通知、扣款前重新核实授权，拒绝重复调用、已解约、重复扣款与未知通知结果', async () => {
  let calls = 0
  const pay = new WeChatPay({
    ...config,
    transport: {
      async send() {
        if (++calls === 1) return reply(null, 204)
        return reply({ code: 'RESOURCE_ALREADY_EXISTS', message: '通知已存在' }, 409)
      },
    },
  })
  const sent = at('2026-12-01T07:00:00')
  const apply = at('2026-12-03T07:00:00')
  const cycle = new ExamplePapayCycle(notice)
  const invalid = [
    { ...current, contract_id: 'OTHER' },
    { ...current, contract_state: '1' },
    { ...current, contract_state: '9' },
    { ...current, mode: 'automatic' },
    { ...current, charge: 'pending' },
    { ...current, charge: 'paid' },
  ] as const
  for (const state of invalid) await assert.rejects(cycle.notify(pay, state, sent), /不可用/)
  assert.equal(calls, 0)
  const pending = cycle.notify(pay, current, sent)
  await assert.rejects(cycle.notify(pay, current, sent), /已有通知/)
  await pending
  for (const state of invalid)
    assert.throws(() => cycle.assertCanDeduct(state, 125, apply), /不可用/)
  const duplicate = new ExamplePapayCycle(notice)
  await assert.rejects(duplicate.notify(pay, current, sent), { code: 'RESOURCE_ALREADY_EXISTS' })
  await assert.rejects(duplicate.notify(pay, current, sent), /已有通知/)
  assert.throws(() => duplicate.assertCanDeduct(current, 125, apply), /未确认/)
  assert.equal(calls, 2)
})
