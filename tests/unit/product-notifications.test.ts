import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { Notifications } from '../../src/callbacks/index.js'
import type { PartnerClient } from '../../src/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  confirmReceivedCoupon,
  deliveryPlanAction,
  imageTaskAction,
  receiveProductNotice,
  type LocalTarget,
  type ProductJob,
} from '../../examples/product-notifications.js'

const receiver = new Notifications(notificationConfig)
const coupon = 'partner_product_coupon'
const plan = 'partner_delivery_plan'
const events = {
  plan: 'DELIVERY_PLAN.CHANGE',
  coupon: 'PRODUCT_COUPON_SP.SEND',
  image: 'PRODUCT_COUPON_SP.IMAGE_GENERATION',
} as const
type Kind = keyof typeof events
function sample(kind: Kind) {
  return samples.find((row) => row.event === events[kind])!
}
function scenario(kind: Kind) {
  return kind === 'plan' ? plan : coupon
}
// 改动字段后重新加密及签名，避免错误地只验证到签名失败。独立成功向量另见 callback_samples.jsonl。
function notice(kind: Kind, patch: object = {}, fields: object = {}, top: object = {}) {
  const { resource, ...envelope } = JSON.parse(sample(kind).raw)
  const meta = { ...resource, nonce: randomBytes(12).toString('base64'), ...fields }
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(meta.nonce))
  cipher.setAAD(Buffer.from(meta.associated_data ?? ''))
  const body = JSON.stringify({ ...sample(kind).plaintext, ...patch })
  const ciphertext = Buffer.concat([
    cipher.update(body),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({ ...envelope, ...top, resource: { ...meta, ciphertext } })
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}
function product(
  kind: 'image' | 'coupon',
  patch: object = {},
  fields: object = {},
  top: object = {},
) {
  return receiver.parse({ scenario: coupon, ...notice(kind, patch, fields, top) })
}
const bad = { code: 'RESOURCE' }
const badEnvelope = { code: 'ENVELOPE' }
test('投放计划与商品券仅按可信场景和已签名的事件分流，拒绝错原始类型、超长字段和混入的商户身份', async () => {
  for (const kind of ['plan', 'coupon', 'image'] as const) {
    const parse = (patch: object = {}, fields: object = {}, top: object = {}) =>
      receiver.parse({ scenario: scenario(kind), ...notice(kind, patch, fields, top) })
    const value = await parse(
      { new_field: true },
      { associated_data: undefined, nonce: 'a'.repeat(12) },
    )
    assert.equal(value.event_type, events[kind])
    assert.equal(value.plaintext.new_field, true)
    for (const fields of [
      { nonce: 'a'.repeat(11) },
      { nonce: 'a'.repeat(17) },
      { associated_data: 'a'.repeat(17) },
      { original_type: kind === 'coupon' ? 'product_coupon' : 'transaction' },
    ])
      await assert.rejects(parse({}, fields), badEnvelope)
    for (const top of [
      { id: 'a'.repeat(37) },
      { event_type: 'UNKNOWN' },
      { summary: '商'.repeat(65) },
      { create_time: '2026-02-29T00:00:00+08:00' },
    ]) {
      await assert.rejects(parse({}, {}, top), badEnvelope)
    }
    for (const field of [
      'mchid',
      'sp_mchid',
      'sp_appid',
      'sub_mchid',
      'sub_appid',
      'combine_mchid',
    ]) {
      await assert.rejects(parse({ [field]: v.mchId }), bad)
    }
    await assert.rejects(
      receiver.parse({ ...notice(kind), scenario: scenario(kind), subMchId: undefined } as never),
      { code: 'INPUT' },
    )
  }
  await assert.rejects(
    receiver.parse({
      scenario: plan,
      ...notice('plan', {}, { associated_data: 'product_coupon_sp' }),
    }),
    badEnvelope,
  )
  await assert.rejects(
    receiver.parse({ scenario: 'partner_favor_use', ...notice('coupon') }),
    badEnvelope,
  )
  await assert.rejects(
    receiver.parse({ scenario: coupon, ...notice('coupon', {}, {}, { event_type: events.image }) }),
    bad,
  )
  await assert.rejects(
    receiver.parse({
      scenario: coupon,
      ...notice('image', {}, { original_type: 'coupon' }, { event_type: events.coupon }),
    }),
    bad,
  )
})

test('投放状态和审核状态可独立变化，按修改时间处理乱序和冲突，终态不回退', async () => {
  const parse = (patch: object = {}) => receiver.parse({ scenario: plan, ...notice('plan', patch) })
  for (const field of Object.keys(sample('plan').plaintext))
    await assert.rejects(parse({ [field]: undefined }), bad)
  for (const patch of [
    { plan_id: '..' },
    { plan_id: 'a'.repeat(41) },
    { plan_state: 'ACTIVE' },
    { audit_state: 'APPROVED' },
    { change_reason: ' ' },
    { modify_time: '2026-12-30' },
    { brand_id: '1' },
    { task_id: 'EXAMPLE' },
    { coupon_code: '2026' },
  ])
    await assert.rejects(parse(patch), bad)
  for (const plan_state of ['CREATED', 'DELIVERING', 'PAUSED', 'TERMINATED', 'EXPIRED']) {
    for (const audit_state of ['INITIAL', 'PROCESSING', 'PASSED', 'REJECTED']) {
      const { plaintext } = await parse({ plan_state, audit_state })
      assert.equal(plaintext.plan_state, plan_state)
      assert.equal(plaintext.audit_state, audit_state)
    }
  }
  const original = (await parse()).plaintext
  const changed = (
    await parse({ modify_time: '2026-12-25T12:00:00.130+08:00', plan_state: 'TERMINATED' })
  ).plaintext
  assert.equal(deliveryPlanAction(original, changed), 'apply')
  assert.equal(deliveryPlanAction(changed, original), 'ignore')
  assert.equal(deliveryPlanAction(original, original), 'ignore')
  assert.equal(deliveryPlanAction(original, { ...original, audit_state: 'REJECTED' }), 'query')
  assert.equal(
    deliveryPlanAction(changed, { ...original, modify_time: '2026-12-25T12:10:00+08:00' }),
    'query',
  )
  assert.throws(() => deliveryPlanAction(original, { ...original, plan_id: '1234' }))
})

test('单券与多次优惠核对批次组、通知应用、有效期、领券渠道和授权信息', async () => {
  const single = {
    stock_bundle_id: undefined,
    user_coupon_bundle_id: undefined,
    phone_number: undefined,
    country_code: undefined,
    attach: undefined,
    channel_custom_info: undefined,
  }
  const one = await product('coupon', single, { original_type: 'transaction' })
  assert.equal(one.resource.original_type, 'transaction')
  assert.equal(one.plaintext.stock_bundle_id, undefined)
  const bundle = await product('coupon', { coupon_code: 'a'.repeat(40) })
  assert.equal(bundle.resource.original_type, 'coupon')
  assert.equal(bundle.plaintext.user_coupon_bundle_id, '94115')
  const variableApp = new Notifications({
    mchId: v.mchId,
    apiV3Key: v.apiV3Key,
    platformKeys: notificationConfig.platformKeys,
  })
  const other = { scenario: coupon, ...notice('coupon', { appid: 'wxOther' }) } as const
  assert.equal((await variableApp.parse(other)).plaintext.appid, 'wxOther')
  await assert.rejects(receiver.parse(other), bad)
  for (const send_channel of [
    'API',
    'RECEIVE_COMPONENT',
    'BRAND_MANAGE',
    'MEMBER',
    'STICKER_GIFT',
  ]) {
    const applies = send_channel === 'API' || send_channel === 'RECEIVE_COMPONENT'
    const data = (
      await product('coupon', {
        send_channel,
        attach: applies ? 'self' : '',
        channel_custom_info: 'data',
      })
    ).plaintext
    assert.equal(data.send_channel, send_channel)
    if (!applies) await assert.rejects(product('coupon', { send_channel, attach: 'self' }), bad)
  }
  for (const key of Object.keys(sample('coupon').plaintext)) {
    if (!(key in single)) await assert.rejects(product('coupon', { [key]: undefined }), bad)
  }
  for (const patch of [
    { stock_bundle_id: undefined },
    { user_coupon_bundle_id: undefined },
    { stock_bundle_id: '../stock' },
    { stock_id: 'x'.repeat(41) },
    { brand_id: ' ' },
    { brand_id: 'u/v' },
    { coupon_code: 'a'.repeat(41) },
    { coupon_code: 'a/b' },
    { appid: 'wx+test' },
    { openid: 'a b' },
    { unionid: '..' },
    { send_channel: 'CLICK' },
    { phone_number: 'tel' },
    { country_code: '+86' },
    { attach: '汉'.repeat(151) },
    { channel_custom_info: [] },
    { valid_begin_time: '2027-01-01T00:00:00+08:00' },
    { receive_time: '2027-01-01T00:00:00+08:00' },
    { valid_end_time: '2026-12-31T23:59:59' },
    { plan_id: '44' },
    { task_state: 'SUCCESS' },
    { task_id: 'Test01' },
  ])
    await assert.rejects(product('coupon', patch), bad)
})

test('商品券图片生成仅在成功时有对应类型的结果，终态不受旧进度覆盖', async () => {
  const cut = {
    image_generation_type: 'CUT_OUT',
    cut_out_result: { image_url: 'https://wxpaylogo.qpic.cn/test.jpg' },
    combine_image_result: undefined,
  }
  const fromExample = await product('image', cut, { original_type: 'coupon' })
  assert.equal(fromExample.resource.original_type, 'coupon')
  assert.equal(fromExample.event_type, events.image)
  assert.deepEqual(fromExample.plaintext.cut_out_result, cut.cut_out_result)
  for (const image_generation_type of ['COMBINE_IMAGE', 'CUT_OUT']) {
    for (const task_state of ['PROCESSING', 'FAIL']) {
      const event = await product('image', {
        task_state,
        image_generation_type,
        combine_image_result: undefined,
      })
      assert.equal(event.event_type, events.image)
      assert.equal(
        imageTaskAction('SUCCESS', event.plaintext),
        task_state === 'PROCESSING' ? 'ignore' : 'query',
      )
      assert.equal(
        imageTaskAction('PROCESSING', event.plaintext),
        task_state === 'PROCESSING' ? 'query' : 'apply',
      )
      await assert.rejects(product('image', { task_state, image_generation_type }), bad)
      await assert.rejects(product('image', { ...cut, task_state, image_generation_type }), bad)
    }
  }
  for (const field of Object.keys(sample('image').plaintext))
    await assert.rejects(product('image', { [field]: undefined }), bad)
  for (const patch of [
    { task_id: 'short' },
    { task_id: 'a'.repeat(41) },
    { task_id: 'abc.def' },
    { image_generation_type: 'COMBINE' },
    { task_state: 'FINISHED' },
    { cut_out_result: cut.cut_out_result },
    { image_generation_type: 'CUT_OUT' },
    { combine_image_result: {} },
    { combine_image_result: { image_url: 'http://example.com/image.jpg' } },
    { combine_image_result: { image_url: 'https://abc@example.com/image.jpg' } },
    { appid: v.appId },
    { stock_id: 'S1' },
    { plan_id: '123' },
    { coupon_code: 'C1' },
  ])
    await assert.rejects(product('image', patch), bad)
})

const targets = {
  plan: { kind: 'plan', plan_id: '620301' },
  image: {
    kind: 'image',
    brand_id: '71081',
    task_id: 'HERO_12011',
    image_generation_type: 'COMBINE_IMAGE',
  },
  coupon: {
    kind: 'coupon',
    brand_id: '71081',
    product_coupon_id: '80084',
    stock_id: '92015',
    notify_appid: v.appId,
    stock_bundle_id: '93005',
  },
} as const satisfies Record<Kind, LocalTarget>

test('通知示例在可靠写入后返回 204，处理重复、逐张发券、归属冲突和验签失败', async () => {
  const jobs = new Map<string, ProductJob>()
  async function record(job: ProductJob) {
    const key = JSON.stringify(job.key)
    if (jobs.has(key)) return 'duplicate' as const
    jobs.set(key, job)
    return 'created' as const
  }
  const accepted = receiver.acknowledge(),
    rejected = receiver.reject()
  for (const kind of ['plan', 'image', 'coupon'] as const) {
    const route = scenario(kind)
    const input = notice(kind)
    const local = async () => targets[kind]
    const wrong = async () => (kind === 'plan' ? targets.image : targets.plan)
    const expectReject = async () => assert.fail('未通过归属核对前不能写入任务')
    assert.deepEqual(await receiveProductNotice(receiver, route, input, local, record), accepted)
    assert.deepEqual(await receiveProductNotice(receiver, route, input, local, record), accepted)
    assert.deepEqual(
      await receiveProductNotice(receiver, route, input, wrong, expectReject),
      rejected,
    )
    assert.deepEqual(
      await receiveProductNotice(receiver, route, input, async () => undefined, expectReject),
      rejected,
    )
    assert.deepEqual(
      await receiveProductNotice(receiver, route, input, local, async () => 'conflict'),
      rejected,
    )
    assert.deepEqual(
      await receiveProductNotice(receiver, route, input, local, async () => {
        throw new Error('无法入库')
      }),
      rejected,
    )
    let lookedUp = false
    const result = await receiveProductNotice(
      receiver,
      route,
      { ...input, headers: {} },
      async () => {
        lookedUp = true
        return targets[kind]
      },
      record,
    )
    assert.deepEqual(result, rejected)
    assert.equal(lookedUp, false)
  }
  assert.equal(jobs.size, 3)
  const second = notice(
    'coupon',
    { stock_id: '92016', coupon_code: 'C0926-1002' },
    {},
    { id: 'next-coupon' },
  )
  const secondTarget = { ...targets.coupon, stock_id: '92016' }
  for (const local of [
    { ...targets.coupon },
    { ...secondTarget, brand_id: 'other' },
    { ...secondTarget, product_coupon_id: 'other' },
    { ...secondTarget, notify_appid: 'wxOther' },
    { ...secondTarget, stock_bundle_id: 'other' },
  ])
    assert.deepEqual(
      await receiveProductNotice(receiver, coupon, second, async () => local, record),
      rejected,
    )
  assert.deepEqual(
    await receiveProductNotice(receiver, coupon, second, async () => secondTarget, record),
    accepted,
  )
  assert.equal(jobs.size, 4)
  assert.deepEqual([...jobs.values()].at(-1)!.key, [
    events.coupon,
    '71081',
    '80084',
    '92016',
    'C0926-1002',
  ])
  for (const local of [
    { ...targets.image, brand_id: 'other' },
    { ...targets.image, task_id: 'HERO_12345' },
    { ...targets.image, image_generation_type: 'CUT_OUT' as const },
  ])
    assert.deepEqual(
      await receiveProductNotice(receiver, coupon, notice('image'), async () => local, record),
      rejected,
    )
  assert.deepEqual(
    await receiveProductNotice(
      receiver,
      plan,
      notice('plan', { plan_id: 'other' }),
      async () => targets.plan,
      record,
    ),
    rejected,
  )
  assert.equal(jobs.size, 4)
})

test('示例先按用户券码在品牌侧发放一次，再确认发放，断线后仅查原券并核对发券流水与券组', async () => {
  const event = await product('coupon')
  assert.equal(event.event_type, events.coupon)
  const {
    coupon_code,
    stock_id,
    product_coupon_id,
    appid,
    openid,
    brand_id,
    user_coupon_bundle_id,
    send_request_no,
  } = event.plaintext
  const lookup = { coupon_code, stock_id, product_coupon_id, appid, openid, brand_id }
  const out_request_no = 'CONFIRM-123'
  const success = {
    send_request_no,
    confirm_request_no: out_request_no,
    user_product_coupon_bundle_info: { user_coupon_bundle_id },
    coupon_state: 'PENDING',
  }
  const steps: string[] = []
  let state: object = success
  let disconnected = true
  const partner = {
    marketing: {
      partner: {
        productCoupon: {
          users: {
            coupons: {
              async confirm(params: object) {
                steps.push('confirm')
                assert.deepEqual(params, { ...lookup, out_request_no })
                if (disconnected) throw new Error('连接中断')
                return state
              },
              async get(params: object) {
                steps.push('get')
                assert.deepEqual(params, lookup)
                return state
              },
            },
          },
        },
      },
    },
  } as unknown as PartnerClient
  let first = true
  async function issue() {
    const claim = first
    if (claim) steps.push('issue')
    first = false
    return { out_request_no, first: claim }
  }
  const run = () => confirmReceivedCoupon(partner, event, issue)
  await assert.rejects(run(), /连接中断/)
  assert.deepEqual(await run(), { state: 'PENDING', confirmed: true })
  assert.deepEqual(steps, ['issue', 'confirm', 'get'])
  state = { ...success, coupon_state: 'CONFIRMING', confirm_request_no: undefined }
  assert.deepEqual(await run(), { state: 'CONFIRMING', confirmed: false })
  for (const patch of [
    { send_request_no: 'other' },
    { user_product_coupon_bundle_info: undefined },
    { confirm_request_no: 'other' },
  ]) {
    state = { ...success, ...patch }
    await assert.rejects(run(), /发券记录不符/)
  }
  assert.equal(steps.filter((step) => step === 'confirm').length, 1)
  disconnected = false
  state = success
  assert.deepEqual(
    await confirmReceivedCoupon(partner, event, async () => ({ out_request_no, first: true })),
    { state: 'PENDING', confirmed: true },
  )
})
