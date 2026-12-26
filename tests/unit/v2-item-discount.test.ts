import assert from 'node:assert/strict'
import test from 'node:test'
import { appV2, h5V2, launchV2Payment, nativeV2 } from '../../examples/v2-launch.js'
import { systemSources } from '../../src/auth/shared.js'
import {
  CallbackError,
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  parseV2Promotions,
  type V2Params,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import {
  auth_code,
  base,
  clientFor,
  config,
  digest,
  order,
  paid,
  prepay,
  purchase,
  xml,
} from '../v2-helpers.js'
import vector from '../fixtures/v2-item-discount.json' with { type: 'json' }

const version = '1.0'
const item = vector.prepay.params.detail.goods_detail[0]!
const detail = vector.prepay.params.detail
const store = vector.prepay.params.scene_info.store_info
const micropay = { ...purchase, auth_code }
const common = { ...purchase, notify_url: prepay.notify_url }
const h5_info = { type: 'Wap' as const, wap_name: '店铺', wap_url: 'https://shop.example' }
function replay(...results: Fields[]) {
  const sent: Fields[] = []
  const client = new PayV2Client({
    ...config,
    transport: {
      async send(request) {
        sent.push(parseXml(request.body).fields)
        return new Response(xml(results.shift()!))
      },
    },
  })
  return { client, sent }
}

test('单品营销独立向量逐项对照下单、付款码、查单和通知，门店 JSON 原文参与签名', async (t) => {
  t.mock.method(systemSources, 'nonce', () => vector.prepay.request.nonce_str)
  const { client, sent } = replay(
    vector.prepay.response,
    vector.micropay.response,
    vector.get.response,
  )
  const first = await client.transactions.prepay({
    ...vector.prepay.params,
    trade_type: 'JSAPI',
    version,
  })
  assert.equal(first.prepay_id, 'wx123')
  const payment = await client.transactions.micropay({ ...vector.micropay.params, version })
  const query = await client.transactions.get({ ...vector.get.params, version })
  const notice = await client.notifications.parse({
    scenario: 'payment',
    rawBody: Buffer.from(xml(vector.notify.response)),
  })
  for (const result of [payment, query, notice]) {
    assert.deepEqual(parseV2Promotions(result), vector.promotions)
    assert.equal(result.promotion_detail, vector.notify.response.promotion_detail)
    assert.equal(result.coupon_fee, undefined)
  }
  assert.deepEqual(
    sent.map((fields) => ({ ...fields })),
    [vector.prepay.request, vector.micropay.request, vector.get.request],
  )
})

test('单品 detail、普通商品字段和门店信息分别控制 UTF-8 长度，原始字符串不重排', async () => {
  const { client, sent } = replay(
    vector.prepay.response,
    vector.micropay.response,
    vector.prepay.response,
  )
  function padded(value: object, size: number) {
    const text = JSON.stringify(value, null, 2)
    return text + ' '.repeat(size - Buffer.byteLength(text))
  }
  const text = padded(detail, 6000)
  const scene_info = padded({ store_info: store, merchant_field: '商户扩展' }, 256)
  await client.transactions.prepay({ ...prepay, version, detail: text, scene_info })
  await client.transactions.micropay({ ...micropay, version, detail: text, scene_info })
  await client.transactions.prepay({
    ...prepay,
    detail: padded({ goods: [{ name: '旧格式' }] }, 6144),
  })
  for (const fields of sent.slice(0, 2)) {
    assert.equal(fields.detail, text)
    assert.equal(fields.scene_info, scene_info)
    assert.equal(fields.sign, digest(fields))
  }
  assert.equal(sent[2]!.version, undefined)
  await assert.rejects(
    client.transactions.prepay({ ...prepay, version, detail: text + ' ' }),
    RequestValidationError,
  )
  await assert.rejects(
    client.transactions.micropay({ ...micropay, detail: text + ' ' }),
    RequestValidationError,
  )
  await assert.rejects(
    client.transactions.prepay({ ...prepay, scene_info: scene_info + ' ' }),
    RequestValidationError,
  )
  assert.equal(sent.length, 3)
})

test('拒绝误用 version、非整数价格、非法商品编号与缺失门店 id', async () => {
  const { client, sent } = replay()
  const { transactions } = client
  await assert.rejects(
    transactions.get({ ...order, version: '2.0' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    transactions.prepay({
      ...common,
      trade_type: 'MWEB',
      scene_info: { h5_info },
      version,
      detail,
    } as never),
    RequestValidationError,
  )
  for (const value of [
    null,
    undefined,
    '{}',
    'not-json',
    {},
    [],
    { ...detail, discount: 1 },
    { ...detail, cost_price: -1 },
    { ...detail, receipt_id: 'X'.repeat(33) },
    { goods_detail: [] },
    { goods_detail: item },
    '{"goods_detail":[{"goods_id":"X","quantity":1,"price":1.0000000000000001}]}',
    ...[
      { quantity: 0 },
      { quantity: 1.5 },
      { price: '1' },
      { price: -1 },
      { price: 2147483648 },
      { price: Infinity },
      { goods_id: 'X'.repeat(33) },
      { goods_id: 'X/' },
      { goods_id: ' ' },
      { goods_name: '茶'.repeat(257) },
      { wxpay_goods_id: '' },
      { extra: true },
    ].map((bad) => ({ goods_detail: [{ ...item, ...bad }] })),
  ]) {
    await assert.rejects(
      transactions.prepay({ ...prepay, version, detail: value } as never),
      RequestValidationError,
    )
    await assert.rejects(
      transactions.micropay({ ...micropay, version, detail: value } as never),
      RequestValidationError,
    )
  }
  for (const store_info of [
    {},
    { id: '' },
    { id: 'X'.repeat(33) },
    { id: '1', area_code: '1234567' },
    { id: '1', address: '门'.repeat(129) },
    { id: '2', name: 'N'.repeat(65) },
    { id: '3', extra: true },
  ]) {
    await assert.rejects(
      transactions.prepay({ ...prepay, scene_info: { store_info } } as never),
      RequestValidationError,
    )
    await assert.rejects(
      transactions.prepay({
        ...common,
        trade_type: 'MWEB',
        scene_info: JSON.stringify({ h5_info, store_info }),
      }),
      RequestValidationError,
    )
    await assert.rejects(
      transactions.micropay({ ...micropay, scene_info: { store_info } } as never),
      RequestValidationError,
    )
  }
  assert.equal(sent.length, 0)
})

async function invalidDiscount(discount: Fields) {
  const payment = { ...base, ...paid, ...discount }
  const notice = xml(payment, 'MD5')
  const query = xml({ ...payment, trade_state: 'SUCCESS' }, 'MD5')
  const micro = xml({ ...payment, trade_type: 'MICROPAY' }, 'MD5')
  await assert.rejects(clientFor(micro).transactions.micropay(micropay), ResponseValidationError)
  await assert.rejects(clientFor(query).transactions.get(order), ResponseValidationError)
  await assert.rejects(
    clientFor('').notifications.parse({ rawBody: Buffer.from(notice), scenario: 'payment' }),
    (err) => err instanceof CallbackError && err.code === 'RESOURCE',
  )
}

test('验签后拦截非法营销明细、非整数与优惠合计不符，兼容直接列表和无优惠', async () => {
  const row = vector.promotions[1]!
  const goods = row.goods_detail![0]!
  const bad = [
    { amount: '10' },
    { amount: 1 },
    { type: 'BAD' },
    { name: 'x'.repeat(65) },
    { promotion_id: '' },
    { activity_id: '' },
    { scope: 'ALIEN' },
    { wxpay_contribute: -1 },
    { merchant_contribute: '1.1' },
    { goods_detail: {} },
    { goods_detail: [{ ...goods, discount_amount: 11 }] },
    { goods_detail: [{ ...goods, goods_remark: 'x'.repeat(129) }] },
  ]
  for (const promotion_detail of [
    'bad JSON',
    '{}',
    '[1]',
    '[]',
    '[{"amount":1e-400}]',
    ' '.repeat(6001),
    ...bad.map((change) => JSON.stringify([{ ...row, amount: 10, ...change }])),
  ])
    await invalidDiscount({ promotion_detail })
  assert.throws(
    () =>
      parseV2Promotions({
        ...vector.notify.response,
        result_code: 'SUCCESS',
        promotion_detail: '{}',
      }),
    ResponseValidationError,
  )
  const { notifications } = clientFor('')
  for (const promotion_detail of [JSON.stringify(vector.promotions), undefined]) {
    const data = promotion_detail
      ? { ...base, ...paid, promotion_detail }
      : { ...base, ...paid, cash_fee: paid.total_fee }
    const result = await notifications.parse({
      scenario: 'payment',
      rawBody: Buffer.from(xml(data, 'MD5')),
    })
    assert.deepEqual(parseV2Promotions(result), promotion_detail ? vector.promotions : [])
  }
})

test('旧代金券索引、类型、数量和合计，允许省略可选列和零现金支付', async () => {
  for (const fields of [
    { coupon_count: '-1' },
    { coupon_count: '9007199254740992' },
    { coupon_count: '0' },
    { coupon_count: '1', coupon_id_1: 'bad' },
    { coupon_id_00: 'C1' },
    { coupon_id_0: 'x'.repeat(21) },
    { coupon_type_0: 'CREDIT' },
    { coupon_count: '1', coupon_fee_0: '9' },
    { coupon_fee_1: '11' },
    { coupon_fee_0: '8', coupon_fee_1: '3' },
  ]) {
    await invalidDiscount(fields as Fields)
  }
  for (const coupons of [
    { coupon_fee_0: '5' },
    {
      coupon_count: '2',
      coupon_fee_0: '5',
      coupon_fee_1: '5',
      coupon_type_0: 'CASH',
      coupon_type_1: 'NO_CASH',
    },
    { coupon_count: '1', coupon_id_0: 'C1', coupon_fee_0: '100', cash_fee: '0' },
  ]) {
    const success = xml({ ...base, ...paid, ...coupons, trade_state: 'SUCCESS' }, 'MD5')
    await clientFor(success).transactions.get(order)
  }
})

test('直连五种调起分别保留 JSAPI、APP、小程序签名，Native 原串和 H5 单次编码回跳', async () => {
  const client = (trade_type: string, extra: Fields = {}) =>
    clientFor(xml({ ...base, prepay_id: 'wx123', trade_type, ...extra }, 'MD5'))
  const jsapi = await launchV2Payment(client('JSAPI'), common, 'payer', 'jsapi', store, detail)
  const mini = await launchV2Payment(client('JSAPI'), common, 'payer', 'miniapp', store, detail)
  assert.ok('appId' in jsapi && jsapi.appId === config.appId)
  assert.equal('appId' in mini, false)
  for (const { paySign, ...params } of [jsapi, mini]) {
    assert.equal(params.package, 'prepay_id=wx123')
    assert.equal(paySign, digest({ ...params, appId: config.appId }))
  }
  const { sign, ...app } = await appV2(client('APP'), common)
  assert.equal(app.partnerid, config.mchId)
  assert.equal(sign, digest(app))
  for (const code_url of [
    'weixin://wxpay/bizpayurl?sr=S+%2B',
    'weixin://wxpay/bizpayurl/up?pr=p&groupid=00',
    'weixin://pay.wechatpay.cn/bizpayurl?pr=x',
  ]) {
    assert.equal(await nativeV2(client('NATIVE', { code_url }), common, 'SKU'), code_url)
  }
  for (const mweb_url of [
    'https://wx.tenpay.com/mweb?prepay_id=wx123&next=A%2B+B',
    'https://wx.tenpay.com/o/123',
  ]) {
    assert.equal(
      await h5V2(client('MWEB', { mweb_url }), common),
      mweb_url +
        (mweb_url.includes('?') ? '&' : '?') +
        'redirect_url=https%3A%2F%2Fshop.example%2Fpayment%2Fresult',
    )
  }
})

test('统一下单和支付中签约都拒绝错源、无效二维码及预设回跳', async () => {
  const contract: V2Params<'papay.contractOrder'> = {
    ...common,
    body: '会员订单',
    plan_id: 1,
    contract_code: 'C001',
    request_serial: 1,
    contract_notify_url: 'https://merchant.example/contract',
    contract_display_account: '会员',
    trade_type: 'NATIVE',
    product_id: 'sku',
  }
  const prepay_id = 'wx123'
  for (const code_url of [
    'https://wx.tenpay.com/order',
    'weixin://wxpay.evil/bizpayurl?pr=X',
    'weixin://wxpay/bizpayurl?pr=',
    'weixin://wxpay/bizpayurl?pr=X&pr=Y',
  ]) {
    const response = xml(
      { ...base, trade_type: 'NATIVE', prepay_id, code_url, contract_result_code: 'SUCCESS' },
      'MD5',
    )
    await assert.rejects(nativeV2(clientFor(response), common, 'sku'), ResponseValidationError)
    await assert.rejects(clientFor(response).papay.contractOrder(contract), ResponseValidationError)
  }
  for (const mweb_url of [
    'http://wx.tenpay.com/pay',
    'https://wx.tenpay.com.evil/pay',
    'https://wx.tenpay.com/pay?redirect%5Furl=foreign',
    'https://wx.tenpay.com/pay#unsafe',
    'https://wx.tenpay.com/pay?bad=%2',
  ]) {
    const response = xml(
      { ...base, trade_type: 'MWEB', prepay_id, mweb_url, contract_result_code: 'SUCCESS' },
      'MD5',
    )
    await assert.rejects(h5V2(clientFor(response), common), ResponseValidationError)
    await assert.rejects(
      clientFor(response).papay.contractOrder({ ...contract, trade_type: 'MWEB' }),
      ResponseValidationError,
    )
  }
})
