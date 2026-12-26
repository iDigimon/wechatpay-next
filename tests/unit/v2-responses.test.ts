import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RequestValidationError, ResponseValidationError } from '../../src/core/errors.js'
import { findV2Refund, V2Notifications } from '../../src/v2/index.js'
import { decodeV2, validAmounts } from '../../src/v2/response.js'
import type { Fields } from '../../src/v2/xml.js'
import {
  auth_code,
  clientFor,
  config,
  identity,
  ok,
  base,
  order,
  paid,
  purchase,
  xml,
} from '../v2-helpers.js'

test('已支付查单、付款码和支付通知在金额齐全时核对现金与券额之和', async () => {
  const { parse } = new V2Notifications(config)
  for (const [cash_fee, coupon_fee, valid] of [
    ['90', '80', false],
    ['90', '9', false],
    ['90', '10', true],
    ['0', '100', true],
    ['100', '0', true],
    ['100', undefined, true],
    ['90', undefined, true],
  ] as const) {
    const payment = {
      ...base,
      ...paid,
      cash_fee,
      ...(coupon_fee === undefined ? {} : { coupon_fee }),
    }
    const get = () =>
      clientFor(xml({ ...payment, trade_state: 'SUCCESS' }, 'MD5')).pay.orderQuery(order)
    const micropay = () =>
      clientFor(xml({ ...payment, trade_type: 'MICROPAY' }, 'MD5')).pay.microPay({
        ...purchase,
        auth_code,
      })
    const notify = () => parse({ scenario: 'payment', rawBody: Buffer.from(xml(payment, 'MD5')) })
    if (valid) {
      assert.equal((await get()).cash_fee, cash_fee)
      assert.equal((await micropay()).cash_fee, cash_fee)
      assert.equal((await notify()).cash_fee, cash_fee)
    } else {
      await assert.rejects(get(), ResponseValidationError)
      await assert.rejects(micropay(), ResponseValidationError)
      await assert.rejects(notify(), { code: 'RESOURCE' })
    }
  }
})

test('成功查单必须有现金金额，未支付订单和退款查询不套用已支付订单等式', async () => {
  const sparse = clientFor(
    xml(
      {
        ...base,
        ...order,
        transaction_id: 'TX100',
        trade_state: 'SUCCESS',
        total_fee: '100',
        coupon_fee: '10',
      },
      'MD5',
    ),
  )
  await assert.rejects(sparse.pay.orderQuery(order), ResponseValidationError)
  const fields = { ...base, ...order, total_fee: '100', cash_fee: '0', coupon_fee: '0' }
  const pending = clientFor(xml({ ...fields, trade_state: 'NOTPAY' }, 'MD5'))
  assert.equal((await pending.pay.orderQuery(order)).trade_state, 'NOTPAY')
  const query = clientFor(xml({ ...fields, transaction_id: 'TX100', refund_count: '0' }, 'MD5'))
  assert.equal((await query.pay.refundQuery(order)).refund_count, '0')
})

function signed<
  N extends 'secapi.pay.refund' | 'pay.refundQuery' | 'cgiBin.mch.customs.customDeclareQuery',
>(name: N, data: Fields, sent: Fields) {
  const verification =
    name === 'cgiBin.mch.customs.customDeclareQuery'
      ? { verify_department: 'UNIONPAY', verify_department_trade_id: 'T0001' }
      : {}
  const fields = { ...base, ...order, transaction_id: 'TX100', ...verification, ...data }
  return decodeV2(
    name,
    Buffer.from(xml(fields, 'MD5')),
    { ...identity, ...sent },
    config.apiV2Key,
    'MD5',
  )
}

const declaration = {
  count: '1',
  customs_0: 'NINGBO',
  state_0: 'SUBMITTED',
  sub_order_no_0: 'SUB1',
  sub_order_id_0: 'WX1',
  modify_time_0: '20261201123456',
  cert_check_result_0: 'SAME',
}
const declarations = {
  ...declaration,
  count: '2',
  customs_1: 'SHANGHAI',
  state_1: 'SUCCESS',
  sub_order_no_1: 'SUB2',
  sub_order_id_1: 'WX2',
  modify_time_1: '20261201123458',
  cert_check_result_1: 'UNCHECKED',
}
const customs = { customs: 'NINGBO', out_trade_no: order.out_trade_no }

test('报关整单查询允许零行和多行，扩展字段不影响计数', async () => {
  assert.equal(
    (await signed('cgiBin.mch.customs.customDeclareQuery', { count: '0' }, customs)).count,
    '0',
  )
  const all = await signed(
    'cgiBin.mch.customs.customDeclareQuery',
    { ...declarations, future_99: 'ext' },
    customs,
  )
  assert.equal(all.future_99, 'ext')
  assert.equal(all.state_1, 'SUCCESS')
})

test('报关指定子单时海关和子单号必须在同一行命中', async () => {
  for (const target of [{ sub_order_no: 'SUB2' }, { sub_order_id: 'WX2' }]) {
    const query = { ...target, customs: 'NINGBO' }
    await assert.rejects(
      signed('cgiBin.mch.customs.customDeclareQuery', declarations, query),
      ResponseValidationError,
    )
    await assert.rejects(
      signed('cgiBin.mch.customs.customDeclareQuery', { count: '0' }, query),
      ResponseValidationError,
    )
    const result = await signed('cgiBin.mch.customs.customDeclareQuery', declarations, {
      ...query,
      customs: 'SHANGHAI',
    })
    assert.equal(result.customs_1, 'SHANGHAI')
  }
})

test('报关笔数、必填列、连续下标与查询海关需要一致', async () => {
  for (const fields of [
    { count: '1' },
    { count: 'bad' },
    { count: '-1' },
    { count: '9007199254740992' },
    { count: '9007199254740991' },
    { ...declaration, count: '0' },
    { ...declaration, count: '2', customs_2: 'NINGBO' },
    { ...declaration, customs_0: 'SHANGHAI' },
    { ...declaration, sub_order_id_1: 'WX2' },
    { ...declaration, customs_00: 'NINGBO' },
    { ...declarations, state_1: ' ' },
    { ...declarations, modify_time_1: 'bad' },
    { ...declarations, modify_time_1: '20260229123456' },
    { ...declarations, cert_check_result_1: '' },
  ])
    await assert.rejects(
      signed('cgiBin.mch.customs.customDeclareQuery', fields, customs),
      ResponseValidationError,
    )
})

const single = {
  total_fee: '100',
  cash_fee: '10',
  refund_count: '1',
  refund_id_0: 'WX1',
  out_refund_no_0: 'REF1',
  refund_fee_0: '50',
  refund_status_0: 'SUCCESS',
  cash_refund_fee_0: '10',
  coupon_refund_fee_0: '40',
  coupon_refund_count_0: '2',
  coupon_refund_fee_0_0: '25',
  coupon_refund_id_0_0: 'C1',
  coupon_type_0_0: 'CASH',
  coupon_refund_fee_0_1: '15',
  coupon_refund_id_0_1: 'C2',
  coupon_type_0_1: 'NO_CASH',
}
const page = {
  ...single,
  total_refund_count: '12',
  refund_count: '2',
  refund_fee: '90',
  coupon_refund_fee: '80',
  refund_id_1: 'WX2',
  out_refund_no_1: 'REF2',
  refund_status_1: 'PROCESSING',
  refund_fee_1: '15',
  cash_refund_fee_1: '0',
  coupon_refund_fee_1: '15',
  coupon_refund_fee_1_0: '15',
}
const byOrder = { out_trade_no: order.out_trade_no }

test('退款按当前页校验，保留原字段，两个单号都可以选取非首行', async () => {
  const result = await signed('pay.refundQuery', page, { ...byOrder, offset: '10' })
  assert.equal(result.coupon_refund_fee_1_0, '15')
  const row = findV2Refund(result, { out_refund_no: 'REF2' })
  assert.equal(row?.index, 1)
  assert.equal(row?.refund_status, 'PROCESSING')
  assert.equal(row?.refund_fee, '15')
  assert.equal(row?.cash_refund_fee, '0')
  assert.equal(row?.coupon_refund_fee_0, '15')
  assert.deepEqual(findV2Refund(result, { refund_id: 'WX2' }), row)
  assert.equal(findV2Refund(result, { refund_id: 'absent' }), undefined)
  assert.throws(() => findV2Refund(result, { refund_id: ' ' }), RequestValidationError)
  assert.throws(
    () => findV2Refund({ ...result, refund_count: '0' }, { refund_id: 'WX2' }),
    ResponseValidationError,
  )
  await signed('pay.refundQuery', page, { refund_id: 'WX2' })
  await signed('pay.refundQuery', page, { out_refund_no: 'REF2' })
  await signed(
    'pay.refundQuery',
    { ...single, cash_fee: '0', cash_refund_fee_0: '0', refund_fee_0: '40' },
    byOrder,
  )
})

test('按退款单号选择行时拒绝歧义标识和读取器', async () => {
  const result = await signed('pay.refundQuery', page, byOrder)
  const ambiguous = Object.defineProperty({ refund_id: 'WX2' }, 'out_refund_no', { value: 'REF1' })
  assert.throws(() => findV2Refund(result, ambiguous), RequestValidationError)
  assert.throws(
    () =>
      findV2Refund(result, {
        get refund_id(): string {
          throw new Error()
        },
      }),
    RequestValidationError,
  )
})

test('退款拒绝任一单号重复、缺行、越界和空白标识', async () => {
  for (const patch of [
    { refund_status_1: 'REFUNDCLOSE', refund_id_1: 'WX1', out_refund_no_1: 'REF1' },
    { refund_id_1: 'WX1' },
    { out_refund_no_1: 'REF1' },
    { refund_count: '3' },
    { total_refund_count: '1' },
    { refund_id_1: ' ' },
    { refund_status_1: '' },
    { refund_fee_1: '0' },
    { coupon_refund_fee_2_0: '1' },
    { refund_fee_2: '1' },
  ])
    await assert.rejects(
      signed('pay.refundQuery', { ...page, ...patch }, byOrder),
      ResponseValidationError,
    )
})

test('退款逐级检查订单、单笔退款和券明细金额，兼容缺省的可选列', async () => {
  for (const patch of [
    { cash_refund_fee_0: '50' },
    { cash_fee: '11', cash_refund_fee_0: '11' },
    { coupon_refund_fee_0_0: '90' },
    { coupon_refund_fee_0_0: '26' },
    { coupon_refund_count_0: '1' },
    { coupon_refund_count_0: 'bad' },
    { coupon_refund_fee_0_0: '-1' },
    { coupon_refund_fee_0: '51' },
    { settlement_refund_fee_0: '51' },
    { settlement_total_fee: '40', settlement_refund_fee_0: '41' },
    { coupon_refund_fee: '39' },
    { refund_fee: '49' },
  ])
    await assert.rejects(
      signed('pay.refundQuery', { ...single, ...patch }, byOrder),
      ResponseValidationError,
    )
  const { coupon_refund_fee_0: _, ...sparse } = single
  await signed('pay.refundQuery', sparse, byOrder)
  await assert.rejects(
    signed('pay.refundQuery', { ...sparse, coupon_refund_fee: '39' }, byOrder),
    ResponseValidationError,
  )
  await assert.rejects(
    signed('pay.refundQuery', { ...sparse, coupon_refund_fee_0_0: '51' }, byOrder),
    ResponseValidationError,
  )
})

test('当前页已成功的各笔退款累计不能超出订单和各类资金上限', async () => {
  const rows = {
    ...page,
    cash_fee: '20',
    refund_fee: '60',
    settlement_total_fee: '40',
    coupon_refund_fee: '40',
    refund_fee_0: '30',
    settlement_refund_fee_0: '20',
    coupon_refund_fee_0: '20',
    coupon_refund_fee_0_0: '5',
    refund_status_1: 'SUCCESS',
    refund_fee_1: '30',
    cash_refund_fee_1: '10',
    settlement_refund_fee_1: '20',
    coupon_refund_fee_1: '20',
    coupon_refund_fee_1_0: '20',
  }
  const {
    refund_fee: _total,
    coupon_refund_fee_0: _first,
    coupon_refund_fee_1: _second,
    ...sparse
  } = rows
  const offset = { ...byOrder, offset: '10' }
  await signed('pay.refundQuery', rows, offset)
  await signed('pay.refundQuery', { ...sparse, refund_fee: '90', coupon_refund_fee: '60' }, offset)
  for (const data of [
    { ...rows, cash_fee: '10', refund_fee: '50' },
    { ...rows, refund_fee: '59' },
    { ...rows, cash_fee: '19' },
    { ...rows, settlement_total_fee: '39' },
    { ...rows, coupon_refund_fee: '39' },
    { ...sparse, coupon_refund_fee: '39' },
    { ...sparse, total_fee: '59' },
  ])
    await assert.rejects(signed('pay.refundQuery', data, offset), ResponseValidationError)
  for (const refund_status_1 of ['PROCESSING', 'REFUNDCLOSE', 'CHANGE', 'FUTURE'])
    await signed(
      'pay.refundQuery',
      { ...rows, cash_fee: '10', refund_fee: '50', refund_status_1 },
      offset,
    )
})

test('退款申请的第一层下标代表券，退款通知按单笔退款金额核对', async () => {
  const data = {
    refund_id: 'WX1',
    out_refund_no: 'REF1',
    total_fee: '100',
    refund_fee: '50',
    cash_fee: '10',
    cash_refund_fee: '10',
    coupon_refund_fee: '40',
    coupon_refund_fee_0: '10',
    coupon_refund_fee_1: '30',
  }
  await signed('secapi.pay.refund', data, byOrder)
  for (const patch of [{ coupon_refund_fee_0: '11' }, { cash_refund_fee: '15' }])
    await assert.rejects(
      signed('secapi.pay.refund', { ...data, ...patch }, byOrder),
      ResponseValidationError,
    )
  assert.ok(validAmounts({ total_fee: '100', refund_fee: '50', cash_refund_fee: '0' }))
  assert.ok(!validAmounts({ total_fee: '100', refund_fee: '50', cash_refund_fee: '51' }))
})

test('单笔现金与退券小计齐全时必须等于申请退款额，缺项和分页合计仅校验上界', async () => {
  const refund = { refund_id: 'WX1', out_refund_no: 'REF1', refund_fee: '50' }
  const orderAmounts = { total_fee: '100', cash_fee: '50' }
  for (const [cash, coupons, valid] of [
    ['10', '5', false],
    ['45', '5', true],
    ['46', '5', false],
    ['0', '50', true],
    ['0', '0', false],
    ['50', '0', true],
    ['10', undefined, true],
    [undefined, '5', true],
  ] as const) {
    const apply = signed(
      'secapi.pay.refund',
      {
        ...refund,
        ...orderAmounts,
        ...(cash === undefined ? {} : { cash_refund_fee: cash }),
        ...(coupons === undefined ? {} : { coupon_refund_fee: coupons }),
      },
      byOrder,
    )
    const lookup = signed(
      'pay.refundQuery',
      {
        ...orderAmounts,
        total_refund_count: '3',
        refund_count: '1',
        refund_fee: '100',
        coupon_refund_fee: '50',
        cash_refund_fee: '50',
        refund_id_0: refund.refund_id,
        out_refund_no_0: refund.out_refund_no,
        refund_status_0: 'SUCCESS',
        refund_fee_0: refund.refund_fee,
        coupon_refund_count_0: '1',
        coupon_refund_fee_0_0: coupons ?? '5',
        ...(cash === undefined ? {} : { cash_refund_fee_0: cash }),
        ...(coupons === undefined ? {} : { coupon_refund_fee_0: coupons }),
      },
      { ...byOrder, offset: '2' },
    )
    if (valid) await Promise.all([apply, lookup])
    else
      await Promise.all(
        [apply, lookup].map((request) => assert.rejects(request, ResponseValidationError)),
      )
  }
})

test('普通红包成功响应要求非空微信单号，返回类型将其声明为字符串', async () => {
  const sent = {
    mch_id: identity.mch_id,
    wxappid: identity.appid,
    mch_billno: 'B1',
    re_openid: 'payer',
    total_amount: '100',
  }
  const send = (fields: Fields) =>
    decodeV2(
      'mmpaymkttransfers.sendRedPack',
      Buffer.from(xml({ ...sent, ...ok, ...fields })),
      sent,
      config.apiV2Key,
      'MD5',
    )
  for (const fields of [{}, { send_listid: '' }, { send_listid: ' ' }])
    await assert.rejects(send(fields), ResponseValidationError)
  const id: string = (await send({ send_listid: 'WX100' })).send_listid
  assert.equal(id, 'WX100')
})
