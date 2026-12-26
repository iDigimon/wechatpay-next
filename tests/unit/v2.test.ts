import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  ConfigurationError,
  SignatureError,
  HTTPError,
  V2APIError,
  TimeoutError,
  AbortError,
  ConnectionError,
} from '../../src/index.js'
import { sign } from '../../src/v2/sign.js'
import { encodeXml, parseXml, type Fields } from '../../src/v2/xml.js'
import {
  config,
  ok,
  base,
  order,
  paid,
  refund,
  purchase,
  auth_code,
  prepay,
  packet,
  packetQuery,
  digest,
  xml,
  examples,
  clientFor,
} from '../v2-helpers.js'

test('微信支付公开 V2 签名向量、转义和严格 XML 结构', () => {
  const fields = {
    appid: 'wxd930ea5d5a258f4f',
    mch_id: '10000100',
    device_info: '1000',
    body: 'test',
    nonce_str: 'ibuaiVcKdpRxkhJA',
    sign: 'skip',
    empty: '',
  }
  const key = '192006250b4c09247ec02edce69f6a2d'
  assert.equal(sign(fields, key, 'MD5'), '9A0A8659F005D6984697E2CA0A9CF3B7')
  assert.equal(
    sign(fields, key, 'HMAC-SHA256'),
    '6A9AE1657590FD6257D693A078E1C3E4BB6BA4DC30B23E0EE2496E54170DACD6',
  )
  const escaped = { x: '\r\n<> & ]]> 好' }
  assert.deepEqual(parseXml(encodeXml(escaped)).fields, escaped)
  for (const bad of [
    '<root><a>1</a></root>',
    '<xml><a/><a/></xml>',
    '<xml><a attr="x"/></xml>',
    '<xml><a><b/></a></xml>',
    '<xml>ignored<a/></xml>',
    '<xml><__proto__>a</__proto__></xml>',
    '<!DOCTYPE xml [<!ENTITY a "b">]><xml><x>&a;</x></xml>',
    '<xml><a>&undefined;</a></xml>',
    '<xml>' + Array.from({ length: 4096 }, (_, i) => '<a' + i + '/>').join('') + '</xml>',
  ])
    assert.throws(() => parseXml(Buffer.from(bad)))
  assert.throws(() => parseXml(Buffer.from([0xff])))
  assert.throws(() => encodeXml({ body: '\0' }))
})

test('V2 缺少证书、签名材料或参数冲突均不发送请求', async () => {
  let calls = 0
  const transport = {
    async send() {
      calls++
      throw new Error()
    },
  }
  const pay = new PayV2Client({ ...config, transport })
  assert.throws(() => new PayV2Client({ ...config, apiV2Key: 'short' }), ConfigurationError)
  assert.throws(() => new PayV2Client({ ...config, apiV3Key: 'x' } as never), ConfigurationError)
  await assert.rejects(pay.secapi.pay.reverse(order), ConfigurationError)
  await assert.rejects(pay.secapi.pay.refund(refund), ConfigurationError)
  await assert.rejects(
    pay.pay.downloadFundFlow({ bill_date: '20261201', account_type: 'Fees' }),
    ConfigurationError,
  )
  const secure = new PayV2Client({ ...config, certificateTransport: transport })
  let touched = false
  const detail = {
    toJSON() {
      touched = true
      return {}
    },
  }
  await assert.rejects(pay.pay.unifiedOrder({ ...prepay, detail }), RequestValidationError)
  assert.equal(touched, false)
  await assert.rejects(secure.mmpaymkttransfers.sendWorkWxRedPack(packet), { field: 'workSecret' })
  for (const fields of [
    {},
    { ...order, transaction_id: 't' },
    { ...order, sign: 'x' },
    { ...order, mch_id: '1' },
    { ...order, nonce_str: 'fake' },
    { ...order, sub_appid: 'wxOther' },
    { ...order, sub_mch_id: 'bad' },
    { ...order, sign_type: 'MD5' },
  ])
    await assert.rejects(pay.pay.orderQuery(fields as never), RequestValidationError)
  for (const patch of [
    { trade_type: 'NATIVE' },
    { trade_type: 'MWEB' },
    { openid: undefined },
    { openid: undefined, sub_openid: 'x' },
    { body: '\0abc' },
    { total_fee: 1.2 },
    { notify_url: 'http://unsafe.test' },
    { sub_openid: 'x', sub_mch_id: '123', sub_appid: 'wx1' },
  ])
    await assert.rejects(
      pay.pay.unifiedOrder({ ...prepay, ...patch } as never),
      RequestValidationError,
    )
  await assert.rejects(pay.pay.microPay({ ...purchase, auth_code: '123' }), RequestValidationError)
  await assert.rejects(pay.pay.downloadBill({ bill_date: '20260229' }), RequestValidationError)
  await assert.rejects(
    secure.secapi.pay.refund({ ...refund, refund_fee: 101 }),
    RequestValidationError,
  )
  await assert.rejects(
    pay.pay.refundQuery({ out_refund_no: 'R', refund_id: 'x' } as never),
    RequestValidationError,
  )
  await assert.rejects(
    pay.pay.orderQuery(order, { maxRetries: 2 } as never),
    RequestValidationError,
  )
  await assert.rejects(pay.pay.orderQuery(order, { signal: AbortSignal.abort() }), AbortError)
  assert.equal(calls, 0)
})

test('V2 统一下单匹配交易类型和调起链接，付款码只接受 MICROPAY', async () => {
  const common = { ...purchase, notify_url: prepay.notify_url }
  const result = { ...base, prepay_id: 'wx123' }
  const native = { ...common, trade_type: 'NATIVE' as const, product_id: 'P123' }
  const h5 = {
    ...common,
    trade_type: 'MWEB' as const,
    scene_info: {
      h5_info: { type: 'Wap' as const, wap_url: 'https://shop.example', wap_name: '店铺' },
    },
  }
  const client = (trade_type: string, links: Fields = {}) =>
    clientFor(xml({ ...result, trade_type, ...links }, 'MD5')).pay
  const code_url = 'weixin://wxpay/bizpayurl?pr=example'
  const mweb_url = 'https://wx.tenpay.com/cgi-bin/mmpayweb-bin/checkmweb?prepay_id=wx123'
  assert.equal((await client('NATIVE', { code_url }).unifiedOrder(native)).code_url, code_url)
  assert.equal((await client('MWEB', { mweb_url }).unifiedOrder(h5)).mweb_url, mweb_url)
  assert.equal(
    (await client('APP').unifiedOrder({ ...common, trade_type: 'APP' })).prepay_id,
    'wx123',
  )
  await assert.rejects(client('NATIVE').unifiedOrder(native), ResponseValidationError)
  await assert.rejects(client('MWEB').unifiedOrder(h5), ResponseValidationError)
  await assert.rejects(client('APP').unifiedOrder(prepay), ResponseValidationError)
  await assert.rejects(
    clientFor(xml({ ...base, ...paid }, 'MD5')).pay.microPay({ ...purchase, auth_code }),
    ResponseValidationError,
  )
})

test('V2 严格核对签名、双层结果、商户和关联订单，不接受假成功', async () => {
  const result = { ...base, ...order, trade_state: 'NOTPAY' }
  const get = (raw: string) => clientFor(raw).pay.orderQuery(order)
  await assert.rejects(
    get(xml({ return_code: 'FAIL', return_msg: 'private' })),
    (e) =>
      e instanceof V2APIError &&
      !e.signed &&
      e.stage === 'return_code' &&
      !JSON.stringify(e).includes('private'),
  )
  await assert.rejects(get(xml({ ...base, result_code: 'FAIL', err_code: 'USERPAYING' }, 'MD5')), {
    code: 'USERPAYING',
    stage: 'result_code',
    signed: true,
  })
  await assert.rejects(
    get(xml({ ...base, result_code: 'FAIL', err_code: 'USERPAYING' })),
    SignatureError,
  )
  await assert.rejects(get(xml(result, 'MD5').replace('NOTPAY', 'SUCCESS')), SignatureError)
  await assert.rejects(get(xml(result, 'HMAC-SHA256')), SignatureError)
  await assert.rejects(get(xml({ ...result, sign_type: 'HMAC-SHA256' }, 'MD5')), SignatureError)
  for (const patch of [
    { appid: 'wxOther' },
    { mch_id: '123' },
    { sub_mch_id: '999' },
    { out_trade_no: 'OTHER' },
    { trade_state: 'SUCCESS' },
    { total_fee: '-1' },
    { total_fee: '9007199254740992' },
    { result_code: 'UNKNOWN' },
  ])
    await assert.rejects(get(xml({ ...result, ...patch }, 'MD5')), ResponseValidationError)
  await assert.rejects(
    get('<xml><return_code>SUCCESS</return_code><return_code>SUCCESS</return_code></xml>'),
    ResponseValidationError,
  )
  await assert.rejects(get('x'.repeat(2097153)), ResponseValidationError)
  await assert.rejects(
    clientFor(
      xml({ ...base, ...paid, refund_id: '5001', out_refund_no: 'OTHER', refund_fee: '50' }, 'MD5'),
    ).secapi.pay.refund(refund),
    ResponseValidationError,
  )
  const list = examples['pay.refundQuery'][3] as Fields
  await assert.rejects(
    clientFor(xml(list, 'MD5')).pay.refundQuery({ refund_id: 'wrong' }),
    ResponseValidationError,
  )
  await assert.rejects(
    clientFor(xml({ ...list, refund_fee_0: '101' }, 'MD5')).pay.refundQuery(order),
    ResponseValidationError,
  )
  await assert.rejects(
    clientFor(xml({ ...list, cash_refund_fee_0: '51' }, 'MD5')).pay.refundQuery(order),
    ResponseValidationError,
  )
  await assert.rejects(
    clientFor(xml({ return_code: 'FAIL', error_code: '20001' })).pay.downloadBill({
      bill_date: '20261201',
    }),
    { code: '20001' },
  )
  await assert.rejects(
    clientFor('<html>not a bill</html>').pay.downloadBill({ bill_date: '20261201' }),
    ResponseValidationError,
  )
  const data = await clientFor(
    xml(
      { ...ok, ...packetQuery },
      undefined,
      '<hblist><hbinfo><openid>user</openid><amount>200</amount></hbinfo></hblist>',
    ),
  ).mmpaymkttransfers.getHbInfo({ mch_billno: 'B123' })
  assert.deepEqual(data.hblist, [{ openid: 'user', amount: '200' }])
  await assert.rejects(
    clientFor(xml({ ...ok, ...packetQuery, sign: 'bad' })).mmpaymkttransfers.getHbInfo({
      mch_billno: 'B123',
    }),
    SignatureError,
  )
})

test('V2 服务商按子商户号查询订单和退款，指定应用时校验返回的子商户 AppID', async () => {
  const sub = { sub_mch_id: '123', sub_appid: 'wxSub' }
  const query = { ...order, sub_mch_id: sub.sub_mch_id }
  const client = clientFor(xml({ ...base, ...order, ...sub, trade_state: 'NOTPAY' }, 'MD5'))
  assert.equal((await client.pay.orderQuery(query)).sub_appid, sub.sub_appid)
  await assert.rejects(client.pay.orderQuery(order), ResponseValidationError)
  await assert.rejects(
    client.pay.orderQuery({ ...query, sub_appid: 'wxOther' }),
    ResponseValidationError,
  )
  const list = examples['pay.refundQuery'][3] as Fields
  const { refundQuery } = clientFor(xml({ ...list, ...sub }, 'MD5')).pay
  assert.equal((await refundQuery(query)).sub_appid, sub.sub_appid)
  await assert.rejects(refundQuery({ ...query, sub_mch_id: '456' }), ResponseValidationError)
})

test('V2 子商户请求按配置使用 HMAC-SHA256，拒绝其他子商户响应', async () => {
  const sent: Fields[] = []
  const client = new PayV2Client({
    ...config,
    signType: 'HMAC-SHA256',
    transport: {
      async send(r) {
        sent.push(parseXml(r.body).fields)
        return new Response(
          xml(
            {
              ...base,
              sub_mch_id: '123',
              sub_appid: 'wxSub',
              trade_type: 'JSAPI',
              prepay_id: 'wxprepay',
            },
            'HMAC-SHA256',
          ),
        )
      },
    },
  })
  const { openid: _openid, ...other } = prepay
  const sub = {
    ...other,
    sub_mch_id: '123',
    sub_appid: 'wxSub',
    sub_openid: 'user',
    detail: { cost_price: 200 },
  }
  assert.equal((await client.pay.unifiedOrder(sub)).prepay_id, 'wxprepay')
  assert.equal(sent[0]!.sign_type, 'HMAC-SHA256')
  assert.equal(sent[0]!.sign, digest(sent[0]!, 'HMAC-SHA256'))
  assert.equal(sent[0]!.detail, '{"cost_price":200}')
  assert.equal(sent[0]!.sub_mch_id, '123')
  await assert.rejects(
    client.pay.unifiedOrder({ ...sub, sub_mch_id: '456' }),
    ResponseValidationError,
  )
})

test('V2 禁止自动重放支付，包含中止及慢速传输', async () => {
  for (const code of [302, 421, 503, 0, -1]) {
    let count = 0
    const client = new PayV2Client({
      ...config,
      transport: {
        async send() {
          count++
          if (!code) throw new Error('sensitive')
          if (code === -1) return new Promise<Response>(() => {})
          return new Response(null, { status: code })
        },
      },
    })
    await assert.rejects(
      client.pay.microPay({ ...purchase, auth_code }, { timeout: code === -1 ? 30 : 1000 }),
      code === -1 ? TimeoutError : code === 0 ? ConnectionError : HTTPError,
    )
    assert.equal(count, 1)
  }
})

test('V2 本地调起、支付分和发券的签名字段相互独立', async () => {
  const { frontend } = new PayV2Client(config)
  const { paySign, ...params } = await frontend.payment({ channel: 'jsapi', prepay_id: 'wx123' })
  assert.equal(paySign, digest(params))
  const { paySign: miniSign, ...mini } = await frontend.payment({
    channel: 'miniapp',
    prepay_id: 'wx123',
    sub_appid: 'wxSub',
  })
  assert.equal(miniSign, digest({ ...mini, appId: 'wxSub' }))
  assert(!('appId' in mini))
  const app = await frontend.payment({ channel: 'app', prepay_id: 'wx123' })
  assert.equal(app.sign, digest(app))
  const score = await frontend.scoreDetail({
    channel: 'miniapp',
    service_id: '12345678901234567890123456789012',
    out_order_no: 'T1',
  })
  assert.equal(score.extraData.sign, digest(score.extraData, 'HMAC-SHA256'))
  const coupon = { stock_id: '111', out_request_no: 'R1' }
  const result = await frontend.couponPlugin({ coupons: [coupon] })
  assert.equal(
    result.sign,
    digest(
      { stock_id0: '111', out_request_no0: 'R1', send_coupon_merchant: config.mchId },
      'HMAC-SHA256',
    ),
  )
  const link = new URL(await frontend.couponUrl({ ...coupon, open_id: 'user' }))
  assert.equal(
    link.searchParams.get('sign'),
    digest(Object.fromEntries(link.searchParams), 'HMAC-SHA256'),
  )
  await assert.rejects(frontend.couponPlugin({ coupons: [] }), RequestValidationError)
  await assert.rejects(
    frontend.couponPlugin({ coupons: Array(11).fill(coupon) }),
    RequestValidationError,
  )
  await assert.rejects(
    frontend.couponPlugin({ coupons: [coupon], sign: 'fake' } as never),
    RequestValidationError,
  )
})
