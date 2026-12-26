import assert from 'node:assert/strict'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  ConfigurationError,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, routes, run, verifyRequest } from '../helpers.js'
import { partnerToll, terminateHighway } from '../../examples/mobile-plus.js'
import { requestParkingCharge, registerParking } from '../../examples/parking.js'
import { prepareParkingRepayment } from '../../examples/traffic-frontend.js'

type Fields = Record<string, unknown>
type Mutation = readonly [string, unknown]
function mutate(record: Fields, [field, replacement]: Mutation) {
  const data = structuredClone(record)
  const keys = field.split('.')
  const leaf = keys.pop()!
  const parent = keys.reduce((obj, k) => obj[k] as Fields, data)
  if (replacement === undefined) delete parent[leaf]
  else parent[leaf] = replacement
  return data
}
function sample(method: string, partner: boolean, variant = 'default') {
  const id = 'v3.' + (partner ? 'partner.' : '') + method
  const row = routes.find((item) => item.id === id && item.variant === variant)
  assert(row && row.success, id + ' ' + variant)
  return row
}

const invalid: Record<string, Mutation[]> = {
  'mobilePlus.contracts.presign': [
    ['openid', undefined],
    ['sign_scene', 'UNKNOWN'],
    ['sign_scene', 'APP'],
    ['notify_url', 'http://example.com/notify'],
    ['out_contract_code', 'abc#1'],
    ['out_contract_code', 'a'.repeat(65)],
    ['plate.plate_no', 'A123456'],
    ['plate.plate_color', 'UNKNOWN'],
    ['plate.car_type', 'UNKNOWN'],
    ['plate.plate_no', '粤b123456'],
    ['plan_id', '../x'],
  ],
  'mobilePlus.contracts.get': [
    ['contract_no', undefined],
    ['contract_no', 'x'.repeat(33)],
    ['openid', 'one two'],
    ['sub_mchid', '81'],
  ],
  'mobilePlus.contracts.getByOutContractNo': [
    ['openid', undefined],
    ['out_contract_no', 'a#1'],
    ['out_contract_no', undefined],
    ['plan_id', ''],
    ['sub_mchid', '81'],
  ],
  'mobilePlus.contracts.terminate': [
    ['openid', undefined],
    ['sub_openid', 'other'],
    ['terminate_scene', 'UNKNOWN'],
    ['contract_no', '..'],
  ],
  'mobilePlus.orders.create': [
    ['openid', undefined],
    ['sub_openid', 'ouser'],
    ['total_fee', 0],
    ['total_fee', 0.5],
    ['total_fee', Number.MAX_SAFE_INTEGER + 1],
    ['out_trade_no', 'x"2'],
    ['out_trade_no', 'a/../../x'],
    ['currency', 'cny'],
    ['client_ip', '1.2.3.256'],
    ['client_ip', 'ip6::9'],
    ['contract_no', 'other/id'],
    ['scene_info.mobile_plus_info.channel_type', undefined],
    ['scene_info.mobile_plus_info.channel_type', 'UNKNOWN'],
    ['scene_info.mobile_plus_info.start_time', '2026-10-26T01:12:00Z'],
    ['scene_info.mobile_plus_info.end_time', '2026-10-25T10:10:10+08:00'],
    ['scene_info.mobile_plus_info.start_time', '2026-02-29T02:00:00+08:00'],
    ['scene_info.mobile_plus_info.plate_number', '粤*A12345'],
    ['scene_info.mobile_plus_info.plate_color', 'UNKNOWN'],
    ['scene_info.mobile_plus_info.carrying_range', '11-1'],
    ['scene_info.mobile_plus_info.carrying_range', '5/6'],
    ['scene_info.mobile_plus_info.carrying_capacity', 0],
    ['scene_info.mobile_plus_info.car_type', 'BIKE'],
  ],
  'mobilePlus.orders.get': [
    ['out_trade_no', '..'],
    ['out_trade_no', 'a<1'],
    ['out_trade_no', 'a'.repeat(33)],
  ],
  'parking.entries.create': [
    ['out_parking_no', '../x'],
    ['plate_number', '粤.B12345'],
    ['plate_color', 'UNKNOWN'],
    ['start_time', '2026-11-01T01:20:20.12345678+08:00'],
    ['notify_url', 'https://example.org/pay?secret=x'],
    ['free_duration', -1],
  ],
  'parking.services.find': [
    ['plate_number', '台A12345'],
    ['plate_color', 'GRAY'],
    ['openid', 'x'.repeat(33)],
  ],
  'parking.orders.get': [
    ['out_trade_no', '/../'],
    ['out_trade_no', 'PO123|456'],
  ],
  'parking.orders.create': [
    ['trade_scene', 'CAR'],
    ['parking_info', undefined],
    ['amount.total', 0],
    ['amount.currency', 'USD'],
    ['profit_sharing', true],
    ['profit_sharing', 'n'],
    ['description', ''],
    ['parking_info.plate_number', '港A12345'],
    ['parking_info.start_time', '2026-10-26T10:25:41+08:00'],
    ['parking_info.charging_duration', -1],
    ['parking_info.parking_id', ' '],
    ['parking_info.device_id', undefined],
  ],
}
const invalidResponse: Record<string, Mutation[]> = {
  'mobilePlus.contracts.presign': [
    ['pre_sign_token', 'X Y'],
    ['pre_sign_token', 'x'.repeat(65)],
  ],
  'mobilePlus.contracts.get': [
    ['contract_no', undefined],
    ['contract_no', 'another'],
    ['openid', 'other'],
    ['contract_state', 'PAUSED'],
    ['out_contract_no', '..'],
    ['plate.plate_no', 'accidental'],
    ['create_time', '2026-10-26T08:00:00.00000000+08:00'],
    ['plate_bind_time', undefined],
  ],
  'mobilePlus.contracts.getByOutContractNo': [
    ['plan_id', 'other'],
    ['out_contract_no', 'another'],
    ['openid', 'other'],
    ['contract_state', 'TERMINATED'],
    ['cancel_time', '2026-09-26T07:12:00+08:00'],
  ],
  'mobilePlus.contracts.terminate': [
    ['code', 'ERROR'],
    ['error_message', 123],
  ],
  'mobilePlus.orders.create': [
    ['trade_state', 'SUCCESS'],
    ['transaction_id', 'unconfirmed'],
  ],
  'mobilePlus.orders.get': [
    ['out_trade_no', 'other'],
    ['trade_state', 'PAID'],
    ['trade_type', 'JSAPI'],
    ['transaction_id', undefined],
    ['transaction_id', '..'],
    ['amount.total', 0],
    ['amount.currency', '000'],
    ['payer.openid', '..'],
    ['scene_info.mobile_plus_info.end_time', '2026-10-25T09:12:00+08:00'],
    ['scene_info.mobile_plus_info.channel_type', 'APP'],
  ],
  'parking.entries.create': [
    ['out_parking_no', 'other'],
    ['plate_number', '粤B22222'],
    ['plate_color', 'GREEN'],
    ['block_reason', 'PAUSE'],
    ['state', 'BLOCKED'],
    ['free_duration', 1],
    ['parking_name', '另一个车场'],
    ['start_time', '2026-10-26T09:15:00+08:00'],
  ],
  'parking.services.find': [
    ['plate_color', 'GREEN'],
    ['plate_number', '粤B22222'],
    ['openid', 'other'],
    ['service_state', 'OVERDUE'],
  ],
  'parking.orders.get': [
    ['out_trade_no', 'other'],
    ['transaction_id', undefined],
    ['trade_state', 'CLOSED'],
    ['amount.currency', 'HKD'],
    ['amount.payer_total', 801],
    ['amount.discount_total', 801],
    ['parking_info', undefined],
    ['parking_info.parking_id', 'x y'],
    ['user_repaid', 'true'],
    ['payer.openid', '..'],
  ],
  'parking.orders.create': [
    ['out_trade_no', 'other'],
    ['amount.total', 801],
    ['amount.currency', undefined],
    ['description', 'other'],
    ['parking_info.start_time', '2026-10-26T09:13:00+08:00'],
    ['parking_info.parking_id', 'another'],
    ['parking_info.plate_number', '粤B12345'],
    ['parking_info.parking_name', '另一个车场'],
    ['parking_info.charging_duration', 1200],
    ['parking_info.device_id', 'A02'],
  ],
}

for (const partner of [false, true]) {
  const Client = partner ? PartnerClient : WeChatPay
  const role = partner ? '服务商' : '直连'
  for (const [method, changes] of Object.entries(invalid)) {
    const row = sample(method, partner)
    test(role + ' ' + method + ' 无效请求在发送前拒绝', async () => {
      let sent = 0
      const client = new Client({
        ...config,
        transport: {
          async send() {
            sent++
            return reply(row.success)
          },
        },
      })
      for (const patch of changes) {
        await assert.rejects(
          run(client, row.id, mutate(row.params, patch)),
          RequestValidationError,
          patch[0],
        )
      }
      if (partner && 'sub_mchid' in row.params) {
        for (const sub of [undefined, config.mchId]) {
          await assert.rejects(
            run(client, row.id, mutate(row.params, ['sub_mchid', sub])),
            RequestValidationError,
          )
        }
      }
      assert.equal(sent, 0)
    })
    test(role + ' ' + method + ' 校验响应归属、原单与业务状态', async () => {
      const list: Mutation[] = [
        ...invalidResponse[method]!,
        ['mchid', '111'],
        ['sp_mchid', '222'],
        ['appid', 'wxOther'],
        ['sp_appid', 'wxOther'],
        ['combine_mchid', config.mchId],
      ]
      if (!partner || 'sub_mchid' in row.params) list.push(['sub_mchid', '333'])
      if (!partner || 'sub_appid' in row.params) list.push(['sub_appid', 'wxWrong'])
      const requests: TransportRequest[] = []
      let answer = row.success
      const client = new Client({
        ...config,
        transport: {
          async send(request) {
            requests.push(request)
            return reply(answer)
          },
        },
      })
      for (const patch of list) {
        answer = mutate(row.success!, patch)
        await assert.rejects(run(client, row.id, row.params), ResponseValidationError, patch[0])
      }
      assert.equal(requests.length, list.length)
    })
  }
  test(role + ' 交通应用标识均从签名配置注入，缺失时不发送', async () => {
    const { appId: _app, ...withoutApp } = config
    let sent = 0
    const client = new Client({
      ...withoutApp,
      transport: {
        async send() {
          sent++
          return reply({})
        },
      },
    })
    for (const id of [
      'mobilePlus.contracts.presign',
      'mobilePlus.orders.create',
      'parking.services.find',
      'parking.orders.create',
    ]) {
      const row = sample(id, partner)
      await assert.rejects(run(client, row.id, row.params), ConfigurationError)
      await assert.rejects(
        run(client, row.id, { ...row.params, appid: 'wxInjected' }),
        RequestValidationError,
      )
    }
    assert.equal(sent, 0)
  })

  test(role + ' 停车扣费不接受错误付款身份或优惠超额', async () => {
    const row = sample('parking.orders.get', partner, 'success')
    const list: Mutation[] = [
      ['promotion_detail.0.amount', 801],
      ['promotion_detail.0.other_contribute', 1],
      ['amount.discount_total', 101],
    ]
    if (partner) list.push(['sub_appid', undefined], ['payer.sub_openid', '..'])
    else list.push(['payer.sub_openid', 'other'])
    for (const patch of list) {
      const client = new Client({
        ...config,
        transport: {
          async send() {
            return reply(mutate(row.success!, patch))
          },
        },
      })
      await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
    }
  })

  test(role + ' 高速协议解约中保留原状态核查，拒绝自动重放', async () => {
    const row = sample('mobilePlus.contracts.terminate', partner, 'pending')
    const requests: TransportRequest[] = []
    const client = new Client({
      ...config,
      maxRetries: 4,
      transport: {
        async send(r) {
          requests.push(r)
          return reply(row.success)
        },
      },
    })
    assert.deepEqual(await run(client, row.id, row.params), {
      error_message: '在途订单未结清，解约中',
    })
    assert.equal(requests.length, 1)
    verifyRequest(requests[0]!)
  })
}

test('预签约可选择服务商用户或子商户用户，子用户须绑定对应应用', async () => {
  const row = sample('mobilePlus.contracts.presign', true, 'subOpenid')
  let sent = 0
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        sent++
        return reply(row.success)
      },
    },
  })
  for (const patch of [
    ['sub_appid', undefined],
    ['openid', 'user'],
    ['sub_openid', undefined],
    ['sub_openid', '..'],
  ] as const)
    await assert.rejects(run(partner, row.id, mutate(row.params, patch)), RequestValidationError)
  assert.equal(sent, 0)
  const base = sample('mobilePlus.contracts.presign', true)
  await run(partner, base.id, { ...base.params, sub_appid: 'wxOther' })
  assert.equal(sent, 1)
})

test('高速查约不能把子用户标识当作服务商 OpenID，查约回包子用户须配套子应用', async () => {
  const row = sample('mobilePlus.contracts.get', true)
  for (const patch of [
    ['sub_mchid', config.mchId],
    ['sub_appid', undefined],
    ['sub_openid', 'bad id'],
    ['openid', row.success!.sub_openid],
  ] as const) {
    const client = new PartnerClient({
      ...config,
      transport: {
        async send() {
          return reply(mutate(row.success!, patch))
        },
      },
    })
    await assert.rejects(run(client, row.id, row.params), ResponseValidationError)
  }
})

test('停车订单号复用扣费允许的符号，查询和签名保留同一标识', async () => {
  const row = sample('parking.orders.get', false)
  const number = 'P-02_A*'
  const client = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        assert.equal(req.target, '/v3/vehicle/transactions/out-trade-no/' + number)
        return reply({ ...row.success, out_trade_no: number, future_field: 'opaque' })
      },
    },
  })
  const order = await client.vehicle.transactions.get({ out_trade_no: number })
  assert.equal(order.future_field, 'opaque')
})

test('高速示例用原协议核实车牌，受理响应丢失时只查原单', async () => {
  const signed = sample('mobilePlus.contracts.get', true)
  const bill = sample('mobilePlus.orders.create', true)
  const order = sample('mobilePlus.orders.get', true)
  const calls: string[] = []
  const agent = new PartnerClient({
    ...config,
    maxRetries: 2,
    transport: {
      async send(req) {
        verifyRequest(req)
        calls.push(req.target)
        if (req.target === signed.target) return reply(signed.success)
        if (req.method === 'POST') throw new Error('disconnected')
        return reply(order.success)
      },
    },
  })
  const result = await partnerToll(agent, bill.params as never)
  assert.equal(result.trade_state, 'SUCCESS')
  assert.deepEqual(calls, [signed.target, bill.target, order.target])
  calls.length = 0
  const other = mutate(bill.params, ['scene_info.mobile_plus_info.plate_number', '粤B99999'])
  await assert.rejects(partnerToll(agent, other as never), /核实用户/)
  assert.deepEqual(calls, [signed.target])
})

test('高速解约示例查到终态后不再提交解约', async () => {
  const active = sample('mobilePlus.contracts.get', true)
  const ended = sample('mobilePlus.contracts.get', true, 'terminated')
  const pending = sample('mobilePlus.contracts.terminate', true, 'pending')
  const calls: string[] = []
  const agent = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.target)
        return reply(
          req.method === 'POST'
            ? pending.success
            : calls.length === 1
              ? active.success
              : ended.success,
        )
      },
    },
  })
  const { openid, contract_no, sub_mchid } = pending.params as Record<string, string>
  for (let n = 0; n < 2; n++)
    assert.equal(await terminateHighway(agent, openid!, contract_no!, sub_mchid!), 'TERMINATED')
  assert.deepEqual(calls, [active.target, pending.target, ended.target, ended.target])
})

test('停车示例只依据明确受理状态放行，超时查证不会再次扣款', async () => {
  const entry = sample('parking.entries.create', false)
  const charge = sample('parking.orders.create', false)
  const check = sample('parking.orders.get', false, 'accepted')
  for (const lost of [false, true]) {
    const calls: string[] = []
    const client = new WeChatPay({
      ...config,
      transport: {
        async send(req) {
          calls.push(req.target)
          if (req.target === entry.target) return reply(entry.success)
          if (req.method === 'GET') return reply(check.success)
          if (lost) throw new Error('disconnected')
          return reply(charge.success)
        },
      },
    })
    const arrived = await registerParking(client, entry.params as never)
    const result = await requestParkingCharge(client, arrived, charge.params as never)
    assert.equal(result.accepted, !lost)
    await assert.rejects(
      requestParkingCharge(client, { ...arrived, id: 'other' }, charge.params as never),
      /待核实/,
    )
    assert.deepEqual(calls, [entry.target, charge.target, ...(lost ? [check.target] : [])])
  }
  const due = sample('parking.orders.get', true)
  const repaid = sample('parking.orders.get', true, 'repaid')
  const launch = prepareParkingRepayment(due.success as never, 'miniapp')
  assert(launch && 'extraData' in launch)
  assert.equal(launch.extraData.sub_mch_id, due.params.sub_mchid)
  assert.match(launch.extraData.nonce_str, /^[a-f0-9]{32}$/)
  assert.equal(prepareParkingRepayment(repaid.success as never, 'app'), undefined)
})
