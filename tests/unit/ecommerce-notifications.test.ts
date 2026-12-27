import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import {
  Notifications,
  type PartnerEcommercePaidTransaction,
  type PartnerEcommercePaidCombineTransaction,
  type PartnerEcommerceProfitSharingNotificationData,
  type PartnerEcommerceRefundNotificationData,
} from '../../src/callbacks/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import { ExampleOrders } from '../../examples/notifications.js'
import { ExampleCombineOrder } from '../../examples/combine.js'
import { ExampleSharingLedger } from '../../examples/sharing-notifications.js'
import { ecommerceNotificationHandler } from '../../examples/ecommerce-notifications.js'

const notify = new Notifications(notificationConfig)
const pay = samples.find((x) => x.scenario === 'partner_ecommerce_payment')!
const basket = samples.find((x) => x.scenario === 'partner_ecommerce_combine')!
const share = samples.find((x) => x.scenario === 'partner_ecommerce_profitsharing')!
const refunds = samples.filter((x) => x.scenario === 'partner_ecommerce_refund')
const success = refunds.find((x) => x.event === 'REFUND.SUCCESS')!
const paid = pay.plaintext as PartnerEcommercePaidTransaction
const combine = basket.plaintext as PartnerEcommercePaidCombineTransaction
const movement = share.plaintext as PartnerEcommerceProfitSharingNotificationData
const refunded = success.plaintext as PartnerEcommerceRefundNotificationData

function signed(raw: string) {
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

function encrypted(sample: typeof pay, change: object, envelope: object = {}, size = 12) {
  const { resource, ...rest } = JSON.parse(sample.raw)
  const nonce = randomBytes(size).toString('hex').slice(0, size)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(resource.associated_data))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...sample.plaintext, ...change })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return signed(
    JSON.stringify({ ...rest, ...envelope, resource: { ...resource, nonce, ciphertext } }),
  )
}

test('收付通按可信路由分开普通、合单、动账与退款，同名事件不可混投', async () => {
  const cases = [pay, basket, share, ...refunds]
  assert.equal(cases.length, 6)
  for (const sample of cases) {
    for (const { scenario } of cases) {
      if (sample.scenario === scenario) continue
      await assert.rejects(notify.parse({ scenario, ...signed(sample.raw) }), {
        code:
          [pay, basket].includes(sample) && [pay.scenario, basket.scenario].includes(scenario)
            ? 'RESOURCE'
            : 'ENVELOPE',
      })
    }
    const { scenario } = sample
    for (const size of [11, 17])
      await assert.rejects(notify.parse({ scenario, ...encrypted(sample, {}, {}, size) }), {
        code: 'ENVELOPE',
      })
    assert.deepEqual(
      (await notify.parse({ scenario, ...encrypted(sample, { extra: true }, {}, 16) })).plaintext,
      { ...sample.plaintext, extra: true },
    )
    for (const bad of [
      { id: '0'.repeat(37) },
      { summary: '信'.repeat(refunds.includes(sample) ? 17 : 65) },
      { create_time: '2026-02-30T00:00:00Z' },
    ])
      await assert.rejects(notify.parse({ scenario, ...encrypted(sample, {}, bad) }), {
        code: 'ENVELOPE',
      })
  }
})

test('普通支付和合单核对平台应用、二级商户、同单身份和实付上限', async () => {
  const other = new Notifications({ ...notificationConfig, appId: 'wxAnotherApp' })
  for (const sample of [pay, basket]) {
    await assert.rejects(other.parse({ scenario: sample.scenario, ...signed(sample.raw) }), {
      code: 'RESOURCE',
    })
  }
  for (const change of [
    { sp_mchid: '1900000099' },
    { sub_mchid: v.mchId },
    { mch_id: v.mchId },
    { mchid: v.mchId },
    { payer: { ...paid.payer, sub_openid: 'oInvalid' } },
    { amount: { ...paid.amount, payer_total: paid.amount.total + 1 } },
    { trade_state: 'NOTPAY' },
    { success_time: '2026-02-30T00:00:00Z' },
    { combine_out_trade_no: 'CROSS' },
  ])
    await assert.rejects(
      notify.parse({ scenario: 'partner_ecommerce_payment', ...encrypted(pay, change) }),
      { code: 'RESOURCE' },
    )
  const [first, second] = [combine.sub_orders[0]!, combine.sub_orders[1]!]
  await assert.rejects(
    notify.parse({
      scenario: 'partner_ecommerce_combine',
      ...encrypted(basket, { mch_id: v.mchId }),
    }),
    { code: 'RESOURCE' },
  )
  const bound = notify.forSubMerchant(first.sub_mchid)
  await assert.rejects(
    bound.parse({ scenario: 'partner_ecommerce_combine', ...signed(basket.raw) }),
    { code: 'RESOURCE' },
  )
  await bound.parse({
    scenario: 'partner_ecommerce_combine',
    ...encrypted(basket, { sub_orders: [first] }),
  })
  for (const patch of [
    { attach: undefined },
    { mchid: '1900000999' },
    { sub_mchid: undefined },
    { sub_mchid: v.mchId },
    { trade_state: 'REFUND' },
    { amount: { ...first.amount, payer_amount: first.amount.total_amount + 1 } },
    { transaction_id: second.transaction_id },
    { out_trade_no: second.out_trade_no },
  ])
    await assert.rejects(
      notify.parse({
        scenario: 'partner_ecommerce_combine',
        ...encrypted(basket, { sub_orders: [{ ...first, ...patch }, second] }),
      }),
      { code: 'RESOURCE' },
    )
})

test('垫资退款来源、金额和成功时间随退款状态核对，异常及关闭不冒充成功', async () => {
  const scenario = 'partner_ecommerce_refund'
  for (const sample of refunds) {
    const state = (await notify.parse({ scenario, ...signed(sample.raw) })).plaintext
    assert.equal(state.refund_status, sample.event.slice(7))
    for (const patch of [
      { success_time: sample === success ? undefined : refunded.success_time },
      { refund_status: sample === success ? 'ABNORMAL' : 'SUCCESS' },
      { refund_account: 'FUTURE_UNVERIFIED' },
      { refund_id: '' },
      { out_refund_no: 'abc/xyz' },
      { sp_mchid: undefined },
      { sub_mchid: undefined },
      { sub_mchid: v.mchId },
      { mch_id: v.mchId },
      { mchid: v.mchId },
      ...[
        { refund: 1201 },
        { payer_total: 1201 },
        { payer_refund: 401 },
        { payer_total: 300 },
        { payer_refund: 0.25 },
      ].map((delta) => ({ amount: { ...refunded.amount, ...delta } })),
    ])
      await assert.rejects(notify.parse({ scenario, ...encrypted(sample, patch) }), {
        code: 'RESOURCE',
      })
  }
  const without = await notify.parse({
    scenario,
    ...encrypted(success, { refund_account: undefined }),
  })
  assert.equal(without.plaintext.refund_account, undefined)
})

test('动账通知使用接收方商户密钥，拒绝发起方冒领或个人标识', async () => {
  const scenario = 'partner_ecommerce_profitsharing'
  const sender = new Notifications({ ...notificationConfig, mchId: movement.sp_mchid })
  await assert.rejects(sender.parse({ scenario, ...signed(share.raw) }), { code: 'RESOURCE' })
  for (const delta of [
    { type: 'PERSONAL_OPENID' },
    { account: movement.sp_mchid },
    { amount: 0 },
    { amount: 2 ** 53 },
  ])
    await assert.rejects(
      notify.parse({
        scenario,
        ...encrypted(share, { receiver: { ...movement.receiver, ...delta } }),
      }),
      { code: 'RESOURCE' },
    )
})

test('平台普通支付和退款共用原单，重投幂等，迟到的异常通知不覆盖退款终态', async () => {
  const writes: string[] = []
  const store = new ExampleOrders(
    {
      appId: v.appId,
      mchId: v.mchId,
      subMchId: paid.sub_mchid,
      outTradeNo: paid.out_trade_no,
      total: paid.amount.total,
      refund: { outRefundNo: refunded.out_refund_no, amount: refunded.amount.refund },
    },
    async (state) => {
      writes.push(state.refundState ?? 'PAID')
    },
  )
  const payment = ecommerceNotificationHandler(
    notify,
    'partner_ecommerce_payment',
    store,
    paid.sub_mchid,
  )
  const refund = ecommerceNotificationHandler(
    notify,
    'partner_ecommerce_refund',
    store,
    paid.sub_mchid,
  )
  const before = await refund(signed(success.raw))
  assert.equal(before.status, 500)
  const delivered = signed(pay.raw)
  assert.equal((await payment({ ...delivered, rawBody: Buffer.from(pay.invalidRaw) })).status, 500)
  const injected = { ...signed(success.raw), scenario: 'partner_ecommerce_refund' }
  assert.equal((await payment(injected)).status, 500)
  const states = await Promise.all([payment(delivered), payment(delivered)])
  assert.deepEqual(
    states.map((x) => x.status),
    [204, 204],
  )
  const abnormal = encrypted(
    success,
    { refund_status: 'ABNORMAL', success_time: undefined },
    { id: 'EC-ABNORMAL', event_type: 'REFUND.ABNORMAL' },
  )
  assert.equal((await refund(abnormal)).status, 204)
  assert.equal((await refund(signed(success.raw))).status, 204)
  assert.equal((await refund(abnormal)).status, 204)
  const closed = encrypted(
    success,
    { refund_status: 'CLOSED', success_time: undefined },
    { id: 'EC-CLOSED', event_type: 'REFUND.CLOSED' },
  )
  assert.equal((await refund(closed)).status, 500)
  assert.equal(store.state.refundState, 'SUCCESS')
  assert.deepEqual(writes, ['PAID', 'ABNORMAL', 'SUCCESS'])
})

test('多商户合单逐笔核对全部商品单，事务失败可重投，换序不重复记账', async () => {
  let attempt = 0
  const store = new ExampleCombineOrder(
    {
      appId: v.appId,
      mchId: v.mchId,
      combineOutTradeNo: combine.combine_out_trade_no,
      items: combine.sub_orders.map((x) => ({
        outTradeNo: x.out_trade_no,
        mchId: v.mchId,
        subMchId: x.sub_mchid,
        total: x.amount.total_amount,
      })),
    },
    async () => {
      attempt++
      if (attempt === 1) throw new Error('模拟写入失败')
    },
  )
  const receive = ecommerceNotificationHandler(notify, 'partner_ecommerce_combine', store)
  const [a, b] = [combine.sub_orders[0]!, combine.sub_orders[1]!]
  for (const sub_orders of [
    [a],
    [{ ...a, sub_mchid: b.sub_mchid }, b],
    [
      { ...a, amount: b.amount },
      { ...b, amount: a.amount },
    ],
  ])
    assert.equal((await receive(encrypted(basket, { sub_orders }))).status, 500)
  assert.equal(attempt, 0)
  assert.equal((await receive(signed(basket.raw))).status, 500)
  assert.equal((await receive(signed(basket.raw))).status, 204)
  assert.equal((await receive(encrypted(basket, { sub_orders: [b, a] }))).status, 204)
  assert.equal(attempt, 2)
})

test('商户接收方区分分账和回退，核对发起平台与二级商户，回退先到先补查', async () => {
  const { receiver, transaction_id, sp_mchid, sub_mchid, order_id, out_order_no } = movement
  const reversal = { order_id: 'R001', out_order_no: 'RETURN01', amount: 35 }
  const writes: string[] = []
  const ledger = new ExampleSharingLedger(
    {
      receiverMchId: v.mchId,
      transactionId: transaction_id,
      source: { sp_mchid, sub_mchid },
      share: { order_id, out_order_no, amount: receiver.amount },
      returns: [reversal],
    },
    async (row) => {
      writes.push(row.direction)
    },
  )
  const receive = ecommerceNotificationHandler(
    notify,
    'partner_ecommerce_profitsharing',
    ledger,
    sub_mchid,
  )
  const returned = encrypted(
    share,
    {
      order_id: reversal.order_id,
      out_order_no: reversal.out_order_no,
      receiver: { ...receiver, amount: reversal.amount },
    },
    { id: 'RETURN01', summary: '分账回退' },
  )
  assert.equal((await receive(returned)).status, 500)
  for (const patch of [{ sp_mchid: '999' }, { sub_mchid: '999' }, { out_order_no: 'OTHER' }])
    assert.equal((await receive(encrypted(share, patch))).status, 500)
  assert.equal((await receive(signed(share.raw))).status, 204)
  assert.equal((await receive(returned)).status, 204)
  assert.equal((await receive(returned)).status, 204)
  assert.deepEqual(writes, ['share', 'return'])
})
