import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { Notifications, type Scenario } from '../../src/callbacks/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  receiveBusinessCircle,
  receiveFavorUse,
  type MarketingJob,
} from '../../examples/marketing-notifications.js'

type MarketingScenario = Extract<
  Scenario,
  `${string}business_circle_${string}` | `${string}favor_use`
>
const receiver = new Notifications(notificationConfig)
const provider = new Notifications({ ...notificationConfig, mchId: '1900000109' })
const bound = provider.forSubMerchant(v.mchId)
function sample(scenario: MarketingScenario) {
  return samples.find((s) => s.scenario === scenario)!
}
function make<S extends MarketingScenario>(
  scenario: S,
  changes: object = {},
  top: object = {},
  fields: object = {},
  nonce = randomBytes(12).toString('base64'),
) {
  const s = sample(scenario)
  const { resource, ...envelope } = JSON.parse(s.raw)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(resource.associated_data ?? ''))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...s.plaintext, ...changes })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({
    ...envelope,
    ...top,
    resource: { ...resource, nonce, ciphertext, ...fields },
  })
  return { scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

test('核销归属按批次创建方核对，支持消费金、单品、收款方与创建方不一致的场景', async () => {
  const scenario = 'favor_use'
  const data = await receiver.parse(make(scenario, { status: 'SENDED', new_flag: 'extra' }))
  assert.equal(data.plaintext.new_flag, 'extra')
  assert.equal(data.plaintext.business_type, 'MULTIUSE')
  const use = data.plaintext.consume_information!
  assert.notEqual(use.consume_mchid, v.mchId)
  assert.equal(use.consume_amount, 300)
  const partner = await receiver.parse(make('partner_favor_use', { status: 'RECOVER' }))
  assert.equal(partner.plaintext.consume_information?.goods_detail?.[0]?.discount_amount, 400)
  const missing = await receiver.parse(
    make(scenario, { status: 'EXPIRED', consume_information: undefined }),
  )
  assert.equal(missing.plaintext.consume_information, undefined)
  for (const patch of [
    { stock_creator_mchid: use.consume_mchid },
    { stock_id: '' },
    { coupon_id: '1'.repeat(21) },
    { mchid: v.mchId },
    { appid: v.appId },
    { sp_mchid: v.mchId },
    { sub_mchid: use.consume_mchid },
    { status: 'RECOVER' },
    { status: 'UNKNOWN' },
    { no_cash: 1 },
    { business_type: 'OTHER' },
    { available_end_time: '2026-12-23T12:00:00+08:00' },
    { create_time: '2026-02-29T12:00:00+08:00' },
    { discount_to: { max_price: 1 } },
    { singleitem_discount_off: { single_price_max: 1 } },
    { business_type: undefined },
    { normal_coupon_information: { coupon_amount: 5 } },
    { consume_information: { ...use, consume_time: '2026-12-23T12:00:00+08:00' } },
    { consume_information: { ...use, consume_mchid: '123456789012345678901' } },
    { consume_information: { ...use, consume_amount: -1 } },
    { consume_information: { ...use, transaction_id: undefined } },
  ]) {
    await assert.rejects(receiver.parse(make(scenario, patch)), { code: 'RESOURCE' })
  }
  const sub = partner.plaintext.consume_information!
  for (const change of [
    { price: -1 },
    { quantity: 0 },
    { discount_amount: 1401 },
    { discount_amount: 1.2 },
    { price: 2147483648 },
  ]) {
    const goods_detail = [{ ...sub.goods_detail![0], ...change }]
    await assert.rejects(
      receiver.parse(make('partner_favor_use', { consume_information: { ...sub, goods_detail } })),
      { code: 'RESOURCE' },
    )
  }
  await assert.rejects(bound.parse(make('partner_favor_use') as never), { code: 'INPUT' })
  await assert.rejects(
    receiver.parse({ ...make('partner_favor_use'), subMchId: use.consume_mchid } as never),
    { code: 'INPUT' },
  )
})

test('商圈开卡和积分授权分开识别，代管入口按预期商圈核对，授权小程序身份不得串用', async () => {
  const scenario = 'partner_business_circle_authorization'
  const before = await bound.parse(make(scenario))
  assert.equal(before.plaintext.auth_type, 'REGISTERED_MODE')
  const after = await receiver.parse(make('business_circle_authorization'))
  assert.equal(after.plaintext.auth_type, 'REGISTERED_AND_AUTHORIZATION_MODE')
  await assert.rejects(provider.parse(make(scenario)), { code: 'RESOURCE' })
  await assert.rejects(bound.parse({ ...make(scenario), subMchId: v.mchId } as never), {
    code: 'INPUT',
  })
  for (const patch of [
    { auth_type: 'REGISTERED_MODE ' },
    { auth_type: 'UNKNOWN' },
    { mchid: '999' },
    { code: '' },
    { openid: undefined },
    { transaction_id: 'T1' },
    { appid: v.appId },
  ]) {
    await assert.rejects(bound.parse(make(scenario, patch)), { code: 'RESOURCE' })
  }
  for (const event of [
    'partner_business_circle_payment',
    'partner_business_circle_refund',
  ] as const) {
    const result = await provider.parse({ ...make(event), subMchId: v.mchId })
    assert.equal(result.plaintext.mchid, v.mchId)
    for (const changes of [
      { mchid: '999' },
      { appid: 'wxOther' },
      { sub_mchid: v.mchId },
      { sp_mchid: '1900000109' },
      { stock_creator_mchid: v.mchId },
      { shop_number: '' },
      { auth_type: 'REGISTERED_MODE' },
    ])
      await assert.rejects(bound.parse(make(event, changes)), { code: 'RESOURCE' })
  }
})

test('商圈支付和退款核对金额、时间与字段，退款同时支持字段表和原始示例类型', async () => {
  const scenario = 'business_circle_payment'
  const refund = 'business_circle_refund'
  const manual = await bound.parse(make('partner_business_circle_payment'))
  assert.equal(manual.plaintext.commit_tag, 'manual1234')
  assert.equal((await receiver.parse(make(scenario))).plaintext.commit_tag, undefined)
  const alias = { original_type: 'mall_refund' }
  const standard = await receiver.parse(make(refund))
  const other = await receiver.parse(make(refund, {}, {}, alias, 'gHGhrVwsadasdrT'))
  assert.equal(other.resource.original_type, 'mall_refund')
  assert.equal(standard.resource.original_type, 'discount_card')
  assert.deepEqual(other.plaintext, standard.plaintext)
  for (const invalid of [
    make(scenario, {}, {}, alias),
    make('partner_business_circle_authorization', {}, {}, alias),
    make(refund, {}, {}, { original_type: 'refund' }),
    make('favor_use', {}, { event_type: 'TRANSACTION.SUCCESS' }),
    make('partner_favor_use', {}, { event_type: 'TRANSACTION.SUCCESS' }),
    make(scenario, {}, { event_type: 'MALL_AUTH.ACTIVATE_CARD' }, { original_type: 'transaction' }),
  ])
    await assert.rejects(receiver.parse(invalid), { code: 'ENVELOPE' })
  for (const amount of [-1, 1.2, 2147483648, '123'])
    await assert.rejects(receiver.parse(make(scenario, { amount })), { code: 'RESOURCE' })
  for (const patch of [
    { pay_amount: 0 },
    { refund_amount: 1101 },
    { refund_amount: 0 },
    { pay_amount: 1.2 },
    { refund_id: undefined },
    { refund_time: '2026-02-30T12:00:00Z' },
    { transaction_id: '' },
    { amount: 200 },
  ])
    await assert.rejects(receiver.parse(make(refund, patch)), { code: 'RESOURCE' })
  for (const patch of [
    { time_end: 'bad date' },
    { refund_amount: 100 },
    { commit_tag: '1'.repeat(33) },
  ])
    await assert.rejects(receiver.parse(make(scenario, patch)), { code: 'RESOURCE' })
})

test('营销通知先验证签名，再校验信封、认证密文和业务归属；兼容 32 字节商圈随机串', async () => {
  for (const scenario of ['favor_use', 'business_circle_refund'] as const) {
    const max = scenario === 'favor_use' ? 16 : 32
    await receiver.parse(make(scenario, {}, {}, {}, randomBytes(max / 2).toString('hex')))
    for (const request of [
      make(scenario, {}, { id: 'n'.repeat(37) }),
      make(scenario, {}, { summary: '中'.repeat(65) }),
      make(scenario, {}, { create_time: '2026-02-29T12:00:00Z' }),
      make(scenario, {}, {}, { nonce: 'x'.repeat(max + 1) }),
      make(scenario, {}, {}, { nonce: 'x'.repeat(11) }),
      make(scenario, {}, {}, { associated_data: 'x'.repeat(17) }),
      make(scenario, {}, {}, { algorithm: 'unknown' }),
    ])
      await assert.rejects(receiver.parse(request), { code: 'ENVELOPE' })
    await assert.rejects(receiver.parse(make(scenario, {}, {}, { associated_data: 'tampered' })), {
      code: 'DECRYPTION',
    })
    const invalid = make(scenario)
    invalid.rawBody[0] = 0
    await assert.rejects(receiver.parse(invalid), { code: 'SIGNATURE' })
  }
})

function queue() {
  const jobs: MarketingJob[] = []
  const signatures = new Map<string, string>()
  return {
    jobs,
    async insertOnce(job: MarketingJob) {
      const eventSignature = JSON.stringify(job.event.plaintext)
      const notificationKey = JSON.stringify([job.key[0], job.event.event_type, job.id])
      const businessKey = JSON.stringify(job.key)
      const old = signatures.get(notificationKey) ?? signatures.get(businessKey)
      if (old && old !== eventSignature) return 'conflict' as const
      signatures.set(notificationKey, eventSignature)
      signatures.set(businessKey, eventSignature)
      if (old) return 'duplicate' as const
      jobs.push(job)
      return 'created' as const
    },
  }
}

test('代金券示例按券与交易号去重，明细缺失转入复核，冲突或入库失败返回失败', async () => {
  const { jobs, insertOnce } = queue()
  const scenario = 'favor_use'
  const receive = (patch: object = {}, id = 'a') =>
    receiveFavorUse(receiver, scenario, make(scenario, patch, { id }), insertOnce)
  assert.equal((await receive()).status, 204)
  assert.equal((await receive()).status, 204)
  assert.equal((await receive({}, 'replay')).status, 204)
  assert.equal(jobs.length, 1)
  const use = sample(scenario).plaintext.consume_information as object
  const next = { consume_information: { ...use, transaction_id: 'T2', consume_amount: 100 } }
  assert.equal((await receive(next)).status, 500)
  assert.equal((await receive(next, 'second')).status, 204)
  assert.equal((await receive({ consume_information: undefined }, 'check')).status, 204)
  assert.deepEqual(
    jobs.map((job) => job.action),
    ['checkUse', 'checkUse', 'reviewCoupon'],
  )
  const failed = await receiveFavorUse(receiver, scenario, make(scenario), async () => {
    throw new Error('保存失败')
  })
  assert.equal(failed.status, 500)
  assert(!failed.body?.includes('保存失败'))
})

test('商圈示例在去重入队后返回 200 JSON，乱序退款按退款单独立处理，授权状态均需补查', async () => {
  const { jobs, insertOnce } = queue()
  const scenario = 'partner_business_circle_refund'
  const route = { scenario, subMchId: v.mchId } as const
  const send = (patch: object = {}, id = 'a') =>
    receiveBusinessCircle(provider, route, make(scenario, patch, { id }), insertOnce)
  const ack = await send()
  assert.equal(ack.status, 200)
  assert.deepEqual(ack, bound.acknowledgeBusinessCircle())
  assert.equal(ack.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(ack.body), { code: 'SUCCESS', message: '成功' })
  assert.equal((await send()).status, 200)
  assert.equal((await send({}, 'replay')).status, 200)
  assert.equal((await send({ refund_amount: 251 })).status, 500)
  assert.equal((await send({ refund_id: 'R2' }, 'b')).status, 200)
  for (const direct of ['business_circle_payment', 'business_circle_authorization'] as const) {
    const response = await receiveBusinessCircle(
      receiver,
      { scenario: direct },
      make(direct),
      insertOnce,
    )
    assert.equal(response.status, 200)
  }
  assert.deepEqual(
    jobs.map((job) => job.action),
    ['checkRefund', 'checkRefund', 'checkPayment', 'checkAuthorization'],
  )
  const failed = await receiveBusinessCircle(
    provider,
    { ...route, subMchId: '999' },
    make(scenario),
    insertOnce,
  )
  assert.equal(failed.status, 500)
  assert.equal(jobs.length, 4)
})
