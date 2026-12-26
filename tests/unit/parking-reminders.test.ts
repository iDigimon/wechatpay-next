import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  type ParkingReminderEntryParams,
  type ParkingReminderPaymentParams,
} from '../../src/index.js'
import { config, routes, run, reply } from '../helpers.js'
import {
  applyLot,
  reviewLot,
  parkingVisit,
  syncParkingPass,
} from '../../examples/parking-reminders.js'

const prefix = 'v3.partner.parking.reminders.'
function row(name: string, variant = 'default') {
  return routes.find((r) => r.id === prefix + name && r.variant === variant)!
}
function invalid(name: string, patches: Record<string, unknown>[], variant = 'default') {
  const base = row(name, variant)
  return async () => {
    let calls = 0
    const client = new PartnerClient({
      ...config,
      transport: {
        async send() {
          calls++
          return reply(base.success)
        },
      },
    })
    for (const patch of patches) {
      await assert.rejects(
        run(client, base.id, { ...base.params, ...patch }),
        RequestValidationError,
      )
    }
    assert.equal(calls, 0)
  }
}
const lot = row('applications.create').params.parking_lot as Record<string, unknown>
const badRules = [
  { rule_type: 'CHARGING_RULE_UNKNOWN', pre_entry_rule: [{ amount: 2 }] },
  { rule_type: 'CHARGING_RULE_PER_ENTRY', pre_entry_rule: [] },
  { rule_type: 'CHARGING_RULE_PER_ENTRY' },
  { rule_type: 'CHARGING_RULE_FIXED_INTERVAL', fixed_interval_rule: [{ start_time: '24:00' }] },
  { rule_type: 'CHARGING_RULE_FIXED_INTERVAL', fixed_interval_rule: [{ end_time: '12:60' }] },
  {
    rule_type: 'CHARGING_RULE_SEGMENT',
    duration_segment_rule: [{ duration_from: 5, duration_to: 5 }],
  },
  {
    rule_type: 'CHARGING_RULE_SEGMENT',
    duration_segment_rule: [{ charge_mode: 'ONE_TIME', interval_amount: 100 }],
  },
  {
    rule_type: 'CHARGING_RULE_SEGMENT',
    duration_segment_rule: [{ charge_mode: 'INTERVAL', fixed_amount: 100 }],
  },
  { rule_type: 'CHARGING_RULE_SEGMENT', duration_segment_rule: [{}], pre_entry_rule: [{}] },
]
test(
  '停车场进件检查经纬度、标识、优惠条数、计费模式和时段',
  invalid(
    'applications.create',
    [
      { latitude: '-90.00000001' },
      { longitude: '181' },
      { longitude: '23.123456789' },
      { latitude: 'NaN' },
      { parking_sign_url: 'data:image/png' },
      { out_parking_lot_id: 'lot/2' },
      { notification_text_list: Array(7).fill('免费') },
      { notification_text_list: ['文'.repeat(129)] },
      { charging_rule: {} },
      ...badRules.map((charging_rule) => ({ charging_rule })),
    ].map((p) => ({ parking_lot: { ...lot, ...p } })),
  ),
)
test('进件查询与撤回均须使用审核单号和商户停车场编号', async () => {
  for (const name of ['applications.get', 'applications.withdraw'])
    await invalid(name, [
      { parking_lot_audit_no: undefined },
      { out_parking_lot_id: undefined },
      { parking_lot_audit_no: 'A B' },
    ])()
})
test('停车场分页与编号约束', async () => {
  await invalid('applications.list', [
    { limit: 0 },
    { offset: -1 },
    { out_parking_lot_id: '商户' },
  ])()
  await invalid('getLot', [{ out_parking_lot_id: undefined }, { out_parking_lot_id: '%2f' }])()
})
test('支持粤 Z 两地牌和多渠道部分付款，拒绝纯港澳牌', async () => {
  const api = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply({
          parking_state: 'PARKING_STATE_ENTERED',
          pay_state: 'PAY_STATUS_UNPAID',
          parking_timestamp: 1800,
          total_amount: 1500,
          paid_amount: 400,
          payable_amount: 1100,
        })
      },
    },
  }).parking.reminders
  for (const plate_number of ['粤Z1234港', '粤ZAB12澳', '粤BD12345'])
    assert.equal(
      (await api.parkingFee({ out_serial_number: 'PK1', plate_number })).payable_amount,
      1100,
    )
  await assert.rejects(
    api.parkingFee({ out_serial_number: 'PK1', plate_number: 'AB1234' }),
    RequestValidationError,
  )
})
test(
  '车辆入场必须使用实际车型，校验车牌、时间和最多三个模板',
  invalid('entry', [
    { vehicle_type: 'VEHICLE_TYPE_ALL_TYPE' },
    { enter_timestamp: -1 },
    { plate_number: '粤B12' },
    { plate_number: 'B123456' },
    { entrance_number: 'A-1' },
    { discount_template_id: [1, 2, 3, 4] },
    { parking_id: ' ' },
  ]),
)
test('离场可单独上报，已支付则需要微信支付完整信息', async () => {
  await invalid('exit', [
    { pay_state: 'PAY_STATUS_PAID' },
    { pay_type: 'PAY_TYPE_WXPAY' },
    { paid_amount: 10 },
    { pay_state: 'PAY_STATUS_UNPAID', token: 'token' },
  ])()
  await invalid(
    'exit',
    [
      { openid: undefined },
      { paid_amount: 0 },
      { wx_trade_no: undefined },
      { total_amount: undefined },
      { pay_type: 'PAY_TYPE_OTHERS' },
    ],
    'paid',
  )()
})
test('临停支付和非临停扩展支付分开校验，防止漏报或错付', async () => {
  await invalid('payment', [
    { paid_amount: 0 },
    { openid: undefined },
    { pay_type: 'PAY_TYPE_OTHERS' },
    { wx_trade_no: undefined },
    { sub_mchid: config.mchId },
    { fee_items: [] },
  ])()
  await invalid('extPayment', [
    { fee_items: [] },
    { fee_items: [{ fee_type: 'MONTHLY', amount: 12 }] },
    { out_trade_no: undefined },
  ])()
  await invalid('queryFee', [
    { out_parking_id: 'a/b' },
    { out_parking_lot_id: 'a' },
    { plate_number: '粤B/12345' },
  ])()
})
test('验签后检查审核单、列表、停车场编号与查费状态，拒绝 HTTP 200 夹带失败码', async () => {
  const { application } = row('applications.get').success! as {
    application: Record<string, unknown>
  }
  for (const [name, patch] of [
    ['applications.get', { application: { ...application, parking_lot_audit_no: 'OTHER' } }],
    [
      'applications.get',
      { application: { ...application, parking_lot: { ...lot, out_parking_lot_id: 'OTHER' } } },
    ],
    [
      'applications.get',
      { application: { ...application, parking_lot: { ...lot, latitude: '-100' } } },
    ],
    ['applications.list', { application_list: Array(11).fill(application) }],
    ['applications.list', { application_list: [{}] }],
    [
      'applications.list',
      {
        application,
        application_list: [
          { ...application, parking_lot: { ...lot, out_parking_lot_id: 'OTHER' } },
        ],
      },
    ],
    ['getLot', { out_parking_lot_id: 'OTHER' }],
    ['getLot', { out_parking_lot_id: 'a/b' }],
    ['queryFee', { pay_state: 'PAY_STATUS_UNPAID', paid_amount: 400, payable_amount: 1500 }],
    ['queryFee', { pay_state: 'PAY_STATUS_UNPAID', paid_amount: 1500, payable_amount: 0 }],
    ['queryFee', { payable_amount: 2000 }],
    ['queryFee', { payable_amount: 1 }],
    ['queryFee', { out_serial_number: 'OTHER' }],
    ['queryFee', { parking_state: 'PARKING_STATUS_PARKING' }],
    ['entry', { mchid: '1999999999' }],
    ['exit', { sub_mchid: '9999' }],
    ['payment', { sub_mchid: '9999' }],
    ['payment', { code: 'PARAM_ERROR' }],
    ['extPayment', { message: '请求失败' }],
  ] as const) {
    const s = row(name)
    const client = new PartnerClient({
      ...config,
      transport: {
        async send() {
          return reply({ ...s.success, ...patch })
        },
      },
    })
    await assert.rejects(run(client, s.id, s.params), ResponseValidationError)
  }
})
test('进件后查询状态，按微信停车场编号核实启用，再依次上报入场、查费、支付和离场', async () => {
  const expected = [
    'applications.create',
    'applications.get',
    'getLot',
    'entry',
    'queryFee',
    'payment',
    'exit',
    'extPayment',
  ]
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        const s = row(expected.shift()!)
        assert.equal(req.target.split('?')[0], s.target.split('?')[0])
        return reply(s.success)
      },
    },
  })
  const key = await applyLot(client, lot as never)
  const wxId = await reviewLot(client, key)
  const car = row('entry').params as ParkingReminderEntryParams
  assert.equal(wxId, car.parking_id)
  const visit = parkingVisit(client, car, key.out_parking_lot_id)
  await visit.enter()
  assert.equal((await visit.query()).pay_state, 'PAY_STATUS_PAID')
  const payment = row('payment').params as ParkingReminderPaymentParams
  assert.throws(() => visit.payment({ ...payment, parking_id: 'OTHER' }))
  assert.throws(() => visit.exit(car.enter_timestamp - 1))
  await visit.payment(payment)
  await visit.exit(car.enter_timestamp + 3600)
  await syncParkingPass(client, row('extPayment').params as never)
  assert.equal(expected.length, 0)
})
