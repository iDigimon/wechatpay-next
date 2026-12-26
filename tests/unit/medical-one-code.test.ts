import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PayV2Client, RequestValidationError } from '../../src/v2/index.js'
import { base, paid, clientFor, config, auth_code, xml } from '../v2-helpers.js'
import { payMedicalCash, queryMedicalCash } from '../../examples/medical-one-code.js'

const order = {
  out_trade_no: paid.out_trade_no,
  insuranceSettled: true,
  spbill_create_ip: '127.0.0.1',
  cash: 100,
}
const credential = {
  out_trade_no: order.out_trade_no,
  amount: 100,
  channel: 'wechat_direct',
  auth_code,
} as const
const success = { ...base, ...paid, trade_type: 'MICROPAY' }

test('医保一码付仅在本笔换码、渠道和实际金额匹配且医保已结算时发起直连自费扣款', async () => {
  const pay = clientFor(xml(success, 'MD5'))
  assert.equal((await payMedicalCash(pay, order, credential)).transaction_id, paid.transaction_id)
  for (const patch of [
    { insuranceSettled: false },
    { out_trade_no: 'another' },
    { cash: 0 },
    { cash: 1.25 },
    { cash: 99 },
  ]) {
    assert.throws(() => payMedicalCash(pay, { ...order, ...patch }, credential), /一码付/)
  }
  assert.throws(
    () => payMedicalCash(pay, order, { ...credential, channel: 'bank' } as never),
    /一码付/,
  )
  await assert.rejects(
    payMedicalCash(pay, order, { ...credential, auth_code: 'ectoken' }),
    RequestValidationError,
  )
})
test('医保一码付收到 USERPAYING 后按原单查询，拒绝错金额及非付款码结果', async () => {
  const calls: string[] = []
  const pay = new PayV2Client({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.target)
        const result =
          calls.length === 1
            ? { ...base, result_code: 'FAIL', err_code: 'USERPAYING' }
            : { ...success, trade_state: 'SUCCESS' }
        return new Response(xml(result, 'MD5'))
      },
    },
  })
  await assert.rejects(payMedicalCash(pay, order, credential), { code: 'USERPAYING', signed: true })
  assert.equal(await queryMedicalCash(pay, order.out_trade_no, 100), true)
  assert.deepEqual(calls, ['/pay/micropay', '/pay/orderquery'])
  const lookup = (trade_state: string, trade_type = 'MICROPAY', expected = 100) =>
    queryMedicalCash(
      clientFor(xml({ ...success, trade_state, trade_type }, 'MD5')),
      order.out_trade_no,
      expected,
    )
  assert.equal(await lookup('USERPAYING'), false)
  await assert.rejects(lookup('SUCCESS', 'JSAPI'), /复核/)
  await assert.rejects(lookup('SUCCESS', 'MICROPAY', 99), /复核/)
})
