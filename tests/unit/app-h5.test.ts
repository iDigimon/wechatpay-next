import { test } from 'node:test'
import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import WeChatPay, {
  ConfigurationError,
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type AppPrepayParams,
  type PartnerAppPrepayParams,
  type H5PrepayParams,
} from '../../src/index.js'
import { app, partnerApp, h5, checkAfterRedirect } from '../../examples/channels.js'
import { config, routes, run, reply, v } from '../helpers.js'

const prepay_id = 'wx_test_prepay'
const sub = { sub_appid: 'wx0000000000000109', sub_mchid: '1900000109' }
const orders = routes.filter((row) => /\.transaction\.(app|h5)$/.test(row.id))

test('APP 平台按原始预支付标识签名，服务商两种应用与商户号配对', async () => {
  const options = {
    ...config,
    transport: {
      async send() {
        return reply({ prepay_id })
      },
    },
  }
  const direct = new WeChatPay(options)
  const partner = new PartnerClient(options)
  const order = orders.find((row) => row.id === 'v3.transaction.app')!.params as AppPrepayParams
  const partnerOrder = { ...order, sub_mchid: sub.sub_mchid } satisfies PartnerAppPrepayParams
  for (const platform of ['ios', 'android', 'harmony'] as const) {
    for (const [result, appId, partnerId] of [
      [await app(direct, order, platform), v.appId, v.mchId],
      [await partnerApp(partner, partnerOrder, platform), v.appId, v.mchId],
      [
        await partnerApp(partner, { ...partnerOrder, ...sub }, platform),
        sub.sub_appid,
        sub.sub_mchid,
      ],
    ] as const) {
      assert.equal(result.appId, appId)
      assert.equal(result.partnerId, partnerId)
      assert.equal(result.prepayId, prepay_id)
      assert.equal('package' in result, platform === 'ios')
      assert.equal('packageValue' in result, platform !== 'ios')
      assert.equal('package' in result ? result.package : result.packageValue, 'Sign=WXPay')
      assert(
        verify(
          'sha256',
          Buffer.from([appId, result.timeStamp, result.nonceStr, prepay_id, ''].join('\n')),
          v.merchantPublicKey,
          Buffer.from(result.sign, 'base64'),
        ),
      )
    }
  }
})

test('APP 拒绝缺少平台、跨身份调起与不完整的子商户参数', async () => {
  const partner = new PartnerClient(config)
  const launch = { channel: 'app', prepay_id, platform: 'ios' } as const
  for (const patch of [
    { platform: undefined },
    { platform: 'mobile' },
    { sub_mchid: sub.sub_mchid },
    { sub_appid: sub.sub_appid },
    { ...sub, sub_mchid: 'invalid' },
    { ...sub, sub_appid: '' },
    { channel: 'miniapp' },
    { prepay_id: 'p\n' },
  ])
    await assert.rejects(
      partner.frontend.payment({ ...launch, ...patch } as never),
      RequestValidationError,
    )
  await assert.rejects(
    new WeChatPay(config).frontend.payment({ ...launch, ...sub } as never),
    RequestValidationError,
  )
})

for (const row of orders.filter((x) => x.variant === 'default')) {
  const prefix = row.id.slice(0, row.id.indexOf('transaction.'))
  const Client = prefix === 'v3.' ? WeChatPay : PartnerClient
  const identity = row.partnerType ? { ...config, partnerType: row.partnerType } : config
  const isH5 = row.id.endsWith('.h5')
  test(row.id + ' 无效请求在签名前失败，写超时不重放', async () => {
    let count = 0
    const transport = {
      send: () => {
        count++
        return new Promise<Response>(() => {})
      },
    }
    const client = new Client({ ...identity, transport, maxRetries: 2 })
    const { appId: _id, ...without } = identity
    await assert.rejects(
      run(new Client({ ...without, transport }), row.id, row.params),
      ConfigurationError,
    )
    const invalid: Record<string, unknown>[] = [
      { description: '' },
      { payer: { openid: 'x' } },
      { mchid: v.mchId },
      { sp_appid: v.appId },
      { sub_mchid: prefix === 'v3.' ? sub.sub_mchid : undefined },
    ]
    if (isH5) {
      const ip = { payer_client_ip: '203.0.113.6' }
      for (const scene_info of [
        undefined,
        ip,
        { h5_info: { type: 'Wap' } },
        { ...ip, h5_info: {} },
        { ...ip, h5_info: { type: 'wap' } },
        { payer_client_ip: 'invalid', h5_info: { type: 'iOS' } },
      ])
        invalid.push({ scene_info })
    }
    for (const patch of invalid)
      await assert.rejects(run(client, row.id, { ...row.params, ...patch }), RequestValidationError)
    assert.equal(count, 0)
    await assert.rejects(run(client, row.id, row.params, { timeout: 200 }), TimeoutError)
    assert.equal(count, 1)
  })
  test(row.id + ' 下单后以原单号查单，未支付再关单', async () => {
    const { out_trade_no, sub_mchid } = row.params
    const lookup = routes.find((r) => r.id === prefix + 'transactions.getByOutTradeNo')!
    const responses = [
      reply(row.success),
      reply({ ...lookup.success, out_trade_no }),
      reply(null, 204),
    ]
    const requests: string[] = []
    const client = new Client({
      ...identity,
      transport: {
        async send(req) {
          requests.push(req.target)
          return responses.shift()!
        },
      },
    })
    const params = { out_trade_no, ...(sub_mchid ? { sub_mchid } : {}) }
    const transactions =
      client instanceof PartnerClient
        ? row.id.includes('.ecommerce.')
          ? client.pay.partner.transactions.ecommerce
          : client.pay.partner.transactions
        : client.pay.transactions
    if (isH5 && client instanceof WeChatPay) {
      const url = await h5(client, row.params as H5PrepayParams)
      assert.equal(
        url,
        row.success!.h5_url +
          '&redirect_url=' +
          encodeURIComponent('https://merchant.example/orders/result'),
      )
      assert.equal((await checkAfterRedirect(client, String(out_trade_no))).trade_state, 'NOTPAY')
    } else {
      assert.deepEqual(await run(client, row.id, row.params), row.success)
      const order = await transactions(params as never)
      assert.equal(order.trade_state, 'NOTPAY')
    }
    await transactions.close(params as never)
    assert.equal(requests.length, 3)
    assert.equal(requests[0], row.target)
    for (const target of requests.slice(1)) assert(target.includes('/out-trade-no/' + out_trade_no))
  })
}

test('H5 收银台链接保留原始转义，拒绝无效或带凭据的地址', async () => {
  const order = orders.find((row) => row.id === 'v3.transaction.h5')!
  for (const h5_url of [
    '',
    'http://merchant.example',
    'https://a:b@wx.tenpay.com/pay',
    'javascript:alert(1)',
    'https://',
    'https://wx.tenpay.com/ foo',
  ]) {
    const client = new WeChatPay({
      ...config,
      transport: {
        async send() {
          return reply({ h5_url })
        },
      },
    })
    await assert.rejects(
      client.pay.transactions.h5(order.params as H5PrepayParams),
      ResponseValidationError,
    )
  }
})
