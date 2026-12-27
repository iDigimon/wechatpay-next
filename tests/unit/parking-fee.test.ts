import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import { test } from 'node:test'
import {
  ParkingFeeResponder,
  Notifications,
  type ParkingFeeResult,
  type ParkingFeeReply,
  type ParkingFeeSuccess,
} from '../../src/callbacks/index.js'
import { ConfigurationError, RequestValidationError, TimeoutError } from '../../src/index.js'
import { v, config, notificationConfig, headersFor, samples } from '../helpers.js'

const settings = {
  ...config,
  ...notificationConfig,
  parkingInfoScvUrl: 'https://merchant.example/Pay/fee%20query',
}
const responder = new ParkingFeeResponder(settings)
test('查费通知沿用不可枚举的密钥与平台材料', () => {
  const input = Object.defineProperties(
    { ...settings },
    {
      apiV3Key: { value: settings.apiV3Key, enumerable: false },
      platformKeys: { value: settings.platformKeys, enumerable: false },
    },
  )
  assert.doesNotThrow(() => new ParkingFeeResponder(input))
})
const sample = samples.find((s) => s.scenario === 'partner_parking_fee')!
const request = (raw = sample.raw) => ({ headers: headersFor(raw), rawBody: Buffer.from(raw) })
const success: ParkingFeeSuccess = {
  code: 'SUCCESS',
  message: '',
  total_amount: 1500,
  parking_timestamp: 3600,
  parking_state: 'PARKING_STATUS_PARKING',
  pay_state: 'PAY_STATUS_UNPAID',
  paid_amount: 400,
  payable_amount: 1100,
  next_raise_price: 2000,
  next_raise_timestamp: 1798203000,
  allowed_exit_timestamp: 900,
}

function check(reply: ParkingFeeReply, result: ParkingFeeResult) {
  assert.equal(reply.status, 200)
  assert.equal(reply.headers['Content-Type'], 'application/json')
  assert.equal(reply.body, JSON.stringify(result))
  const auth = reply.headers.Authorization
  assert.match(auth, /^WECHATPAY2-SHA256-RSA2048 /)
  const fields = Object.fromEntries([...auth.matchAll(/(\w+)="([^"]+)"/g)].map((m) => [m[1], m[2]]))
  assert.equal(fields.mchid, config.mchId)
  assert.equal(fields.serial_no, config.merchantSerialNo)
  assert.match(fields.nonce_str!, /^[a-f0-9]{32}$/)
  assert(Math.abs(Number(fields.timestamp) - Date.now() / 1000) < 10)
  const signed = [
    'POST',
    '/Pay/fee%20query',
    fields.timestamp,
    fields.nonce_str,
    reply.body,
    '',
  ].join('\n')
  function verifyBody(data: string) {
    return verify(
      'RSA-SHA256',
      Buffer.from(data),
      v.merchantPublicKey,
      Buffer.from(fields.signature!, 'base64'),
    )
  }
  assert(verifyBody(signed))
  for (const bad of [
    signed.replace('POST', 'GET'),
    signed.replace('/Pay/fee%20query', settings.parkingInfoScvUrl),
    signed.slice(0, -1),
    signed + ' ',
  ])
    assert(!verifyBody(bad))
  return fields.nonce_str
}
test('同步查费按登记路径和原始响应字节签名，同一入场单每次读取实时状态', async () => {
  const { respond } = responder
  const input = request()
  const first = await respond(input, async (event, signal) => {
    assert.equal(signal.aborted, false)
    assert.equal(event.event_type, 'PARKING_FEE.QUERY_TRANS_INFO')
    assert.deepEqual(event.plaintext, sample.plaintext)
    return success
  })
  const nonce = check(first, success)
  const paid = {
    ...success,
    paid_amount: 1500,
    payable_amount: 0,
    pay_state: 'PAY_STATUS_PAID',
  } as const
  assert.notEqual(check(await respond(input, () => paid), paid), nonce)
  const waived = { ...paid, paid_amount: 0, message: '全免' }
  check(await respond(input, () => waived), waived)
  const failure = { code: 'FAIL', message: '停车单不存在' } as const
  check(await respond(input, () => failure), failure)
})
test('同步查费拒绝错误配置、签名、错场景、可覆盖的身份及伪造摘要，不触发费用查询', async () => {
  for (const parkingInfoScvUrl of [
    '',
    'http://parking.example/a',
    'https://user@parking.example/',
    'https://parking.example/?x=1',
    'https://parking.example/#a',
  ]) {
    assert.throws(
      () => new ParkingFeeResponder({ ...settings, parkingInfoScvUrl }),
      ConfigurationError,
    )
  }
  assert.throws(() => new Notifications(settings), ConfigurationError)
  assert.throws(
    () => new ParkingFeeResponder({ ...settings, merchantPrivateKey: 'bad' }),
    ConfigurationError,
  )
  let calls = 0
  const lookup = () => {
    calls++
    return success
  }
  const input = request()
  await assert.rejects(
    responder.respond({ ...input, rawBody: Buffer.from(sample.invalidRaw) }, lookup),
    { code: 'SIGNATURE' },
  )
  await assert.rejects(
    responder.respond(request(sample.raw.replace('停车缴费查询交易信息', '其他')), lookup),
    { code: 'ENVELOPE' },
  )
  await assert.rejects(responder.respond(request(samples[0]!.raw), lookup), { code: 'ENVELOPE' })
  for (const key of ['scenario', 'url', 'subMchId', 'method']) {
    await assert.rejects(responder.respond({ ...input, [key]: 'unexpected' }, lookup), {
      code: 'INPUT',
    })
  }
  for (const n of [0, 3001, 1.5, NaN])
    await assert.rejects(responder.respond(input, lookup, n), { code: 'INPUT' })
  assert.equal(calls, 0)
})
test('支付状态、金额、时长及业务失败应答不符合字段表时拒绝签名', async () => {
  const input = request()
  for (const patch of [
    { code: 'FAIL' },
    { code: 'ERROR' },
    { total_amount: -1 },
    { paid_amount: 1500 },
    { payable_amount: 0 },
    { payable_amount: 1101 },
    { pay_state: 'PAY_STATUS_PAID' },
    { pay_state: 'PAY_STATUS_UNKNOWN' },
    { parking_state: 'PARKING_STATE_ENTERED' },
    { parking_timestamp: 0.5 },
    { parking_timestamp: '3600' },
    { message: '字'.repeat(255) },
    { message: undefined },
    { next_raise_price: -1 },
    { allowed_exit_timestamp: NaN },
    { next_raise_timestamp: 2 ** 53 },
    { other: 'extra' },
    { toJSON: () => ({}) },
  ])
    await assert.rejects(
      responder.respond(input, () => ({ ...success, ...patch }) as ParkingFeeResult),
      RequestValidationError,
    )
  for (const invalid of [
    { code: 'FAIL', message: ' ' },
    null,
    Object.defineProperty({}, 'code', {
      get() {
        throw new Error('accessor')
      },
    }),
    Object.defineProperty({ ...success }, 'pay_state', { enumerable: false }),
  ]) {
    await assert.rejects(
      responder.respond(input, () => invalid as ParkingFeeResult),
      RequestValidationError,
    )
  }
})
test('同步查费不等待忽略取消信号的查询，阻塞后超过三秒也不签名', async (t) => {
  let signal: AbortSignal | undefined
  await assert.rejects(
    responder.respond(
      request(),
      (_, s) => {
        signal = s
        return new Promise<never>(() => {})
      },
      100,
    ),
    TimeoutError,
  )
  assert(signal?.aborted)
  let elapsed = 0
  t.mock.method(performance, 'now', () => elapsed)
  await assert.rejects(
    responder.respond(
      request(),
      () => {
        elapsed = 3000
        return success
      },
      3000,
    ),
    TimeoutError,
  )
  elapsed = 0
  await assert.rejects(
    responder.respond(request(), () => {
      elapsed = 2501
      return success
    }),
    TimeoutError,
  )
})
