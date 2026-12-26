import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createCipheriv, randomBytes } from 'node:crypto'
import { Notifications } from '../../src/callbacks/index.js'
import { receiveWithdrawal } from '../../examples/ecommerce-withdrawal-notification.js'
import { ecommerceNotificationHandler } from '../../examples/ecommerce-notifications.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'

const scenario = 'partner_ecommerce_withdrawal'
const sample = samples.find((x) => x.scenario === scenario)!
const notify = new Notifications(notificationConfig)
const sub_mchid = String(sample.plaintext.sub_mchid)
const sub = notify.forSubMerchant(sub_mchid)
const saved = {
  kind: 'subMerchant',
  sub_mchid,
  withdraw_id: String(sample.plaintext.withdraw_id),
  out_request_no: String(sample.plaintext.out_request_no),
  account_type: 'BASIC',
  amount: 208,
} as const
const platform = { sp_mchid: undefined, sub_mchid: undefined, solution: '' }
const dayEnd = { amount: undefined, total_amount: 208, status: 'FINISHED', success_amount: 208 }

function request(patch: object = {}, envelope: object = {}, extra: object = {}) {
  const { resource, ...rest } = JSON.parse(sample.raw)
  const nonce = randomBytes(12).toString('base64')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(resource.associated_data))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...sample.plaintext, ...patch })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({
    ...rest,
    ...envelope,
    resource: { ...resource, nonce, ciphertext, ...extra },
  })
  return { scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) } as const
}

test('同一个提现事件区分平台、二级商户和按日终余额预约，仅接收已通知的结果状态', async () => {
  for (const status of ['SUCCESS', 'FAIL', 'REFUND', 'CLOSE']) {
    const change = { status, reason: status === 'SUCCESS' ? '' : '银行反馈' }
    const self = request({ ...platform, ...change })
    assert.equal((await notify.parse(self)).plaintext.status, status)
    await assert.rejects(sub.parse(self), { code: 'RESOURCE' })
    assert.equal((await sub.parse(request(change))).plaintext.status, status)
  }
  const result = await sub.parse(request({ ...dayEnd, extension: true }))
  assert.equal(result.plaintext.status, 'FINISHED')
  assert.equal(result.plaintext.extension, true)
  const reversal = { ...dayEnd, success_amount: 190, refund_amount: 18, status: 'ABNORMAL' }
  assert.equal((await sub.parse(request(reversal))).plaintext.refund_amount, 18)
  for (const patch of [
    { sp_mchid: undefined },
    { sub_mchid: undefined },
    { sub_mchid: '999' },
    { sp_mchid: '999' },
    { mchid: v.mchId },
    { sp_appid: v.appId },
    { sub_appid: v.appId },
    { ...platform, solution: undefined },
    { status: 'INIT' },
    { status: 'CREATE_SUCCESS' },
    { status: 'FINISHED' },
    { status: 'UNKNOWN' },
    { ...dayEnd, status: 'PROCESSING' },
    { ...dayEnd, status: 'CREATED' },
    { ...dayEnd, amount: 208 },
    { ...dayEnd, refund_amount: 2 },
    { ...dayEnd, ...platform },
    { ...reversal, fail_amount: 1 },
    { total_amount: 208 },
    { success_amount: 208 },
    { withdraw_id: '' },
    { out_request_no: '../invalid' },
    { account_type: 'DEPOSIT' },
    { amount: 0 },
    { amount: -1 },
    { amount: 2.5 },
    { amount: 80000000001 },
    { account_number: '12ab' },
    { update_time: '2025-01-01T10:00:00Z' },
  ])
    await assert.rejects(sub.parse(request(patch)), { code: 'RESOURCE' })
})

test('只处理经过原始字节验签和认证解密的提现通知，禁止混用退款事件', async () => {
  const signed = request()
  signed.rawBody[0] = 0
  await assert.rejects(notify.parse(signed), { code: 'SIGNATURE' })
  await assert.rejects(notify.parse(request({}, {}, { associated_data: 'other' })), {
    code: 'DECRYPTION',
  })
  for (const bad of [
    request({}, { event_type: 'REFUND.SUCCESS' }),
    request({}, { id: 'x'.repeat(37) }),
    request({}, { summary: '测'.repeat(65) }),
    request({}, { create_time: '2026-02-29T00:00:00Z' }),
    request({}, {}, { original_type: 'refund' }),
    request({}, {}, { algorithm: 'SM4_GCM' }),
    request({}, {}, { nonce: 'short' }),
  ])
    await assert.rejects(notify.parse(bad), { code: 'ENVELOPE' })
})

test('核对本地单号、金额及账户后去重再应答，成功后的银行退票仍要补查', async () => {
  const { handle, inbox } = receiveWithdrawal(notify, saved)
  const first = request()
  const duplicate = request({}, { id: 'duplicate' })
  for (const event of [first, first, duplicate])
    assert.deepEqual(await handle(event), notify.acknowledge())
  assert.equal(inbox.jobs.length, 1)
  const refund = { status: 'REFUND', reason: '退票', update_time: '2026-12-28T13:00:00+08:00' }
  for (const patch of [
    refund,
    { amount: 100 },
    { account_type: 'FEES' },
    { out_request_no: 'X01' },
    { withdraw_id: 'W01' },
    { sub_mchid: '999' },
    dayEnd,
    platform,
  ])
    assert.deepEqual(await handle(request(patch)), notify.reject())
  assert.deepEqual(await handle(request(refund, { id: 'refund' })), notify.acknowledge())
  assert.deepEqual(await handle(duplicate), notify.acknowledge())
  assert.deepEqual(
    inbox.jobs.map((j) => j.status),
    ['SUCCESS', 'REFUND'],
  )
  const down = ecommerceNotificationHandler(notify, scenario, {
    async commitOnce() {
      throw new Error('数据库异常')
    },
  })
  assert.deepEqual(await down(first), notify.reject())
})

test('平台自有账户和按日终余额提现分别走可信路由，拒绝原单类型混用', async () => {
  const { sub_mchid: _, ...base } = saved
  const self = receiveWithdrawal(notify, { ...base, kind: 'platform' })
  assert.deepEqual(await self.handle(request(platform)), notify.acknowledge())
  assert.deepEqual(await self.handle(request()), notify.reject())
  const daily = receiveWithdrawal(notify, { ...saved, kind: 'dayEnd' })
  assert.deepEqual(await daily.handle(request(dayEnd)), notify.acknowledge())
  assert.deepEqual(
    await daily.handle(request({ ...dayEnd, total_amount: 300, success_amount: 300 })),
    notify.reject(),
  )
})
