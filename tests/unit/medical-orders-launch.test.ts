import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import { test } from 'node:test'
import { Merchant } from '../../src/auth/merchant.js'
import { OrderAPI, PartnerOrderAPI } from '../../src/generated/v3-api-medical.js'
import { Client, PartnerClient, RequestValidationError, V3Credentials } from '../../src/v3/index.js'
import { config, reply, routes, v } from '../helpers.js'

const credentials = new V3Credentials(config)
const cases = routes.filter((row) => row.id.endsWith('.medical.orders.create'))

for (const row of cases) {
  test(row.id + ' ' + row.variant + ' 同一会话按下单身份生成两种医保调起参数', async () => {
    const { params, partnerType } = row
    const success = { ...row.success }
    delete success.prepay_id
    let requests = 0
    const transport = {
      async send() {
        requests++
        return reply(success)
      },
    }
    const client = partnerType
      ? new PartnerClient({ credentials, transport, partnerType })
      : new Client({ credentials, transport })
    const orders =
      client instanceof PartnerClient ? new PartnerOrderAPI(client) : new OrderAPI(client)
    const call = orders.create(params as never)
    const { data } = await call.withResponse()
    assert.equal(await call, data)
    const { medicalPayment } = client.frontend
    const appid = params.sub_openid ? params.sub_appid : config.appId
    for (const channel of ['jsapi', 'miniapp'] as const) {
      const launch = await medicalPayment(data as never, { channel })
      const base = { mixTradeNo: data.mix_trade_no, ...(channel === 'jsapi' ? { appid } : {}) }
      if (params.mix_pay_type === 'INSURANCE_ONLY') {
        assert.deepEqual(launch, base)
        continue
      }
      assert('paySign' in launch)
      const { timeStamp, nonceStr, package: pkg, paySign, signType, ...rest } = launch
      assert.deepEqual(rest, base)
      assert.equal(pkg, 'prepay_id=' + String(params.prepay_id))
      assert.equal(signType, 'RSA')
      const message = [appid, timeStamp, nonceStr, pkg, ''].join('\n')
      assert(
        verify('sha256', Buffer.from(message), v.merchantPublicKey, Buffer.from(paySign, 'base64')),
      )
    }
    assert.equal(requests, 1)
  })
}

test('医保调起排除副本、其他会话、已修改订单、查单结果和非待支付状态，签名前检查参数', async (t) => {
  const row = cases[0]!
  const success = { ...row.success }
  const transport = {
    async send() {
      return reply(success)
    },
  }
  const client = new Client({ credentials, transport })
  const other = new Client({ credentials, transport })
  const orders = new OrderAPI(client)
  const order = await orders.create(row.params as never)
  const queried = await orders.query({ mix_trade_no: order.mix_trade_no })
  success.mix_pay_status = 'MIX_PAY_FAIL'
  const failed = await orders.create(row.params as never)
  success.mix_pay_status = 'MIX_PAY_CREATED'
  success.self_pay_status = 'SELF_PAY_FAIL'
  const partial = await orders.create(row.params as never)
  const sign = t.mock.method(Merchant.prototype, 'sign')
  const options = { channel: 'miniapp' } as const
  const { medicalPayment } = client.frontend
  await assert.rejects(other.frontend.medicalPayment(order, options), RequestValidationError)
  for (const bad of [null, { ...order }, structuredClone(order), queried, failed, partial])
    await assert.rejects(medicalPayment(bad!, options), RequestValidationError)
  for (const bad of [null, {}, { channel: 'app' }, { ...options, prepay_id: 'OTHER' }])
    await assert.rejects(medicalPayment(order, bad as never), RequestValidationError)
  order.cash_add_detail!.push(order.cash_add_detail![0]!)
  await assert.rejects(medicalPayment(order, options), RequestValidationError)
  order.cash_add_detail!.pop()
  order.mix_trade_no = 'MIX_CHANGED'
  await assert.rejects(medicalPayment(order, options), RequestValidationError)
  let reads = 0
  Object.defineProperty(order, 'mix_trade_no', {
    get() {
      reads++
      return success.mix_trade_no
    },
  })
  await assert.rejects(medicalPayment(order, options), RequestValidationError)
  assert.equal(reads, 0)
  assert.equal(sign.mock.callCount(), 0)
})
