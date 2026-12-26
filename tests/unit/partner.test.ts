import { test } from 'node:test'
import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import WeChatPay, {
  ConfigurationError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  type PartnerJsapiPrepayParams,
  type PartnerRefundCreateParams,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { Executor } from '../../src/core/execute.js'
import { PartnerResources } from '../../src/generated/api.js'
import { config, query, reply, routes, run, v, verifyRequest } from '../helpers.js'

const sub = { sub_mchid: '1900000109' }
const partnerRoutes = routes.filter((r) => /^v3\.partner\.(transactions?|refunds)\./.test(r.id))
const lookup = partnerRoutes.find((r) => r.id.endsWith('.getByOutTradeNo'))!
const refund = partnerRoutes.find((r) => r.id.endsWith('.refunds.create'))!
const jsapi = partnerRoutes.find((r) => r.id.endsWith('.jsapi'))!

test('签名前拒绝跨身份请求、缺少子商户、覆盖配置和无效的付款人组合', async (t) => {
  const merchant = new Merchant(config, 'partner')
  const sign = t.mock.method(merchant, 'sign')
  const send = t.mock.fn(async () => reply({}))
  const executor = new Executor({ ...config, transport: { send } }, merchant)
  const partner = new PartnerResources(executor)
  const direct = new WeChatPay({ ...config, transport: { send } })
  await assert.rejects(executor.request('pay.transactions', query), PermissionError)
  for (const row of partnerRoutes) {
    const { sub_mchid: _id, ...params } = row.params
    await assert.rejects(run(partner, row.id, params), { field: 'sub_mchid' })
    await assert.rejects(
      run(direct, row.id.replace('v3.partner.', 'v3.'), row.params),
      RequestValidationError,
    )
    for (const patch of [
      { sp_mchid: '1' },
      { mchid: '2' },
      { sp_appid: 'wxOther' },
      { sub_mchid: '123&x=4' },
    ]) {
      await assert.rejects(
        run(partner, row.id, { ...row.params, ...patch }),
        RequestValidationError,
      )
    }
  }
  for (const patch of [
    { payer: {} },
    { payer: { openid: 'wrong' } },
    { payer: { sp_openid: 'sp', sub_openid: 'sub' }, sub_appid: 'wx1' },
    { payer: { sp_openid: ' ' } },
    { sub_appid: 'wx\ninvalid' },
  ]) {
    await assert.rejects(
      partner.pay.partner.transactions.jsapi({ ...jsapi.params, ...patch } as never),
      RequestValidationError,
    )
  }
  await assert.rejects(
    partner.pay.partner.transactions.jsapi({
      ...jsapi.params,
      payer: { sub_openid: 'sub' },
    } as never),
    {
      field: 'sub_appid',
      code: 'invalid_combination',
    },
  )
  for (const amount of [
    { total: 20, refund: 21, currency: 'CNY' },
    { total: 20, refund: 10, currency: 'CNY', from: [{ account: 'AVAILABLE', amount: 9 }] },
  ]) {
    await assert.rejects(
      partner.refund.domestic.refunds.create({ ...refund.params, amount } as never),
      RequestValidationError,
    )
  }
  assert.equal(sign.mock.callCount(), 0)
  assert.equal(send.mock.callCount(), 0)
})

// 故意复用合成单号以检查隔离性。真实订单号必须在同一服务商号下跨子商户唯一。
test('并发查询遇到同号冲突时，重试仍使用最初的子商户身份', async () => {
  const requests: TransportRequest[] = []
  const client = new PartnerClient({
    ...config,
    maxRetries: 1,
    transport: {
      async send(request) {
        requests.push(request)
        if (requests.length === 1) return new Response(null, { status: 503 })
        const sub_mchid = new URL(request.target, 'https://example.test').searchParams.get(
          'sub_mchid',
        )
        return reply({ ...lookup.success, sub_mchid })
      },
    },
  })
  const params = { ...query, ...sub }
  const a = client.pay.partner.transactions(params)
  params.sub_mchid = '1900000110'
  const b = client.pay.partner.transactions(params)
  const orders = await Promise.all([a, b])
  assert.deepEqual(
    orders.map((x) => x.sub_mchid),
    [sub.sub_mchid, params.sub_mchid],
  )
  assert.deepEqual(
    requests.map((r) => r.target),
    [lookup.target, lookup.target.replace(sub.sub_mchid, params.sub_mchid), lookup.target],
  )
  for (const request of requests) verifyRequest(request)
  assert.notEqual(requests[0]!.headers.Authorization, requests[2]!.headers.Authorization)
})

test('签名正确的服务商响应仍核对商户、应用、订单和金额', async () => {
  const response = (data: unknown) =>
    new PartnerClient({
      ...config,
      transport: {
        async send() {
          return reply(data)
        },
      },
    })
  for (const patch of [
    { sp_mchid: '1' },
    { sub_mchid: '2' },
    { sp_appid: 'wxWrong' },
    { mchid: config.mchId },
    { sub_mchid: undefined },
    { out_trade_no: 'OTHER' },
    { amount: { total: 1, payer_total: 2 } },
    { payer: { sub_openid: 'x' } },
  ]) {
    const client = response({ ...lookup.success, ...patch })
    await assert.rejects(
      client.pay.partner.transactions({ ...sub, ...query }),
      ResponseValidationError,
    )
  }
  for (const patch of [
    { sub_mchid: '1' },
    { sp_mchid: '2' },
    { out_refund_no: 'R2' },
    { amount: { ...(refund.success!.amount as object), refund: 60 } },
  ]) {
    const client = response({ ...refund.success, ...patch })
    await assert.rejects(
      client.refund.domestic.refunds.create(refund.params as PartnerRefundCreateParams),
      ResponseValidationError,
    )
  }
})

test('调起使用实际应用的 AppID，服务商与子商户的选择互不影响', async () => {
  const client = new PartnerClient(config)
  const params = { channel: 'jsapi', prepay_id: 'wx_test' } as const
  const launches = await Promise.all([
    client.frontend.payment({ ...params, sub_appid: 'wxSub' }),
    client.frontend.payment(params),
  ])
  assert.deepEqual(
    launches.map((x) => x.appId),
    ['wxSub', config.appId],
  )
  for (const item of launches) {
    const text = [item.appId, item.timeStamp, item.nonceStr, item.package, ''].join('\n')
    assert(
      verify('sha256', Buffer.from(text), v.merchantPublicKey, Buffer.from(item.paySign, 'base64')),
    )
  }
  for (const sub_appid of ['', 'x'.repeat(33), 'a\nb']) {
    await assert.rejects(client.frontend.payment({ ...params, sub_appid }), RequestValidationError)
  }
  await assert.rejects(
    new WeChatPay(config).frontend.payment({ ...params, sub_appid: 'wxSub' } as never),
    RequestValidationError,
  )
  const { appId: _id, ...withoutApp } = config
  const noApp = new PartnerClient({
    ...withoutApp,
    transport: {
      async send() {
        return reply(lookup.success)
      },
    },
  })
  await assert.rejects(
    noApp.pay.partner.transactions.jsapi(jsapi.params as PartnerJsapiPrepayParams),
    ConfigurationError,
  )
  await assert.rejects(noApp.frontend.payment(params), ConfigurationError)
  assert.equal(
    (await noApp.pay.partner.transactions({ ...sub, ...query })).sub_mchid,
    sub.sub_mchid,
  )
})
