import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  medicalPaymentLaunch,
  PartnerClient,
  RequestValidationError,
  WeChatPay,
  type MedicalPaymentLaunchParams,
  type MedicalPaymentLaunchResult,
} from '../../src/index.js'
import { systemSources } from '../../src/auth/shared.js'
import {
  openJsapiMedicalPayment,
  openMiniappMedicalPayment,
  prepareMedicalPayment,
} from '../../examples/medical-frontend.js'
import { config, lines } from '../helpers.js'

const vectors = lines<{
  mode: 'merchant' | 'service_provider' | 'indirect'
  url: string
  useSub: boolean
  params: MedicalPaymentLaunchParams
  expected: MedicalPaymentLaunchResult
}>('medical-frontend')
const sub_appid = 'wx0000000000000202'

test('医保调起覆盖三种接入模式、两种渠道、三种支付类型及六份官方说明', () => {
  assert.equal(vectors.length, 18)
  assert.equal(new Set(vectors.map((v) => v.url)).size, 6)
  for (const mode of ['merchant', 'service_provider', 'indirect']) {
    for (const channel of ['miniapp', 'jsapi']) {
      const rows = vectors.filter((v) => v.mode === mode && v.params.channel === channel)
      assert.equal(new Set(rows.map((r) => r.url)).size, 1)
      assert.deepEqual(
        rows.map((r) => r.params.mix_pay_type),
        ['INSURANCE_ONLY', 'CASH_ONLY', 'CASH_AND_INSURANCE'],
      )
      const role = mode === 'merchant' ? 'merchant' : 'partner'
      assert(rows.every((r) => r.url.startsWith('https://pay.weixin.qq.com/doc/v3/' + role + '/')))
    }
  }
})

for (const { mode, useSub, params, expected } of vectors) {
  const { channel, mix_trade_no, mix_pay_type, payment } = params
  test(['医保调起', mode, channel, mix_pay_type].join(' '), async (t) => {
    const original = structuredClone(params)
    assert.deepEqual(medicalPaymentLaunch(params), expected)
    assert.deepEqual(params, original)
    // 使用固定时间和随机串，以独立 RSA 签名结果验证服务端示例中的应用选择及签名原文。
    const nonce = t.mock.method(systemSources, 'nonce', () => payment?.nonceStr)
    t.mock.method(systemSources, 'now', () => Number(payment?.timeStamp))
    const order = {
      mix_trade_no,
      mix_pay_type,
      mix_pay_status: 'MIX_PAY_CREATED' as const,
      self_pay_status:
        mix_pay_type === 'INSURANCE_ONLY'
          ? ('NO_SELF_PAY' as const)
          : ('SELF_PAY_CREATED' as const),
      med_ins_pay_status:
        mix_pay_type === 'CASH_ONLY'
          ? ('NO_MED_INS_PAY' as const)
          : ('MED_INS_PAY_CREATED' as const),
      appid: config.appId,
      ...(payment && { prepay_id: payment.package.slice('prepay_id='.length) }),
    }
    if (mode === 'merchant') {
      const launch = await prepareMedicalPayment(
        new WeChatPay(config),
        { ...order, openid: 'user' },
        channel,
      )
      assert.deepEqual(launch, expected)
    } else {
      const roles =
        mode === 'indirect'
          ? (['bank', 'payment_institution'] as const)
          : (['service_provider'] as const)
      for (const partnerType of roles) {
        const launch = await prepareMedicalPayment(
          new PartnerClient({ ...config, partnerType }),
          {
            ...order,
            sub_appid,
            ...(useSub ? { sub_openid: 'hospital-user' } : { openid: 'partner-user' }),
          },
          channel,
        )
        assert.deepEqual(launch, expected)
      }
    }
    assert.equal(
      nonce.mock.callCount(),
      mix_pay_type === 'INSURANCE_ONLY' ? 0 : mode === 'indirect' ? 2 : 1,
    )
  })
}

const insurance = {
  channel: 'miniapp',
  mix_trade_no: 'M2026',
  mix_pay_type: 'INSURANCE_ONLY',
} as const
const jsapi = vectors.find(
  (v) => v.params.channel === 'jsapi' && v.params.mix_pay_type === 'CASH_AND_INSURANCE',
)!.params
const miniapp = vectors.find(
  (v) => v.params.channel === 'miniapp' && v.params.mix_pay_type === 'CASH_ONLY',
)!.params

function invalid(value: unknown) {
  assert.throws(
    () => medicalPaymentLaunch(value as never),
    (error) =>
      error instanceof RequestValidationError &&
      error.operation === 'medicalPaymentLaunch' &&
      !JSON.stringify(error).includes('SECRET'),
  )
}

test('医保调起拒绝额外参数、访问器、错误渠道与混合单号，不记录敏感内容', () => {
  const mix_trade_no = 'M'.repeat(256)
  assert.deepEqual(medicalPaymentLaunch({ ...insurance, mix_trade_no }), {
    mixTradeNo: mix_trade_no,
  })
  let reads = 0
  const get = () => {
    reads++
    return 'SECRET'
  }
  for (const bad of [
    null,
    [],
    Object.create(insurance),
    { ...insurance, openid: 'SECRET' },
    Object.defineProperty({ ...insurance }, 'mix_trade_no', { get }),
    { ...miniapp, payment: Object.defineProperty({ ...miniapp.payment }, 'nonceStr', { get }) },
    { ...insurance, channel: 'app' },
    { ...insurance, mix_pay_type: 'UNKNOWN_MIX_PAY_TYPE' },
    ...['', '\n', 'abc xyz', mix_trade_no + 'x', null, 1].map((id) => ({
      ...insurance,
      mix_trade_no: id,
    })),
  ])
    invalid(bad)
  assert.equal(reads, 0)
})

test('纯医保不可附带签名，含自费必须有对应渠道和应用的完整签名结果', () => {
  for (const bad of [
    { ...insurance, payment: miniapp.payment },
    { ...insurance, payment: undefined },
    { ...insurance, appid: undefined },
    { ...insurance, channel: 'jsapi' },
    { ...insurance, channel: 'jsapi', appid: 'bad app' },
    { ...miniapp, payment: jsapi.payment },
    { ...miniapp, payment: undefined },
    { ...jsapi, payment: miniapp.payment },
    { ...jsapi, appid: 'wxOther' },
    { ...jsapi, payment: { ...jsapi.payment, sign: 'SECRET' } },
    { ...jsapi, payment: null },
  ])
    invalid(bad)
  for (const field of ['timeStamp', 'package', 'signType', 'nonceStr', 'paySign', 'appId']) {
    const payment: Record<string, unknown> = { ...jsapi.payment }
    delete payment[field]
    invalid({ ...jsapi, payment })
  }
})

test('医保自费签名检查时间戳、随机串、预支付凭据、RSA 类型和完整 Base64 长度', () => {
  for (const patch of [
    { timeStamp: '1798199000000' },
    { timeStamp: 1798199000 },
    { nonceStr: '' },
    { nonceStr: 'x'.repeat(33) },
    { nonceStr: 'a\nb' },
    { package: 'prepay_id=' },
    { package: 'prepay_id=' + 'x'.repeat(65) },
    { package: 'wxSECRET' },
    { package: 1 },
    { signType: 'MD5' },
    { paySign: 'SECRET' },
    { paySign: 'x'.repeat(256) },
    { paySign: '_'.repeat(344) },
    { paySign: 'a'.repeat(344) },
  ])
    invalid({ ...miniapp, payment: { ...miniapp.payment, ...patch } })
})

test('示例仅为等待支付且能确定用户归属的订单生成参数，缺失自费凭据时先查原单', async () => {
  const client = new PartnerClient(config)
  const order = {
    appid: config.appId,
    sub_appid,
    openid: 'user',
    mix_trade_no: 'M1',
    mix_pay_status: 'MIX_PAY_CREATED' as const,
    mix_pay_type: 'CASH_ONLY' as const,
    self_pay_status: 'SELF_PAY_CREATED' as const,
    med_ins_pay_status: 'NO_MED_INS_PAY' as const,
  }
  await assert.rejects(prepareMedicalPayment(client, order, 'jsapi'), /预支付/)
  await assert.rejects(
    prepareMedicalPayment(client, { ...order, mix_pay_status: 'MIX_PAY_FAIL' }, 'jsapi'),
    /状态/,
  )
  await assert.rejects(
    prepareMedicalPayment(client, { ...order, self_pay_status: 'SELF_PAY_SUCCESS' }, 'miniapp'),
    /状态/,
  )
  await assert.rejects(
    prepareMedicalPayment(
      client,
      { ...order, mix_pay_type: 'CASH_AND_INSURANCE', med_ins_pay_status: 'MED_INS_PAY_SUCCESS' },
      'miniapp',
    ),
    /状态/,
  )
  await assert.rejects(
    prepareMedicalPayment(client, { ...order, sub_openid: 'other' } as never, 'miniapp'),
    /归属/,
  )
  await assert.rejects(prepareMedicalPayment(new WeChatPay(config), order, 'miniapp'), /归属/)
})

test('小程序和公众号均在前端返回后触发原单查证', (t) => {
  const check = t.mock.fn()
  const mini = medicalPaymentLaunch(insurance)
  assert.throws(() => openMiniappMedicalPayment({}, mini, check), /升级/)
  openMiniappMedicalPayment(
    {
      requestMedicalInsurancePay({ complete, ...args }) {
        assert.deepEqual(args, mini)
        complete()
      },
    },
    mini,
    check,
  )
  const web = medicalPaymentLaunch({ ...insurance, channel: 'jsapi', appid: config.appId })
  openJsapiMedicalPayment(
    {
      invoke(name, args, callback) {
        assert.equal(name, 'requestMedicalInsurancePay')
        assert.deepEqual(args, { mixTradeNo: insurance.mix_trade_no, appid: config.appId })
        callback()
      },
    },
    web,
    check,
  )
  assert.equal(check.mock.callCount(), 2)
})
