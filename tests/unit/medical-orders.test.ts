import assert from 'node:assert/strict'
import { test } from 'node:test'
import { privateDecrypt } from 'node:crypto'
import WeChatPay, {
  APIError,
  PartnerClient,
  RequestValidationError,
  ConfigurationError,
  PermissionError,
  ResponseValidationError,
  medicalIdDigest,
  type MedicalOrderCreateParams,
  type PartnerMedicalOrderCreateParams,
  type TransportRequest,
  type MedicalOrder,
  type PartnerMedicalOrder,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, contracts, routes, run, reply, v, verifyRequest } from '../helpers.js'
import {
  medicalAction,
  createMedicalOrder,
  createPartnerMedicalOrder,
  payerIdentity,
} from '../../examples/medical-orders.js'
import { notifyMedicalRefund, notifyPartnerMedicalRefund } from '../../examples/medical-refunds.js'

const selected = routes.filter((r) => r.id.includes('.medical.'))
const lookup = (method: string, variant = 'default', partner = false) =>
  selected.find(
    (r) =>
      r.id === 'v3.' + (partner ? 'partner.' : '') + 'medical.' + method && r.variant === variant,
  )!
const mixed = lookup('orders.create')
const cash = lookup('orders.create', 'cash')
const insured = lookup('orders.create', 'relative')
const refund = lookup('refunds.notify')
const paid = lookup('orders.getByMixTradeNo')
const partnerPaid = lookup('orders.getByMixTradeNo', 'default', true)
const partnerMixed = lookup('orders.create', 'default', true)
const partnerRefund = lookup('refunds.notify', 'default', true)
const forbidden = async () => assert.fail('无效参数不应发出请求')
const invalid = new WeChatPay({ ...config, transport: { send: forbidden } })
const invalidPartner = new PartnerClient({ ...config, transport: { send: forbidden } })

test('医保直连、服务商、银行和支付机构分别覆盖 4 条路由，拒绝无资格伙伴及冒用签名方', async () => {
  assert.equal(selected.length, 40)
  for (const type of [undefined, ...partnerTypes]) {
    const allowed = !type || ['bank', 'service_provider', 'payment_institution'].includes(type)
    const rows = selected.filter((row) =>
      type ? row.partnerType === (allowed ? type : 'service_provider') : !row.partnerType,
    )
    assert.equal(rows.length, 10)
    assert.equal(new Set(rows.map((r) => r.id)).size, 4)
    for (const row of rows) {
      const calls: TransportRequest[] = []
      const status = contracts.find((c) => c.id === row.id)!.status
      const options = {
        ...config,
        transport: {
          async send(req: TransportRequest) {
            calls.push(req)
            return reply(row.success, status)
          },
        },
      }
      const client = type
        ? new PartnerClient({ ...options, partnerType: type })
        : new WeChatPay(options)
      const request = run(client, row.id, row.params)
      if (allowed) {
        assert.deepEqual(await request, row.success ?? undefined)
        verifyRequest(calls[0]!)
      } else await assert.rejects(request, PermissionError)
      for (const inject of [
        { appid: 'wxOther' },
        { mchid: '1900000009' },
        { sp_mchid: '123' },
        { sub_mchid: v.mchId },
      ]) {
        await assert.rejects(
          run(client, row.id, { ...row.params, ...inject }),
          allowed ? RequestValidationError : PermissionError,
        )
      }
      assert.equal(calls.length, allowed ? 1 : 0)
    }
  }
})

test('医保实名摘要按证件规范转为大写，15 位身份证先转 18 位，拒绝原号和非小写摘要', async () => {
  assert.deepEqual(payerIdentity('示例付款人', '44030019000101123x'), mixed.params.payer)
  assert.equal(
    medicalIdDigest('ID_CARD', '530102200508011'),
    medicalIdDigest('ID_CARD', '53010219200508011X'),
  )
  assert.equal(
    medicalIdDigest('FOREIGNER_PASSPORT', 'aBc12'),
    medicalIdDigest('FOREIGNER_PASSPORT', 'ABC12'),
  )
  for (const value of ['bad', '', 123, '1 2', '44030019000101123A'])
    assert.throws(() => medicalIdDigest('ID_CARD', value as string), RequestValidationError)
  assert.throws(
    () => medicalIdDigest('UNKNOWN_USER_CARD_TYPE' as never, 'id'),
    RequestValidationError,
  )
  for (const id_digest of ['44030019000101123x', 'A'.repeat(32), 'g'.repeat(32), 'abc']) {
    await assert.rejects(
      run(invalid, mixed.id, {
        ...mixed.params,
        payer: { ...(mixed.params.payer as object), id_digest },
      }),
      RequestValidationError,
    )
    await assert.rejects(
      run(invalid, insured.id, {
        ...insured.params,
        relative: { ...(insured.params.relative as object), id_digest },
      }),
      RequestValidationError,
    )
  }
})

test('医保亲情付姓名与证件摘要每次独立加密，观察事件及业务异常不含敏感信息', async () => {
  const requests: TransportRequest[] = []
  const seen: unknown[] = []
  const client = new WeChatPay({
    ...config,
    onRequest: (e) => {
      seen.push(e)
    },
    transport: {
      async send(req) {
        requests.push(req)
        return requests.length === 1
          ? reply(insured.success)
          : reply(
              { code: 'PARAM_ERROR', message: '示例付款人', detail: { value: 'AUTH-80001' } },
              400,
            )
      },
    },
  })
  const params = structuredClone(insured.params)
  await run(client, insured.id, params)
  await assert.rejects(run(client, insured.id, params), (e) => {
    seen.push(e)
    return e instanceof APIError
  })
  assert.deepEqual(params, insured.params)
  const ciphertext = requests.map((req) => {
    verifyRequest(req)
    assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
    const body = JSON.parse(req.body!.toString())
    for (const who of ['payer', 'relative'])
      for (const key of ['name', 'id_digest']) {
        const plain = privateDecrypt(
          { key: v.platformPrivateKey, oaepHash: 'sha1' },
          Buffer.from(body[who][key], 'base64'),
        ).toString()
        assert.equal(plain, (params[who] as Record<string, unknown>)[key])
        assert(!req.body!.toString().includes(plain))
      }
    return body.payer.name
  })
  assert.notEqual(ciphertext[0], ciphertext[1])
  assert.doesNotMatch(JSON.stringify(seen), /示例|AUTH-80001|102\.682296|wxPrepay|09eb26e8/)
  const { appId: _, ...noApp } = config
  await assert.rejects(
    run(new WeChatPay({ ...noApp, transport: { send: forbidden } }), mixed.id, mixed.params),
    ConfigurationError,
  )
})

test('医保订单场景互斥，医保四项零值不省略，校验预结算、自费与减免两条等式', async () => {
  const deny = (row: typeof mixed, patch: Record<string, unknown>) =>
    assert.rejects(
      run(row.partnerType ? invalidPartner : invalid, row.id, { ...row.params, ...patch }),
      RequestValidationError,
      JSON.stringify(Object.keys(patch)),
    )
  for (const key of [
    'pay_order_id',
    'pay_auth_no',
    'med_ins_order_create_time',
    'geo_location',
    'med_ins_gov_fee',
    'med_ins_self_fee',
    'med_ins_other_fee',
    'med_ins_cash_fee',
  ]) {
    await deny(cash, { [key]: mixed.params[key] })
    await deny(mixed, { [key]: undefined })
    await deny(insured, { [key]: undefined })
  }
  for (const key of ['prepay_id', 'wechat_pay_cash_fee']) {
    await deny(insured, { [key]: mixed.params[key] })
    await deny(cash, { [key]: undefined })
    await deny(mixed, { [key]: undefined })
  }
  for (const patch of [
    { pay_for_relatives: true },
    { relative: insured.params.relative },
    { payer: null },
    { mix_pay_type: 'UNKNOWN_MIX_PAY_TYPE' },
    { order_type: 'UNKNOWN_ORDER_TYPE' },
    { payer: { ...(mixed.params.payer as object), card_type: 'UNKNOWN_USER_CARD_TYPE' } },
    { payer: { ...(mixed.params.payer as object), name: '甲'.repeat(100) } },
    { geo_location: '25,102' },
    { geo_location: '181,0' },
    { geo_location: '90' },
    { geo_location: '0,NaN' },
    { med_ins_order_create_time: '2026-02-29T12:00:00Z' },
    { callback_url: 'https://example.org/a?q=x' },
    { callback_url: 'http://example.org' },
    { total_fee: 5101 },
    { total_fee: 5100.01 },
    { total_fee: Number.MAX_SAFE_INTEGER + 1 },
    { med_ins_cash_fee: 421 },
    { med_ins_gov_fee: -1 },
    { wechat_pay_cash_fee: 0 },
    { cash_reduce_detail: [] },
    { cash_add_detail: [{ cash_add_fee: 1, cash_add_type: 'X' }] },
    { cash_reduce_detail: [{ cash_reduce_fee: 30, cash_reduce_type: 'HOSPITAL_REDUCE' }] },
    {
      med_ins_gov_fee: 0,
      med_ins_self_fee: 0,
      med_ins_other_fee: 0,
      med_ins_cash_fee: 0,
      wechat_pay_cash_fee: 80,
      total_fee: 100,
    },
    { out_trade_no: '../test' },
    { serial_no: 'x'.repeat(41) },
    { openid: 'a b' },
    { med_inst_name: 'x'.repeat(129) },
    { prepay_id: 'bad id' },
  ])
    await deny(mixed, patch)
  for (const key of ['pay_auth_no', 'payOrdId', 'setlLatlnt', 'geo_location', 'pay_order_id'])
    await deny(mixed, { passthrough_request_content: JSON.stringify({ [key]: 'auth' }) })
  await deny(cash, { cash_add_detail: [{ cash_add_fee: 101, cash_add_type: 'FREIGHT' }] })
  await deny(insured, { pay_for_relatives: false })
  await deny(insured, { relative: undefined })
  for (const patch of [
    { openid: undefined },
    { sub_openid: 'sub' },
    { sub_appid: undefined },
    { sub_mchid: undefined },
  ])
    await deny(partnerMixed, patch)
})

test('医保预结算全自费仍属混合，支持多笔加减收和地方透传，原订单号与身份不可替换', async () => {
  const params = {
    ...mixed.params,
    med_ins_gov_fee: 0,
    med_ins_self_fee: 0,
    med_ins_other_fee: 0,
    med_ins_cash_fee: 500,
    geo_location: '-180,90',
    total_fee: 535,
    wechat_pay_cash_fee: 500,
    cash_add_detail: [
      { cash_add_fee: 20, cash_add_type: 'FREIGHT' },
      { cash_add_fee: 15, cash_add_type: 'OTHER_MEDICAL_EXPENSES' },
    ],
    cash_reduce_detail: [
      { cash_reduce_fee: 30, cash_reduce_type: 'DEPOSIT_DEDUCTION' },
      { cash_reduce_fee: 5, cash_reduce_type: 'DISCOUNT' },
    ],
    passthrough_request_content: '{地方格式',
  }
  const { payer: _, ...expected } = params as Record<string, unknown>
  const result = { ...mixed.success, ...expected, extra_field: 1 }
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(result)
      },
    },
  })
  assert.deepEqual(await run(client, mixed.id, params), result)
  for (const row of [mixed, partnerMixed]) {
    for (const patch of [
      { out_trade_no: 'OTHER' },
      { serial_no: 'OTHER' },
      { med_inst_no: 'X' },
      { pay_for_relatives: true },
      { openid: 'other' },
      { pay_auth_no: 'other' },
      { prepay_id: 'wxOther' },
      { med_ins_test_env: false },
      { sub_appid: 'wxOther' },
      { med_ins_other_fee: 79, med_ins_self_fee: 1501 },
      { cash_add_detail: [{ cash_add_fee: 100, cash_add_type: 'DEFAULT_ADD_TYPE' }] },
      { cash_reduce_detail: [{ cash_reduce_fee: 20, cash_reduce_type: 'DISCOUNT' }] },
      { attach: 'other' },
    ]) {
      const C = row.partnerType ? PartnerClient : WeChatPay
      const client = new C({
        ...config,
        transport: {
          async send() {
            return reply({ ...row.success, ...patch })
          },
        },
      })
      await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
    }
  }
})

test('医保双号查单严格二选一并核对签名身份、应用、交易标识和分项终态', async () => {
  for (const row of [
    paid,
    partnerPaid,
    lookup('orders.getByOutTradeNo'),
    lookup('orders.getByOutTradeNo', 'bank', true),
  ]) {
    const C = row.partnerType ? PartnerClient : WeChatPay
    const key = row.id.endsWith('MixTradeNo') ? 'mix_trade_no' : 'out_trade_no'
    for (const patch of [
      { [key]: undefined },
      { mix_trade_no: 'm', out_trade_no: 'o' },
      { [key]: '..' },
      { [key]: '../x' },
      { [key]: 'X'.repeat(key === 'mix_trade_no' ? 33 : 65) },
      row.partnerType ? { sub_mchid: undefined } : { sub_mchid: '1111' },
    ]) {
      await assert.rejects(
        run(row.partnerType ? invalidPartner : invalid, row.id, { ...row.params, ...patch }),
        RequestValidationError,
      )
    }
    for (const patch of [
      { [key]: 'other' },
      { appid: 'other' },
      { sp_mchid: v.mchId },
      { mch_id: 'wrong' },
      { mchid: '123' },
      { sub_mchid: '123' },
      { openid: 'one', sub_openid: 'two' },
      { openid: undefined, sub_openid: undefined },
      { mix_trade_no: '/' },
      { out_trade_no: 'bad value' },
      { total_fee: 5101 },
      { total_fee: 5100.3 },
      { cash_add_detail: [{ cash_add_type: 'FREIGHT', cash_add_fee: 1 }] },
      { med_ins_pay_status: 'NO_MED_INS_PAY' },
      { self_pay_status: 'NO_SELF_PAY' },
      { self_pay_status: 'SELF_PAY_CREATED' },
      { med_ins_pay_status: 'MED_INS_PAY_FAIL' },
      { med_ins_fail_reason: 'error' },
      { mix_pay_status: 'UNKNOWN_MIX_PAY_STATUS' },
      { mix_pay_status: 'MIX_PAY_REFUND', self_pay_status: 'SELF_PAY_SUCCESS' },
      {
        mix_pay_status: 'MIX_PAY_SUCCESS',
        self_pay_status: 'SELF_PAY_REFUND',
        med_ins_pay_status: 'MED_INS_PAY_REFUND',
      },
      { pay_order_id: undefined },
      { geo_location: '99,99' },
      { med_ins_order_create_time: '2026-12-22' },
    ]) {
      const client = new C({
        ...config,
        transport: {
          async send() {
            return reply({ ...row.success, ...patch })
          },
        },
      })
      await assert.rejects(
        run(client, row.id, row.params),
        ResponseValidationError,
        JSON.stringify(patch),
      )
    }
  }
})
test('医保退款通知仅将混合订单号编码进签名查询串，分项相等并允许全自费预结算的零医保退款', async () => {
  for (const row of [refund, partnerRefund]) {
    const C = row.partnerType ? PartnerClient : WeChatPay
    const calls: TransportRequest[] = []
    const client = new C({
      ...config,
      transport: {
        async send(req) {
          calls.push(req)
          return reply(null, 204)
        },
      },
    })
    const { mix_trade_no: _, ...body } = row.params
    const result = await run(client, row.id, { ...body, mix_trade_no: 'A+B&c=1%' }).withResponse()
    assert.equal(result.response.status, 204)
    assert.equal(result.data, undefined)
    const req = calls[0]!
    assert.equal(req.target, '/v3/med-ins/refunds/notify?mix_trade_no=A%2BB%26c%3D1%25')
    verifyRequest(req)
    assert.deepEqual(JSON.parse(req.body!.toString()), body)
    await run(client, row.id, {
      ...row.params,
      med_refund_total_fee: 0,
      med_refund_self_fee: 0,
      med_refund_gov_fee: 0,
      med_refund_other_fee: 0,
    })
    for (const patch of [
      ...Object.keys(row.params).map((key) => ({ [key]: undefined })),
      { med_refund_total_fee: 4579 },
      { med_refund_gov_fee: -1 },
      { med_refund_self_fee: 0.5 },
      { med_refund_other_fee: '80' },
      {
        med_refund_gov_fee: 45000,
        med_refund_self_fee: 45000,
        med_refund_other_fee: 45000,
        med_refund_total_fee: 45000,
      },
      { mix_trade_no: '..' },
      { mix_trade_no: ' '.repeat(5) },
      { out_refund_no: 'a/b' },
      { refund_time: '2026-04-31T00:00:00Z' },
      { out_trade_no: 'wrong' },
    ])
      await assert.rejects(run(client, row.id, { ...row.params, ...patch }), RequestValidationError)
    assert.equal(calls.length, 2)
  }
})

test('医保示例在断连或单号占用后按原单查证，未找到或医院原单不符时停止', async () => {
  for (const partner of [false, true]) {
    const row = partner ? partnerMixed : mixed
    const lookupRow = lookup('orders.getByOutTradeNo', 'default', partner)
    for (const failure of [
      'connection',
      'exists',
      'system',
      'mismatch',
      'unknown',
      'refused',
      'ok',
    ]) {
      const log: string[] = []
      const options = {
        ...config,
        maxRetries: 3,
        transport: {
          async send(req: TransportRequest) {
            log.push(req.target)
            if (req.method === 'POST') {
              if (failure === 'connection') throw new Error('socket closed')
              if (failure === 'system')
                return reply({ code: 'SYSTEM_ERROR', message: 'simulated' }, 500)
              if (failure === 'refused')
                return reply({ code: 'RULE_LIMIT', message: 'simulated' }, 403)
              if (failure === 'ok') return reply(row.success)
              return reply(row.failure.body, row.failure.status)
            }
            if (failure === 'unknown') return reply(lookupRow.failure.body, 404)
            return reply({
              ...lookupRow.success,
              ...(failure === 'mismatch' ? { serial_no: 'OTHER' } : {}),
            })
          },
        },
      }
      const payment = partner
        ? createPartnerMedicalOrder(
            new PartnerClient(options),
            row.params as PartnerMedicalOrderCreateParams,
          )
        : createMedicalOrder(new WeChatPay(options), row.params as MedicalOrderCreateParams)
      if (failure === 'mismatch') await assert.rejects(payment, /原订单不符/)
      else if (failure === 'unknown' || failure === 'refused')
        await assert.rejects(payment, APIError)
      else assert.deepEqual(await payment, failure === 'ok' ? row.success : lookupRow.success)
      assert.deepEqual(
        log,
        failure === 'ok' || failure === 'refused' ? [row.target] : [row.target, lookupRow.target],
      )
    }
  }
})

test('医保整单与自费分项分别处理，医保侧退款按原始医保金额和子商户校验', async () => {
  const order = paid.success as MedicalOrder
  for (const [patch, action] of [
    [{}, 'settle_once'],
    [
      {
        mix_pay_status: 'MIX_PAY_FAIL',
        med_ins_pay_status: 'MED_INS_PAY_FAIL',
        med_ins_fail_reason: '模拟医保失败',
      },
      'review_cash_refund',
    ],
    [
      {
        mix_pay_status: 'MIX_PAY_FAIL',
        self_pay_status: 'SELF_PAY_FAIL',
        med_ins_pay_status: 'MED_INS_PAY_FAIL',
      },
      'review_failure',
    ],
    [
      { mix_pay_status: 'MIX_PAY_CREATED', med_ins_pay_status: 'MED_INS_PAY_CREATED' },
      'query_later',
    ],
    [{ med_ins_pay_status: 'MED_INS_PAY_REFUND' }, 'reconcile_refund'],
    [{ self_pay_status: 'SELF_PAY_REFUND' }, 'reconcile_refund'],
  ] as const) {
    const pay = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply({ ...order, ...patch })
        },
      },
    })
    const result = await pay.medical.orders.get({ mix_trade_no: order.mix_trade_no })
    assert.equal(medicalAction(result), action)
  }
  const record = {
    ...refund.params,
    pay_order_id: order.pay_order_id,
    cashRefundNo: refund.params.out_refund_no,
  } as Parameters<typeof notifyMedicalRefund>[2]
  const transport = {
    async send() {
      return reply(null, 204)
    },
  }
  const client = new WeChatPay({ ...config, transport })
  await notifyMedicalRefund(client, order, record)
  const spOrder = partnerPaid.success as PartnerMedicalOrder
  const sp = new PartnerClient({ ...config, transport })
  await notifyPartnerMedicalRefund(sp, spOrder, { ...record, sub_mchid: spOrder.sub_mchid })
  assert.throws(
    () => notifyPartnerMedicalRefund(sp, spOrder, { ...record, sub_mchid: 'other' }),
    /机构/,
  )
  for (const patch of [
    { cashRefundNo: 'wrong' },
    { pay_order_id: 'other' },
    { mix_trade_no: 'other' },
    { med_refund_gov_fee: 2900, med_refund_self_fee: 1600 },
    { med_refund_other_fee: 20 },
  ]) {
    assert.throws(() => notifyMedicalRefund(client, order, { ...record, ...patch }), /冲正/)
  }
  for (const row of [cash, mixed, lookup('orders.getByOutTradeNo')])
    assert.throws(() => notifyMedicalRefund(client, row.success as MedicalOrder, record), /冲正/)
  const relative = lookup('orders.getByMixTradeNo', 'relative').success as MedicalOrder
  const { cashRefundNo: _, ...noCash } = record
  await notifyMedicalRefund(client, relative, { ...noCash, mix_trade_no: relative.mix_trade_no })
})
