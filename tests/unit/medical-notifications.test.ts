import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { parseJSON } from '../../src/core/json.js'
import { Notifications, type NotificationRequest } from '../../src/callbacks/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  receiveMedicalNotice,
  type MedicalLedgerOrder,
  type MedicalReceipt,
} from '../../examples/medical-notifications.js'

const receiver = new Notifications(notificationConfig)
const direct = samples.find((row) => row.scenario === 'medical_payment')!
const partner = samples.find((row) => row.scenario === 'partner_medical_payment')!
type Fixture = typeof direct
type Request = Pick<NotificationRequest, 'headers' | 'rawBody'>
const resourceError = { code: 'RESOURCE' }
const envelopeError = { code: 'ENVELOPE' }
const partnerMchId = '1900012305'

// 用独立密文和签名把有意构造的错误送到业务校验层。
function makeRequest(
  row: Fixture,
  patch: object | string = {},
  meta: object = {},
  fields: object = {},
): Request {
  const { resource, ...envelope } = JSON.parse(row.raw)
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  const modified = { ...resource, nonce, ...meta }
  cipher.setAAD(Buffer.from(modified.associated_data ?? ''))
  const body = typeof patch === 'string' ? patch : JSON.stringify({ ...row.plaintext, ...patch })
  modified.ciphertext = Buffer.concat([
    cipher.update(body),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({ ...envelope, resource: modified, ...fields })
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

const cashOnly = {
  mix_pay_type: 'CASH_ONLY',
  med_ins_pay_status: 'NO_MED_INS_PAY',
  pay_auth_no: undefined,
  pay_order_id: undefined,
  geo_location: undefined,
  med_ins_order_create_time: undefined,
  med_ins_gov_fee: undefined,
  med_ins_self_fee: undefined,
  med_ins_other_fee: undefined,
  med_ins_cash_fee: undefined,
  total_fee: 2600,
}
const insured = {
  mix_pay_type: 'INSURANCE_ONLY',
  self_pay_status: 'NO_SELF_PAY',
  wechat_pay_cash_fee: undefined,
  prepay_id: undefined,
  cash_reduce_detail: { cash_reduce_type: 'DEPOSIT_DEDUCTION', cash_reduce_fee: 2600 },
}

for (const [row, scenario] of [
  [direct, 'medical_payment'],
  [partner, 'partner_medical_payment'],
] as const) {
  const parse = (patch: object | string = {}, meta: object = {}, fields: object = {}) =>
    receiver.parse({ scenario, ...makeRequest(row, patch, meta, fields) })
  test(scenario + ' 兼容示例省略摘要、资源原始类型与紧凑时间，仅限医保', async () => {
    const base = await parse()
    assert.equal(base.summary, undefined)
    assert.equal(base.resource.original_type, undefined)
    assert.deepEqual(base.plaintext, row.plaintext)
    const event = await parse(
      { future: { index: 1 } },
      { original_type: '', associated_data: undefined },
      { id: 'n'.repeat(64), summary: '医保自费混合支付', create_time: '20240229123559' },
    )
    assert.deepEqual(event.plaintext.future, { index: 1 })
    assert.equal(event.summary, '医保自费混合支付')
    assert.equal(event.create_time, '20240229123559')
    for (const patch of [
      { summary: null },
      { summary: 42 },
      { create_time: '20230229123559' },
      { create_time: '20241201246060' },
      { create_time: '2025-02-29T00:00:00Z' },
      { create_time: '2026-01-01T00:00:00.' + '0'.repeat(44) + 'Z' },
      { id: 'n'.repeat(65) },
      { event_type: 'TRANSACTION.SUCCESS' },
    ]) {
      await assert.rejects(parse({}, {}, patch), envelopeError)
    }
    for (const meta of [
      { nonce: 'x'.repeat(11) },
      { nonce: 'x'.repeat(17) },
      { original_type: 'transaction' },
      { original_type: null },
      { associated_data: 'a'.repeat(17) },
    ]) {
      await assert.rejects(parse({}, meta), envelopeError)
    }
    const standard = samples.find((s) => s.scenario === 'payment')!
    await assert.rejects(
      receiver.parse({
        scenario: 'payment',
        ...makeRequest(standard, {}, {}, { summary: undefined }),
      }),
      envelopeError,
    )
  })

  test(scenario + ' 核对应用、订单标识和医疗机构，不混用子商户或普通交易身份', async () => {
    const { appId: _, ...withoutId } = notificationConfig
    await assert.rejects(new Notifications(withoutId).parse({ scenario, ...makeRequest(row) }), {
      name: 'ConfigurationError',
      field: 'appId',
    })
    for (const patch of [
      { mchid: v.mchId },
      { mch_id: v.mchId },
      { sp_appid: v.appId },
      { sp_mchid: v.mchId },
      { combine_mchid: v.mchId },
      { appid: 'wxAnother' },
      { appid: undefined },
      { med_inst_no: ' ' },
      { med_inst_name: ' '.repeat(10) },
      { city_id: 'c'.repeat(9) },
      { mix_trade_no: '..' },
      { out_trade_no: 'a/b' },
      { serial_no: 'n'.repeat(21) },
      { geo_location: '180.1,45' },
      { geo_location: '115,91' },
      { geo_location: '115;30' },
      { paid_time: '2026-04-31T23:59:59Z' },
      { med_ins_order_create_time: 'yesterday' },
      { callback_url: 'http://example.com/cb' },
      { callback_url: 'https://example.com/cb?a=b' },
      { pay_for_relatives: 1 },
      { med_ins_test_env: 'true' },
      { order_type: 'UNKNOWN_ORDER_TYPE' },
      { passthrough_request_content: 'x'.repeat(2049) },
      { prepay_id: 'x y' },
      { openid: undefined, sub_openid: undefined },
    ])
      await assert.rejects(parse(patch), resourceError)
  })

  test(scenario + ' 三种收款类型、分项状态、缺省明细与机构加减金额', async () => {
    const accepted = await parse(insured)
    assert.equal(accepted.plaintext.self_pay_status, 'NO_SELF_PAY')
    assert.equal(accepted.plaintext.cash_reduce_detail?.cash_reduce_fee, 2600)
    assert.equal((await parse(cashOnly)).plaintext.med_ins_pay_status, 'NO_MED_INS_PAY')
    const minimal = Object.fromEntries(
      Object.keys(row.plaintext)
        .filter(
          (key) =>
            ![
              'mix_trade_no',
              'mix_pay_status',
              'mix_pay_type',
              'appid',
              'openid',
              'sub_openid',
              'sub_appid',
              'sub_mchid',
              'out_trade_no',
              'city_id',
              'med_inst_name',
              'med_inst_no',
              'total_fee',
              'callback_url',
            ].includes(key),
        )
        .map((key) => [key, undefined]),
    )
    for (const mix_pay_type of ['CASH_ONLY', 'INSURANCE_ONLY', 'CASH_AND_INSURANCE']) {
      assert.equal((await parse({ ...minimal, mix_pay_type })).plaintext.mix_pay_type, mix_pay_type)
    }
    for (const patch of [
      { mix_pay_status: 'MIX_PAY_REFUND' },
      { mix_pay_status: 'MIX_PAY_CREATED' },
      { self_pay_status: 'SELF_PAY_FAIL' },
      { med_ins_pay_status: 'MED_INS_PAY_REFUND' },
      { mix_pay_type: 'UNKNOWN_MIX_PAY_TYPE' },
      { self_pay_status: 'NO_SELF_PAY' },
      { med_ins_pay_status: 'NO_MED_INS_PAY' },
      { total_fee: 0 },
      { total_fee: 10599 },
      { total_fee: 10601 },
      { med_ins_self_fee: -1 },
      { med_ins_cash_fee: 1999 },
      { med_ins_other_fee: undefined, med_ins_cash_fee: 1999 },
      { med_ins_other_fee: undefined, wechat_pay_cash_fee: 3000 },
      { med_ins_cash_fee: undefined, total_fee: 10601 },
      { wechat_pay_cash_fee: 0 },
      { cash_add_detail: [] },
      { cash_reduce_detail: [] },
      { cash_add_detail: { cash_add_fee: 600, cash_add_type: 'NO_ADD' } },
      { cash_reduce_detail: { cash_reduce_fee: 0 } },
      { ...cashOnly, pay_auth_no: 'unused' },
      { ...cashOnly, med_ins_self_fee: 0 },
      { ...cashOnly, total_fee: 2601 },
      { ...insured, prepay_id: 'unrelated' },
      { ...insured, wechat_pay_cash_fee: 1 },
      { ...insured, med_ins_cash_fee: 0 },
      {
        med_ins_cash_fee: 0,
        med_ins_other_fee: 0,
        med_ins_gov_fee: 0,
        med_ins_self_fee: 0,
        total_fee: 600,
        wechat_pay_cash_fee: 100,
      },
    ])
      await assert.rejects(parse(patch), resourceError)
  })
}

test('医保混合收款直连需 openid，服务商和从业机构按各自应用选择唯一用户', async () => {
  const sub = receiver.forSubMerchant(partnerMchId)
  const child = (patch: object) =>
    sub.parse({ scenario: 'partner_medical_payment', ...makeRequest(partner, patch) })
  assert.equal((await child({})).plaintext.sub_openid, partner.plaintext.sub_openid)
  await assert.rejects(
    receiver.parse({
      scenario: 'partner_medical_payment',
      ...makeRequest(partner, { sub_mchid: v.mchId }),
    }),
    resourceError,
  )
  assert.equal(
    (await child({ openid: 'oExampleSp', sub_openid: undefined })).plaintext.openid,
    'oExampleSp',
  )
  for (const patch of [
    { openid: 'oExampleSp' },
    { sub_appid: undefined },
    { sub_openid: ' ' },
    { sub_mchid: '1900012306' },
    { sub_mchid: undefined },
    { sub_mchid: '123x' },
  ])
    await assert.rejects(child(patch), resourceError)
  for (const patch of [
    { sub_appid: 'wxExtra', sub_mchid: partnerMchId },
    { sub_mchid: partnerMchId },
    { openid: undefined, sub_openid: 'oSub' },
  ])
    await assert.rejects(
      receiver.parse({ scenario: 'medical_payment', ...makeRequest(direct, patch) }),
      resourceError,
    )
})

test('医保回调只保留声明金额原始整数，精确核算 uint64 加减，不把非精确数当作整数', async () => {
  const parse = (text: string) =>
    receiver.parse({ scenario: 'medical_payment', ...makeRequest(direct, text) })
  const max = '18446744073709551615'
  const body = JSON.stringify({
    ...direct.plaintext,
    ...cashOnly,
    total_fee: 'total',
    wechat_pay_cash_fee: 'cash',
    cash_reduce_detail: { cash_reduce_type: 'DISCOUNT', cash_reduce_fee: 'reduce' },
  })
  const amount = (total: string, cash: string, reduce = '1') =>
    body.replace('"total"', total).replace('"cash"', cash).replace('"reduce"', reduce)
  const accepted = await parse(amount(max, '1', '18446744073709551614'))
  assert.equal(accepted.plaintext.total_fee, max)
  assert.equal(accepted.plaintext.cash_reduce_detail?.cash_reduce_fee, '18446744073709551614')
  for (const text of [
    amount(max, max),
    amount('18446744073709551616', max),
    amount('3', '2.00000000000000001'),
    amount('1', '1', '1e-400'),
    amount('3', '"02"'),
  ])
    await assert.rejects(parse(text), resourceError)
  // 其他接口不会将同名的大整数金额直接作为字符串交给业务校验。
  for (const mode of [undefined, 'applyment_id', 'deduct_points']) {
    const parsed = parseJSON('{"total_fee":' + max + '}', mode)
    const fields = parsed.value as Record<string, unknown>
    assert.equal(typeof fields.total_fee, 'symbol')
    parsed.restoreExtensions()
    assert.equal(fields.total_fee, max)
  }
  const regular = samples.find((row) => row.scenario === 'payment')!
  const changed = JSON.stringify({ ...regular.plaintext, amount: { total: 'max' } }).replace(
    '"max"',
    max,
  )
  await assert.rejects(
    receiver.parse({ scenario: 'payment', ...makeRequest(regular, changed) }),
    resourceError,
  )
})

test('医保通知示例在事务中核实原单，重复、已退款、冲突与迟到通知均不得再次入账', async () => {
  for (const [row, route] of [
    [direct, { scenario: 'medical_payment' }],
    [partner, { scenario: 'partner_medical_payment', subMchId: partnerMchId }],
  ] as const) {
    let order = { ...row.plaintext, mix_pay_status: 'MIX_PAY_CREATED' } as MedicalLedgerOrder
    let applied = 0
    const actions: string[] = []
    const save = async ({ id, out_trade_no, decide }: MedicalReceipt) => {
      assert.equal(out_trade_no, order.out_trade_no)
      assert.ok(id)
      const action = decide(order)
      actions.push(action)
      if (action === 'mark_paid') {
        applied++
        order = { ...order, mix_pay_status: 'MIX_PAY_SUCCESS' }
      }
      return action
    }
    const send = (fields: object = {}) =>
      receiveMedicalNotice(receiver, route, makeRequest(row, {}, {}, fields), save)
    assert.equal((await send()).status, 204)
    assert.equal((await send()).status, 204)
    assert.equal((await send({ id: 'another' })).status, 204)
    order.mix_pay_status = 'MIX_PAY_REFUND'
    assert.equal((await send()).status, 204)
    order.mix_pay_status = 'MIX_PAY_FAIL'
    assert.equal((await send()).status, 500)
    assert.deepEqual(actions, ['mark_paid', 'duplicate', 'duplicate', 'duplicate', 'query'])
    assert.equal(applied, 1)
    const mismatch = await receiveMedicalNotice(
      receiver,
      route,
      makeRequest(row),
      async ({ decide }) => {
        assert.equal(decide(undefined), 'query')
        for (const patch of [
          { appid: 'wxwrong' },
          { sub_appid: 'wxwrong' },
          { sub_mchid: '1' },
          { openid: 'other' },
          { sub_openid: 'other' },
          { out_trade_no: 'other' },
          { mix_trade_no: 'other' },
          { med_inst_no: 'other' },
          { mix_pay_type: 'CASH_ONLY' },
          { med_ins_test_env: false },
          { serial_no: 'other' },
          { pay_order_id: 'other' },
          { total_fee: 1 },
          { med_ins_gov_fee: 1 },
          { wechat_pay_cash_fee: 1 },
        ] as const) {
          assert.equal(
            decide({ ...order, mix_pay_status: 'MIX_PAY_CREATED', ...patch } as MedicalLedgerOrder),
            'query',
          )
        }
        return 'query'
      },
    )
    assert.equal(mismatch.status, 500)
    const failed = await receiveMedicalNotice(receiver, route, makeRequest(row), async () => {
      throw new Error('private-database-error')
    })
    assert.deepEqual(failed, receiver.reject())
    assert.ok(!JSON.stringify(failed).includes('private-database-error'))
    const wrong = await receiveMedicalNotice(
      receiver,
      route,
      { headers: {}, rawBody: Buffer.from(row.raw) },
      save,
    )
    assert.equal(wrong.status, 500)
    assert.equal(actions.length, 5)
  }
})
