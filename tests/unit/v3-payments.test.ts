import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  isPaidTransaction,
  matchesRefundAmount,
  PartnerClient,
  ResponseValidationError,
  WeChatPay,
  type Refund,
  type RefundSource,
  type TransportRequest,
} from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import { closeIfUnpaid, refund, RefundPendingError } from '../../examples/merchant.js'
import { receive, type Event } from '../../examples/notifications.js'
import {
  config,
  headersFor,
  notificationConfig,
  paid,
  query,
  refundLookup,
  reply,
  routes,
  run,
  samples,
  unpaid,
} from '../helpers.js'

const done = refundLookup.success as Refund
const base = { total: 125, refund: 50, currency: 'CNY' } as const
const split: RefundSource[] = [
  { account: 'AVAILABLE', amount: 15 },
  { account: 'UNAVAILABLE', amount: 35 },
]
function withSources(from: RefundSource[]) {
  return { ...done, amount: { ...done.amount, from } }
}

for (const partner of [false, true]) {
  const role = partner ? '服务商' : '直连'
  const prefix = partner ? 'v3.partner.' : 'v3.'
  const Client = partner ? PartnerClient : WeChatPay
  const row = (name: string) => routes.find((x) => x.id === prefix + name)!
  const create = row('refunds.create')
  const get = row('refunds.get')

  test(role + '申请和查询退款核对成功时间与状态，按实际时刻比较并保留未知状态', async () => {
    let result: unknown
    const pay = new Client({ ...config, transport: { send: async () => reply(result) } })
    const { success_time, ...withoutTime } = done
    for (const route of [create, get]) {
      const send = () => run(pay, route.id, route.params)
      for (result of [
        withoutTime,
        { ...done, create_time: '2026-02-30T12:00:00Z' },
        { ...done, success_time: 'not-a-time' },
        { ...done, success_time: '2026-12-25T11:39:59Z' },
        ...['PROCESSING', 'CLOSED', 'ABNORMAL'].map((status) => ({ ...done, status })),
      ])
        await assert.rejects(send(), ResponseValidationError)
      for (result of [
        { ...done, success_time: '2026-12-25T11:40:00Z' },
        { ...done, status: 'FUTURE', success_time },
        ...['PROCESSING', 'CLOSED', 'ABNORMAL', 'FUTURE'].map((status) => ({
          ...withoutTime,
          status,
        })),
      ])
        assert.deepEqual(await send(), result)
    }
  })

  test(role + '查单逐券核对出资和优惠上限，允许全额抵扣和明细省略', async () => {
    const route = row('transactions.getByTransactionId')
    let result: unknown
    const pay = new Client({ ...config, transport: { send: async () => reply(result) } })
    const send = () => run(pay, route.id, route.params)
    const coupon = { coupon_id: 'C1', name: '优惠', amount: 20 }
    const amount = { total: 125, payer_total: 100 }
    for (const promotion_detail of [
      [{ ...coupon, amount: 126 }],
      [{ ...coupon, wechatpay_contribute: 21 }],
      [{ ...coupon, merchant_contribute: 1, other_contribute: 1 }],
      [{ ...coupon, merchant_contribute: 10, wechatpay_contribute: 10 }],
      [coupon, { ...coupon, coupon_id: 'C2', amount: 6 }],
      [
        {
          ...coupon,
          goods_detail: [{ goods_id: 'G1', quantity: 1, unit_price: 30, discount_amount: 21 }],
        },
      ],
    ]) {
      result = { ...route.success, amount, promotion_detail }
      await assert.rejects(send(), ResponseValidationError)
    }
    const full = { ...coupon, amount: 125, merchant_contribute: 125, wechatpay_contribute: 0 }
    for (const patch of [
      { amount: { total: 125, payer_total: 0 }, promotion_detail: [full] },
      { amount: { total: 125 }, promotion_detail: [coupon] },
      { amount: { payer_total: 100 }, promotion_detail: [coupon] },
      { amount, promotion_detail: [coupon, { ...coupon, coupon_id: 'C2', amount: 5 }] },
      { amount, promotion_detail: [{ ...coupon, other_contribute: 15 }] },
    ]) {
      result = { ...route.success, ...patch }
      assert.deepEqual(await send(), result)
    }
  })

  test(role + '申请和查询退款校验出资分配、应结总额与单券限额', async () => {
    let result: Refund = done
    const pay = new Client({ ...config, transport: { send: async () => reply(result) } })
    const apply = (from?: RefundSource[]) =>
      run(pay, create.id, { ...create.params, amount: { ...base, from } })
    const lookup = () => run(pay, get.id, get.params)
    const coupon = { promotion_id: 'p', type: 'CASH', scope: 'GLOBAL', amount: 5, refund_amount: 5 }
    const discounted = { ...done.amount, payer_refund: 40, discount_refund: 10 }
    for (result of [
      withSources([{ account: 'AVAILABLE', amount: 49 }]),
      withSources([{ account: 'AVAILABLE', amount: 51 }]),
      withSources([
        { account: 'AVAILABLE', amount: 25 },
        { account: 'AVAILABLE', amount: 25 },
      ]),
      { ...done, amount: { ...done.amount, settlement_total: 40, settlement_refund: 50 } },
      { ...done, amount: discounted, promotion_detail: [{ ...coupon, refund_amount: 6 }] },
      { ...done, promotion_detail: [{ ...coupon, amount: 60, refund_amount: 51 }] },
      { ...done, amount: { ...done.amount, discount_refund: 1 } },
      {
        ...done,
        amount: discounted,
        promotion_detail: [{ ...coupon, amount: 11, refund_amount: 11 }],
      },
      {
        ...done,
        amount: discounted,
        promotion_detail: [coupon, { ...coupon, promotion_id: 'p2', amount: 6, refund_amount: 6 }],
      },
    ]) {
      await assert.rejects(lookup(), ResponseValidationError)
      await assert.rejects(apply(), ResponseValidationError)
    }
    result = withSources([{ account: 'AVAILABLE', amount: 50 }])
    await assert.rejects(apply([{ account: 'UNAVAILABLE', amount: 50 }]), ResponseValidationError)
    await assert.rejects(apply(split), ResponseValidationError)
    result = withSources(split.slice().reverse())
    await assert.rejects(apply(split.map((s) => ({ ...s, amount: 25 }))), ResponseValidationError)
    assert.deepEqual(await apply(split), result)
    assert.deepEqual(await lookup(), result)
    result = done
    assert.deepEqual(await apply(split), result)
    result = {
      ...done,
      amount: discounted,
      promotion_detail: [coupon, { ...coupon, promotion_id: 'p2' }],
    }
    assert.deepEqual(await apply(), result)
    assert.deepEqual(await lookup(), result)
    result = {
      ...done,
      amount: { ...done.amount, payer_total: 0, payer_refund: 0, discount_refund: 50 },
      promotion_detail: [{ ...coupon, amount: 125, refund_amount: 50 }],
    }
    assert.deepEqual(await apply(), result)
    assert.deepEqual(await lookup(), result)
  })

  test(role + '退款只接受当前身份支持的资金来源', async () => {
    const sent: string[] = []
    const pay = new Client({
      ...config,
      transport: {
        async send({ body }: TransportRequest) {
          sent.push(JSON.parse(body!.toString()).funds_account)
          return reply(create.success)
        },
      },
    })
    const apply = (funds_account: string) =>
      run(pay, create.id, { ...create.params, funds_account })
    const error = { name: 'RequestValidationError', field: 'funds_account' }
    await assert.rejects(apply('OTHER'), error)
    if (!partner) await assert.rejects(apply('PREPAID'), error)
    assert.deepEqual(sent, [])
    const allowed = partner ? ['AVAILABLE', 'UNSETTLED', 'PREPAID'] : ['AVAILABLE', 'UNSETTLED']
    for (const account of allowed) await apply(account)
    assert.deepEqual(sent, allowed)
  })

  test(role + '请求文本只接受一至三字节字符，错误定位到嵌套字段，响应仍保留扩展数据', async () => {
    const native = row('transaction.native')
    const jsapi = row('transaction.jsapi')
    const sent: unknown[] = []
    const pay = new Client({
      ...config,
      transport: {
        async send({ body, target }: TransportRequest) {
          sent.push(JSON.parse(body!.toString()))
          const route = [native, jsapi, create].find((x) => x.target === target)!
          return reply({ ...route.success, extra: '🍵' })
        },
      },
    })
    const goods = { merchant_goods_id: 'A', quantity: 1, unit_price: 125, goods_name: '茶🍵' }
    for (const [route, patch, field] of [
      [native, { description: '茶🍵' }, 'description'],
      [native, { description: '茶\udc00' }, 'description'],
      [native, { notify_url: 'https://a.example/🍵' }, 'notify_url'],
      [jsapi, { attach: '\ud800' }, 'attach'],
      [jsapi, { detail: { goods_detail: [goods] } }, 'detail.goods_detail.0.goods_name'],
      [
        jsapi,
        { scene_info: { payer_client_ip: 'fe80::1%' + 'x'.repeat(40) } },
        'scene_info.payer_client_ip',
      ],
      [create, { reason: '退款🍵' }, 'reason'],
    ] as const) {
      await assert.rejects(run(pay, route.id, { ...route.params, ...patch }), {
        name: 'RequestValidationError',
        field,
      })
    }
    assert.equal(sent.length, 0)
    for (const [route, patch] of [
      [native, { description: 'café 茶', notify_url: 'https://a.example/茶' }],
      [jsapi, { detail: { goods_detail: [{ ...goods, goods_name: '茶' }] } }],
      [create, { reason: '退'.repeat(26) + 'é' }],
    ] as const) {
      const result = await run(pay, route.id, { ...route.params, ...patch })
      assert(result && typeof result === 'object' && 'extra' in result && result.extra === '🍵')
      assert.deepEqual(sent.at(-1), { ...route.body, ...patch })
    }
  })
}

test('退款补查按申请时的出资快照核对，分配冲突仍待核实，不重发申请', async () => {
  for (const outcome of ['conflict', 'omitted', 'verified']) {
    const calls: string[] = []
    const result =
      outcome === 'omitted'
        ? done
        : withSources(
            outcome === 'conflict'
              ? split.map((x) => ({ ...x, amount: 25 }))
              : split.slice().reverse(),
          )
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          calls.push(req.method + ' ' + req.target)
          if (req.method === 'POST')
            return reply(withSources([{ account: 'AVAILABLE', amount: 50 }]))
          return reply(result)
        },
      },
    })
    const from = structuredClone(split)
    const pending = refund(pay, {
      ...query,
      out_refund_no: done.out_refund_no,
      amount: { ...base, from },
    })
    for (const item of from) item.amount = 25
    if (outcome !== 'verified') {
      await assert.rejects(
        pending,
        (e) =>
          e instanceof RefundPendingError &&
          e.original instanceof ResponseValidationError &&
          e.check instanceof ResponseValidationError,
      )
    } else {
      const current = await pending
      assert(matchesRefundAmount({ ...base, from: split }, current.amount))
    }
    assert.deepEqual(calls, ['POST /v3/refund/domestic/refunds', 'GET ' + refundLookup.target])
  }
})

test('直连和服务商通知共用支付守卫，固定入口接受匹配的服务商通知', async () => {
  const receiver = new Notifications(notificationConfig)
  const fixed = receiver.forSubMerchant('1900000109')
  const seen: string[] = []
  for (const scenario of ['payment', 'partner_payment', 'partner_refund'] as const) {
    const { raw } = samples.find((item) => item.scenario === scenario)!
    const req = { scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) }
    const store = {
      async commitOnce(event: Event) {
        if (event.event_type === 'TRANSACTION.SUCCESS') assert(isPaidTransaction(event.plaintext))
        seen.push(event.event_type)
      },
    }
    if (scenario === 'payment') assert.equal((await receive(receiver, store, req)).status, 204)
    else {
      const request = { ...req, scenario }
      assert.equal((await receive(fixed, store, request)).status, 204)
      const other = receiver.forSubMerchant('999')
      assert.equal((await receive(other, store, request)).status, 500)
    }
  }
  assert.deepEqual(seen, ['TRANSACTION.SUCCESS', 'TRANSACTION.SUCCESS', 'REFUND.SUCCESS'])
})

test('关单交易错误后查证终态，补查未决或失败时保留原错误', async () => {
  for (const [failure, status, check, expected] of [
    ['TRADE_ERROR', 403, paid, 'SUCCESS'],
    [null, 403, paid, 'SUCCESS'],
    ['ORDERPAID', 400, paid, 'SUCCESS'],
    ['TRADE_ERROR', 403, { ...unpaid, trade_state: 'CLOSED' }, 'CLOSED'],
    ['TRADE_ERROR', 403, unpaid, undefined],
    ['TRADE_ERROR', 403, null, undefined],
    ['PARAM_ERROR', 400, null, undefined],
  ] as const) {
    const calls: string[] = []
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          calls.push(req.method)
          if (calls.length === 1) return reply(unpaid)
          if (req.method === 'POST')
            return failure ? reply({ code: failure }, status) : new Response(null, { status })
          return check ? reply(check) : reply({ code: 'SYSTEM_ERROR' }, 500)
        },
      },
    })
    const pending = closeIfUnpaid(pay, query.out_trade_no)
    if (expected) assert.equal((await pending).trade_state, expected)
    else await assert.rejects(pending, (e) => e instanceof APIError && e.code === failure)
    assert.deepEqual(calls, failure === 'PARAM_ERROR' ? ['GET', 'POST'] : ['GET', 'POST', 'GET'])
  }
})
