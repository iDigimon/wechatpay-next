import { test } from 'node:test'
import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  ResponseValidationError,
  RequestValidationError,
  type EcommerceCombineJsapiPrepayParams,
  type EcommerceJsapiPrepayParams,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import {
  config,
  routes,
  contracts,
  run,
  successfulResponse,
  expectedResponse,
  reply,
  v,
  verifyRequest,
} from '../helpers.js'
import {
  startEcommerceJsapi,
  startEcommerceBasket,
  checkEcommerceBasket,
  checkEcommercePayment,
} from '../../examples/ecommerce-payments.js'

const prefix = 'v3.partner.ecommerce.'
const sample = (method: string, variant = 'default') =>
  routes.find((r) => r.id === prefix + method && r.variant === variant)!
const opts = { ...config, partnerType: 'platform' as const }
const selected = contracts.filter((c) =>
  /^v3\.partner\.ecommerce\.(transactions|combineTransactions|profitSharing|refunds|subsidies)\./.test(
    c.id,
  ),
)

test('C2 的 17 条新增路由和 13 条复用路径按六种资格核对，身份不符时不发出请求', async () => {
  assert.equal(selected.length, 30)
  for (const partnerType of partnerTypes) {
    for (const contract of selected) {
      const row = sample(contract.id.slice(prefix.length))
      const providerOnly = contract.id.includes('.subsidies.')
      const shared =
        contract.id.includes('.combineTransactions.') ||
        (contract.id.includes('.transactions.') && !contract.id.endsWith('.prepay'))
      const allowed =
        partnerType === 'service_provider'
          ? providerOnly || shared
          : partnerType === 'platform' && !providerOnly
      let calls = 0
      const client = new PartnerClient({
        ...config,
        partnerType,
        transport: {
          async send(req) {
            calls++
            verifyRequest(req)
            return successfulResponse(row, contract.status)
          },
        },
      })
      const result = run(client, contract.id, row.params)
      if (allowed) assert.deepEqual(await result, expectedResponse(row))
      else await assert.rejects(result, PermissionError)
      assert.equal(calls, Number(allowed))
      if (allowed)
        await assert.rejects(
          run(client, contract.id, { ...row.params, sp_mchid: '123' }),
          RequestValidationError,
        )
      assert.equal(calls, Number(allowed))
    }
  }
})

test('平台预支付按每笔检查分账开关、补差上限和订单号，原有直连和特约商户入口保持严格', async () => {
  let calls = 0
  const transport = {
    async send() {
      calls++
      return reply({ prepay_id: 'wx123' })
    },
  }
  const platform = new PartnerClient({ ...opts, transport })
  const merchant = new WeChatPay({ ...config, transport })
  const regular = sample('transactions.jsapi.prepay').params as EcommerceJsapiPrepayParams
  const basket = sample('combineTransactions.jsapi.prepay')
    .params as EcommerceCombineJsapiPrepayParams
  const first = basket.sub_orders[0]!
  const { sub_mchid, payer, ...base } = regular
  assert(sub_mchid && payer)
  await assert.rejects(merchant.transactions.native.prepay(base), RequestValidationError)
  const provider = new PartnerClient({ ...config, transport })
  await assert.rejects(platform.transactions.jsapi.prepay(regular), PermissionError)
  await assert.rejects(provider.transactions.jsapi.prepay(regular), RequestValidationError)
  await assert.rejects(
    platform.combineTransactions.jsapi.prepay({ ...basket, time_start: undefined } as never),
    PermissionError,
  )
  await assert.rejects(
    provider.combineTransactions.jsapi.prepay({ ...basket, time_start: undefined } as never),
    RequestValidationError,
  )
  const { transactions, combineTransactions } = platform.ecommerce
  for (const settle_info of [
    { subsidy_amount: 1 },
    { profit_sharing: false, subsidy_amount: 1 },
    ...[0, -1, 1.1, '5', 500001, Number.MAX_SAFE_INTEGER + 1].map((subsidy_amount) => ({
      profit_sharing: true,
      subsidy_amount,
    })),
  ]) {
    await assert.rejects(
      transactions.jsapi.prepay({ ...regular, settle_info } as never),
      RequestValidationError,
    )
    await assert.rejects(
      combineTransactions.jsapi.prepay({
        ...basket,
        sub_orders: [basket.sub_orders[1], { ...first, settle_info }],
      } as never),
      RequestValidationError,
    )
  }
  for (const invalid of [
    { out_trade_no: 'B|001' },
    { payer: { sub_openid: 'wrong' } },
    { sp_appid: 'other' },
    { time_start: basket.time_start },
  ])
    await assert.rejects(
      transactions.jsapi.prepay({ ...regular, ...invalid } as never),
      RequestValidationError,
    )
  for (const invalid of [
    { combine_out_trade_no: '1' },
    { time_start: basket.time_expire },
    { time_start: '2026-13-01T10:00:00Z' },
    { sub_orders: [first, first] },
    { sub_orders: [{ ...first, out_trade_no: '1' }] },
    { sub_orders: [{ ...first, mchid: '123' }] },
    { sub_orders: Array.from({ length: 51 }, (_, i) => ({ ...first, out_trade_no: 'T' + i })) },
  ])
    await assert.rejects(
      combineTransactions.jsapi.prepay({ ...basket, ...invalid } as never),
      RequestValidationError,
    )
  const native = sample('combineTransactions.native.prepay')
  await assert.rejects(
    run(platform, native.id, { ...native.params, time_start: basket.time_start }),
    RequestValidationError,
  )
  const app = sample('combineTransactions.app.prepay')
  await assert.rejects(
    run(platform, app.id, { ...app.params, combine_out_trade_no: 'ORD|01' }),
    RequestValidationError,
  )
  assert.equal(calls, 0)
  await transactions.jsapi.prepay({
    ...regular,
    out_trade_no: '01',
    settle_info: { profit_sharing: true, subsidy_amount: 500000 },
  })
  await transactions.jsapi.prepay({ ...regular, settle_info: { profit_sharing: false } })
  await combineTransactions.jsapi.prepay({
    ...basket,
    combine_out_trade_no: '01',
    sub_orders: [{ ...first, out_trade_no: '02' }],
  })
  assert.equal(calls, 3)
})

test('合单按支付者选择应用，子 OpenID 需要唯一应用，多个商品单可属于同一应用', async () => {
  const basket = sample('combineTransactions.jsapi.prepay', 'miniapp')
    .params as EcommerceCombineJsapiPrepayParams
  const [first, second] = basket.sub_orders
  const client = new PartnerClient({
    ...opts,
    transport: {
      async send() {
        return reply({ prepay_id: 'wx123' })
      },
    },
  })
  const submit = client.ecommerce.combineTransactions.jsapi.prepay
  const multi = [first!, { ...second!, sub_appid: 'wx9999999999999999' }]
  await assert.rejects(submit({ ...basket, sub_orders: multi }), RequestValidationError)
  await assert.rejects(submit({ ...basket, sub_orders: [second!] }), RequestValidationError)
  await submit({ ...basket, sub_orders: [first!, { ...second!, sub_appid: first!.sub_appid! }] })
  await submit({ ...basket, sub_orders: multi, combine_payer_info: { openid: 'platform-user' } })
})

for (const kind of ['transactions', 'combineTransactions']) {
  test('电商 ' + kind + ' 五种调起路径使用下单结果，校验签名和调起应用', async () => {
    for (const channel of ['jsapi', 'miniapp', 'app', 'native', 'h5'] as const) {
      const row = sample(
        kind + '.' + (channel === 'miniapp' ? 'jsapi' : channel) + '.prepay',
        channel === 'miniapp' ? 'miniapp' : 'default',
      )
      const client = new PartnerClient({
        ...opts,
        transport: {
          async send(req) {
            verifyRequest(req)
            if (channel === 'app') {
              const body = JSON.parse(req.body!.toString())
              const source = kind === 'transactions' ? body : body.sub_orders[0]
              assert.equal(source.sub_appid, 'wx0000000000000109')
              assert.equal(source.sub_mchid, '1900000109')
            }
            return reply(row.success)
          },
        },
      })
      if (channel === 'native' || channel === 'h5') {
        const result = (await run(client, row.id, row.params)) as Record<string, unknown>
        assert.match(
          String(channel === 'native' ? result.code_url : result.h5_url),
          channel === 'native' ? /^weixin:\/\// : /^https:\/\//,
        )
        continue
      }
      const prepay_id = row.success!.prepay_id as string
      const id = 'wx0000000000000109'
      const launchPayment = async () => {
        if (channel === 'jsapi' && kind === 'transactions')
          return startEcommerceJsapi(client, row.params as EcommerceJsapiPrepayParams)
        if (channel === 'miniapp' && kind === 'combineTransactions')
          return startEcommerceBasket(client, row.params as EcommerceCombineJsapiPrepayParams)
        const input =
          channel === 'app' && kind === 'transactions'
            ? { ...row.params, sub_appid: id }
            : row.params
        const prepared = (await run(client, row.id, input)) as { prepay_id: string }
        assert.equal(prepared.prepay_id, prepay_id)
        if (channel === 'app')
          return client.frontend.payment({
            channel,
            platform: 'android',
            prepay_id,
            sub_appid: id,
            sub_mchid: '1900000109',
          })
        return client.frontend.payment({
          channel,
          prepay_id,
          ...(channel === 'miniapp' ? { sub_appid: id } : {}),
        })
      }
      const launch = await launchPayment()
      const appId = channel === 'jsapi' ? config.appId : id
      if ('appId' in launch) assert.equal(launch.appId, appId)
      if ('partnerId' in launch) assert.equal(launch.partnerId, '1900000109')
      const packageValue = channel === 'app' ? prepay_id : 'prepay_id=' + prepay_id
      assert(
        verify(
          'sha256',
          Buffer.from([appId, launch.timeStamp, launch.nonceStr, packageValue, ''].join('\n')),
          v.merchantPublicKey,
          Buffer.from('sign' in launch ? launch.sign : launch.paySign, 'base64'),
        ),
      )
    }
  })
}

test('平台查单补查原交易，合单逐项比对二级商户、币种和金额，允许乱序', async () => {
  const order = sample('transactions.jsapi.prepay').params as EcommerceJsapiPrepayParams
  const basket = sample('combineTransactions.jsapi.prepay')
    .params as EcommerceCombineJsapiPrepayParams
  let data = sample('transactions.getByOutTradeNo').success!
  const client = new PartnerClient({
    ...opts,
    transport: {
      async send() {
        return reply(data)
      },
    },
  })
  assert.equal(await checkEcommercePayment(client, order), undefined)
  data = sample('transactions.getByTransactionId').success!
  assert.equal(await checkEcommercePayment(client, order), data.transaction_id)
  await assert.rejects(checkEcommercePayment(client, { ...order, amount: { total: 1 } }), /金额/)
  data = { ...data, sub_mchid: '123' }
  await assert.rejects(checkEcommercePayment(client, order), ResponseValidationError)
  data = sample('combineTransactions.get').success!
  assert.equal(await checkEcommerceBasket(client, basket), undefined)
  const paid = basket.sub_orders
    .map((row, i) => ({
      mchid: config.mchId,
      sub_mchid: row.sub_mchid,
      out_trade_no: row.out_trade_no,
      trade_state: 'SUCCESS',
      transaction_id: 'TX' + i,
      amount: { ...row.amount, payer_amount: 1, payer_currency: 'CNY' },
    }))
    .reverse()
  const complete = { ...data, sub_orders: paid }
  data = complete
  assert.equal((await checkEcommerceBasket(client, basket))?.length, 2)
  await assert.rejects(checkEcommerceBasket(client, { ...basket, sub_orders: [] }), /原商品单/)
  for (const [change, error] of [
    [{ sub_mchid: '123' }, /二级商户/],
    [{ amount: { ...paid[0]!.amount, total_amount: 8 } }, /金额/],
    [{ amount: { ...paid[0]!.amount, payer_currency: undefined } }, ResponseValidationError],
    [{ mchid: '123' }, ResponseValidationError],
  ] as const) {
    data = { ...complete, sub_orders: [{ ...paid[0], ...change }, paid[1]] }
    await assert.rejects(checkEcommerceBasket(client, basket), error)
  }
  data = { ...complete, sub_orders: [paid[1]] }
  await assert.rejects(checkEcommerceBasket(client, basket), /明细不完整/)
})
