import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Merchant } from '../../src/auth/merchant.js'
import { partnerTypes } from '../../src/core/operation.js'
import {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  V3Credentials,
} from '../../src/v3/index.js'
import { config, contracts, reply, routes } from '../helpers.js'
import { caller } from '../v3-entries.js'

const credentials = new V3Credentials(config)

test('本地支付调起只允许普通服务商和平台，APP 子商户号不能是签名商户号', async (t) => {
  const sign = t.mock.method(Merchant.prototype, 'sign')
  for (const partnerType of partnerTypes) {
    const client = new PartnerClient({ credentials, partnerType })
    const { chooseWXPay, payment } = client.frontend
    const prepay_id = 'PREPAY'
    const app = { channel: 'app', platform: 'ios', prepay_id, sub_appid: 'wxSub' } as const
    if (partnerType === 'service_provider' || partnerType === 'platform') {
      await assert.rejects(payment({ ...app, sub_mchid: config.mchId }), RequestValidationError)
      assert.equal(sign.mock.callCount(), 0)
      assert.equal((await payment({ ...app, sub_mchid: '1900000109' })).partnerId, '1900000109')
      assert.equal((await chooseWXPay({ prepay_id })).signType, 'RSA')
      assert.equal(sign.mock.callCount(), 2)
      sign.mock.resetCalls()
    } else {
      await assert.rejects(payment({ channel: 'jsapi', prepay_id }), PermissionError)
      await assert.rejects(payment({ ...app, sub_mchid: '1900000109' }), PermissionError)
      await assert.rejects(payment({ channel: 'miniapp', prepay_id }), PermissionError)
      await assert.rejects(chooseWXPay({ prepay_id }), PermissionError)
      assert.equal(sign.mock.callCount(), 0)
    }
  }
})

for (const entry of ['资源树', '业务类'] as const) {
  test(entry + '验签后拒绝扩展身份和原请求单号不符，其他扩展字段保留', async () => {
    for (const [id, variant, field] of [
      ['v3.transactions.getByOutTradeNo', 'default', 'mch_id'],
      ['v3.partner.transaction.jsapi', 'miniapp', 'sub_appid'],
      ['v3.partner.ecommerce.transaction.jsapi', 'miniapp', 'sub_appid'],
      ['v3.partner.marketing.deliveryPlans.create', 'default', 'out_request_no'],
      ['v3.partner.marketing.productCoupons.users.use', 'default', 'out_request_no'],
      ['v3.transferBatches.getByOutBatchNo', 'default', 'out_batch_no'],
    ] as const) {
      const row = routes.find((item) => item.id === id && item.variant === variant)!
      const { role } = contracts.find((item) => item.id === id)!
      const expected = field === 'mch_id' ? config.mchId : row.params[field]
      assert(expected, id)
      const good = { ...row.success, [field]: expected, extra: 'preserved' }
      let result = { ...good, [field]: '99999999' }
      const invoke = caller(entry, role, {
        ...(row.partnerType ? { partnerType: row.partnerType } : {}),
        transport: {
          async send() {
            return reply(result)
          },
        },
      })
      await assert.rejects(invoke(id, row.params), ResponseValidationError, id)
      result = good
      assert.deepEqual(await invoke(id, row.params), good, id)
    }
  })

  test(entry + '拒绝以签名商户冒充子商户，合单逐笔检查', async (t) => {
    const sign = t.mock.method(Merchant.prototype, 'sign')
    const send = t.mock.fn(async () => new Response(null, { status: 500 }))
    const seen = new Set<string>()
    for (const row of routes) {
      if (seen.has(row.id)) continue
      const { params, id } = row
      const orders = Array.isArray(params.sub_orders) ? params.sub_orders : []
      if (!params.sub_mchid && !orders[0]?.sub_mchid) continue
      const operation = contracts.find((op) => op.id === id)!
      assert.equal(operation.role, 'partner', id)
      const invoke = caller(entry, 'partner', {
        transport: { send },
        partnerType: row.partnerType ?? operation.partnerTypes![0]!,
      })
      seen.add(id)
      if (params.sub_mchid) {
        await assert.rejects(
          invoke(id, { ...params, sub_mchid: config.mchId }),
          RequestValidationError,
          id,
        )
      }
      for (const index of orders.keys()) {
        const sub_orders = orders.map((order, i) =>
          i === index ? { ...order, sub_mchid: config.mchId } : order,
        )
        await assert.rejects(invoke(id, { ...params, sub_orders }), RequestValidationError, id)
      }
    }
    assert.equal(seen.size, 134)
    assert.equal(sign.mock.callCount(), 0)
    assert.equal(send.mock.callCount(), 0)
  })

  test(entry + '商品券核销以本服务商的商户单号关联支付或支付分时必须提供子商户', async (t) => {
    const id = 'v3.partner.marketing.productCoupons.users.use'
    const send = t.mock.fn(async () => new Response(null, { status: 500 }))
    const invoke = caller(entry, 'partner', { transport: { send } })
    for (const [variant, field, order] of [
      ['default', 'associated_order_info', { out_trade_no: 'ORDER123' }],
      ['bundle', 'associated_pay_score_order_info', { out_order_no: 'SCORE123' }],
    ] as const) {
      const params = routes.find((row) => row.id === id && row.variant === variant)!.params
      await assert.rejects(invoke(id, { ...params, [field]: { ...order, mchid: config.mchId } }), {
        field: field + '.sub_mchid',
      })
    }
    assert.equal(send.mock.callCount(), 0)
  })
}
