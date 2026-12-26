import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PayV2Client,
  RequestValidationError,
  payScoreConfirmLaunch,
  type PayScoreConfirmLaunchParams,
  type PayScoreOrderCreated,
  type PartnerPayScoreOrderCreated,
} from '../../src/index.js'
import { systemSources } from '../../src/auth/shared.js'
import { lines, routes } from '../helpers.js'
import {
  prepareScoreConfirmation,
  prepareScoreDetail,
  openJsapiScore,
  openMiniappScore,
} from '../../examples/pay-score-frontend.js'

type Common = { role: 'merchant' | 'partner'; platform: string; url: string; expected: unknown }
const vectors = lines<
  Common &
    (
      | { purpose: 'confirm'; params: PayScoreConfirmLaunchParams }
      | {
          purpose: 'detail'
          config: { appId: string; mchId: string; apiV2Key: string }
          timestamp: number
          nonce: string
          params: {
            channel: PayScoreConfirmLaunchParams['channel']
            service_id: string
            out_order_no: string
          }
        }
    )
>('pay-score-frontend')
test('直连和服务商确认及详情各覆盖 JSAPI、三端 OpenSDK、新旧小程序接口', () => {
  assert.equal(vectors.length, 24)
  assert.equal(new Set(vectors.map((v) => v.url)).size, 24)
  for (const role of ['merchant', 'partner'])
    for (const purpose of ['confirm', 'detail']) {
      const rows = vectors.filter((v) => v.role === role && v.purpose === purpose)
      assert.deepEqual(
        rows.map((v) => v.platform),
        ['jsapi', 'android', 'ios', 'harmony', 'miniapp', 'miniapp_legacy'],
      )
      assert(rows.every((v) => v.url.startsWith('https://pay.weixin.qq.com/doc/v3/' + role + '/')))
    }
})
for (const entry of vectors)
  test('支付分调起 ' + [entry.role, entry.purpose, entry.platform].join(' '), async (t) => {
    const params = structuredClone(entry.params)
    if (entry.purpose === 'confirm')
      assert.deepEqual(payScoreConfirmLaunch(entry.params), entry.expected)
    else {
      t.mock.method(systemSources, 'now', () => entry.timestamp)
      t.mock.method(systemSources, 'nonce', () => entry.nonce)
      // 期望值由独立 HMAC-SHA256 实现生成，即使默认设置为 MD5 也必须匹配。
      const client = new PayV2Client({ ...entry.config, signType: 'MD5' })
      const { channel, service_id, out_order_no } = entry.params
      assert.deepEqual(
        await prepareScoreDetail(client, channel, service_id, out_order_no),
        entry.expected,
      )
    }
    assert.deepEqual(entry.params, params)
  })

test('确认 package 不重新签名，不接受拼接查询、未知字段、访问器或长度超过 300 的凭证', () => {
  const token = 'x'.repeat(300)
  assert.equal(
    payScoreConfirmLaunch({ channel: 'miniapp', package: token }).extraData.package,
    token,
  )
  let reads = 0
  for (const params of [
    ...[token + 'x', '', null, 1, 'a&b', 'a=b', '跳转', 'a b', 'x%3Dy', '\n'].map((value) => ({
      channel: 'jsapi',
      package: value,
    })),
    {
      channel: 'miniapp',
      get package() {
        reads++
        return 'x'
      },
    },
    { channel: 'app', package: token, extInfo: 'sandbox' },
    { channel: 'h5', package: 'x' },
    null,
    [],
  ])
    assert.throws(() => payScoreConfirmLaunch(params as never), RequestValidationError)
  assert.equal(reads, 0)
})

test('确认页仅向对应用户交付新凭证，JSAPI 和小程序都在前端返回后触发原单查证', (t) => {
  const now = Date.UTC(2026, 11, 26)
  t.mock.method(Date, 'now', () => now)
  const order = routes.find((r) => r.id === 'v3.payScore.orders.create')!
    .success as PayScoreOrderCreated
  const partner = routes.find((r) => r.id === 'v3.partner.payScore.orders.create')!
    .success as PartnerPayScoreOrderCreated
  const mini = prepareScoreConfirmation(order, now, 'miniapp')
  const jsapi = prepareScoreConfirmation(partner, now - 3599999, 'jsapi')
  assert.equal(jsapi.queryString, 'package=' + partner.package)
  const query = t.mock.fn()
  openMiniappScore(
    {
      openBusinessView(params) {
        assert.equal(params.extraData.package, order.package)
        params.complete()
      },
    },
    mini,
    query,
  )
  openJsapiScore(
    {
      invoke(api, params, callback) {
        assert.equal(api, 'openBusinessView')
        assert.deepEqual(params, jsapi)
        callback()
      },
    },
    jsapi,
    query,
  )
  assert.equal(query.mock.callCount(), 2)
  for (const time of [now + 1, now - 3600000, NaN])
    assert.throws(() => prepareScoreConfirmation(order, time, 'app'), /核对/)
  assert.throws(
    () => prepareScoreConfirmation({ ...order, state: 'DOING' }, now, 'miniapp_legacy'),
    /核对/,
  )
  const missing = { ...partner }
  delete missing.package
  assert.throws(() => prepareScoreConfirmation(missing, now, 'app'), /核对/)
})

test('详情页在 OpenSDK 使用正式版 extInfo，主题与签名查询均不可由外部覆盖', async () => {
  const entry = vectors.find((row) => row.purpose === 'detail' && row.platform === 'ios')
  assert(entry?.purpose === 'detail')
  const { scoreDetail } = new PayV2Client(entry.config).frontend
  const params = { ...entry.params, channel: 'app' } as const
  const result = await scoreDetail(params)
  assert.deepEqual(JSON.parse(result.extInfo), { miniProgramType: 0 })
  assert(!new URLSearchParams(result.query).has('extInfo'))
  await assert.rejects(
    scoreDetail({ ...params, extInfo: '{"miniProgramType":1}' } as never),
    RequestValidationError,
  )
})
