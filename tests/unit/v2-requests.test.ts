import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import {
  base,
  config,
  digest,
  ok,
  order,
  packet,
  packetResult,
  prepay,
  refund,
  xml,
} from '../v2-helpers.js'

function recordRequests(reply: (fields: Fields) => string) {
  const sent: Fields[] = []
  const transport = {
    async send({ body }: V2TransportRequest) {
      const fields = parseXml(body).fields
      sent.push(fields)
      return new Response(reply(fields))
    },
  }
  return {
    sent,
    pay: new PayV2Client({
      ...config,
      transport,
      certificateTransport: transport,
      workSecret: 'test',
    }),
  }
}

function invalid(field: string) {
  return (error: unknown) => error instanceof RequestValidationError && error.field === field
}

const sub_mch_id = '1900000109'
const sub_appid = 'wxSub'

test('V2 交易账单只在有意省略子商户号时请求全量数据', async () => {
  const { pay, sent } = recordRequests(() => '交易时间,商户号\n2026-12-01 12:00:00,1900000001')
  const day = { bill_date: '20261201' }
  for (const value of [undefined, null, '', ' ', 'bad']) {
    await assert.rejects(
      pay.pay.downloadBill({ ...day, sub_mch_id: value } as never),
      invalid('sub_mch_id'),
    )
  }
  assert.equal(sent.length, 0)
  await pay.pay.downloadBill(day)
  await pay.pay.downloadBill({ ...day, sub_mch_id })
  assert.equal(sent.length, 2)
  assert.equal(Object.hasOwn(sent[0]!, 'sub_mch_id'), false)
  assert.equal(sent[1]!.sub_mch_id, sub_mch_id)
})

test('V2 普通请求和证书请求都不接受显式缺值的子商户身份', async () => {
  const { pay, sent } = recordRequests(() => xml(ok))
  for (const [field, patch] of [
    ['sub_mch_id', { sub_mch_id: undefined }],
    ['sub_appid', { sub_mch_id, sub_appid: undefined }],
    ['sub_appid', { sub_mch_id, sub_appid: '' }],
  ] as const) {
    await assert.rejects(pay.pay.unifiedOrder({ ...prepay, ...patch } as never), invalid(field))
    await assert.rejects(pay.secapi.pay.refund({ ...refund, ...patch } as never), invalid(field))
  }
  assert.equal(sent.length, 0)
})

test('V2 普通红包小于 1 元或大于 200 元时要求场景，企业红包保持独立规则', async () => {
  const { pay, sent } = recordRequests(({ total_amount, workwx_sign }) =>
    xml({ ...ok, ...packetResult, total_amount: total_amount! }, workwx_sign ? 'MD5' : undefined),
  )
  const ordinary = { ...packet, total_num: 1, client_ip: '127.0.0.1', send_name: '商户' } as const
  for (const total_amount of [99, 20_001]) {
    await assert.rejects(
      pay.mmpaymkttransfers.sendRedPack({ ...ordinary, total_amount }),
      invalid('scene_id'),
    )
  }
  await assert.rejects(
    pay.mmpaymkttransfers.sendRedPack({ ...ordinary, scene_id: 'PRODUCT_9' } as never),
    invalid('scene_id'),
  )
  await assert.rejects(
    pay.mmpaymkttransfers.sendRedPack({ ...ordinary, client_ip: '2001:db8:1234:abcd::1' }),
    invalid('client_ip'),
  )
  assert.equal(sent.length, 0)
  for (const total_amount of [100, 20_000])
    await pay.mmpaymkttransfers.sendRedPack({ ...ordinary, total_amount })
  for (const total_amount of [99, 20_001]) {
    await pay.mmpaymkttransfers.sendRedPack({ ...ordinary, total_amount, scene_id: 'PRODUCT_1' })
    await pay.mmpaymkttransfers.sendWorkWxRedPack({ ...packet, total_amount })
  }
  assert.deepEqual(
    sent.map(({ total_amount, scene_id }) => [total_amount, scene_id]),
    [
      ['100', undefined],
      ['20000', undefined],
      ['99', 'PRODUCT_1'],
      ['99', undefined],
      ['20001', 'PRODUCT_1'],
      ['20001', undefined],
    ],
  )
})

const common = {
  interface_url: 'https://api.mch.weixin.qq.com/pay/unifiedorder',
  user_ip: '127.0.0.1',
}
const single = {
  ...common,
  sub_mch_id,
  execute_time_: 0,
  return_code: 'SUCCESS',
  result_code: 'SUCCESS',
} as const
const trades = [
  { ...order, begin_time: '20261201010101', end_time: '20261201010102', state: 'OK' },
] as const

test('普通商户批量上报使用固定地址，CDATA 中的特殊字符不改变明细和签名', async () => {
  const bodies: Buffer[] = []
  const pay = new PayV2Client({
    ...config,
    transport: {
      async send({ body }) {
        bodies.push(body)
        return new Response(xml(ok))
      },
    },
  })
  await assert.rejects(pay.payitil.report({ ...common, trades } as never), invalid('interface_url'))
  assert.equal(bodies.length, 0)
  const detail = [{ ...trades[0], state: 'FAIL', err_msg: '响应 <&> ]]> 失败' }] as const
  await pay.payitil.report({
    ...common,
    interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total',
    trades: detail,
  })
  assert.equal(bodies.length, 1)
  assert(bodies[0]!.includes('<trades><![CDATA['))
  const { fields } = parseXml(bodies[0]!)
  assert.equal(fields.trades, JSON.stringify(detail))
  assert.equal(fields.sign, digest(fields))
})

test('直连按次上报保留耗时字段名，使用所选算法且不携带子商户字段', async () => {
  const { sub_mch_id: _id, ...status } = single
  const input = { ...status, return_msg: 'OK', execute_time_: 125 }
  for (const signType of ['MD5', 'HMAC-SHA256'] as const) {
    let sent = 0
    const pay = new PayV2Client({
      ...config,
      signType,
      transport: {
        async send({ body }) {
          sent++
          const { fields } = parseXml(body)
          assert.equal(fields.execute_time_, '125')
          assert.equal(fields.return_msg, 'OK')
          assert.equal(fields.sub_mch_id, undefined)
          assert.equal(fields.trades, undefined)
          assert.equal(fields.sign_type, signType)
          assert.equal(fields.sign, digest(fields, signType))
          return new Response(xml(ok))
        },
      },
    })
    await pay.payitil.report(input)
    for (const bad of [
      status,
      { ...input, trades },
      { ...input, sub_appid },
      { ...input, interface_url: 'https://api.mch.weixin.qq.com/pay/batchreport/micropay/total' },
    ])
      await assert.rejects(pay.payitil.report(bad as never), RequestValidationError)
    assert.equal(sent, 1)
  }
})
test('V2 交易保障区分批量交易明细与服务商接口耗时，按实际字段签名', async () => {
  const { pay, sent } = recordRequests(() => xml(ok))
  const failure = {
    ...single,
    ...order,
    sub_appid,
    execute_time_: 125,
    result_code: 'FAIL',
    return_msg: 'OK',
    err_code: 'SYSTEMERROR',
    err_code_des: '系统错误<&>',
    time: '20261201010103',
    device_info: 'POS1',
  } as const
  await pay.payitil.report(single)
  await pay.payitil.report(failure)
  await pay.payitil.report({ ...common, trades, sub_mch_id, sub_appid })
  assert.equal(sent.length, 3)
  for (const fields of sent) assert.equal(fields.sign, digest(fields))
  assert.equal(sent[0]!.execute_time_, '0')
  assert.equal(sent[0]!.trades, undefined)
  for (const [key, value] of Object.entries(failure)) assert.equal(sent[1]![key], String(value))
  assert.equal(sent[2]!.execute_time_, undefined)
  assert.equal(sent[2]!.trades, JSON.stringify(trades))
})

test('V2 交易保障拒绝缺失必填项、混合两类上报和非法耗时或状态', async () => {
  const { pay, sent } = recordRequests(() => xml(ok))
  for (const key of Object.keys(single)) {
    const input: Record<string, unknown> = { ...single }
    delete input[key]
    await assert.rejects(
      pay.payitil.report(input as never),
      invalid(key === 'sub_mch_id' ? 'return_msg' : key),
    )
  }
  for (const [field, value] of [
    ['execute_time_', -1],
    ['execute_time_', 0.5],
    ['execute_time_', '1'],
    ['execute_time_', Number.MAX_SAFE_INTEGER + 1],
    ['return_code', 'UNKNOWN'],
    ['interface_url', 'not a URL'],
    ['interface_url', 'https://api.mch.weixin.qq.com/' + 'a'.repeat(100)],
    ['user_ip', '2001:db8:1234:abcd::1'],
    ['result_code', 'UNKNOWN'],
    ['err_code', 'x'.repeat(33)],
    ['time', '20260229010102'],
    ['sub_appid', undefined],
  ] as const) {
    await assert.rejects(pay.payitil.report({ ...single, [field]: value } as never), invalid(field))
  }
  for (const input of [
    { ...single, trades },
    { ...common, trades, err_code: 'SYSTEMERROR' },
    { ...single, execute_time: 125 },
  ])
    await assert.rejects(pay.payitil.report(input as never), RequestValidationError)
  assert.equal(sent.length, 0)
})

test('V2 历史退款双单号同时匹配订单和页内退款，保留原四种单号查询', async () => {
  const query = { transaction_id: 'TX100', refund_id: 'WX2' }
  const result = {
    ...base,
    ...order,
    transaction_id: 'TX100',
    total_fee: '100',
    refund_count: '2',
    refund_id_0: 'WX1',
    out_refund_no_0: 'REF1',
    refund_status_0: 'SUCCESS',
    refund_fee_0: '30',
    refund_id_1: 'WX2',
    out_refund_no_1: 'REF2',
    refund_status_1: 'PROCESSING',
    refund_fee_1: '20',
  }
  const { pay, sent } = recordRequests(() => xml(result, 'MD5'))
  const response = await pay.pay.refundQuery(query)
  assert.equal(response.refund_id_1, query.refund_id)
  assert.equal(sent[0]!.transaction_id, query.transaction_id)
  assert.equal(sent[0]!.refund_id, query.refund_id)
  await pay.pay.refundQuery({ transaction_id: 'TX100' })
  await pay.pay.refundQuery({ refund_id: 'WX2' })
  await pay.pay.refundQuery({ out_refund_no: 'REF2' })
  await pay.pay.refundQuery(order)
  for (const patch of [{ transaction_id: 'OTHER' }, { refund_id: 'OTHER' }])
    await assert.rejects(pay.pay.refundQuery({ ...query, ...patch }), ResponseValidationError)
  assert.equal(sent.length, 7)
})

test('V2 退款查询除历史双单号外拒绝任意多个标识，无标识也不发送', async () => {
  const { pay, sent } = recordRequests(() => xml(ok))
  const keys = ['out_trade_no', 'transaction_id', 'refund_id', 'out_refund_no']
  for (let mask = 0; mask < 1 << keys.length; mask++) {
    const selected = keys.filter((_, index) => mask & (1 << index))
    if (selected.length === 1 || selected.join() === 'transaction_id,refund_id') continue
    const input = Object.fromEntries(selected.map((key) => [key, '123456']))
    await assert.rejects(pay.pay.refundQuery(input as never), { code: 'invalid_combination' })
  }
  assert.equal(sent.length, 0)
})
