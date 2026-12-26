import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ExamplePapayLedger, reconcilePapayFailure } from '../../examples/v2-papay-notifications.js'
import { PayV2Client, V2Notifications } from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { base, config, paid, xml } from '../v2-helpers.js'

type Sample = {
  scenario: 'papay_contract' | 'papay_payment'
  variant: 'ADD' | 'DELETE' | 'SUCCESS' | 'FAIL'
  raw: string
  data: Fields
}
const samples: Sample[] = readFileSync(
  new URL('../fixtures/v2-papay-notifications.jsonl', import.meta.url),
  'utf8',
)
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
const notify = new V2Notifications(config)
const get = (variant: Sample['variant']) => samples.find((s) => s.variant === variant)!
const add = get('ADD'),
  removed = get('DELETE'),
  success = get('SUCCESS'),
  failed = get('FAIL')
function signed(sample: Sample, patch: Record<string, string | undefined> = {}, algorithm = 'MD5') {
  const fields = { ...sample.data } as Fields
  delete fields.sign
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete fields[k]
    else fields[k] = v
  }
  return { scenario: sample.scenario, rawBody: Buffer.from(xml(fields, algorithm)) }
}

test('V2 签约、解约、扣款成功与失败按四个独立 XML 向量验签，按场景投递', async () => {
  assert.equal(samples.length, 4)
  const strict = new V2Notifications({ ...config, signType: 'HMAC-SHA256' })
  const { parse } = notify
  for (const sample of samples) {
    const { scenario, raw, data } = sample
    const request = { scenario, rawBody: Buffer.from(raw) }
    assert.deepEqual(await parse(request), data)
    assert.deepEqual(await strict.parse(request), data)
    const required =
      scenario === 'papay_contract'
        ? ['contract_code', 'plan_id', 'request_serial', 'openid', 'change_type', 'operate_time']
        : [
            'appid',
            'nonce_str',
            'out_trade_no',
            ...(sample.variant === 'SUCCESS'
              ? [
                  'openid',
                  'bank_type',
                  'transaction_id',
                  'trade_state',
                  'total_fee',
                  'cash_fee',
                  'time_end',
                ]
              : []),
          ]
    for (const field of ['mch_id', 'contract_id', 'return_code', 'result_code', ...required])
      await assert.rejects(
        parse(signed(sample, { [field]: undefined })),
        { code: 'RESOURCE' },
        field,
      )
    for (const other of ['papay_contract', 'papay_payment', 'payment', 'refund'] as const)
      if (scenario !== other)
        await assert.rejects(parse({ ...request, scenario: other }), { code: 'RESOURCE' })
    await assert.rejects(parse({ ...request, subMchId: '123' } as never), { code: 'INPUT' })
    const secret = 'secret-raw-value'
    for (const rawBody of [
      Buffer.from(raw.replace(/<sign>.*?<\/sign>/, '')),
      Buffer.from(raw.replace(data.sign!, '')),
      Buffer.from(raw.replace(data.contract_id!, secret)),
      signed(sample, {}, 'HMAC-SHA256').rawBody,
      signed(sample, { sign_type: 'HMAC-SHA256' }).rawBody,
    ]) {
      await assert.rejects(parse({ ...request, rawBody }), (error) => {
        assert.equal((error as { code: string }).code, 'SIGNATURE')
        return error instanceof Error && !JSON.stringify(error).includes(secret)
      })
    }
    for (const patch of [
      { return_code: 'FAIL' },
      { appid: 'wxOther' },
      { mch_id: '1900000002' },
      { sub_appid: 'wxSub' },
      { sub_mch_id: '123' },
      { contract_id: '' },
      { contract_id: 'A'.repeat(33) },
      { req_info: 'refund' },
    ])
      await assert.rejects(parse(signed(sample, patch)), { code: 'RESOURCE' })
  }
  const rawBody = Buffer.from(
    xml({ ...base, ...paid, trade_type: 'PAP', contract_id: 'other' }, 'MD5'),
  )
  await assert.rejects(parse({ scenario: 'payment', rawBody }), { code: 'RESOURCE' })
  await assert.rejects(
    parse({ scenario: 'papay_payment', rawBody: Buffer.from(xml({ ...base, ...paid }, 'MD5')) }),
    { code: 'RESOURCE' },
  )
  assert.equal(
    (
      await parse({
        scenario: 'payment',
        rawBody: Buffer.from(xml({ ...base, ...paid, trade_type: 'JSAPI' }, 'MD5')),
      })
    ).trade_type,
    'JSAPI',
  )
})

test('V2 签解约按协议号、序列号、北京时间及条件字段检查，保留 int64 原文', async () => {
  const valid = await notify.parse({
    ...signed(add, { appid: config.appId, extra: 'future' }),
    scenario: 'papay_contract',
  })
  assert.equal(valid.request_serial, '9223372036854775807')
  assert.equal(valid.extra, 'future')
  for (const mode of ['1', '2', '3', '4', '5', '7', undefined])
    await notify.parse(signed(removed, { contract_termination_mode: mode }))
  await notify.parse(signed(add, { contract_expired_time: undefined, request_serial: '1' }))
  for (const patch of [
    { plan_id: '-1' },
    { plan_id: undefined },
    { contract_code: 'A-1' },
    { contract_code: 'A'.repeat(129) },
    { change_type: 'OTHER' },
    { result_code: 'FAIL' },
    { openid: ' ' },
    { openid: 'a'.repeat(33) },
    { contract_termination_mode: '2' },
    { contract_expired_time: '2026-02-29 12:00:00' },
    { operate_time: '2026-12-01T00:00:00' },
    { operate_time: '2026-11-31 07:10:10' },
    { operate_time: '2026-12-01 24:00:00' },
    { out_trade_no: 'P1' },
    { transaction_id: 'T1' },
    { trade_type: 'PAP' },
    { trade_state: 'SUCCESS' },
    { total_fee: '100' },
    ...[undefined, '', '0', '001', '1.2', '-1', '9223372036854775808', '1'.repeat(20)].map(
      (request_serial) => ({ request_serial }),
    ),
  ])
    await assert.rejects(notify.parse(signed(add, patch)), { code: 'RESOURCE' })
  for (const patch of [
    { contract_expired_time: '2027-01-01 00:00:00' },
    { contract_termination_mode: '6' },
  ])
    await assert.rejects(notify.parse(signed(removed, patch)), { code: 'RESOURCE' })
})

test('V2 扣款结果区分支付凭据与失败回调，校验金额、币种、券明细与订单', async () => {
  const basic = {
    coupon_fee: undefined,
    coupon_count: undefined,
    coupon_id_0: undefined,
    coupon_fee_0: undefined,
    cash_fee: '125',
  }
  await notify.parse(signed(success, { ...basic, trade_type: 'PAP' }))
  await notify.parse(signed(success, { ...basic, coupon_count: '0' }))
  await notify.parse(signed(failed, { err_code: undefined, err_code_des: undefined }))
  for (const patch of [
    { appid: undefined },
    { nonce_str: undefined },
    { nonce_str: 'x'.repeat(33) },
    { out_trade_no: 'bad/' },
    { contract_code: 'A' },
    { change_type: 'ADD' },
    { request_serial: '1' },
    { trade_type: 'JSAPI' },
    { trade_state: undefined },
    { trade_state: 'PAYERROR' },
    { result_code: 'UNKNOWN' },
    { err_code: 'SYSTEMERROR' },
    { openid: ' ' },
    { bank_type: undefined },
    { transaction_id: '' },
    { time_end: '20261131130405' },
    { total_fee: '1.25' },
    { cash_fee: undefined },
    { total_fee: '0' },
    { fee_type: 'EUR' },
    { cash_fee_type: 'USD' },
    { cash_fee: '125' },
    { coupon_count: undefined },
    { coupon_count: '2' },
    { coupon_count: 'NaN' },
    { coupon_fee_0: undefined },
    { coupon_id_0: '' },
    { coupon_fee_0: '24' },
  ])
    await assert.rejects(notify.parse(signed(success, patch)), { code: 'RESOURCE' })
  for (const patch of [
    { err_code: 'invalid message' },
    { err_code_des: 'x'.repeat(129) },
    { trade_state: 'SUCCESS' },
    { transaction_id: 'tx' },
    { cash_fee: '1' },
    { total_fee: '1' },
    { time_end: '20261201090000' },
  ])
    await assert.rejects(notify.parse(signed(failed, patch)), { code: 'RESOURCE' })
})

const application = {
  mch_id: config.mchId,
  plan_id: '12345',
  request_serial: '9223372036854775807',
  contract_code: 'AGREEMENT01',
  openid: 'payer',
}
const charge = {
  createdAtMs: Date.now() - 300_000,
  appid: config.appId,
  mch_id: config.mchId,
  contract_id: 'Wx202612010000000001',
  out_trade_no: 'PAPAY01',
  total_fee: '125',
  openid: 'payer',
}
const orders = new Map([
  [charge.out_trade_no, charge],
  ['PAPAY02', { ...charge, out_trade_no: 'PAPAY02' }],
])
function ledger(saved = application) {
  const writes: string[] = []
  let fail = false
  const store = new ExamplePapayLedger(saved, orders, async (entry) => {
    if (fail) throw new Error('database unavailable')
    writes.push(entry.kind === 'contract' ? entry.event.change_type : entry.kind)
  })
  return {
    writes,
    setFail: (value: boolean) => {
      fail = value
    },
    async send(sample: Sample, patch: Fields = {}) {
      const request = signed(sample, patch)
      const reply = await store.receive(notify, request.scenario, request.rawBody)
      return parseXml(Buffer.from(reply.body)).fields.return_code
    },
  }
}

test('签约通知在原子提交后应答，解约先到不会重新授权，同单并发不重复入账', async () => {
  const { send, writes, setFail } = ledger()
  assert.equal(await send(success), 'FAIL')
  setFail(true)
  assert.equal(await send(add), 'FAIL')
  setFail(false)
  assert.deepEqual(writes, [])
  assert.equal(await send(removed), 'SUCCESS')
  assert.equal(await send(add), 'SUCCESS')
  assert.equal(await send(removed), 'SUCCESS')
  assert.deepEqual(writes, ['DELETE'])
  for (const result of await Promise.all([
    send(success),
    send(success),
    send(failed),
    send(failed),
  ]))
    assert.equal(result, 'SUCCESS')
  assert.deepEqual(writes, ['DELETE', 'paid', 'reconcile'])
  assert.equal(await send(failed, { out_trade_no: charge.out_trade_no }), 'FAIL')
  assert.equal(await send(success, { transaction_id: 'other' }), 'FAIL')
  assert.equal(await send(failed, { err_code: 'NOTENOUGH' }), 'FAIL')
  assert.equal(await send(removed, { contract_termination_mode: '4' }), 'FAIL')
  assert.equal(await send(add, { operate_time: '2026-12-06 08:00:00' }), 'FAIL')
  assert.deepEqual(writes, ['DELETE', 'paid', 'reconcile'])
})

test('签解约与扣款示例核对本地协议、签约用户与金额，拒收冲突单据', async () => {
  const { send, writes } = ledger()
  assert.equal(await ledger({ ...application, mch_id: '123' }).send(add), 'FAIL')
  for (const patch of [
    { plan_id: '456' },
    { request_serial: '123' },
    { contract_code: 'B' },
    { openid: 'other' },
  ])
    assert.equal(await send(add, patch), 'FAIL')
  assert.equal(await send(add), 'SUCCESS')
  assert.equal(await send(add, { contract_expired_time: '2034-01-01 00:00:00' }), 'FAIL')
  assert.equal(await send(removed, { contract_id: 'OTHER' }), 'FAIL')
  assert.equal(await send(removed, { operate_time: '2026-11-30 08:00:00' }), 'FAIL')
  for (const patch of [
    { out_trade_no: 'UNKNOWN' },
    { contract_id: 'OTHER' },
    { openid: 'other' },
    { total_fee: '126', cash_fee: '101' },
  ])
    assert.equal(await send(success, patch), 'FAIL')
  assert.equal(await send(removed), 'SUCCESS')
  assert.deepEqual(writes, ['ADD', 'DELETE'])
})

function sequence(responses: Fields[]) {
  const calls: string[] = []
  const client = new PayV2Client({
    ...config,
    transport: {
      async send({ target, body }) {
        const { fields } = parseXml(body)
        calls.push(target + ' ' + fields.out_trade_no)
        return new Response(xml({ ...base, ...responses.shift() }, 'MD5'))
      },
    },
  })
  return { client, calls }
}
test('扣款失败按原订单补查，仅待扣款或失败状态尝试关单，关单后再查且不会自动重扣', async () => {
  const check = {
    out_trade_no: charge.out_trade_no,
    trade_type: 'PAP',
    total_fee: charge.total_fee,
  }
  for (const key of ['trade_type', 'total_fee']) {
    const partial: Fields = { ...check, trade_state: 'ACCEPT' }
    delete partial[key]
    const { client, calls } = sequence([partial])
    await assert.rejects(reconcilePapayFailure(client, charge), /身份或金额不符/)
    assert.equal(calls.length, 1)
  }
  {
    const { client, calls } = sequence([{ ...check, trade_state: 'ACCEPT' }])
    await assert.rejects(
      reconcilePapayFailure(client, { ...charge, createdAtMs: Date.now() }),
      /满五分钟/,
    )
    assert.equal(calls.length, 1)
  }
  const done = { ...check, trade_state: 'CLOSED' }
  for (const mismatch of [{ mch_id: '123' }, { appid: 'wxOther' }]) {
    const { client, calls } = sequence([{ ...check, trade_state: 'NOTPAY' }])
    await assert.rejects(
      reconcilePapayFailure(client, { ...charge, ...mismatch }),
      /身份或金额不符/,
    )
    assert.equal(calls.length, 1)
  }
  for (const trade_state of ['ACCEPT', 'NOTPAY', 'PAYERROR']) {
    const { client, calls } = sequence([{ ...check, trade_state }, {}, done])
    assert.equal((await reconcilePapayFailure(client, charge)).trade_state, 'CLOSED')
    assert.deepEqual(calls, [
      '/pay/orderquery PAPAY01',
      '/pay/closeorder PAPAY01',
      '/pay/orderquery PAPAY01',
    ])
  }
  const paidCharge = {
    ...check,
    trade_state: 'SUCCESS',
    transaction_id: 'TX1',
    total_fee: '125',
    cash_fee: '125',
    openid: 'payer',
  }
  for (const state of [
    done,
    paidCharge,
    { ...check, trade_state: 'USERPAYING' },
    { ...check, trade_state: 'REFUND' },
  ]) {
    const { client, calls } = sequence([state])
    assert.equal((await reconcilePapayFailure(client, charge)).trade_state, state.trade_state)
    assert.equal(calls.length, 1)
  }
  for (const patch of [
    { trade_type: 'JSAPI' },
    { contract_id: 'OTHER' },
    { openid: 'other' },
    { total_fee: '126' },
  ]) {
    const { client, calls } = sequence([{ ...paidCharge, ...patch }])
    await assert.rejects(reconcilePapayFailure(client, charge), /身份或金额不符/)
    assert.equal(calls.length, 1)
  }
})
