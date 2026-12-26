import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import { test } from 'node:test'
import { chooseWXPayAfterReady } from '../../examples/channels.js'
import { Merchant } from '../../src/auth/merchant.js'
import {
  Frontend,
  type ChooseWXPayPayment,
  type PartnerChooseWXPayParams,
  type PartnerPaymentParams,
} from '../../src/frontend/index.js'
import {
  ConfigurationError,
  PartnerClient,
  RequestValidationError,
  WeChatPay,
} from '../../src/index.js'
import { config, lines, v } from '../helpers.js'

const vectors = lines<{
  role: 'merchant' | 'partner'
  params: PartnerChooseWXPayParams
  expected: ChooseWXPayPayment
  message: string
}>('choose-wx-pay')

test('公众号 JS-SDK 使用小写 timestamp，三种应用身份逐一核对独立签名', async () => {
  assert.equal(vectors.length, 3)
  for (const { role, params, expected, message } of vectors) {
    const { chooseWXPay } = new Frontend<PartnerPaymentParams>(new Merchant(config, role), {
      now: () => Number(expected.timestamp),
      nonce: () => expected.nonceStr,
    })
    const result = await chooseWXPay(params)
    assert.deepEqual(result, expected)
    assert.equal(
      message,
      [params.sub_appid ?? v.appId, result.timestamp, result.nonceStr, result.package, ''].join(
        '\n',
      ),
    )
    assert(
      verify(
        'RSA-SHA256',
        Buffer.from(message),
        v.merchantPublicKey,
        Buffer.from(result.paySign, 'base64'),
      ),
    )
    assert.equal(result.package, 'prepay_id=' + params.prepay_id)
    assert.equal(result.signType, 'RSA')
    assert(!('appId' in result))
    assert(!('timeStamp' in result))
  }
})

test('公众号 JS-SDK 调起不访问网络，页面授权和支付签名相互独立，完成后查原单', async () => {
  const options = {
    ...config,
    transport: {
      async send() {
        assert.fail('unexpected request')
      },
    },
  }
  for (const api of [new PartnerClient(options), new WeChatPay(options)]) {
    const { chooseWXPay } = api.frontend
    const payment = await chooseWXPay({ prepay_id: 'wxSdk' })
    const page = {
      appId: config.appId,
      timestamp: 1798200000,
      nonceStr: 'nonce-page',
      signature: 'page-permission-signature',
    }
    const calls: string[] = []
    let ready: (() => void) | undefined
    let complete: (() => void) | undefined
    chooseWXPayAfterReady(
      {
        config(value) {
          assert.deepEqual(value, { ...page, jsApiList: ['chooseWXPay'] })
          calls.push('config')
        },
        ready(callback) {
          ready = callback
          calls.push('ready')
        },
        chooseWXPay({ complete: done, ...request }) {
          assert.deepEqual(request, payment)
          complete = done
          calls.push('chooseWXPay')
        },
      },
      page,
      payment,
      () => calls.push('query'),
    )
    assert.deepEqual(calls, ['config', 'ready'])
    ready!()
    assert.deepEqual(calls, ['config', 'ready', 'chooseWXPay'])
    complete!()
    assert.deepEqual(calls, ['config', 'ready', 'chooseWXPay', 'query'])
  }
})

test('公众号 JS-SDK 禁止交叉使用商户、平台、时间戳、签名、访问器和未声明字段', async () => {
  const partner = new PartnerClient(config).frontend
  const merchant = new WeChatPay(config).frontend
  const prepay_id = 'wxTest'
  for (const extra of [
    { channel: 'jsapi' },
    { platform: 'ios' },
    { sub_mchid: v.mchId },
    { appId: v.appId },
    { paySign: 'x' },
    { timestamp: '123' },
    { sub_appid: '' },
    { sub_appid: undefined },
    { prepay_id: '' },
    { prepay_id: '\n' },
    { prepay_id: 'a'.repeat(65) },
  ]) {
    for (const api of [merchant, partner])
      await assert.rejects(
        api.chooseWXPay({ prepay_id, ...extra } as never),
        RequestValidationError,
      )
  }
  let reads = 0
  const getter = {
    get prepay_id() {
      reads++
      return prepay_id
    },
  }
  await assert.rejects(merchant.chooseWXPay(getter), RequestValidationError)
  assert.equal(reads, 0)
  const hidden = Object.defineProperty({ prepay_id }, 'sub_appid', { value: 'wxSub' })
  await assert.rejects(merchant.chooseWXPay(hidden), RequestValidationError)
  const signed = await partner.chooseWXPay(hidden)
  assert(
    verify(
      'RSA-SHA256',
      Buffer.from(['wxSub', signed.timestamp, signed.nonceStr, signed.package, ''].join('\n')),
      v.merchantPublicKey,
      Buffer.from(signed.paySign, 'base64'),
    ),
  )
  const { appId: _app, ...missing } = config
  await assert.rejects(
    new WeChatPay(missing).frontend.chooseWXPay({ prepay_id }),
    ConfigurationError,
  )
})
