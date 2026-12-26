import assert from 'node:assert/strict'
import { createCipheriv, randomBytes, verify } from 'node:crypto'
import { test } from 'node:test'
import {
  ExampleCombineOrder,
  partnerCombineApp,
  partnerCombineMiniapp,
} from '../../examples/combine.js'
import WeChatPay, {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type CombineNativePrepayParams,
  type PaidCombineTransaction,
  type PartnerCombineJsapiPrepayParams,
  type PartnerCombineNativePrepayParams,
  type PartnerPaidCombineTransaction,
  type TransportRequest,
} from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import {
  config,
  headersFor,
  notificationConfig,
  reply,
  routes,
  samples,
  v,
  verifyRequest,
} from '../helpers.js'

function fixture(id: string, variant = 'default') {
  return routes.find((r) => r.id === id && r.variant === variant)!
}

const direct = fixture('v3.combineTransaction.native').params as CombineNativePrepayParams
const partner = fixture('v3.partner.combineTransaction.native')
  .params as PartnerCombineNativePrepayParams
const miniapp = fixture('v3.partner.combineTransaction.jsapi', 'miniapp')
  .params as PartnerCombineJsapiPrepayParams
const query = { combine_out_trade_no: direct.combine_out_trade_no }
const paid = samples.find((s) => s.scenario === 'combine')!.plaintext as PaidCombineTransaction
const partnerPaid = samples.find((s) => s.scenario === 'partner_combine')!
  .plaintext as PartnerPaidCombineTransaction

function repeat<T>(order: T, count: number) {
  return Array.from({ length: count }, (_, i) => ({ ...order, out_trade_no: 'ORDER_' + i }))
}

test('合单下单和关单在发送前校验商品单数量、唯一性、身份、金额和场景', async (t) => {
  const send = t.mock.fn(async () => reply({}))
  const options = { ...config, transport: { send } }
  const merchant = new WeChatPay(options)
  const service = new PartnerClient(options)
  const first = direct.sub_orders[0]!,
    second = direct.sub_orders[1]!
  const child = partner.sub_orders[0]!
  for (const patch of [
    { combine_out_trade_no: 'short' },
    { combine_mchid: v.mchId },
    { combine_appid: v.appId },
    { sub_orders: [first] },
    { sub_orders: repeat(first, 11) },
    { sub_orders: [first, first] },
    { sub_orders: [first, child] },
    { sub_orders: [first, { ...second, sub_mchid: child.sub_mchid }] },
    ...[0, -1, 1.25, Number.MAX_SAFE_INTEGER + 1].map((total_amount) => ({
      sub_orders: [first, { ...second, amount: { total_amount, currency: 'CNY' } }],
    })),
    { sub_orders: [first, { ...second, amount: { total_amount: 1, currency: 'USD' } }] },
    { notify_url: 'http://example.test' },
    { scene_info: { device_id: 'device' } },
  ])
    await assert.rejects(
      merchant.combineTransactions.native({ ...direct, ...patch } as never),
      RequestValidationError,
    )
  for (const sub_orders of [
    [],
    repeat(child, 51),
    [child, child],
    [first],
    [{ ...child, sub_mchid: undefined }],
    [{ ...child, mchid: v.mchId }],
    [{ ...child, sub_mchid: 'invalid' }],
  ])
    await assert.rejects(
      service.combineTransactions.app({ ...partner, sub_orders } as never),
      RequestValidationError,
    )
  for (const patch of [
    { combine_payer_info: {} },
    { combine_payer_info: { openid: 'openid', sub_openid: 'sub' } },
    { sub_orders: [{ ...child, sub_appid: undefined }] },
    { sub_orders: repeat(child, 2) },
  ])
    await assert.rejects(
      service.combineTransactions.jsapi({ ...miniapp, ...patch } as never),
      RequestValidationError,
    )
  for (const scene_info of [
    { payer_client_ip: '127.0.0.1' },
    { device_id: 'sn', payer_client_ip: 'not-ip' },
  ])
    await assert.rejects(
      merchant.combineTransactions.h5({ ...direct, scene_info } as never),
      RequestValidationError,
    )
  const a = { mchid: first.mchid, out_trade_no: first.out_trade_no }
  const b = { sub_mchid: child.sub_mchid, out_trade_no: child.out_trade_no }
  for (const sub_orders of [[a], [a, a], repeat(a, 11)])
    await assert.rejects(
      merchant.combineTransactions.close({ ...query, sub_orders }),
      RequestValidationError,
    )
  for (const sub_orders of [[b, b], [{ ...a, ...b }], repeat(b, 51)])
    await assert.rejects(
      service.combineTransactions.close({ ...query, sub_orders }),
      RequestValidationError,
    )
  await assert.rejects(
    service.combineTransactions({ combine_out_trade_no: 'a/b' }),
    RequestValidationError,
  )
  assert.equal(send.mock.callCount(), 0)
})

test('支持商户商品单数 2–10、服务商 1–50，按签名配置注入且不改写调用方对象', async () => {
  const sent: TransportRequest[] = []
  const options = {
    ...config,
    transport: {
      async send(req: TransportRequest) {
        sent.push(req)
        return reply({ code_url: 'weixin://wxpay/bizpayurl?pr=abc' })
      },
    },
  }
  for (const count of [2, 10]) {
    const sub_orders = repeat(direct.sub_orders[0]!, count)
    await new WeChatPay(options).combineTransactions.native({ ...direct, sub_orders })
    const body = JSON.parse(sent.at(-1)!.body!.toString())
    assert.deepEqual(body.sub_orders, sub_orders)
  }
  const client = new PartnerClient(options)
  for (const count of [1, 50]) {
    const sub_orders = repeat(partner.sub_orders[1]!, count)
    sub_orders.forEach((item) => Object.freeze(item))
    Object.freeze(sub_orders)
    await client.combineTransactions.native({ ...partner, sub_orders })
    const body = JSON.parse(sent.at(-1)!.body!.toString())
    assert.equal(body.combine_mchid, v.mchId)
    assert.equal(body.combine_appid, v.appId)
    assert.deepEqual(
      body.sub_orders,
      sub_orders.map((item) => ({ ...item, mchid: v.mchId })),
    )
    assert(!('mchid' in sub_orders[0]!))
  }
  for (const req of sent) verifyRequest(req)
})

test('服务商合单调起按合单 APP 或指定的子商户小程序分别签名', async () => {
  const prepay_id = 'wx-prepay-id'
  const client = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply({ prepay_id })
      },
    },
  })
  const app = await partnerCombineApp(client, partner, 'ios')
  assert.equal(app.partnerId, v.mchId)
  assert.equal(app.appId, v.appId)
  const mini = await partnerCombineMiniapp(client, miniapp)
  for (const [appId, stamp, nonce, name, signature] of [
    [v.appId, app.timeStamp, app.nonceStr, prepay_id, app.sign],
    [
      miniapp.sub_orders[0]!.sub_appid,
      mini.timeStamp,
      mini.nonceStr,
      'prepay_id=' + prepay_id,
      mini.paySign,
    ],
  ] as const)
    assert(
      verify(
        'sha256',
        Buffer.from([appId, stamp, nonce, name, ''].join('\n')),
        v.merchantPublicKey,
        Buffer.from(signature, 'base64'),
      ),
    )
})

test('查单核对签名后的合单号、发起方及商品单交易信息，保留未来字段与状态', async () => {
  const first = paid.sub_orders[0]!,
    second = paid.sub_orders[1]!
  let data: unknown
  const options = {
    ...config,
    transport: {
      async send() {
        return reply(data)
      },
    },
  }
  const merchant = new WeChatPay(options)
  const service = new PartnerClient(options)
  for (const patch of [
    { combine_mchid: '1900000002' },
    { combine_appid: 'wxOther' },
    { combine_out_trade_no: 'OTHER123' },
    { mchid: v.mchId },
    { sub_orders: partnerPaid.sub_orders },
    { sub_orders: repeat({ mchid: v.mchId, trade_state: 'NOTPAY' }, 11) },
    ...[
      { transaction_id: undefined },
      { amount: undefined },
      { transaction_id: first.transaction_id },
      { out_trade_no: first.out_trade_no },
      { amount: { ...second.amount, payer_amount: 200 } },
      { promotion_detail: [{ coupon_id: 'C1', amount: 1 }] },
    ].map((fields) => ({ sub_orders: [first, { ...second, ...fields }] })),
  ]) {
    data = { ...paid, ...patch }
    await assert.rejects(merchant.combineTransactions(query), ResponseValidationError)
  }
  const child = partnerPaid.sub_orders[0]!
  for (const patch of [
    { mchid: '1900000002' },
    { sub_mchid: undefined },
    { sub_appid: undefined },
  ]) {
    data = { ...partnerPaid, sub_orders: [{ ...child, ...patch }] }
    await assert.rejects(service.combineTransactions(query), ResponseValidationError)
  }
  data = { ...query, combine_mchid: v.mchId, combine_appid: v.appId }
  assert.deepEqual(await merchant.combineTransactions(query), data)
  data = { ...paid, sub_orders: [first] }
  assert.deepEqual(await merchant.combineTransactions(query), data)
  data = { ...partnerPaid, sub_orders: [{ ...child, trade_state: 'FUTURE', ext: 123 }] }
  assert.deepEqual(await service.combineTransactions(query), data)
})

const notifications = new Notifications(notificationConfig)
function encrypted(plaintext: unknown) {
  const data = JSON.parse(samples.find((s) => s.scenario === 'combine')!.raw)
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(data.resource.associated_data))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(plaintext)),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({ ...data, resource: { ...data.resource, nonce, ciphertext } })
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

test('合单与普通支付事件同名，禁止跨入口投递和混用两套身份', async () => {
  const ordinary = samples.find((s) => s.scenario === 'payment')!.plaintext
  const mixed = { ...paid, ...ordinary }
  for (const plaintext of [paid, mixed])
    await assert.rejects(notifications.parse({ scenario: 'payment', ...encrypted(plaintext) }), {
      code: 'RESOURCE',
    })
  for (const plaintext of [ordinary, mixed, partnerPaid])
    await assert.rejects(notifications.parse({ scenario: 'combine', ...encrypted(plaintext) }), {
      code: 'RESOURCE',
    })
  for (const plaintext of [paid, { ...partnerPaid, combine_mchid: '1900000002' }])
    await assert.rejects(
      notifications.parse({ scenario: 'partner_combine', ...encrypted(plaintext) }),
      { code: 'RESOURCE' },
    )
})

test('验签解密后检查每一笔商品单的状态、单号、币种及金额', async () => {
  const first = paid.sub_orders[0]!,
    second = paid.sub_orders[1]!
  for (const patch of [
    { sub_orders: undefined },
    { sub_orders: [] },
    { sub_orders: [first] },
    { combine_payer_info: undefined },
    { combine_mchid: '1900000002' },
    ...[
      { mchid: undefined },
      { trade_state: 'CLOSED' },
      { transaction_id: first.transaction_id },
      { transaction_id: '' },
      { out_trade_no: first.out_trade_no },
      { success_time: 'invalid' },
      { amount: undefined },
      { amount: { ...second.amount, currency: 'USD' } },
      { amount: { ...second.amount, payer_currency: 'USD' } },
      { amount: { ...second.amount, payer_amount: -1 } },
      { amount: { ...second.amount, payer_amount: 127 } },
      { amount: { ...second.amount, total_amount: 0 } },
      { promotion_detail: [{ coupon_id: 'C1', amount: 1, other_contribute: 2 }] },
    ].map((fields) => ({ sub_orders: [first, { ...second, ...fields }] })),
  ])
    await assert.rejects(
      notifications.parse({ scenario: 'combine', ...encrypted({ ...paid, ...patch }) }),
      { code: 'RESOURCE' },
    )
  const fullDiscount = {
    ...first,
    amount: { ...first.amount, payer_amount: 0 },
    promotion_detail: [{ coupon_id: 'C1', amount: first.amount.total_amount }],
  }
  const result = await notifications.parse({
    scenario: 'combine',
    ...encrypted({ ...paid, sub_orders: [fullDiscount, second] }),
  })
  assert.deepEqual(result.plaintext.sub_orders[0], fullDiscount)
})

test('绑定子商户时核对全部商品单，共用入口可接收多家子商户但仍须逐笔对账', async () => {
  const scenario = 'partner_combine'
  const child = partnerPaid.sub_orders[0]!
  const bound = notifications.forSubMerchant(child.sub_mchid)
  const multi = { scenario, ...encrypted(partnerPaid) } as const
  assert.deepEqual((await notifications.parse(multi)).plaintext, partnerPaid)
  await assert.rejects(bound.parse(multi), { code: 'RESOURCE' })
  await assert.rejects(notifications.parse({ ...multi, subMchId: child.sub_mchid }), {
    code: 'RESOURCE',
  })
  const single = { ...partnerPaid, sub_orders: [child] }
  assert.deepEqual((await bound.parse({ scenario, ...encrypted(single) })).plaintext, single)
  for (const patch of [
    { mchid: '1900000002' },
    { sub_mchid: undefined },
    { sub_appid: undefined },
  ]) {
    const data = { ...partnerPaid, sub_orders: [{ ...child, ...patch }] }
    await assert.rejects(notifications.parse({ scenario, ...encrypted(data) }), {
      code: 'RESOURCE',
    })
  }
})

test('直连合单允许不同参与商户，入账时仍逐笔核对下单时保存的商户号', async (t) => {
  const persist = t.mock.fn(async () => {})
  const store = new ExampleCombineOrder(
    {
      appId: v.appId,
      mchId: v.mchId,
      combineOutTradeNo: direct.combine_out_trade_no,
      items: direct.sub_orders.map(({ out_trade_no, mchid, amount }) => ({
        outTradeNo: out_trade_no,
        mchId: mchid,
        total: amount.total_amount,
      })),
    },
    persist,
  )
  const sub_orders = paid.sub_orders.map((item) => ({ ...item, mchid: v.mchId }))
  const forged = await notifications.parse({
    scenario: 'combine',
    ...encrypted({ ...paid, sub_orders }),
  })
  await assert.rejects(store.commitOnce(forged), /商品单不匹配/)
  assert.equal(persist.mock.callCount(), 0)
  await store.commitOnce(await notifications.parse({ scenario: 'combine', ...encrypted(paid) }))
  assert.equal(persist.mock.callCount(), 1)
})

test('合单示例逐项核对本地订单，提交失败可重试，并发重投与商品单重排也只入账一次', async () => {
  const scenario = 'partner_combine'
  const event = await notifications.parse({ scenario, ...encrypted(partnerPaid) })
  const first = partnerPaid.sub_orders[0]!,
    second = partnerPaid.sub_orders[1]!
  const expected = {
    appId: v.appId,
    mchId: v.mchId,
    combineOutTradeNo: query.combine_out_trade_no,
    items: [
      {
        mchId: v.mchId,
        subMchId: '1900000109',
        subAppId: 'wx0000000000000109',
        outTradeNo: 'T2026122501',
        total: 125,
      },
      { mchId: v.mchId, subMchId: '1900000110', outTradeNo: 'T2026122502', total: 126 },
    ],
  }
  let attempts = 0
  const store = new ExampleCombineOrder(expected, async (rows, id) => {
    if (++attempts === 1) throw new Error('写入失败')
    assert.equal(id, event.id)
    assert.deepEqual(
      rows.map((r) => r.transactionId),
      [first.transaction_id, second.transaction_id],
    )
  })
  // 绑定应用时入口拒绝。按商户号接收多个应用时仍由本地订单核对 AppID。
  const mismatch = encrypted({ ...partnerPaid, combine_appid: 'wxOther' })
  await assert.rejects(notifications.parse({ scenario, ...mismatch }), { code: 'RESOURCE' })
  const { appId: _appId, ...merchant } = notificationConfig
  const otherApp = await new Notifications(merchant).parse({ scenario, ...mismatch })
  await assert.rejects(store.commitOnce(otherApp), /不匹配/)
  for (const patch of [
    { combine_out_trade_no: 'C123456' },
    { sub_orders: [first] },
    { sub_orders: [first, { ...second, sub_mchid: '1900000200' }] },
    { sub_orders: [first, { ...second, sub_appid: 'wxOther' }] },
    {
      sub_orders: [
        { ...first, amount: second.amount },
        { ...second, amount: first.amount },
      ],
    },
  ]) {
    const other = await notifications.parse({
      scenario,
      ...encrypted({ ...partnerPaid, ...patch }),
    })
    await assert.rejects(store.commitOnce(other), /不匹配/)
  }
  assert.equal(attempts, 0)
  await assert.rejects(store.commitOnce(event), /写入失败/)
  const reordered = await notifications.parse({
    scenario,
    ...encrypted({ ...partnerPaid, sub_orders: [second, first] }),
  })
  await Promise.all([
    store.commitOnce(reordered),
    store.commitOnce(event),
    store.commitOnce({ ...event, id: 'retry' }),
  ])
  for (const patch of [
    { transaction_id: '4200000000202612250000000099' },
    { amount: { ...second.amount, payer_amount: 1 } },
  ]) {
    const conflict = await notifications.parse({
      scenario,
      ...encrypted({ ...partnerPaid, sub_orders: [first, { ...second, ...patch }] }),
    })
    await assert.rejects(store.commitOnce(conflict), /冲突/)
  }
  assert.equal(attempts, 2)
})

test('按合单商品单的交易号申请退款，按原退款单号查询，服务商同时指定子商户', async () => {
  for (const role of ['merchant', 'partner']) {
    const prefix = role === 'merchant' ? 'v3.' : 'v3.partner.'
    const requests: TransportRequest[] = []
    const options = {
      ...config,
      transport: {
        async send(req: TransportRequest) {
          requests.push(req)
          return reply(
            fixture(prefix + (req.method === 'GET' ? 'refunds.get' : 'refunds.create')).success,
          )
        },
      },
    }
    const out_refund_no = 'R2026122501'
    const service = new PartnerClient(options),
      merchant = new WeChatPay(options)
    const child = partnerPaid.sub_orders[0]!
    const item = role === 'merchant' ? paid.sub_orders[0]! : child
    const {
      transaction_id,
      amount: { total_amount: total, currency },
    } = item
    const params = { transaction_id, out_refund_no, amount: { total, refund: 50, currency } }
    const sub = { sub_mchid: child.sub_mchid }
    const created =
      role === 'merchant'
        ? await merchant.refund.domestic.refunds.create(params)
        : await service.refund.domestic.refunds.create({ ...params, ...sub })
    const latest =
      role === 'merchant'
        ? await merchant.refund.domestic.refunds.get({ out_refund_no })
        : await service.refund.domestic.refunds.get({ out_refund_no, ...sub })
    assert.equal(created.transaction_id, item.transaction_id)
    assert.equal(latest.refund_id, created.refund_id)
    assert.equal(latest.out_trade_no, item.out_trade_no)
    assert.deepEqual(
      JSON.parse(requests[0]!.body!.toString()),
      role === 'merchant' ? params : { ...params, ...sub },
    )
    assert.equal(requests[1]!.target, fixture(prefix + 'refunds.get').target)
    for (const req of requests) verifyRequest(req)
  }
})
