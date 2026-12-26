import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  launchContractPayment,
  parseContractChange,
  parseContractPayment,
} from '../../examples/v2-papay-frontend.js'
import {
  PayV2Client,
  RequestValidationError,
  ResponseValidationError,
  V2APIError,
  SignatureError,
  TimeoutError,
  HTTPError,
  type V2TransportRequest,
  type RequestDetails,
} from '../../src/v2/index.js'
import { parseXml, type Fields } from '../../src/v2/xml.js'
import { config, base, digest, paid, papaySamples, xml, clientFor } from '../v2-helpers.js'

const entrust = {
  plan_id: '123',
  contract_code: 'MEMBER01',
  request_serial: '9223372036854775807',
  contract_display_account: '会员 A+B',
  notify_url: 'https://merchant.example/cb/a%2Bb',
}
const h5 = { ...entrust, clientip: '2001:db8::1' }
const byCode = { plan_id: '123', contract_code: 'MEMBER01' }
const byId = { contract_id: 'Wx15463511252015071056489715' }
const contract = {
  ...entrust,
  plan_id: 123,
  out_trade_no: 'ORDER01',
  total_fee: 100,
  body: '会员月卡',
  spbill_create_ip: '192.0.2.1',
  contract_notify_url: 'https://merchant.example/contract',
}
const apply = {
  ...byId,
  out_trade_no: 'PAPAY01',
  body: '月卡',
  total_fee: 100,
  notify_url: entrust.notify_url,
}
const sample = (name: string) => papaySamples.find((c) => c.name === name)!.success
const invoke = (client: PayV2Client, name: string, params: object) =>
  (
    name.split('.').reduce((resource, key) => Reflect.get(resource, key), client as object) as (
      p: object,
    ) => Promise<unknown>
  )(params)

for (const { name, params, success, failure, invalid } of papaySamples) {
  const h5 = name === 'papay.h5EntrustWeb'
  const algorithm = h5 ? 'HMAC-SHA256' : 'MD5'
  test('V2 ' + name + ' 平台错误、错身份和签名不符时不交付，拒绝注入内部字段', async () => {
    const call = (fields: Fields, sign?: string) =>
      invoke(clientFor(xml(fields, sign)), name, params)
    await assert.rejects(call(failure, h5 ? undefined : algorithm), (err) => {
      assert(err instanceof V2APIError)
      assert.equal(err.stage, 'result_code')
      assert.equal(err.code, failure.err_code ?? failure.result_msg)
      assert.equal(err.signed, !h5)
      assert(!JSON.stringify(err).includes('private'))
      return true
    })
    await assert.rejects(call({ return_code: 'FAIL', return_msg: 'private' }), {
      name: 'V2APIError',
      stage: 'return_code',
      signed: false,
    })
    if (name === 'papay.queryContract')
      await assert.rejects(call(failure), { name: 'V2APIError', signed: false })
    else if (!h5) await assert.rejects(call(failure), SignatureError)
    if (!h5) {
      await assert.rejects(call(success), SignatureError)
      for (const key of ['appid', 'mch_id', 'nonce_str']) {
        if (!(key in success)) continue
        const partial = { ...success }
        delete partial[key]
        await assert.rejects(call(partial, algorithm), ResponseValidationError)
      }
    }
    await assert.rejects(call(success, h5 ? 'MD5' : 'HMAC-SHA256'), SignatureError)
    for (const patch of [
      { appid: 'wxWrong' },
      { mch_id: '123' },
      { sub_mch_id: '123' },
      { sub_appid: 'wxWrong' },
      { nonce_str: 'n'.repeat(33) },
    ]) {
      if ('nonce_str' in patch && h5) continue
      await assert.rejects(call({ ...success, ...patch }, algorithm), ResponseValidationError)
    }
    let sent = 0
    const pay = new PayV2Client({
      ...config,
      transport: {
        async send() {
          sent++
          return new Response()
        },
      },
    })
    for (const patch of [
      invalid,
      { sign: 'x' },
      { sign_type: 'MD5' },
      { appid: 'a' },
      { mch_id: '123' },
      { sub_mch_id: '1' },
      { timestamp: '1' },
      { nonce_str: 'nonce' },
      { version: '1.0' },
      { contract_mchid: '123' },
      { contract_appid: 'wxOther' },
    ]) {
      await assert.rejects(invoke(pay, name, { ...params, ...patch }), RequestValidationError)
    }
    assert.equal(sent, 0)
  })
}

test('纯签约在签名前注入时间版本，H5 原串签名后单次编码，选用算法可覆盖默认值', async () => {
  for (const signType of [undefined, 'MD5', 'HMAC-SHA256'] as const) {
    const requests: V2TransportRequest[] = []
    const pay = new PayV2Client({
      ...config,
      ...(signType ? { signType } : {}),
      transport: {
        async send(req) {
          requests.push(req)
          const get = req.method === 'GET'
          return new Response(
            xml(
              sample(get ? 'papay.h5EntrustWeb' : 'papay.preEntrustWeb'),
              signType ?? (get ? 'HMAC-SHA256' : 'MD5'),
            ),
          )
        },
      },
    })
    const { preEntrustWeb, h5EntrustWeb } = pay.papay
    const ticket = await preEntrustWeb(entrust)
    assert.equal(ticket.pre_entrustweb_id, 'app123')
    const { data } = await h5EntrustWeb(h5).withResponse()
    assert.equal(data.redirect_url, sample('papay.h5EntrustWeb').redirect_url)
    assert.equal(requests.length, 2)
    for (const req of requests) {
      const get = req.method === 'GET'
      const algorithm = signType ?? (get ? 'HMAC-SHA256' : 'MD5')
      const fields = get
        ? Object.fromEntries(new URL(req.origin + req.target).searchParams)
        : parseXml(req.body).fields
      assert.equal(fields.sign_type, algorithm)
      assert.equal(fields.sign, digest(fields, algorithm))
      assert.equal(fields.request_serial, entrust.request_serial)
      assert.equal(fields.notify_url, entrust.notify_url)
      assert.equal(fields.nonce_str, undefined)
      assert.equal(fields.version, '1.0')
      assert.match(fields.timestamp!, /^\d{10}$/)
      if (get) {
        assert.match(req.target, /contract_display_account=%E4%BC%9A%E5%91%98%20A%2BB/)
        assert(req.target.includes('notify_url=' + encodeURIComponent(entrust.notify_url)))
        assert(!req.target.includes(config.apiV2Key))
        assert.equal(req.body.length, 0)
        assert.equal(req.headers['Content-Type'], undefined)
      }
    }
  }
})

test('纯签约只允许微信支付 HTTPS 签约地址，拒绝重定向和预签约参数残缺', async () => {
  for (const redirect_url of [
    'http://payapp.weixin.qq.com/',
    'https://payapp.weixin.qq.com.evil/',
    'https://payapp.weixin.qq.com@evil.invalid',
    'https://payapp.weixin.qq.com/#x',
    'https://payapp.weixin.qq.com/' + 'x'.repeat(230),
    'https://payapp.weixin.qq.com/\\evil',
  ]) {
    await assert.rejects(
      clientFor(xml({ ...sample('papay.h5EntrustWeb'), redirect_url })).papay.h5EntrustWeb(h5),
      ResponseValidationError,
    )
  }
  await assert.rejects(clientFor('', 302).papay.h5EntrustWeb(h5), HTTPError)
  await assert.rejects(
    clientFor(xml({ ...sample('papay.h5EntrustWeb'), sign: 'BAD' })).papay.h5EntrustWeb(h5),
    SignatureError,
  )
  const legacy = { ...base, pre_entrustweb_id: 'old' }
  assert.equal(
    (await clientFor(xml(legacy, 'MD5')).papay.preEntrustWeb(entrust)).pre_entrustweb_id,
    'old',
  )
  for (const patch of [
    { pre_entrustweb_id: 'a'.repeat(129) },
    { miniprogram_username: 'gh_user' },
    { miniprogram_path: 'path' },
    { miniprogram_username: ' ', miniprogram_path: 'path' },
    { miniprogram_username: 'gh_user', miniprogram_path: 'x'.repeat(257) },
  ]) {
    await assert.rejects(
      clientFor(xml({ ...legacy, ...patch }, 'MD5')).papay.preEntrustWeb(entrust),
      ResponseValidationError,
    )
  }
})

test('签约序列号、协议号、展示名称和通知地址受限，参数错误不发送', async () => {
  const api = clientFor('')
  for (const patch of [
    { plan_id: 'a' },
    { plan_id: '1'.repeat(29) },
    { request_serial: '0' },
    { request_serial: '9223372036854775808' },
    { request_serial: 1.2 },
    { request_serial: 2 ** 53 },
    { contract_code: 'code_01' },
    { contract_code: 'a'.repeat(129) },
    { contract_display_account: 'a'.repeat(129) },
    { contract_display_account: '🧾' },
    { notify_url: 'https://x.example/?a=1' },
  ]) {
    await assert.rejects(api.papay.preEntrustWeb({ ...entrust, ...patch }), RequestValidationError)
    await assert.rejects(api.papay.h5EntrustWeb({ ...h5, ...patch }), RequestValidationError)
  }
  await assert.rejects(
    api.papay.h5EntrustWeb({ ...h5, return_appid: 'bad value' }),
    RequestValidationError,
  )
  await assert.rejects(
    api.papay.preEntrustWeb({ ...entrust, return_app: 'N' } as never),
    RequestValidationError,
  )
  for (const patch of [
    { total_fee: 2 ** 31 },
    { contract_code: 'a'.repeat(65) },
    { contract_display_account: '人'.repeat(65) },
    { body: '商品😀' },
    { plan_id: 2 ** 31 },
    { plan_id: 0 },
    { out_trade_no: 'order@x' },
    { time_start: '20261201120000', time_expire: '20261201120000' },
  ])
    await assert.rejects(
      api.pay.contractOrder({ ...contract, trade_type: 'APP', ...patch }),
      RequestValidationError,
    )
  for (const trade_type of ['JSAPI', 'NATIVE'])
    await assert.rejects(
      api.pay.contractOrder({ ...contract, trade_type } as never),
      RequestValidationError,
    )
  for (const patch of [
    { total_fee: 0 },
    { total_fee: 2 ** 31 },
    { total_fee: 1.5 },
    { contract_id: 'x'.repeat(33) },
    { detail: 'x'.repeat(8193) },
    { spbill_create_ip: '-' },
  ])
    await assert.rejects(api.pay.papPayApply({ ...apply, ...patch }), RequestValidationError)
})

test('支付中签约核对身份与签约字段，单独保留预签约失败，按渠道交付调起参数', async () => {
  for (const trade_type of ['JSAPI', 'NATIVE', 'APP', 'MWEB'] as const) {
    const success = {
      ...sample('pay.contractOrder'),
      trade_type,
      ...(trade_type === 'NATIVE'
        ? { code_url: 'weixin://wxpay/bizpayurl?pr=1' }
        : trade_type === 'MWEB'
          ? { mweb_url: 'https://wx.tenpay.com/pay?t=1' }
          : {}),
    }
    const params = { ...contract, trade_type, openid: 'payer', product_id: 'sku1' }
    let captured: Fields = {}
    const pay = new PayV2Client({
      ...config,
      signType: 'HMAC-SHA256',
      transport: {
        async send({ body }) {
          captured = parseXml(body).fields
          return new Response(xml(success, 'MD5'))
        },
      },
    })
    const result = await pay.pay.contractOrder(params)
    assert.equal(result.trade_type, trade_type)
    assert.equal(captured.contract_mchid, config.mchId)
    assert.equal(captured.contract_appid, config.appId)
    assert.equal(captured.sign_type, undefined)
    assert.equal(captured.sign, digest(captured))
    const call = (patch: Fields) =>
      clientFor(xml({ ...success, ...patch }, 'MD5')).pay.contractOrder(params)
    assert.equal(
      (await call({ contract_result_code: 'FAIL', contract_err_code: 'ALREADY_SIGNED' }))
        .contract_result_code,
      'FAIL',
    )
    for (const patch of [
      { contract_result_code: 'OTHER' },
      { contract_mchid: '123' },
      { contract_appid: 'other' },
      { request_serial: '1' },
      { contract_code: 'other' },
      { plan_id: '999' },
      { contract_display_account: 'other' },
      { out_trade_no: 'OTHER' },
      { prepay_id: 'bad id' },
      { trade_type: 'OTHER' },
      ...(trade_type === 'MWEB'
        ? [{ mweb_url: 'https://bad.example/' }]
        : trade_type === 'NATIVE'
          ? [{ code_url: 'bad' }]
          : []),
    ]) {
      await assert.rejects(call(patch as Fields), ResponseValidationError)
    }
  }
})

test('支付中签约下单、调起、两条通知固定 MD5，普通 HMAC 支付不能回退到 MD5', async () => {
  const params = { ...contract, trade_type: 'JSAPI' as const, openid: paid.openid }
  const sent: Fields[] = []
  const client = new PayV2Client({
    ...config,
    signType: 'HMAC-SHA256',
    transport: {
      async send({ body }) {
        const fields = parseXml(body).fields
        sent.push(fields)
        return new Response(
          xml({ ...sample('pay.contractOrder'), trade_type: fields.trade_type! }, 'MD5'),
        )
      },
    },
  })
  await assert.rejects(
    launchContractPayment(client, { ...params, notify_url: params.contract_notify_url }),
    /分别配置/,
  )
  const { paySign, ...js } = await launchContractPayment(client, params)
  assert.equal(sent.length, 1)
  assert.equal(sent[0]!.sign, digest(sent[0]!))
  assert.equal(js.signType, 'MD5')
  assert.equal(paySign, digest(js))
  const { contractPayment } = client.frontend
  const order = await client.pay.contractOrder(params)
  const { paySign: miniSign, ...mini } = await contractPayment({
    channel: 'miniapp',
    order: structuredClone(order),
  })
  assert.equal(mini.signType, 'MD5')
  assert.equal(miniSign, digest({ appId: config.appId, ...mini }))
  const appOrder = await client.pay.contractOrder({ ...contract, trade_type: 'APP' })
  const { sign, ...app } = await contractPayment({ channel: 'app', order: appOrder })
  assert.equal(sign, digest(app))
  const payment = { ...base, ...paid, out_trade_no: order.out_trade_no, cash_fee: '100' }
  const rawBody = Buffer.from(xml(payment, 'MD5'))
  const change = Buffer.from(
    xml(
      {
        return_code: 'SUCCESS',
        result_code: 'SUCCESS',
        mch_id: config.mchId,
        contract_id: byId.contract_id,
        plan_id: String(params.plan_id),
        contract_code: params.contract_code,
        request_serial: params.request_serial,
        openid: params.openid,
        change_type: 'ADD',
        operate_time: '2026-12-01 08:00:00',
      },
      'MD5',
    ),
  )
  const received = await parseContractPayment(client, rawBody)
  assert.equal(received.out_trade_no, order.out_trade_no)
  assert.equal(received.total_fee, String(params.total_fee))
  const agreement = await parseContractChange(client, change)
  assert.equal(agreement.contract_code, params.contract_code)
  assert.equal(agreement.openid, received.openid)
  await assert.rejects(parseContractPayment(client, change), { code: 'RESOURCE' })
  await assert.rejects(parseContractChange(client, rawBody), { code: 'RESOURCE' })
  await assert.rejects(client.notifications.parse({ scenario: 'payment', rawBody }), {
    code: 'SIGNATURE',
  })
  const hmacBody = Buffer.from(xml(payment, 'HMAC-SHA256'))
  await assert.rejects(parseContractPayment(client, hmacBody), { code: 'SIGNATURE' })
  await assert.rejects(
    parseContractPayment(client, Buffer.from(xml({ ...payment, trade_type: 'MICROPAY' }, 'MD5'))),
    { code: 'RESOURCE' },
  )
  await assert.rejects(
    client.notifications.parse({ scenario: 'contract_payment', rawBody, subMchId: '123' } as never),
    { code: 'INPUT' },
  )
  assert.equal(
    (await client.notifications.parse({ scenario: 'payment', rawBody: hmacBody })).result_code,
    'SUCCESS',
  )
  const standard = await client.frontend.payment({ channel: 'jsapi', prepay_id: 'wxRegular' })
  assert.equal(standard.signType, 'HMAC-SHA256')
})

test('支付中签约调起拒绝错渠道、修改过的回包、跨商户和签约失败', async () => {
  const params = { ...contract, trade_type: 'JSAPI' as const, openid: paid.openid }
  const success = sample('pay.contractOrder')
  const client = clientFor(xml(success, 'MD5'))
  const { contractPayment } = client.frontend
  const order = await client.pay.contractOrder(params)
  await assert.rejects(
    contractPayment({ channel: 'jsapi', order: { ...order, out_trade_no: 'OTHER' } }),
    SignatureError,
  )
  const failed = clientFor(xml({ ...success, contract_result_code: 'FAIL' }, 'MD5'))
  await assert.rejects(launchContractPayment(failed, params), /预签约失败/)
  await assert.rejects(
    contractPayment({ channel: 'jsapi', order: await failed.pay.contractOrder(params) }),
    RequestValidationError,
  )
  for (const patch of [
    { channel: 'app' },
    { channel: 'native' },
    { order: null },
    { sub_appid: 'wxSub' },
    { signType: 'HMAC-SHA256' },
    ...[
      { mch_id: '123' },
      { contract_appid: 'wxOther' },
      { contract_mchid: '123' },
      { prepay_id: '' },
      { out_trade_no: ' ' },
    ].map((fields) => {
      const data = { ...success, ...fields }
      return { order: { ...data, sign: digest(data) } }
    }),
  ])
    await assert.rejects(
      contractPayment({ channel: 'jsapi', order, ...patch } as never),
      RequestValidationError,
    )
})

test('查约与解约支持两种定位方式，拒绝错单号与非法协议状态', async () => {
  const get = sample('papay.queryContract'),
    remark = { contract_termination_remark: '关闭续费' }
  for (const selector of [byId, byCode]) {
    for (const contract_state of ['0', '1', '9']) {
      const fields = {
        ...get,
        contract_state,
        ...(contract_state === '1'
          ? { contract_terminated_time: '2026-12-12 12:00:00', contract_termination_mode: '3' }
          : {}),
      }
      assert.equal(
        (await clientFor(xml(fields, 'MD5')).papay.queryContract(selector)).contract_state,
        contract_state,
      )
    }
    const mismatch =
      'contract_id' in selector ? { contract_id: 'other' } : { contract_code: 'other' }
    await assert.rejects(
      clientFor(xml({ ...get, ...mismatch }, 'MD5')).papay.queryContract(selector),
      ResponseValidationError,
    )
    const done = sample('papay.deleteContract')
    await assert.rejects(
      clientFor(xml({ ...done, ...mismatch }, 'MD5')).papay.deleteContract({
        ...selector,
        ...remark,
      }),
      ResponseValidationError,
    )
    assert.equal(
      (await clientFor(xml(done, 'MD5')).papay.deleteContract({ ...selector, ...remark }))
        .contract_id,
      byId.contract_id,
    )
  }
  for (const params of [
    {},
    { ...byId, ...byCode },
    { ...byId, contract_code: 'a' },
    { plan_id: '1' },
    { contract_code: 'a' },
    { plan_id: 'a', contract_code: 'b' },
  ]) {
    await assert.rejects(clientFor('').papay.queryContract(params as never), RequestValidationError)
    await assert.rejects(
      clientFor('').papay.deleteContract({ ...params, ...remark } as never),
      RequestValidationError,
    )
  }
  for (const patch of [
    { contract_id: 'W'.repeat(33) },
    { contract_code: '!' },
    { plan_id: 'bad' },
    { request_serial: '001' },
    { contract_state: '2' },
    { openid: 'o'.repeat(129) },
    { contract_display_account: 'a'.repeat(129) },
    { contract_signed_time: 'not time' },
    { contract_expired_time: '2025-02-29 10:00:00' },
    { contract_termination_mode: '1' },
    { contract_state: '1', contract_terminated_time: 'bad' },
    { contract_state: '1', contract_termination_mode: '6' },
    { contract_state: '1', contract_termination_remark: 'x'.repeat(513) },
  ])
    await assert.rejects(
      clientFor(xml({ ...get, ...patch }, 'MD5')).papay.queryContract(byId),
      ResponseValidationError,
    )
})

test('扣款仅受理，默认注入 PAP。六个端点均不重放超时请求，观测不泄露 URL 或协议', async () => {
  let fields: Fields = {}
  await new PayV2Client({
    ...config,
    transport: {
      async send({ body }) {
        fields = parseXml(body).fields
        return new Response(xml({ ...base, contract_id: byId.contract_id }, 'MD5'))
      },
    },
  }).pay.papPayApply(apply)
  assert.equal(fields.trade_type, 'PAP')
  await assert.rejects(
    clientFor(xml({ ...base, contract_id: 'wrong' }, 'MD5')).pay.papPayApply(apply),
    ResponseValidationError,
  )
  const events: RequestDetails[] = []
  let sent = 0
  const pay = new PayV2Client({
    ...config,
    timeout: 250,
    onRequest: (event) => {
      events.push(event)
    },
    transport: {
      send(req) {
        sent++
        return new Promise<Response>((_, reject) =>
          req.signal.addEventListener('abort', () => reject(new Error(req.target))),
        )
      },
    },
  })
  await Promise.all(
    papaySamples.map(({ name, params }) => assert.rejects(invoke(pay, name, params), TimeoutError)),
  )
  assert.equal(sent, 6)
  assert.equal(events.length, 6)
  for (const { durationMs, operation, ...rest } of events) {
    assert(durationMs >= 0)
    assert(papaySamples.some((c) => operation === 'v2.' + c.name))
    assert.deepEqual(rest, { protocol: 'v2', attempt: 1 })
  }
})
