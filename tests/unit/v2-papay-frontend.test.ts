import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  PayV2Client,
  RequestValidationError,
  SignatureError,
  type V2PapayJsapiParams,
  type V2PapayMiniappParams,
  type V2Result,
  type V2SignType,
} from '../../src/v2/index.js'
import type { Fields } from '../../src/v2/xml.js'
import {
  entrustInApp,
  entrustInMiniapp,
  entrustInWechat,
} from '../../examples/v2-papay-frontend.js'
import { config, digest, xml } from '../v2-helpers.js'

type PreEntrust = V2Result<'papay.preEntrustWeb'>
type Vector = {
  timestamp?: number
  algorithm?: V2SignType
  result: unknown
} & (
  | { channel: 'jsapi'; params: V2PapayJsapiParams }
  | { channel: 'miniapp'; params: V2PapayMiniappParams }
  | { channel: 'app' | 'ios' | 'android'; params: PreEntrust }
)
const vectors: Vector[] = readFileSync(
  new URL('../fixtures/v2-papay-launches.jsonl', import.meta.url),
  'utf8',
)
  .trim()
  .split('\n')
  .map((row) => JSON.parse(row))
const registration = {
  plan_id: '12535',
  contract_code: 'CODE123',
  request_serial: 123,
  contract_display_account: '测试用户',
  notify_url: 'https://merchant.example/notify',
}
const front = new PayV2Client(config).frontend.papay

function ticket(patch: Fields = {}): PreEntrust {
  const data = {
    appid: config.appId,
    mch_id: config.mchId,
    return_code: 'SUCCESS' as const,
    result_code: 'SUCCESS' as const,
    nonce_str: 'test',
    pre_entrustweb_id: 'secret-ticket',
    miniprogram_username: 'gh_test',
    miniprogram_path: 'pages/index/index?pre_entrustweb_id=secret-ticket',
    ...patch,
  }
  return { ...data, sign: digest(data) }
}

test('V2 委托代扣前端调起使用独立签名向量，解构后只做本地计算', async (t) => {
  assert.deepEqual(
    vectors.map((v) => v.channel),
    ['jsapi', 'jsapi', 'miniapp', 'miniapp', 'app', 'ios', 'android'],
  )
  let now = 0
  t.mock.method(Date, 'now', () => now * 1000)
  let sent = 0
  for (const { channel, params, result, timestamp, algorithm } of vectors) {
    now = timestamp ?? 0
    const { jsapi, miniapp, app, legacyApp } = new PayV2Client({
      ...config,
      signType: algorithm ?? 'HMAC-SHA256',
      transport: {
        async send() {
          sent++
          throw new Error()
        },
      },
    }).frontend.papay
    const launch =
      channel === 'jsapi'
        ? jsapi(params)
        : channel === 'miniapp'
          ? miniapp(params)
          : channel === 'app'
            ? app(params)
            : legacyApp(params, channel)
    const data = await launch
    assert.deepEqual(data, result)
    assert(!JSON.stringify(data).includes(config.apiV2Key))
  }
  assert.equal(sent, 0)
})

test('公众号与小程序使用各自的字段集合，原值签名后只编码一次', async () => {
  const notify_url = 'https://merchant.example/path%2Fid/+'
  const request = { ...registration, notify_url, request_serial: '123' }
  const jump = new URL(await front.jsapi({ ...request, plan_id: 1, return_web: 1 }))
  const fields = Object.fromEntries(jump.searchParams)
  assert.equal(fields.sign, digest(fields))
  assert.equal(fields.notify_url, notify_url)
  assert.equal(fields.return_web, '1')
  assert.equal(fields.version, '1.0')
  const { extraData } = await front.miniapp({ ...request, outerid: '用户A' })
  assert.equal(extraData.notify_url, encodeURIComponent(notify_url))
  assert.equal(extraData.request_serial, 123)
  const raw = {
    ...extraData,
    notify_url,
    timestamp: String(extraData.timestamp),
    request_serial: '123',
  }
  assert.equal(extraData.sign, digest(raw))
  assert.notEqual(extraData.sign, digest({ ...raw, notify_url: extraData.notify_url }))
  assert(!('version' in extraData))
})

test('纯签约拒绝其他身份、覆盖签名、无效序列、四字节展示名、错误地址和跨渠道字段', async (t) => {
  const web = { ...registration, plan_id: 123 }
  for (const patch of [
    { appid: config.appId },
    { mch_id: config.mchId },
    { sub_mch_id: '123' },
    { sign: 'bad' },
    { sign_type: 'MD5' },
    { version: '1.0' },
    { timestamp: '1798243200' },
    { contract_code: 'bad-code' },
    { contract_code: 'a'.repeat(129) },
    { contract_display_account: '😀' },
    { contract_display_account: '文'.repeat(129) },
    { notify_url: 'https://user:pass@merchant.example/notify' },
    { notify_url: 'http://merchant.example/notify?x=y' },
    { notify_url: 'https://merchant.example/😀' },
    { notify_url: 'https%3A%2F%2Fmerchant.example' },
    ...[
      0,
      -1,
      1.5,
      Number.MAX_SAFE_INTEGER + 1,
      '01',
      '0',
      '-1',
      '9223372036854775808',
      '1e10',
    ].map((request_serial) => ({ request_serial })),
  ]) {
    await assert.rejects(front.jsapi({ ...web, ...patch } as never), RequestValidationError)
    await assert.rejects(
      front.miniapp({ ...registration, ...patch } as never),
      RequestValidationError,
    )
  }
  for (const patch of [
    { plan_id: 0 },
    { plan_id: '1' },
    { plan_id: 2147483648 },
    { return_web: 0 },
    { outerid: 'abc' },
  ])
    await assert.rejects(front.jsapi({ ...web, ...patch } as never), RequestValidationError)
  for (const patch of [
    { plan_id: 12 },
    { plan_id: 'ABC' },
    { plan_id: '1'.repeat(29) },
    { return_web: 1 },
    { outerid: '😀' },
  ])
    await assert.rejects(
      front.miniapp({ ...registration, ...patch } as never),
      RequestValidationError,
    )
  t.mock.method(Date, 'now', () => 123456)
  await assert.rejects(front.jsapi(web), RequestValidationError)
  await assert.rejects(front.miniapp(registration), RequestValidationError)
})

test('APP 预签约结果再次验签，原样传递新版路径，存量模板显式指定 iOS 或 Android', async () => {
  const signed = ticket()
  const { app, legacyApp } = front
  assert.equal((await app(signed)).path, signed.miniprogram_path)
  const changed = { ...signed, miniprogram_path: 'invalid' }
  for (const call of [
    app(changed),
    legacyApp(changed, 'ios'),
    new PayV2Client({ ...config, signType: 'HMAC-SHA256' }).frontend.papay.app(signed),
  ])
    await assert.rejects(
      call,
      (error) =>
        error instanceof SignatureError && !JSON.stringify(error).includes('secret-ticket'),
    )
  await assert.rejects(legacyApp(signed, 'harmony' as never), RequestValidationError)
  const legacy = vectors.find((row) => row.channel === 'ios')!
  assert(legacy.channel === 'ios')
  await assert.rejects(app(legacy.params), RequestValidationError)
  assert.equal(
    (await legacyApp(signed, 'android')).queryInfo.pre_entrustweb_id,
    signed.pre_entrustweb_id,
  )
})

test('APP 拒绝错误商户、错误应用、失败回包、异常字段与访问器', async () => {
  for (const patch of [
    { appid: 'wxOther' },
    { mch_id: '1900000002' },
    { sub_mch_id: '1900000002' },
    { sub_appid: 'wxOther' },
    { result_code: 'FAIL' },
    { return_code: 'FAIL' },
    { nonce_str: '' },
    { nonce_str: 'a'.repeat(33) },
    { pre_entrustweb_id: '' },
    { pre_entrustweb_id: 'a'.repeat(129) },
    { miniprogram_username: '' },
    { miniprogram_username: 'x'.repeat(33) },
    { miniprogram_path: '' },
    { miniprogram_path: 'x'.repeat(257) },
  ])
    await assert.rejects(front.app(ticket(patch)), RequestValidationError)
  let reads = 0
  const getter = {
    get sign() {
      reads++
      return 'secret-ticket'
    },
  }
  for (const bad of [
    null,
    123,
    [],
    getter,
    { ...ticket(), future: 123 },
    { ...ticket(), future: '\ud800' },
  ])
    await assert.rejects(front.app(bad as never), RequestValidationError)
  assert.equal(reads, 0)
})

test('签约示例按预签约回包选择调起方式，鸿蒙不能使用旧模板', async () => {
  let modern = true
  const client = new PayV2Client({
    ...config,
    transport: {
      async send({ target }) {
        assert.equal(target, '/papay/preentrustweb')
        const success = {
          appid: config.appId,
          mch_id: config.mchId,
          return_code: 'SUCCESS',
          result_code: 'SUCCESS',
          pre_entrustweb_id: 'PRE1',
          nonce_str: 'response',
          ...(modern
            ? {
                miniprogram_username: 'gh_123456789abc',
                miniprogram_path: 'pages/index/index?pre_entrustweb_id=PRE1',
              }
            : {}),
        }
        return new Response(xml(success, 'MD5'))
      },
    },
  })
  const url = await entrustInWechat(client, { ...registration, plan_id: 12535 })
  assert.equal(new URL(url).searchParams.get('return_web'), '1')
  assert.equal((await entrustInMiniapp(client, registration)).appId, 'wxbd687630cd02ce1d')
  assert.deepEqual(await entrustInApp(client, registration, 'harmony'), {
    userName: 'gh_123456789abc',
    path: 'pages/index/index?pre_entrustweb_id=PRE1',
    miniprogramType: 0,
  })
  modern = false
  assert.deepEqual(await entrustInApp(client, registration, 'ios'), {
    businessType: 12,
    queryInfoDic: { pre_entrustweb_id: 'PRE1' },
  })
  await assert.rejects(entrustInApp(client, registration, 'harmony'), /WXLaunchMiniProgram/)
})
