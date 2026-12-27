import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import {
  CallbackError,
  ConfigurationError,
  Notifications,
  type Scenario,
} from '../../src/callbacks/index.js'
import { fixed, headersFor, notificationConfig, samples, v } from '../helpers.js'
const notifications = new Notifications(notificationConfig)

for (const sample of samples) {
  test('独立回调向量 ' + sample.scenario + ' ' + sample.event, async (t) => {
    t.mock.method(Date, 'now', () => fixed.now() * 1000)
    const { scenario, headers, raw, invalidRaw } = sample
    const input = { scenario, headers, rawBody: Buffer.from(raw) }
    const data = await notifications.parse(input)
    assert.equal(data.event_type, sample.event)
    assert.deepEqual(data, { ...JSON.parse(raw), plaintext: sample.plaintext })
    await assert.rejects(notifications.parse({ ...input, rawBody: Buffer.from(invalidRaw) }), {
      code: 'SIGNATURE',
    })
    await assert.rejects(
      notifications.parse({
        ...input,
        scenario:
          scenario.endsWith('payment') || scenario.endsWith('parking_entry') ? 'refund' : 'payment',
      }),
      { code: scenario.endsWith('combine') ? 'RESOURCE' : 'ENVELOPE' },
    )
    const partner = scenario.startsWith('partner_')
    const other = (
      partner ? scenario.replace(/^partner_(?:ecommerce_|brand_)?/, '') : 'partner_' + scenario
    ) as Scenario
    if (scenario === 'medical_payment' || scenario === 'partner_medical_payment') {
      // 医保通知不含接收方商户号，须按可信入口配置验签解密，并核对应用。
      await assert.rejects(notifications.parse({ ...input, scenario: other }), { code: 'RESOURCE' })
      await assert.rejects(
        new Notifications({ ...notificationConfig, appId: 'wxOther' }).parse(input),
        { code: 'RESOURCE' },
      )
    } else if (scenario.startsWith('partner_invoice_')) {
      const alternate =
        scenario === 'partner_invoice_title' ? 'partner_invoice_issue' : 'partner_invoice_title'
      await assert.rejects(notifications.parse({ ...input, scenario: alternate }), {
        code: 'ENVELOPE',
      })
      await assert.rejects(
        new Notifications({ ...notificationConfig, mchId: '999' }).parse(input),
        { code: 'RESOURCE' },
      )
    } else if (scenario === 'partner_parking_fee') {
      // 查费是同步请求，明文没有商户身份。只能通过可信入口选择查费商户。
      await assert.rejects(notifications.parse({ ...input, scenario: 'partner_parking_entry' }), {
        code: 'ENVELOPE',
      })
    } else if (scenario === 'parking_entry' && sample.event === 'TRANSACTION.SUCCESS') {
      // 直连示例沿用交易成功的事件名，必须同时校验明文内容。
      await assert.rejects(notifications.parse({ ...input, scenario: 'parking_payment' }), {
        code: 'RESOURCE',
      })
      await assert.rejects(notifications.parse({ ...input, scenario: 'partner_parking_entry' }), {
        code: 'ENVELOPE',
      })
      await assert.rejects(
        new Notifications({ ...notificationConfig, mchId: '999' }).parse(input),
        { code: 'RESOURCE' },
      )
    } else if (
      scenario === 'transfer' ||
      scenario === 'transfer_authorization' ||
      scenario === 'transfer_batch'
    ) {
      const alternate = scenario === 'transfer' ? 'transfer_authorization' : 'transfer'
      await assert.rejects(notifications.parse({ ...input, scenario: alternate }), {
        code: 'ENVELOPE',
      })
      const mismatch =
        scenario === 'transfer_authorization' ? { appId: 'wxOther' } : { mchId: '999' }
      await assert.rejects(new Notifications({ ...notificationConfig, ...mismatch }).parse(input), {
        code: 'RESOURCE',
      })
    } else if (scenario === 'partner_ecommerce_withdrawal') {
      await assert.rejects(notifications.parse({ ...input, scenario: 'partner_refund' }), {
        code: 'ENVELOPE',
      })
      await assert.rejects(
        new Notifications({ ...notificationConfig, mchId: '999' }).parse(input),
        { code: 'RESOURCE' },
      )
    } else if (scenario === 'partner_delivery_plan' || scenario === 'partner_product_coupon') {
      const alternate =
        scenario === 'partner_delivery_plan' ? 'partner_product_coupon' : 'partner_delivery_plan'
      await assert.rejects(notifications.parse({ ...input, scenario: alternate }), {
        code: 'ENVELOPE',
      })
      if (sample.event === 'PRODUCT_COUPON_SP.SEND')
        await assert.rejects(
          new Notifications({ ...notificationConfig, appId: 'wxOther' }).parse(input),
          {
            code: 'RESOURCE',
          },
        )
    } else if (scenario === 'partner_brand_member') {
      // 四种事件共用会员模板回调地址。明文不带服务商号，兑券额外核对模板应用。
      await assert.rejects(
        notifications.parse({ ...input, scenario: 'partner_brand_profitsharing' }),
        { code: 'ENVELOPE' },
      )
      if (sample.plaintext.appid !== undefined)
        await assert.rejects(
          new Notifications({ ...notificationConfig, appId: 'wxOther' }).parse(input),
          { code: 'RESOURCE' },
        )
    } else if (scenario === 'partner_legacy_violation') {
      for (const other of ['partner_merchant_notify', 'partner_complaint'] as const)
        await assert.rejects(notifications.parse({ ...input, scenario: other }), {
          code: 'ENVELOPE',
        })
    } else if (scenario === 'partner_merchant_notify') {
      // 订阅通知无直连场景，且官方示例明文不含服务商号。
      await assert.rejects(notifications.parse({ ...input, scenario: 'partner_payment' }), {
        code: 'ENVELOPE',
      })
    } else if (scenario.endsWith('favor_use') || scenario.includes('business_circle_')) {
      // 两种角色的通知结构相同。可信配置须绑定实际商圈或批次创建方。
      assert.deepEqual(await notifications.parse({ ...input, scenario: other }), data)
      await assert.rejects(
        new Notifications({ ...notificationConfig, mchId: '999' }).parse(input),
        { code: 'RESOURCE' },
      )
    } else if (scenario.endsWith('security') || scenario.endsWith('complaint')) {
      // 安全测试和投诉通知都不含商户号，场景与密钥由可信路由确定。
      assert.deepEqual(await notifications.parse({ ...input, scenario: other }), data)
    } else {
      await assert.rejects(notifications.parse({ ...input, scenario: other }), { code: 'RESOURCE' })
      await assert.rejects(
        new Notifications({ ...notificationConfig, mchId: '999' }).parse(input),
        {
          code: 'RESOURCE',
        },
      )
    }
    if (
      scenario === 'partner_invoice_title' ||
      scenario === 'partner_invoice_issue' ||
      scenario === 'partner_invoice_reverse' ||
      scenario === 'partner_invoice_insert' ||
      scenario === 'partner_invoice_discard' ||
      scenario === 'partner_medical_payment' ||
      scenario === 'partner_mobile_plus_contract' ||
      scenario === 'partner_mobile_plus_payment' ||
      scenario === 'partner_parking_entry' ||
      scenario === 'partner_parking_payment' ||
      scenario === 'partner_pay_score_order' ||
      scenario === 'partner_traffic_refund' ||
      scenario === 'partner_payment' ||
      scenario === 'partner_ecommerce_payment' ||
      scenario === 'partner_ecommerce_refund' ||
      scenario === 'partner_ecommerce_profitsharing' ||
      scenario === 'partner_brand_profitsharing' ||
      scenario === 'partner_ecommerce_withdrawal' ||
      scenario === 'partner_refund' ||
      scenario === 'partner_profitsharing' ||
      scenario === 'partner_legacy_violation' ||
      scenario === 'partner_merchant_notify' ||
      scenario === 'partner_business_circle_authorization' ||
      scenario === 'partner_business_circle_payment' ||
      scenario === 'partner_business_circle_refund'
    ) {
      const subMchId =
        scenario === 'partner_merchant_notify'
          ? (sample.plaintext.message_content as { merchant_code: string }).merchant_code
          : String(
              scenario.startsWith('partner_business_circle_')
                ? sample.plaintext.mchid
                : sample.plaintext.sub_mchid,
            )
      const request = { ...input, scenario }
      assert.deepEqual(await notifications.parse({ ...request, subMchId }), data)
      await assert.rejects(notifications.parse({ ...request, subMchId: '999' }), {
        code: 'RESOURCE',
      })
      for (const extra of [
        { sub_mchid: '999' },
        { subMchId: undefined },
        { subMchId: '' },
        { subMchId: 'bad' },
        { subMchId: 999 },
        { subMchId, other: true },
      ]) {
        await assert.rejects(notifications.parse({ ...input, ...extra } as never), {
          code: 'INPUT',
        })
      }
      const bound = notifications.forSubMerchant(subMchId)
      const { parse } = bound
      assert.deepEqual(await parse(request), data)
      await assert.rejects(notifications.forSubMerchant('999').parse(request), { code: 'RESOURCE' })
      await assert.rejects(parse({ ...request, subMchId } as never), { code: 'INPUT' })
      await assert.rejects(parse({ ...request, sub_mchid: '999' } as never), { code: 'INPUT' })
      assert.deepEqual(bound.acknowledge(), notifications.acknowledge())
      assert.deepEqual(bound.reject(), notifications.reject())
    } else if (scenario === 'partner_combine' || scenario === 'partner_ecommerce_combine') {
      await assert.rejects(notifications.forSubMerchant('999').parse({ ...input, scenario }), {
        code: 'RESOURCE',
      })
    } else {
      // @ts-expect-error 此类场景不接受子商户号。
      await assert.rejects(notifications.parse({ ...input, subMchId: '999' }), { code: 'INPUT' })
      await assert.rejects(notifications.forSubMerchant('999').parse(input as never), {
        code: 'INPUT',
      })
    }
    await assert.rejects(
      new Notifications({ ...notificationConfig, apiV3Key: 'a'.repeat(32) }).parse(input),
      { code: 'DECRYPTION' },
    )
  })
}
test('固定子商户入口在绑定时拒绝空配置，通知选项不读取访问器', async () => {
  const { forSubMerchant, parse } = notifications
  for (const value of [undefined, null, '', ' ', 'invalid', '1'.repeat(33), 123]) {
    assert.throws(() => forSubMerchant(value as never), {
      name: 'ConfigurationError',
      field: 'subMchId',
    })
  }
  const input = { scenario: 'partner_payment', headers: {}, rawBody: Buffer.from('bad') } as const
  const accessor = Object.defineProperty({ ...input }, 'subMchId', {
    get: () => assert.fail('不得执行用户访问器'),
  })
  const hidden = Object.defineProperty({ ...input }, 'sub_mchid', { value: '999' })
  for (const request of [accessor, hidden, null, { ...input, scenario: 'unknown' }]) {
    await assert.rejects(parse(request as never), { code: 'INPUT' })
  }
})

function parse(raw: string, scenario: Scenario = 'payment') {
  return notifications.parse({ scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) })
}
test('通知的签名头、序列号、时间和字节不可篡改', async () => {
  const raw = samples[0]!.raw
  const now = Math.floor(Date.now() / 1000)
  const original = headersFor(raw)
  const rawBody = Buffer.from(raw)
  for (const headers of [
    {},
    { ...original, 'Wechatpay-Signature': '' },
    { ...original, 'wechatpay-nonce': 'duplicated' },
    { ...original, 'Wechatpay-Serial': ['1', '2'] },
    headersFor(raw, now, 'FFFFFFFF'),
    headersFor(raw, now - 500),
    { ...original, 'Wechatpay-Signature-Type': 'unknown' },
    { ...original, 'Wechatpay-Signature': 'WECHATPAY/SIGNTEST/test' },
    new Headers([
      ...(Object.entries(original) as [string, string][]),
      ['Wechatpay-Nonce', 'another'],
    ]),
  ]) {
    await assert.rejects(notifications.parse({ scenario: 'payment', headers, rawBody }), {
      code: 'SIGNATURE',
    })
  }
  await assert.rejects(
    notifications.parse({
      scenario: 'payment',
      headers: original,
      rawBody: Buffer.from(JSON.stringify(JSON.parse(raw), null, 2)),
    }),
    { code: 'SIGNATURE' },
  )
  await assert.rejects(
    notifications.parse({ scenario: 'payment', headers: original, rawBody: Buffer.alloc(2100000) }),
    { code: 'INPUT' },
  )
  assert.throws(
    () => new Notifications({ ...notificationConfig, apiV3Key: '密'.repeat(32) }),
    ConfigurationError,
  )
  const cert = new Notifications({
    ...notificationConfig,
    platformKeys: [
      ...notificationConfig.platformKeys,
      { kind: 'certificate', certificate: v.certificate },
    ],
  })
  assert.equal(
    (await cert.parse({ scenario: 'payment', headers: headersFor(raw, now, 'ABCD1234'), rawBody }))
      .event_type,
    'TRANSACTION.SUCCESS',
  )
})
test('通过平台签名后仍校验信封、密文认证和明文业务条件', async () => {
  const env = JSON.parse(samples[0]!.raw)
  for (const other of [
    { id: '' },
    { event_type: 'UNKNOWN' },
    { resource_type: 'other' },
    { resource: {} },
    { resource: { ...env.resource, algorithm: 'other' } },
    { resource: { ...env.resource, original_type: 'refund' } },
  ]) {
    await assert.rejects(parse(JSON.stringify({ ...env, ...other })), { code: 'ENVELOPE' })
  }
  await assert.rejects(parse('{'), { code: 'ENVELOPE' })
  for (const patch of [
    { ciphertext: 'a!' },
    { associated_data: 'wrong' },
    { nonce: 'abc111111111' },
  ]) {
    await assert.rejects(
      parse(JSON.stringify({ ...env, resource: { ...env.resource, ...patch } })),
      { code: 'DECRYPTION' },
    )
  }
  const damaged = Buffer.from(env.resource.ciphertext, 'base64')
  damaged[damaged.length - 1] = damaged.at(-1)! ^ 1
  await assert.rejects(
    parse(
      JSON.stringify({
        ...env,
        resource: { ...env.resource, ciphertext: damaged.toString('base64') },
      }),
    ),
    { code: 'DECRYPTION' },
  )
  for (const [index, patch] of [
    [0, { trade_state: 'CLOSED' }],
    [0, { amount: { total: -1 } }],
    [0, { out_trade_no: '' }],
    [1, { refund_status: 'ABNORMAL' }],
    [2, { refund_id: undefined }],
  ] as const) {
    const sample = samples[index]!
    await assert.rejects(parseResource(sample, JSON.stringify({ ...sample.plaintext, ...patch })), {
      code: 'RESOURCE',
    })
  }
})
test('返回统一应答，绝不回显正文或密钥', async () => {
  assert.deepEqual(notifications.acknowledge(), { status: 204, headers: {}, body: null })
  const rejected = notifications.reject()
  assert.equal(rejected.status, 500)
  assert.deepEqual(JSON.parse(rejected.body), { code: 'FAIL', message: '处理失败' })
  await assert.rejects(
    parse('private-data'),
    (error) => error instanceof CallbackError && !JSON.stringify(error).includes('private-data'),
  )
})

test('已验签的通知信封和解密后的正文均不允许字段重名', async () => {
  const payment = samples[0]!
  await assert.rejects(parse('{"id":"other",' + payment.raw.slice(1)), { code: 'ENVELOPE' })
  await assert.rejects(
    parseResource(
      payment,
      '{"transaction_id":"other",' + JSON.stringify(payment.plaintext).slice(1),
    ),
    { code: 'DECRYPTION' },
  )
})

function parseResource(sample: (typeof samples)[number], plain: string) {
  const data = JSON.parse(sample.raw)
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(data.resource.associated_data ?? ''))
  const ciphertext = Buffer.concat([
    cipher.update(plain),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return parse(
    JSON.stringify({ ...data, resource: { ...data.resource, nonce, ciphertext } }),
    sample.scenario,
  )
}

test('存量商家转账到零钱按事件选择明文，核对批次终态、商户及明细汇总', async () => {
  const finished = samples.find((item) => item.event === 'MCHTRANSFER.BATCH.FINISHED')!
  const closed = samples.find((item) => item.event === 'MCHTRANSFER.BATCH.CLOSED')!
  for (const sample of [finished, closed]) {
    const send = (patch: object) =>
      parseResource(sample, JSON.stringify({ ...sample.plaintext, ...patch }))
    for (const patch of [
      { mchid: '999' },
      { mch_id: v.mchId },
      { sub_mchid: '999' },
      { sp_mchid: v.mchId },
      { appid: 'wxOther' },
      { out_batch_no: 'A'.repeat(33) },
      { batch_id: '1'.repeat(65) },
      { batch_status: 'PROCESSING' },
      { total_num: 0 },
      { total_num: 3001 },
      { total_amount: 12.1 },
      { total_amount: 0 },
      { update_time: '2026-02-30T12:30:00Z' },
    ])
      await assert.rejects(send(patch), { code: 'RESOURCE' })
    // 另一张明文表本身合法，仍要校验外层事件与解密后的状态是否一致。
    const other = sample === finished ? closed : finished
    await assert.rejects(parseResource(sample, JSON.stringify(other.plaintext)), {
      code: 'RESOURCE',
    })
    if (sample === finished) {
      for (const patch of [
        { success_amount: undefined },
        { success_num: undefined },
        { fail_amount: undefined },
        { fail_num: undefined },
        { fail_amount: -1 },
        { success_num: '2' },
        { total_num: 4 },
        { fail_amount: 129 },
        { close_reason: 'OVERDUE_CLOSE' },
        { success_num: 0, fail_num: 3 },
        { success_num: 3, fail_num: 0 },
      ])
        await assert.rejects(send(patch), { code: 'RESOURCE' })
      // 完成表未列 mchid，示例有该字段。全部失败也属于处理完成。
      const event = await send({
        mchid: undefined,
        success_num: 0,
        success_amount: 0,
        fail_num: 3,
        fail_amount: 450,
      })
      assert.equal(event.plaintext.mchid, undefined)
      assert.equal(event.plaintext.batch_status, 'FINISHED')
    } else {
      for (const patch of [
        { mchid: undefined },
        { close_reason: undefined },
        { close_reason: 'X'.repeat(65) },
        { success_num: 0 },
        { fail_amount: 0 },
      ])
        await assert.rejects(send(patch), { code: 'RESOURCE' })
      assert.equal(
        (await send({ close_reason: 'NEW_REASON' })).plaintext.close_reason,
        'NEW_REASON',
      )
    }
  }
})

test('服务商通知拒绝缺失、混用或冲突的身份及异常金额', async () => {
  for (const sample of samples.filter(
    (s) => s.scenario === 'partner_payment' || s.scenario === 'partner_refund',
  )) {
    for (const patch of [
      { sp_mchid: undefined },
      { sub_mchid: undefined },
      { sub_mchid: 'invalid' },
      { sub_mchid: v.mchId },
      { mch_id: v.mchId },
      { mchid: v.mchId },
      { amount: { ...(sample.plaintext.amount as object), payer_total: 126 } },
      ...(sample.scenario === 'partner_payment'
        ? [{ sub_appid: undefined }, { payer: { openid: 'other' } }, { trade_state: 'CLOSED' }]
        : [{ refund_status: 'UNKNOWN' }]),
    ]) {
      await assert.rejects(
        parseResource(sample, JSON.stringify({ ...sample.plaintext, ...patch })),
        {
          code: 'RESOURCE',
        },
      )
    }
  }
})

test('支付通知的优惠券名称可以省略，券 ID 仍然必填', async () => {
  const sample = samples[0]!
  const coupon = { coupon_id: 'coupon1', amount: 3 }
  const send = (item: object) =>
    parseResource(
      sample,
      JSON.stringify({
        ...sample.plaintext,
        amount: { total: 125, payer_total: 122, currency: 'CNY', payer_currency: 'CNY' },
        promotion_detail: [item],
      }),
    )
  for (const item of [coupon, { ...coupon, name: '优惠' }]) {
    const event = await send(item)
    assert.deepEqual(event.plaintext.promotion_detail, [item])
  }
  await assert.rejects(send({ amount: 3 }), { code: 'RESOURCE' })
  await assert.rejects(send({ ...coupon, currency: 'USD' }), { code: 'RESOURCE' })
  await assert.rejects(send({ ...coupon, amount: 4 }), { code: 'RESOURCE' })
  await assert.rejects(send({ ...coupon, merchant_contribute: 4 }), { code: 'RESOURCE' })
  await assert.rejects(send({ ...coupon, merchant_contribute: 2, other_contribute: 1 }), {
    code: 'RESOURCE',
  })
})

test('通知明文按原 JSON 校验金额和标识，拒绝舍入，保留扩展值', async () => {
  const payment = samples[0]!,
    refund = samples[1]!
  for (const sample of [payment, refund]) {
    const raw = JSON.stringify(sample.plaintext)
    const id = String(sample.plaintext.transaction_id)
    for (const invalid of [
      raw.replace('"payer_total":125', '"payer_total":126'),
      raw.replace('"payer_total":125', '"payer_total":1e-400'),
      raw.replace('"total":125', '"total":125.0000000000000001'),
      raw.replace(JSON.stringify(id), id),
    ]) {
      assert.notEqual(invalid, raw)
      await assert.rejects(parseResource(sample, invalid), { code: 'RESOURCE' })
    }
    const event = await parseResource(sample, raw.slice(0, -1) + ',"extension":9007199254740993}')
    assert.equal(event.plaintext.extension, '9007199254740993')
  }
  const check = (patch: object) =>
    parseResource(
      refund,
      JSON.stringify({
        ...refund.plaintext,
        amount: { ...(refund.plaintext.amount as object), ...patch },
      }),
    )
  for (const invalid of [
    { refund: 126 },
    { payer_refund: 51 },
    { payer_refund: 41, payer_total: 40 },
    { currency: 'USD' },
  ]) {
    await assert.rejects(check(invalid), { code: 'RESOURCE' })
  }
  assert.equal((await check({ payer_total: 0, payer_refund: 0 })).event_type, 'REFUND.SUCCESS')
  assert.equal((await check({ currency: 'CNY' })).event_type, 'REFUND.SUCCESS')
  assert.equal(
    (
      await parseResource(
        payment,
        JSON.stringify(payment.plaintext).replace('"payer_total":125', '"payer_total":0'),
      )
    ).event_type,
    'TRANSACTION.SUCCESS',
  )
})

test('APP 与 H5 复用普通支付和退款通知，按角色、订单与交易号关联', async () => {
  for (const prefix of ['', 'partner_']) {
    const payment = samples.find((x) => x.scenario === prefix + 'payment')!
    const refund = samples.find(
      (x) => x.scenario === prefix + 'refund' && x.event === 'REFUND.SUCCESS',
    )!
    for (const trade_type of ['APP', 'MWEB']) {
      const order = await parseResource(
        payment,
        JSON.stringify({ ...payment.plaintext, trade_type }),
      )
      assert.equal(order.plaintext.trade_type, trade_type)
      const event = await parseResource(refund, JSON.stringify(refund.plaintext))
      for (const key of [
        'out_trade_no',
        'transaction_id',
        ...(prefix ? ['sub_mchid', 'sp_mchid'] : ['mchid']),
      ])
        assert.equal(event.plaintext[key], order.plaintext[key])
    }
  }
})

for (const prefix of ['', 'partner_'] as const) {
  test(prefix + '普通与合单支付核对接收端指定的发起方 AppID，兼容按商户号接收', async () => {
    const { appId, ...merchant } = notificationConfig
    const byMerchant = new Notifications(merchant)
    const other = new Notifications({ ...merchant, appId: 'wxOther' })
    for (const kind of ['payment', 'combine'] as const) {
      const scenario = `${prefix}${kind}` as const
      const { raw } = samples.find((item) => item.scenario === scenario)!
      const request = { scenario, headers: headersFor(raw), rawBody: Buffer.from(raw) }
      const received = await byMerchant.parse(request)
      const field = kind === 'combine' ? 'combine_appid' : prefix ? 'sp_appid' : 'appid'
      assert.equal(received.plaintext[field], appId)
      assert.deepEqual(await notifications.parse(request), received)
      await assert.rejects(other.parse(request), { code: 'RESOURCE' })
    }
  })

  test(prefix + '普通支付拒绝越界标识、畸形完成时间及超长附加信息', async () => {
    const sample = samples.find((s) => s.scenario === prefix + 'payment')!
    const send = (patch: object) =>
      parseResource(sample, JSON.stringify({ ...sample.plaintext, ...patch }))
    for (const patch of [
      { out_trade_no: 'T'.repeat(33) },
      { transaction_id: '2'.repeat(33) },
      { trade_type: 'x'.repeat(17) },
      { trade_state_desc: 'x'.repeat(257) },
      { bank_type: 'x'.repeat(33) },
      { success_time: '2026-02-29T00:30:45Z' },
      { attach: 'x'.repeat(129) },
      { payer: { [prefix ? 'sp_openid' : 'openid']: 'x'.repeat(129) } },
    ])
      await assert.rejects(send(patch), { code: 'RESOURCE' })
    assert.equal((await send({ attach: 'x'.repeat(128) })).plaintext.attach, 'x'.repeat(128))
  })

  test(prefix + '普通退款成功时间与状态同步，验证原单号和到账账户的上限', async () => {
    for (const sample of samples.filter((s) => s.scenario === prefix + 'refund')) {
      const send = (patch: object) =>
        parseResource(sample, JSON.stringify({ ...sample.plaintext, ...patch }))
      const success = sample.event === 'REFUND.SUCCESS'
      for (const patch of [
        { success_time: success ? undefined : '2026-12-25T19:45:00+08:00' },
        { success_time: '2026-13-31T19:00:00Z' },
        { out_trade_no: 'T'.repeat(33) },
        { out_refund_no: 'R'.repeat(65) },
        { transaction_id: '4'.repeat(33) },
        { refund_id: '5'.repeat(33) },
        { user_received_account: 'x'.repeat(65) },
      ])
        await assert.rejects(send(patch), { code: 'RESOURCE' })
      const max = 'R'.repeat(64)
      assert.equal((await send({ out_refund_no: max })).plaintext.out_refund_no, max)
    }
  })
}

test('按通知场景核对普通回调信封的编号、时间与摘要，分别验证上下界', async () => {
  for (const scenario of [
    'payment',
    'partner_payment',
    'combine',
    'partner_combine',
    'refund',
    'partner_refund',
    'security',
    'partner_security',
    'profitsharing',
    'partner_profitsharing',
    'transfer',
    'transfer_authorization',
  ] as const) {
    const env = JSON.parse(samples.find((s) => s.scenario === scenario)!.raw)
    const send = (patch: object) => parse(JSON.stringify({ ...env, ...patch }), scenario)
    const limit = scenario.endsWith('refund') ? 16 : 64
    const summary = '验'.repeat(limit)
    const id = 'i'.repeat(36)
    const create_time = '2026-12-25T19:40:00.123456+08:00'
    assert.equal((await send({ summary, id, create_time })).summary, summary)
    for (const patch of [
      { id: id + 'x' },
      { summary: summary + 'x' },
      { create_time: 'not a date' },
      { create_time: '2026-12-25T19:40:00.1234567+08:00' },
    ])
      await assert.rejects(send(patch), { code: 'ENVELOPE' })
  }
})
