import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { Notifications, type Scenario } from '../../src/callbacks/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  entryAction,
  receiveTrafficNotice,
  trafficTransition,
  type LocalTrafficOrder,
  type TrafficJob,
} from '../../examples/traffic-notifications.js'

const receiver = new Notifications(notificationConfig)
const resourceError = { code: 'RESOURCE' }
const envelopeError = { code: 'ENVELOPE' }
type Row = (typeof samples)[number]
function vector(scenario: Scenario, event: string) {
  const row = samples.find((x) => x.scenario === scenario && x.event === event)
  assert.ok(row, scenario + ' ' + event)
  return row
}

// 先独立构造已验签封套，再改变明文条件，确保测试能到达业务校验。
function delivery(row: Row, patch: object = {}, meta: object = {}, extra: object = {}) {
  const { resource, ...head } = JSON.parse(row.raw)
  const changed = { ...resource, nonce: randomBytes(12).toString('base64'), ...meta }
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(changed.nonce))
  cipher.setAAD(Buffer.from(changed.associated_data ?? ''))
  const body = JSON.stringify({ ...row.plaintext, ...patch })
  changed.ciphertext = Buffer.concat([
    cipher.update(body),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({ ...head, ...extra, resource: changed })
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}
function parse(row: Row, patch: object = {}, meta: object = {}, extra: object = {}) {
  return receiver.parse({ scenario: row.scenario, ...delivery(row, patch, meta, extra) })
}
async function rejectPatches(row: Row, patches: object[]) {
  for (const patch of patches) await assert.rejects(parse(row, patch), resourceError)
}

const asynchronous = samples.filter((r) =>
  /^(?:partner_)?(?:pay_score_order|mobile_plus_(?:contract|payment)|parking_(?:entry|payment)|traffic_refund)$/.test(
    r.scenario,
  ),
)
test('支付分和交通异步回调完整覆盖两种角色、六类场景及名称不同的签约和入场事件', () => {
  assert.equal(asynchronous.length, 31)
  assert.equal(new Set(asynchronous.map((r) => r.scenario)).size, 12)
})
for (const row of asynchronous) {
  test('交通通知拒绝错商户、应用和跨业务字段 ' + row.scenario + ' ' + row.event, async () => {
    const partner = row.scenario.startsWith('partner_')
    const parking = row.scenario.includes('parking_')
    const owner =
      parking || (partner && row.scenario.endsWith('traffic_refund'))
        ? 'sp_mchid'
        : row.plaintext.mch_id !== undefined
          ? 'mch_id'
          : 'mchid'
    await rejectPatches(row, [
      { [owner]: undefined },
      { [owner]: '999' },
      { sub_mchid: partner ? v.mchId : '777' },
      { sp_appid: v.appId },
      { combine_appid: v.appId },
      { [owner === 'sp_mchid' ? 'mchid' : 'sp_mchid']: v.mchId },
      row.scenario.endsWith('traffic_refund') ? { change_type: 'ADD' } : { refund_id: 'refund' },
      row.scenario.endsWith('parking_entry')
        ? { out_order_no: 'other' }
        : { parking_state: 'NORMAL' },
      row.scenario.endsWith('pay_score_order')
        ? { trade_state: 'SUCCESS' }
        : { state_description: 'USER_CONFIRM' },
    ])
    if (row.plaintext.appid)
      await assert.rejects(
        new Notifications({ ...notificationConfig, appId: 'wxOther' }).parse({
          scenario: row.scenario,
          ...delivery(row),
        }),
        resourceError,
      )
    const data = await parse(row, { next_version: { a: 1 } })
    assert.deepEqual(data.plaintext.next_version, { a: 1 })
  })
}

for (const prefix of ['', 'partner_'] as const) {
  test(prefix + '高速签与解约分别兼容接口和指引，事件、原始类型、明文状态均须相符', async () => {
    const sign = vector((prefix + 'mobile_plus_contract') as Scenario, 'ENTRUST.SIGN')
    const terminate = vector(sign.scenario, 'HIGHWAY_MOBILE_PLUS.TERMINATE')
    await rejectPatches(sign, [
      { change_type: 'DELETE' },
      { plate_color: 'PURPLE' },
      { plate_number: '粤 B1' },
      { contract_code: 'invalid/contract' },
      { contract_id: '..' },
      { mch_id: v.mchId },
      { operate_time: '2026-02-30T12:10:00+08:00' },
      { plan_id: ' ' },
      { openid: 'a b' },
      { sub_openid: prefix ? undefined : 'other' },
      { sub_appid: prefix ? undefined : 'wxOther' },
    ])
    await rejectPatches(terminate, [
      { mchid: v.mchId },
      { change_type: 'ADD' },
      { plate_color: 7 },
      { plate_color: 0 },
      { plate_color: 2.5 },
      { plate_color: '1' },
    ])
    await assert.rejects(parse(terminate, {}, { associated_data: undefined }), envelopeError)
    await assert.rejects(
      parse(terminate, {}, { associated_data: 'highway_mobile_plus!' }),
      envelopeError,
    )
    await assert.rejects(parse(terminate, {}, { original_type: 'entrust' }), envelopeError)
    await assert.rejects(parse(sign, {}, { associated_data: 'highway_mobile_plus' }), envelopeError)
    await assert.rejects(parse(sign, {}, { original_type: undefined }), envelopeError)
    await assert.rejects(parse(sign, {}, { nonce: 'a'.repeat(17) }), envelopeError)
    for (const plate_color of [1, 2, 3, 4, 5, 6, 'LIMEGREEN']) {
      const data = await parse(terminate, { plate_color })
      assert.equal(data.plaintext.plate_color, plate_color)
    }
    const optional = await parse(sign, { sub_appid: undefined, sub_openid: undefined })
    assert.equal(optional.plaintext.change_type, 'ADD')
  })

  test(prefix + '高速手机免密受理、失败与成功不可互换，子应用和付款身份对应', async () => {
    const paid = vector(
      (prefix + 'mobile_plus_payment') as Scenario,
      'TRANSACTION.INDUSTRY_SUCCESS',
    )
    const failed = vector(paid.scenario, 'TRANSACTION.INDUSTRY_FAILED')
    const amount = paid.plaintext.amount as object
    await rejectPatches(paid, [
      { trade_type: 'JSAPI' },
      { trade_state: 'ACCEPTED' },
      { trade_state: 'PAY_FAIL' },
      { trade_scene: 'PARKING' },
      { transaction_id: undefined },
      { transaction_id: '../x' },
      { success_time: undefined },
      { bank_type: undefined },
      { amount: { total: 1200 } },
      { amount: { ...amount, payer_total: 1201 } },
      { amount: { ...amount, currency: 'EUR' } },
      { discount_total: 201 },
      { promotion_detail: [{ amount: 1, wxpay_contribute: 2 }] },
      { promotion_detail: [{ amount: 1201 }] },
      { device_info: {} },
      { device_info: { device_ip: 'bad' } },
      { payer: { openid: '..' } },
      { payer: { openid: 'owner', sub_openid: prefix ? undefined : 'unexpected' } },
    ])
    await rejectPatches(failed, [
      { trade_state: 'SUCCESS' },
      { transaction_id: 'tr' },
      { success_time: '2026-12-25T15:30:05+08:00' },
    ])
    assert.equal((await parse(failed, { bank_type: '' })).plaintext.trade_state, 'PAY_FAIL')
  })

  test(prefix + '支付分用户确认与订单完成分开处理，检查是否收款、支付渠道和扣费金额', async () => {
    const confirm = vector((prefix + 'pay_score_order') as Scenario, 'PAYSCORE.USER_CONFIRM')
    const paid = vector(confirm.scenario, 'PAYSCORE.USER_PAID')
    const collection = paid.plaintext.collection as { details: [{ promotion_detail: [object] }] }
    const row = collection.details[0]
    const cp = row.promotion_detail[0]
    await rejectPatches(confirm, [
      { transaction_id: 'wrong' },
      { out_trade_no: 'wrong' },
      { service_id: '5001' },
      { out_order_no: '..' },
      { state: 'DONE' },
      { state_description: 'MCH_COMPLETE' },
      { collection },
      { time_range: { start_time: '20260230' } },
      { post_payments: [] },
      { risk_fund: { name: 'DEPOSIT', amount: 0 } },
      { need_collection: false },
      { post_discounts: Array(31).fill({ amount: 0 }) },
      prefix ? { openid: 'both' } : { openid: undefined },
    ])
    if (prefix) {
      await rejectPatches(confirm, [{ sub_appid: undefined }, { sub_openid: undefined }])
      const byOwner = await parse(confirm, {
        sub_appid: undefined,
        sub_openid: undefined,
        openid: 'oApp',
      })
      assert.equal(byOwner.plaintext.openid, 'oApp')
    } else {
      await rejectPatches(confirm, [{ state_description: undefined }])
      await rejectPatches(paid, [{ notify_url: undefined }])
    }
    await rejectPatches(paid, [
      { state: 'DOING' },
      { state_description: 'USER_CONFIRM' },
      { collection: undefined },
      { total_amount: 300 },
      { total_amount: '400' },
      { risk_fund: { name: 'CASH_DEPOSIT', amount: 399 } },
      { collection: { ...collection, state: 'USER_PAYING' } },
      { collection: { ...collection, paid_amount: 0 } },
      { collection: { ...collection, total_amount: 450 } },
      { collection: { ...collection, paying_amount: 1 } },
      { collection: { ...collection, details: [{ ...row, amount: 300 }] } },
      {
        collection: {
          ...collection,
          details: [
            { ...row, amount: 200 },
            { ...row, amount: 200 },
          ],
        },
      },
      { collection: { ...collection, details: [{ ...row, paid_type: 'MCH' }] } },
      { collection: { ...collection, details: [{ ...row, paid_time: '20260230154050' }] } },
      { collection: { ...collection, details: [{ ...row, transaction_id: undefined }] } },
      { collection: { ...collection, details: [{ ...row, transaction_id: '..' }] } },
      ...[
        { amount: 500 },
        { other_contribute: 40 },
        { merchant_contribute: 51 },
        { goods_detail: [{ goods_id: 'demo', discount_amount: 51 }] },
      ].map((patch) => ({
        collection: {
          ...collection,
          details: [{ ...row, promotion_detail: [{ ...cp, ...patch }] }],
        },
      })),
    ])
    const free = await parse(paid, {
      total_amount: 0,
      post_payments: [{ amount: 0 }],
      post_discounts: undefined,
      collection: undefined,
    })
    assert.equal(free.plaintext.collection, undefined)
    const external = await parse(paid, {
      collection: {
        ...collection,
        details: [
          { ...row, paid_type: 'MCH', transaction_id: undefined, promotion_detail: undefined },
        ],
      },
    })
    assert.equal(external.plaintext.state, 'DONE')
  })

  test(prefix + '入场状态不得作为支付入账，保留毫秒时间并拒绝错事件及缺失停用原因', async () => {
    const entry = vector((prefix + 'parking_entry') as Scenario, 'VEHICLE.ENTRANCE_STATE_CHANGE')
    await rejectPatches(entry, [
      { out_trade_no: 'other' },
      { amount: { total: 1 } },
      { blocked_state_description: undefined },
      { blocked_state_description: 'OTHER' },
      { parking_state: 'NORMAL' },
      { plate_color: 'INVALID' },
      { state_update_time: '2026-02-30T12:01:49Z' },
      { free_duration: -1 },
      { parking_id: '../test' },
    ])
    await assert.rejects(parse(entry, {}, { original_type: 'payscore' }), envelopeError)
    await assert.rejects(parse(entry, {}, { original_type: null }), envelopeError)
    const changed = await parse(
      entry,
      { parking_state: 'NORMAL', blocked_state_description: undefined },
      { original_type: undefined },
    )
    assert.equal(changed.resource.original_type, undefined)
    assert.equal(changed.plaintext.state_update_time, '2026-12-25T12:12:20.110+08:00')
  })

  test(prefix + '支付分停车扣费与垫资还款必须核对 BPA、还款标记以及扣款状态', async () => {
    const paid = vector((prefix + 'parking_payment') as Scenario, 'TRANSACTION.SUCCESS')
    const back = vector(paid.scenario, 'TRANSACTION.PAY_BACK')
    const failed = vector(paid.scenario, 'TRANSACTION.FAIL')
    await rejectPatches(paid, [
      { trade_state: 'ACCEPT' },
      { trade_type: 'AUTH' },
      { trade_scene: 'HIGHWAY' },
      { parking_info: undefined },
      {
        parking_info: {
          ...(paid.plaintext.parking_info as object),
          end_time: '2026-12-24T12:15:00Z',
        },
      },
      { amount: { total: 800, payer_total: 799, discount_total: 2 } },
      { bank_type: 'CFT' },
      { promotion_detail: [{ coupon_id: 'p', amount: 1, other_contribute: 2 }] },
    ])
    await assert.rejects(parse(paid, {}, { original_type: 'refund' }), envelopeError)
    const noId = await parse(paid, {
      transaction_id: undefined,
      user_repaid: undefined,
      bank_type: 'CFT',
      payer: undefined,
    })
    assert.equal(noId.plaintext.trade_state, 'SUCCESS')
    await rejectPatches(back, [
      { user_repaid: 'N' },
      { bank_type: 'CFT' },
      { user_repaid: undefined },
      { trade_state: 'PAY_FAIL' },
    ])
    await rejectPatches(failed, [
      { user_repaid: 'Y' },
      { success_time: '2026-12-25T15:30:05+08:00' },
    ])
  })

  test(prefix + '停车明文订单时间独立于通知创建时间及扣款成功时间，三种事件都须提供', async () => {
    for (const name of ['TRANSACTION.SUCCESS', 'TRANSACTION.FAIL', 'TRANSACTION.PAY_BACK']) {
      const row = vector((prefix + 'parking_payment') as Scenario, name)
      const create_time = '2026-12-25T12:29:01.123456+08:00'
      const result = await parse(row, { create_time })
      assert.equal(result.plaintext.create_time, create_time)
      assert.notEqual(result.create_time, create_time)
      assert.notEqual(result.plaintext.success_time, create_time)
      await rejectPatches(row, [
        { create_time: undefined },
        { create_time: null },
        { create_time: '2026-02-29T12:29:05+08:00' },
        { create_time: '2026-12-25T12:29:01.1234567+08:00' },
      ])
    }
  })

  test(prefix + '支付分、停车和高速退款核对退款状态、成功时间及可退款上限', async () => {
    for (const state of ['SUCCESS', 'ABNORMAL', 'CLOSED']) {
      const refund = vector((prefix + 'traffic_refund') as Scenario, 'REFUND.' + state)
      await rejectPatches(refund, [
        { refund_status: 'PROCESSING' },
        { refund_status: state === 'SUCCESS' ? 'ABNORMAL' : 'SUCCESS' },
        { success_time: state === 'SUCCESS' ? undefined : '2026-12-25T10:00:00Z' },
        { transaction_id: '..' },
        { out_order_no: 'service' },
        { appid: v.appId },
        ...[
          { refund: 1500 },
          { payer_total: 1600 },
          { payer_refund: 201 },
          { payer_total: 0, payer_refund: 1 },
          { currency: 'USD' },
        ].map((change) => ({ amount: { ...(refund.plaintext.amount as object), ...change } })),
      ])
      const voucher = await parse(refund, {
        amount: { total: 100, refund: 100, payer_total: 0, payer_refund: 0 },
      })
      assert.equal(voucher.plaintext.refund_status, state)
    }
  })
}

const plate = { plate_number: '粤B12345', plate_color: 'BLUE' } as const
const route = { scenario: 'partner_mobile_plus_contract', subMchId: '1900012305' } as const
const agreement = {
  kind: 'contract',
  plan_id: '983501',
  contract_code: 'CTR-20261225-001',
  contract_id: '2026122500001',
  ...plate,
} as const

test('示例按可信身份和原始业务记录核对，重复投递应答成功且仅写入一次，冲突和入库失败拒绝应答', async () => {
  const entries = new Map<string, TrafficJob>()
  const insert = async (job: TrafficJob) => {
    const key = JSON.stringify(job.key)
    if (entries.has(key)) return 'duplicate' as const
    entries.set(key, job)
    return 'new' as const
  }
  const input = delivery(vector(route.scenario, 'ENTRUST.SIGN'))
  for (const event of ['ENTRUST.SIGN', 'ENTRUST.SIGN', 'HIGHWAY_MOBILE_PLUS.SIGN']) {
    assert.equal(
      (
        await receiveTrafficNotice(
          receiver,
          route,
          delivery(vector(route.scenario, event)),
          async () => agreement,
          insert,
        )
      ).status,
      204,
    )
  }
  assert.equal(entries.size, 1)
  const reject = receiver.reject()
  for (const local of [
    undefined,
    { ...agreement, plate_number: 'other' },
    { ...agreement, contract_id: 'other' },
    { ...agreement, plan_id: 'other' },
    { kind: 'mobile', out_trade_no: '1', total: 5 } as const,
  ]) {
    assert.deepEqual(
      await receiveTrafficNotice(receiver, route, input, async () => local, insert),
      reject,
    )
  }
  assert.deepEqual(
    await receiveTrafficNotice(
      receiver,
      route,
      input,
      async () => agreement,
      async () => 'conflict',
    ),
    reject,
  )
  assert.deepEqual(
    await receiveTrafficNotice(
      receiver,
      route,
      input,
      async () => agreement,
      async () => {
        throw new Error('数据库故障')
      },
    ),
    reject,
  )
  for (const subMchId of ['999', undefined])
    assert.deepEqual(
      await receiveTrafficNotice(
        receiver,
        { scenario: route.scenario, subMchId } as never,
        input,
        async () => agreement,
        insert,
      ),
      reject,
    )
  assert.deepEqual(
    await receiveTrafficNotice(
      receiver,
      route,
      { ...input, headers: {} },
      async () => agreement,
      insert,
    ),
    reject,
  )
  assert.equal(entries.size, 1)
})

test('示例核对支付分收款、扣费、垫资还款及退款。支付分退款按原扣款交易号确认', async () => {
  const cases: [
    Extract<
      Scenario,
      | 'pay_score_order'
      | 'mobile_plus_payment'
      | 'traffic_refund'
      | 'parking_payment'
      | 'parking_entry'
    >,
    string,
    LocalTrafficOrder,
    object,
  ][] = [
    [
      'pay_score_order',
      'PAYSCORE.USER_CONFIRM',
      {
        kind: 'score',
        service_id: '50009000000000000000000000000001',
        out_order_no: 'SERVICE-20261225001',
      },
      { out_order_no: 'missing' },
    ],
    [
      'pay_score_order',
      'PAYSCORE.USER_PAID',
      {
        kind: 'score',
        service_id: '50009000000000000000000000000001',
        out_order_no: 'SERVICE-20261225001',
        total: 400,
      },
      { total: 401 },
    ],
    [
      'mobile_plus_payment',
      'TRANSACTION.INDUSTRY_SUCCESS',
      { kind: 'mobile', out_trade_no: 'MOBILEC701', total: 1200 },
      { total: 1 },
    ],
    [
      'parking_entry',
      'TRANSACTION.SUCCESS',
      { kind: 'entry', out_parking_no: 'ENTRY-301', parking_id: 'PARKING-ID-301', ...plate },
      { out_parking_no: 'missing' },
    ],
    ...(['TRANSACTION.SUCCESS', 'TRANSACTION.PAY_BACK'] as const).map(
      (event) =>
        [
          'parking_payment',
          event,
          {
            kind: 'parking',
            out_trade_no: 'PARKC701',
            total: 800,
            parking_id: 'PARKING-ID-301',
            ...plate,
          },
          { parking_id: 'missing' },
        ] as ['parking_payment', string, LocalTrafficOrder, object],
    ),
    [
      'traffic_refund',
      'REFUND.SUCCESS',
      {
        kind: 'refund',
        transaction_id: '42000000002026122500000000001',
        out_refund_no: 'REFUND-25000',
        total: 400,
        refund: 200,
      },
      { transaction_id: 'SERVICE-20261225001' },
    ],
  ]
  const jobs: TrafficJob[] = []
  const insert = async (job: TrafficJob) => {
    jobs.push(job)
    return 'new' as const
  }
  for (const [scenario, event, local, patch] of cases) {
    const request = delivery(vector(scenario, event))
    const result = await receiveTrafficNotice(
      receiver,
      { scenario },
      request,
      async () => local,
      insert,
    )
    assert.equal(result.status, 204, event)
    assert.equal(
      (
        await receiveTrafficNotice(
          receiver,
          { scenario },
          request,
          async () => ({ ...local, ...patch }),
          insert,
        )
      ).status,
      500,
      event,
    )
  }
  assert.equal(jobs.length, cases.length)
  assert.equal(new Set(jobs.map((job) => JSON.stringify(job.key))).size, cases.length)
})

test('乱序保护拒绝恢复已解约协议、撤回已完成支付分订单及重复处理停车入场状态', async () => {
  assert.equal(trafficTransition('DELETE', 'ADD'), 'ignore')
  assert.equal(trafficTransition('ADD', 'DELETE'), 'apply')
  assert.equal(trafficTransition('DONE', 'DOING'), 'ignore')
  assert.equal(trafficTransition('DOING', 'DONE'), 'apply')
  assert.equal(trafficTransition('DONE', 'DONE'), 'ignore')
  assert.throws(() => trafficTransition('ADD', 'DONE'))
  const read = async (event: string) =>
    (
      await receiver.parse({
        scenario: 'parking_entry',
        ...delivery(vector('parking_entry', event)),
      })
    ).plaintext
  const earlier = await read('VEHICLE.ENTRANCE_STATE_CHANGE')
  const later = await read('TRANSACTION.SUCCESS')
  assert.equal(entryAction(earlier, later), 'apply')
  assert.equal(entryAction(later, earlier), 'ignore')
  assert.equal(entryAction(earlier, earlier), 'ignore')
  assert.equal(
    entryAction(earlier, { ...later, state_update_time: earlier.state_update_time }),
    'query',
  )
  assert.throws(() => entryAction(earlier, { ...later, parking_id: 'other' }))
})
test('交通退款共用入口接受产品定义的 32 字节随机串，其他通知沿用原限制', async () => {
  for (const scenario of ['traffic_refund', 'partner_traffic_refund'] as const) {
    const row = vector(scenario, 'REFUND.SUCCESS')
    const extended = await parse(
      row,
      {},
      { nonce: 'a'.repeat(32) },
      { summary: '退'.repeat(scenario === 'traffic_refund' ? 64 : 16) },
    )
    assert.equal(extended.resource.nonce.length, 32)
    await assert.rejects(parse(row, {}, { nonce: 'a'.repeat(33) }), envelopeError)
    await assert.rejects(
      parse(row, {}, {}, { summary: '退'.repeat(scenario === 'traffic_refund' ? 65 : 17) }),
      envelopeError,
    )
  }
  await assert.rejects(
    parse(vector('refund', 'REFUND.SUCCESS'), {}, { nonce: 'a'.repeat(32) }),
    envelopeError,
  )
})
