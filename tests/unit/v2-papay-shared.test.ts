import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  findV2Refund,
  PayV2Client,
  validateV2Bill,
  type V2TransportRequest,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { base, config, digest, identity, xml } from '../v2-helpers.js'

const order = { out_trade_no: 'PAPAY01' }
const payment = { ...order, transaction_id: '4200001', total_fee: '125', cash_fee: '125' }

// 五条复用接口沿用普通 V2 的 XML 签名和证书选择，不向请求中附加协议号或交易类型。
function replay(...responses: (Fields | string)[]) {
  const sent: (V2TransportRequest & { certified: boolean })[] = []
  const transport = (certified: boolean) => ({
    async send(request: V2TransportRequest) {
      sent.push({ ...request, certified })
      const data = responses.shift()
      return new Response(typeof data === 'string' ? data : xml({ ...base, ...data }, 'MD5'))
    },
  })
  const pay = new PayV2Client({
    ...config,
    transport: transport(false),
    certificateTransport: transport(true),
  })
  function check(...expected: [string, Fields][]) {
    assert.equal(sent.length, expected.length)
    assert.equal(responses.length, 0)
    for (const [index, [path, params]] of expected.entries()) {
      const request = sent[index]!
      assert.equal(request.origin, 'https://api.mch.weixin.qq.com')
      assert.equal(request.method, 'POST')
      assert.equal(request.target, path)
      assert.equal(request.certified, path === '/secapi/pay/refund')
      const { fields } = parseXml(request.body)
      const { nonce_str, sign, ...input } = fields
      assert.ok(nonce_str)
      assert.equal(sign, digest(fields))
      assert.deepEqual(input, { ...identity, sign_type: 'MD5', ...params })
    }
  }
  return { pay, check }
}

test('PAP 查单区分 ACCEPT 等待扣款和 SUCCESS 扣款成功，超时未支付订单复用关单', async () => {
  const waiting = { ...order, trade_type: 'PAP', trade_state: 'ACCEPT' }
  const cancel = { out_trade_no: 'PAPAY02' }
  const { pay, check } = replay(
    waiting,
    { ...payment, openid: 'payer', trade_type: 'PAP', trade_state: 'SUCCESS' },
    { ...cancel, trade_type: 'PAP', trade_state: 'NOTPAY' },
    {},
  )
  const accepted = await pay.pay.orderQuery(order)
  assert.equal(accepted.trade_type, 'PAP')
  assert.equal(accepted.trade_state, 'ACCEPT')
  const paid = await pay.pay.orderQuery(order)
  assert.equal(paid.trade_type, 'PAP')
  assert.equal(paid.trade_state, 'SUCCESS')
  assert.equal(paid.transaction_id, payment.transaction_id)
  assert.equal(paid.total_fee, payment.total_fee)
  // 另一笔订单已超过关单所需的 5 分钟间隔。
  assert.equal((await pay.pay.orderQuery(cancel)).trade_state, 'NOTPAY')
  assert.equal((await pay.pay.closeOrder(cancel)).result_code, 'SUCCESS')
  check(
    ['/pay/orderquery', order],
    ['/pay/orderquery', order],
    ['/pay/orderquery', cancel],
    ['/pay/closeorder', cancel],
  )
})

test('PAP 部分退款用证书提交，按商户退款单号从普通查询结果核对明细', async () => {
  const selector = { out_refund_no: 'PAPREF01' }
  const { pay, check } = replay(
    { ...payment, ...selector, refund_id: '5001', refund_fee: '50' },
    {
      ...payment,
      refund_count: '1',
      out_refund_no_0: selector.out_refund_no,
      refund_id_0: '5001',
      refund_status_0: 'SUCCESS',
      refund_fee_0: '50',
    },
  )
  const refund = await pay.secapi.pay.refund({
    ...order,
    ...selector,
    total_fee: 125,
    refund_fee: 50,
  })
  assert.equal(refund.transaction_id, payment.transaction_id)
  const result = await pay.pay.refundQuery(selector)
  assert.equal(result.out_trade_no, order.out_trade_no)
  const row = findV2Refund(result, selector)
  assert.ok(row)
  assert.equal(row.refund_id, refund.refund_id)
  assert.equal(row.refund_status, 'SUCCESS')
  assert.equal(row.refund_fee, '50')
  check(
    ['/secapi/pay/refund', { ...order, ...selector, total_fee: '125', refund_fee: '50' }],
    ['/pay/refundquery', selector],
  )
})

test('交易账单保留 PAP 交易类型，按普通成功账单核对金额', async () => {
  const bill = [
    '交易时间,商户号,微信订单号,商户订单号,交易类型,交易状态,应结订单金额,手续费,订单金额',
    '`2026-12-01 01:00:00,`1900000001,`4200001,`PAPAY01,`PAP,`SUCCESS,`1.25,`0.01,`1.25',
    '总交易单数,应结订单总金额,退款总金额,充值券退款总金额,手续费总金额,订单总金额,申请退款总金额',
    '`1,`1.25,`0,`0,`0.01,`1.25,`0',
  ].join('\r\n')
  const { pay, check } = replay(bill)
  const day = { bill_date: '20261201', bill_type: 'SUCCESS' } as const
  const result = await pay.pay.downloadBill(day)
  assert.deepEqual(result, Buffer.from(bill))
  await validateV2Bill('trade', result)
  check(['/pay/downloadbill', day])
})
