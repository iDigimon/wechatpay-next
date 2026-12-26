import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import {
  ConfigurationError,
  Notifications,
  type NotificationRequest,
  type TransferNotificationData,
  type TransferAuthorizationNotificationData,
} from '../../src/callbacks/index.js'
import { ExampleTransferLedger, receiveTransfer } from '../../examples/transfer-notifications.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'

const service = new Notifications({ ...notificationConfig, appId: v.appId })
const bill = samples.find((s) => s.event === 'MCHTRANSFER.BILL.FINISHED')!
const confirmed = samples.find((s) => s.event === 'MCHTRANSFER.AUTHORIZATION.CONFIRMED')!
const closed = samples.find((s) => s.event === 'MCHTRANSFER.AUTHORIZATION.CLOSED')!
const transfer = bill.plaintext as TransferNotificationData
const auth = confirmed.plaintext as TransferAuthorizationNotificationData

function request(
  sample: typeof bill,
  patch: Record<string, unknown> = {},
  id?: string,
  nonceSize = 12,
): NotificationRequest<'transfer' | 'transfer_authorization'> {
  const { scenario } = sample
  if (scenario !== 'transfer' && scenario !== 'transfer_authorization')
    throw new Error('需要商家转账通知')
  const env = JSON.parse(sample.raw)
  const nonce = randomBytes(nonceSize).toString('hex').slice(0, nonceSize)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(env.resource.associated_data ?? ''))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...sample.plaintext, ...patch })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({
    ...env,
    id: id ?? env.id,
    resource: { ...env.resource, nonce, ciphertext },
  })
  return { scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

test('商家转账通知核对 mch_id 和三种终态，不要求无关的应用配置', async () => {
  const noApp = new Notifications({
    mchId: v.mchId,
    apiV3Key: v.apiV3Key,
    platformKeys: notificationConfig.platformKeys,
  })
  for (const state of ['SUCCESS', 'FAIL', 'CANCELLED']) {
    const result = await noApp.parse(
      request(bill, { state, payment_method_type: state === 'SUCCESS' ? 'WPHK' : undefined }),
    )
    assert.equal(result.plaintext.state, state)
  }
  for (const patch of [
    { mch_id: '999' },
    { mch_id: undefined, mchid: v.mchId },
    { mchid: '999' },
    { sub_mchid: '999' },
    { sp_mchid: '999' },
    { out_bill_no: 'INVALID?' },
    { out_bill_no: 'a'.repeat(33) },
    { transfer_bill_no: '' },
    { openid: ' ' },
    { transfer_amount: 0 },
    { transfer_amount: -1 },
    { transfer_amount: 0.5 },
    { transfer_amount: Number.MAX_SAFE_INTEGER + 1 },
    { state: 'WAIT_USER_CONFIRM' },
    { state: 'UNKNOWN' },
    { state: 'PROCESSING' },
    { state: 'CANCELING' },
    { create_time: '2026-02-29T13:52:12+08:00' },
    { update_time: '' },
  ])
    await assert.rejects(service.parse(request(bill, patch)), { code: 'RESOURCE' })
})

test('授权绑定可信应用，不接受子商户或从单次请求覆盖应用', async () => {
  const noApp = new Notifications({
    mchId: v.mchId,
    apiV3Key: v.apiV3Key,
    platformKeys: notificationConfig.platformKeys,
  })
  for (const appId of [null, 0, '', '!', 'x'.repeat(33)]) {
    assert.throws(
      () => new Notifications({ ...notificationConfig, appId } as never),
      ConfigurationError,
    )
  }
  for (const sample of [confirmed, closed]) {
    const value = request(sample)
    await assert.rejects(noApp.parse(value), {
      name: 'ConfigurationError',
      code: 'missing_app_id',
      field: 'appId',
    })
    await assert.rejects(service.parse({ ...value, appId: v.appId } as never), { code: 'INPUT' })
    await assert.rejects(service.parse({ ...value, subMchId: '999' } as never), { code: 'INPUT' })
    await assert.rejects(service.forSubMerchant('999').parse(value as never), { code: 'INPUT' })
    for (const patch of [
      { appid: 'wxOther' },
      { appid: undefined },
      { mch_id: '999' },
      { mchid: '999' },
      { sub_appid: v.appId },
      { sp_mchid: '999' },
      { out_authorization_no: '' },
      { authorization_id: undefined },
      { openid: ' ' },
      { user_display_name: '' },
      { authorize_time: '' },
      { state: 'WAIT_USER_CONFIRM' },
      { state: 'SUCCESS' },
    ])
      await assert.rejects(service.parse(request(sample, patch)), { code: 'RESOURCE' })
  }
})

test('授权事件和原始数据一致，关闭时核对关闭时间和原因', async () => {
  const close_info = closed.plaintext.close_info
  for (const [sample, patch] of [
    [confirmed, { close_info }],
    [confirmed, { state: 'CLOSED', close_info }],
    [closed, { state: 'TAKING_EFFECT', close_info: undefined }],
    [closed, { close_info: undefined }],
    [closed, { close_info: { close_reason: 'USER_CLOSE' } }],
    [closed, { close_info: { close_time: auth.authorize_time, close_reason: '' } }],
  ] as const)
    await assert.rejects(service.parse(request(sample, patch)), { code: 'RESOURCE' })
  const data = await service.parse(request(closed))
  assert.equal(data.event_type, 'MCHTRANSFER.AUTHORIZATION.CLOSED')
  assert.equal(data.plaintext.close_info.close_reason, 'USER_CLOSE')
})

test('商家转账支持官方示例中的 13 字节随机串，限制只对 mch_payment 放宽', async () => {
  for (const size of [12, 13, 16]) await service.parse(request(bill, {}, undefined, size))
  for (const size of [11, 17])
    await assert.rejects(service.parse(request(confirmed, {}, undefined, size)), {
      code: 'ENVELOPE',
    })
  const env = JSON.parse(samples[0]!.raw)
  env.resource.nonce = 'transfer00001'
  const raw = JSON.stringify(env)
  await assert.rejects(
    service.parse({ scenario: 'payment', headers: headersFor(raw), rawBody: Buffer.from(raw) }),
    { code: 'ENVELOPE' },
  )
})

const expected = {
  mchId: v.mchId,
  appId: v.appId,
  openid: transfer.openid,
  bill: {
    out_bill_no: transfer.out_bill_no,
    transfer_amount: transfer.transfer_amount,
    transfer_bill_no: transfer.transfer_bill_no,
  },
  authorization: {
    out_authorization_no: auth.out_authorization_no,
    authorization_id: auth.authorization_id,
  },
}

test('授权关闭先到，迟到确认不恢复授权。转账和授权分开核对、分别去重', async () => {
  const writes: unknown[] = []
  const store = new ExampleTransferLedger(expected, async (state) => {
    writes.push(state)
  })
  const results = await Promise.all(
    [
      request(closed),
      request(closed),
      request(confirmed),
      request(bill),
      request(bill, {}, 'repeated-bill'),
    ].map((r) => receiveTransfer(service, store, r)),
  )
  assert.deepEqual(
    results.map((r) => r.status),
    [204, 204, 204, 204, 204],
  )
  const authorization = { authorization_id: auth.authorization_id, state: 'CLOSED' }
  assert.deepEqual(writes, [
    { authorization },
    { authorization, bill: { transfer_bill_no: transfer.transfer_bill_no, state: 'SUCCESS' } },
  ])
  assert.equal(
    (await receiveTransfer(service, store, request(bill, { state: 'FAIL' }, 'failure'))).status,
    500,
  )
  assert.equal(writes.length, 2)
})

test('转账通知写入失败可重投，通知 ID 冲突与原申请冲突不落库', async () => {
  let writes = 0
  const store = new ExampleTransferLedger(expected, async () => {
    if (++writes === 1) throw new Error('持久化失败')
  })
  const receive = (sample: typeof bill, patch: Record<string, unknown> = {}, id?: string) =>
    receiveTransfer(service, store, request(sample, patch, id))
  for (const patch of [
    { openid: 'other' },
    { out_bill_no: 'TR2' },
    { transfer_bill_no: 'other' },
    { transfer_amount: 2 },
  ])
    assert.equal((await receive(bill, patch)).status, 500)
  for (const patch of [
    { openid: 'other' },
    { out_authorization_no: 'other' },
    { authorization_id: 'other' },
  ])
    assert.equal((await receive(confirmed, patch)).status, 500)
  assert.equal(writes, 0)
  assert.equal((await receive(bill, {}, 'collision')).status, 500)
  assert.equal((await receive(bill, {}, 'collision')).status, 204)
  assert.equal((await receive(confirmed, {}, 'collision')).status, 500)
  assert.equal((await receive(confirmed)).status, 204)
  assert.equal((await receive(closed)).status, 204)
  assert.equal((await receive(confirmed, {}, 'late-confirmed')).status, 204)
  assert.equal(writes, 4)
})
