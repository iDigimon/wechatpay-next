import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import {
  Notifications,
  type PartnerProfitSharingNotificationData,
  type ProfitSharingNotificationData,
} from '../../src/callbacks/index.js'
import { ExampleSharingLedger, receiveSharing } from '../../examples/sharing-notifications.js'
import { sharingSamples } from '../v2-helpers.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'

const notifications = new Notifications(notificationConfig)
const direct = samples.find((s) => s.scenario === 'profitsharing')!
const partner = samples.find((s) => s.scenario === 'partner_profitsharing')!
const share = direct.plaintext as ProfitSharingNotificationData
const returned = partner.plaintext as PartnerProfitSharingNotificationData

function signed(raw: string) {
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

function encrypted(value: unknown, id = 'evt', summary = '分账') {
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  const bytes = typeof value === 'string' ? value : JSON.stringify(value)
  const ciphertext = Buffer.concat([
    cipher.update(bytes),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return signed(
    JSON.stringify({
      id,
      summary,
      create_time: '2026-12-25T19:40:01+08:00',
      event_type: 'TRANSACTION.SUCCESS',
      resource_type: 'encrypt-resource',
      resource: {
        algorithm: 'AEAD_AES_256_GCM',
        original_type: 'profitsharing',
        nonce,
        ciphertext,
      },
    }),
  )
}

test('动账路由按原始对象区分同名事件，接收方商户持有通知密钥', async () => {
  for (const sample of [direct, partner]) {
    const { scenario, raw } = sample
    const request = { ...signed(raw), scenario }
    const event = await notifications.parse(request)
    assert.equal(event.event_type, 'TRANSACTION.SUCCESS')
    assert.equal(event.resource.original_type, 'profitsharing')
    assert.deepEqual(event.plaintext, sample.plaintext)
    assert.equal(event.summary, scenario === 'profitsharing' ? '分账' : '分账回退')
    const changed = JSON.stringify({
      ...JSON.parse(raw),
      summary: event.summary === '分账' ? '分账回退' : '分账',
    })
    await assert.rejects(notifications.parse({ ...request, rawBody: Buffer.from(changed) }), {
      code: 'SIGNATURE',
    })
    const origin = String(sample.plaintext.mchid ?? sample.plaintext.sp_mchid)
    assert.notEqual(origin, v.mchId)
    await assert.rejects(
      new Notifications({ ...notificationConfig, mchId: origin }).parse(request),
      { code: 'RESOURCE' },
    )
    for (const wrong of ['payment', 'partner_payment', 'combine', 'partner_combine'] as const) {
      await assert.rejects(notifications.parse({ ...request, scenario: wrong }), {
        code: 'ENVELOPE',
      })
      const original = samples.find((s) => s.scenario === wrong)!
      await assert.rejects(notifications.parse({ ...signed(original.raw), scenario }), {
        code: 'ENVELOPE',
      })
    }
  }
  const bound = notifications.forSubMerchant(returned.sub_mchid)
  const request = { ...signed(partner.raw), scenario: 'partner_profitsharing' } as const
  assert.deepEqual((await bound.parse(request)).plaintext, returned)
  await assert.rejects(notifications.forSubMerchant(returned.sp_mchid).parse(request), {
    code: 'RESOURCE',
  })
  await assert.rejects(notifications.parse({ ...request, subMchId: v.mchId }), { code: 'RESOURCE' })
})

test('动账明文拒绝身份混用、非法单号、错误账户及舍入金额', async () => {
  for (const scenario of ['profitsharing', 'partner_profitsharing'] as const) {
    const merchant = scenario === 'profitsharing'
    const data = merchant ? share : returned
    const identities = merchant
      ? [{ mchid: '' }, { sp_mchid: '1900000002' }, { sub_mchid: '1900000002' }]
      : [{ mchid: '1900000002' }, { sp_mchid: undefined }, { sub_mchid: 'wrong' }]
    for (const patch of [
      ...identities,
      { transaction_id: undefined },
      { order_id: '' },
      { out_order_no: 'bad/value' },
      { success_time: '2026-02-30T00:00:00Z' },
      { receiver: undefined },
      ...[
        { type: 'PERSONAL_OPENID' },
        { account: '1900000002' },
        { description: undefined },
        { amount: -1 },
        { amount: 0 },
        { amount: '50' },
        { amount: 1.5 },
        { amount: 2 ** 53 },
      ].map((fields) => ({ receiver: { ...data.receiver, ...fields } })),
    ])
      await assert.rejects(notifications.parse({ scenario, ...encrypted({ ...data, ...patch }) }), {
        code: 'RESOURCE',
      })
    const rounded = JSON.stringify(data).replace(/"amount":\d+/, '"amount":1.00000000000000001')
    assert.notEqual(rounded, JSON.stringify(data))
    await assert.rejects(notifications.parse({ scenario, ...encrypted(rounded) }), {
      code: 'RESOURCE',
    })
    // 发起方或出资方也可能就是分账接收方。仍逐项检查真实的接收账号。
    const self = merchant ? { mchid: v.mchId } : { sub_mchid: v.mchId }
    const extended = { ...data, ...self, out_order_no: 'SHARE|01_2*3@4-5', other: 'future' }
    assert.deepEqual(
      (await notifications.parse({ scenario, ...encrypted(extended) })).plaintext,
      extended,
    )
  }
})

function movement(data: typeof share | typeof returned) {
  return { order_id: data.order_id, out_order_no: data.out_order_no, amount: data.receiver.amount }
}

test('接收方按本地记录逐项核对发起方、出资方、接收方、单号和金额', async () => {
  for (const scenario of ['profitsharing', 'partner_profitsharing'] as const) {
    const merchant = scenario === 'profitsharing'
    const source = merchant
      ? { mchid: share.mchid }
      : { sp_mchid: returned.sp_mchid, sub_mchid: returned.sub_mchid }
    const posting = { ...share, ...source, ...(!merchant ? { mchid: undefined } : {}) }
    const expected = {
      source,
      transactionId: share.transaction_id,
      receiverMchId: v.mchId,
      share: movement(share),
      returns: [],
    }
    let posted = 0
    const store = new ExampleSharingLedger(expected, async () => {
      posted++
    })
    const submit = (patch: object = {}) =>
      receiveSharing(notifications, store, { scenario, ...encrypted({ ...posting, ...patch }) })
    for (const mismatch of [
      ...(merchant ? [{ mchid: '999' }] : [{ sp_mchid: '999' }, { sub_mchid: '999' }]),
      { transaction_id: 'OTHER' },
      { order_id: 'another' },
      { out_order_no: 'OTHER' },
      { receiver: { ...share.receiver, amount: 45 } },
    ])
      assert.equal((await submit(mismatch)).status, 500)
    assert.equal(posted, 0)
    const event = await notifications.parse({ scenario, ...encrypted(posting) })
    await assert.rejects(
      new ExampleSharingLedger({ ...expected, receiverMchId: '999' }, async () =>
        assert.fail(),
      ).commitOnce(event),
      /归属/,
    )
    await assert.rejects(
      new ExampleSharingLedger({ ...expected, returns: [expected.share] }, async () =>
        assert.fail(),
      ).commitOnce(event),
      /待核实/,
    )
    assert.equal((await submit()).status, 204)
    assert.equal(posted, 1)
  }
})

test('分账与回退按验签后的摘要核对本地单据，乱序先补查，重投不重复记账，累计回退不超额', async () => {
  const source = { sp_mchid: returned.sp_mchid, sub_mchid: returned.sub_mchid }
  const posting = { ...share, mchid: undefined, ...source }
  const extra = {
    ...returned,
    order_id: 'return2',
    out_order_no: 'RETURN02',
    receiver: { ...returned.receiver, amount: 31 },
  }
  const history: string[] = []
  let fail = true
  const store = new ExampleSharingLedger(
    {
      source,
      transactionId: share.transaction_id,
      receiverMchId: v.mchId,
      share: movement(share),
      returns: [movement(returned), movement(extra)],
    },
    async (entry) => {
      if (fail) {
        fail = false
        throw new Error('数据库暂不可写')
      }
      history.push(entry.direction + ' ' + entry.amount)
    },
  )
  const submit = (data: object, id: string, summary: string) =>
    receiveSharing(notifications, store, {
      scenario: 'partner_profitsharing',
      subMchId: returned.sub_mchid,
      ...encrypted(data, id, summary),
    })
  const credit = (id = 'first') => submit(posting, id, '分账')
  const debit = (id = 'second') => submit(returned, id, '分账回退')
  for (const summary of ['分账回退', '未来类型', '']) {
    assert.equal((await submit(posting, 'first', summary)).status, 500)
  }
  assert.equal((await debit()).status, 500)
  assert.equal((await credit()).status, 500)
  assert.deepEqual(history, [])
  for (const response of await Promise.all([credit(), credit(), credit('alias')]))
    assert.equal(response.status, 204)
  assert.equal((await submit(returned, 'second', '分账')).status, 500)
  assert.equal((await submit(posting, 'first', '分账回退')).status, 500)
  assert.equal((await debit('alias')).status, 500)
  for (const response of await Promise.all([debit(), debit('other'), credit()]))
    assert.equal(response.status, 204)
  assert.equal((await submit(extra, 'third', '分账回退')).status, 500)
  assert.deepEqual(history, ['share 50', 'return 20'])
})

test('V2 发起的分账与回退由直连 V3 动账通知确认，同名支付事件不能入账', async () => {
  // 回退动账中的 order_id 和 out_order_no 分别是回退响应的 return_no 和 out_return_no。
  const original = sharingSamples.find((s) => s.name === 'secapi.pay.profitSharing')!.success
  const reversal = sharingSamples.find((s) => s.name === 'secapi.pay.profitSharingReturn')!.success
  const receiverMchId = reversal.return_account!
  const recipient = new Notifications({ ...notificationConfig, mchId: receiverMchId })
  const data = {
    ...share,
    mchid: original.mch_id!,
    transaction_id: original.transaction_id!,
    order_id: original.order_id!,
    out_order_no: original.out_order_no!,
    receiver: { ...share.receiver, account: receiverMchId, amount: 75, description: '门店分成' },
  }
  const refund = {
    ...data,
    order_id: reversal.return_no!,
    out_order_no: reversal.out_return_no!,
    receiver: {
      ...data.receiver,
      amount: Number(reversal.return_amount),
      description: reversal.description!,
    },
  }
  const entries: string[] = []
  const store = new ExampleSharingLedger(
    {
      source: { mchid: data.mchid },
      receiverMchId,
      transactionId: data.transaction_id,
      share: movement(data),
      returns: [movement(refund)],
    },
    async (entry) => {
      entries.push(entry.direction + ' ' + entry.amount)
    },
  )
  const credit = encrypted(data, 'v2-share')
  const debit = encrypted(refund, 'v2-return', '分账回退')
  const submit = (request: typeof credit) =>
    receiveSharing(recipient, store, { scenario: 'profitsharing', ...request })
  assert.equal((await submit(debit)).status, 500)
  await assert.rejects(recipient.parse({ scenario: 'payment', ...credit }), { code: 'ENVELOPE' })
  assert.equal((await submit({ ...credit, rawBody: debit.rawBody })).status, 500)
  for (const item of [credit, credit, debit, debit]) assert.equal((await submit(item)).status, 204)
  assert.deepEqual(entries, ['share 75', 'return 25'])
})
