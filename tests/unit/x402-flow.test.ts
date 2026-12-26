import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WeChatPay } from '../../src/index.js'
import { X402Client } from '../../src/x402/index.js'
import { checkX402Payment, startX402Payment, type X402Order } from '../../examples/x402.js'
import fixture from '../fixtures/x402.json' with { type: 'json' }
import { config, paid, query, reply, unpaid, verifyRequest } from '../helpers.js'

const tools = ['search', 'mcp__tools__weixinpay_register']
const code_url = 'weixin://wxpay/bizpayurl?pr=abcDEF123'
const reserve = async () => true
const get = 'GET /v3/pay/transactions/out-trade-no/' + query.out_trade_no + '?mchid=' + config.mchId
const native = 'POST /v3/pay/transactions/native'
const preorder = 'POST /aipay/preorder'

function order(seconds = 300): X402Order {
  return {
    native: {
      ...query,
      description: '示例商品',
      amount: { total: 125, currency: 'CNY' },
      notify_url: 'https://merchant.example/notify/payment',
      time_expire: new Date(Date.now() + seconds * 1000).toISOString(),
    },
    skill_info: { skill_id: 'demo-pay', skill_version: '1.0.0' },
    product_id: 'sku-1',
  }
}

function setup({ payment = unpaid, prepay = reply({ code_url }), fail = false } = {}) {
  const sent: string[] = []
  const bodies: Record<string, unknown>[] = []
  const merchant = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        sent.push(req.method + ' ' + req.target)
        if (req.method === 'GET') return reply(payment)
        bodies.push(JSON.parse(req.body!.toString()))
        return prepay
      },
    },
  })
  const developer = new X402Client({
    developerPlatform: 'SKILLHUB',
    developerId: fixture.developerId,
    pubKeyId: fixture.pubKeyId,
    developerPrivateKey: fixture.developerPrivateKey,
    transport: {
      async send(req) {
        sent.push(req.method + ' ' + req.target)
        bodies.push(JSON.parse(req.body.toString()))
        if (fail) throw new Error('断连')
        return Response.json(fixture.success)
      },
    },
  })
  return { merchant, developer, sent, bodies }
}

test('无法确认智能体支付能力、授权失败、原单已过期或重复时不下单', async () => {
  const { merchant, developer, sent } = setup()
  let calls = 0
  const refuse = async () => {
    calls++
    return false
  }
  for (const names of [undefined, [], ['weixinpay', 'wechatpay_pay']])
    await assert.rejects(startX402Payment(merchant, developer, names, order(), refuse), /支付插件/)
  assert.equal(calls, 0)
  await assert.rejects(startX402Payment(merchant, developer, tools, order(), refuse), /已有订单/)
  assert.equal(calls, 1)
  await assert.rejects(startX402Payment(merchant, developer, tools, order(-1), reserve), /有效期/)
  assert.deepEqual(sent, [])
})

test('先锁定订单并用直连身份下单，原样登记 Native 链接，一次交付 402 响应', async () => {
  const { merchant, developer, sent, bodies } = setup()
  const input = order()
  const original = structuredClone(input)
  const response = await startX402Payment(merchant, developer, tools, input, async (snapshot) => {
    assert.deepEqual(sent, [])
    assert.deepEqual(snapshot, original)
    input.product_id = 'other'
    snapshot.native.amount.total++
    return true
  })
  assert.deepEqual(sent, [native, preorder])
  assert.deepEqual(bodies, [
    { ...original.native, mchid: config.mchId, appid: config.appId },
    {
      payment_required: {
        skill_info: original.skill_info,
        pay_type: 'GOODS_PAY',
        pay_mode: 'AUTH_AND_PAY',
        expires_at: String(Math.floor(Date.parse(original.native.time_expire) / 1000) - 1),
        pay_items: [
          { product_id: original.product_id, pay_data: { type: 'code_url', value: code_url } },
        ],
      },
    },
  ])
  assert.equal(response.status, 402)
  assert.equal(response.headers.get('WeixinPay-Required'), fixture.success.payment_code)
  assert.equal(await response.text(), '')
})

test('同一原单只允许一次提交，远期订单的授权仍以 15 分钟为限', async () => {
  const { merchant, developer, sent, bodies } = setup()
  const input = order(3600)
  const reserved = new Set<string>()
  const once = async ({ native }: X402Order) => {
    if (reserved.has(native.out_trade_no)) return false
    reserved.add(native.out_trade_no)
    return true
  }
  const start = Math.floor(Date.now() / 1000)
  const run = () => startX402Payment(merchant, developer, tools, input, once)
  const results = await Promise.allSettled([run(), run()])
  assert.deepEqual(
    results.map((row) => row.status),
    ['fulfilled', 'rejected'],
  )
  assert.deepEqual(sent, [native, preorder])
  const { expires_at } = bodies[1]!.payment_required as { expires_at: string }
  assert(Number(expires_at) >= start + 900)
  assert(Number(expires_at) <= Math.floor(Date.now() / 1000) + 900)
})

test('普通订单未验签不登记，x402 断连不重放，两种情况均可从后台查原单', async () => {
  for (const fail of [false, true]) {
    const { merchant, developer, sent } = setup({
      prepay: fail ? reply({ code_url }) : Response.json({ code_url }),
      fail,
    })
    const input = order(3600)
    await assert.rejects(startX402Payment(merchant, developer, tools, input, reserve))
    assert.deepEqual(sent, fail ? [native, preorder] : [native])
    assert.equal(await checkX402Payment(merchant, input), undefined)
    assert.equal(sent.at(-1), get)
  }
})

test('履约须以原商户、原订单、渠道和金额均匹配的验签支付结果为准', async () => {
  const success = { ...paid, trade_type: 'NATIVE' }
  const { merchant, sent } = setup({ payment: success })
  assert.equal(await checkX402Payment(merchant, order()), paid.transaction_id)
  assert.deepEqual(sent, [get])
  for (const mismatch of [
    { mchid: '1900000002' },
    { appid: 'wx0000000000000002' },
    { out_trade_no: 'OTHER' },
    { trade_type: 'JSAPI' },
    { amount: { total: 126, currency: 'CNY' } },
    { amount: { total: 125 } },
    { amount: undefined },
  ]) {
    const wrong = setup({ payment: { ...success, ...mismatch } })
    await assert.rejects(checkX402Payment(wrong.merchant, order()))
    assert.deepEqual(wrong.sent, [get])
  }
})
