import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareCouponPage, prepareCouponPlugin } from '../../examples/marketing-launches.js'
import {
  PayV2Client,
  RequestValidationError,
  type V2Coupon,
  type V2CouponUrlParams,
} from '../../src/v2/index.js'
import { lines } from '../helpers.js'
import { config } from '../v2-helpers.js'

type Vector = {
  role: 'merchant' | 'partner'
  document: string
  mchId: string
  expected: unknown
} & (
  | { channel: 'miniapp'; params: { coupons: V2Coupon[] } }
  | { channel: 'h5'; params: V2CouponUrlParams }
)

// 固定样本使用独立的 Python hmac/sha256 及 urllib.parse 编码，以合成的 APIv2 密钥生成。
const vectors = lines<Vector>('marketing-launches')
for (const row of vectors) {
  test('发券本地签名 ' + row.role + ' ' + row.channel + ' ' + row.document, async () => {
    for (const signType of ['MD5', 'HMAC-SHA256'] as const) {
      const { frontend } = new PayV2Client({
        ...config,
        mchId: row.mchId,
        signType,
        transport: {
          async send() {
            assert.fail('本地签名不应发起 HTTP 请求')
          },
        },
      })
      const actual =
        row.channel === 'miniapp'
          ? await frontend.couponPlugin(row.params)
          : await frontend.couponUrl(row.params)
      assert.deepEqual(actual, row.expected)
    }
  })
}

const merchant = { stock_id: '10000001', out_request_no: 'M1', coupon_code: 'STORE+001' }
const payment = { stock_id: '10000002', out_request_no: 'P1', create_coupon_merchant: '1900000123' }
const open_id = 'oExampleUser'
const customize_send_time = '2026-02-02T20:30:00+08:00'
function invalid(field: string) {
  return (e: unknown) => e instanceof RequestValidationError && e.field === field
}

test('示例区分支付券与商家券，领取时间只参与插件签名，H5 保留完整跳转片段', async () => {
  const client = new PayV2Client(config)
  const claims = [
    { kind: 'payment', ...payment },
    { kind: 'specified', ...merchant },
  ] as const
  const plugin = await prepareCouponPlugin(client, claims)
  assert.deepEqual(plugin.send_coupon_params, [payment, merchant])
  const timed = { ...claims[1], customize_send_time }
  const later = await prepareCouponPlugin(client, [claims[0], timed])
  assert.notEqual(later.sign, plugin.sign)
  const page = new URL(await prepareCouponPage(client, open_id, claims[1]))
  const another = new URL(await prepareCouponPage(client, open_id, timed))
  assert.equal(another.hash, '#wechat_pay&wechat_redirect')
  assert.equal(another.searchParams.get('customize_send_time0'), customize_send_time)
  assert.equal(another.searchParams.get('coupon_code'), merchant.coupon_code)
  assert.equal(another.searchParams.get('sign'), page.searchParams.get('sign'))
  const automatic = { kind: 'automatic', stock_id: '10000003', out_request_no: 'M2' } as const
  const generated = new URL(await prepareCouponPage(client, open_id, automatic))
  assert.equal(generated.searchParams.has('coupon_code'), false)
  await assert.rejects(
    prepareCouponPage(client, open_id, { ...automatic, customize_send_time: '' }),
    invalid('customize_send_time'),
  )
})

test('发券插件允许十张券，不同批次可复用凭证，同批次同一用户不能重复提交同一凭证', async () => {
  const { frontend } = new PayV2Client(config)
  const coupons = Array.from({ length: 10 }, (_, i) => ({
    stock_id: i < 5 ? '101' : '102',
    out_request_no: 'R' + (i % 5),
  }))
  assert.deepEqual((await frontend.couponPlugin({ coupons })).send_coupon_params, coupons)
  await assert.rejects(
    frontend.couponPlugin({ coupons: [...coupons, merchant] }),
    invalid('coupons'),
  )
  await assert.rejects(
    frontend.couponPlugin({ coupons: [merchant, { ...merchant, coupon_code: 'OTHER' }] }),
    invalid('coupons.1.out_request_no'),
  )
})

test('制券方和发券方商户号最多 15 位，调用方不能覆盖发券方或签名', async () => {
  const mchId = '1'.repeat(15)
  const { frontend } = new PayV2Client({ ...config, mchId })
  const valid = { ...payment, create_coupon_merchant: mchId }
  const result = await frontend.couponPlugin({ coupons: [valid] })
  assert.equal(result.send_coupon_merchant, mchId)
  const tooLong = mchId + '0'
  await assert.rejects(
    frontend.couponPlugin({ coupons: [{ ...payment, create_coupon_merchant: tooLong }] }),
    invalid('coupons.0.create_coupon_merchant'),
  )
  const other = new PayV2Client({ ...config, mchId: tooLong }).frontend
  await assert.rejects(other.couponPlugin({ coupons: [valid] }), invalid('send_coupon_merchant'))
  await assert.rejects(other.couponUrl({ ...merchant, open_id }), invalid('send_coupon_merchant'))
  for (const extra of [{ send_coupon_merchant: mchId }, { sign: 'fake' }, { sub_mch_id: mchId }]) {
    await assert.rejects(frontend.couponPlugin({ coupons: [valid], ...extra }), invalid('params'))
    await assert.rejects(frontend.couponUrl({ ...merchant, open_id, ...extra }), invalid('params'))
  }
})

test('H5 商家券需要用户身份，拒绝支付券制券商户、插件专用凭证字符与回调地址', async () => {
  const { frontend } = new PayV2Client(config)
  const params = { ...merchant, open_id }
  for (const [field, value] of [
    ['open_id', ''],
    ['stock_id', '1'.repeat(21)],
    ['out_request_no', 'X_1'],
    ['coupon_code', '1'.repeat(129)],
  ] as const)
    await assert.rejects(frontend.couponUrl({ ...params, [field]: value }), invalid(field))
  await assert.rejects(frontend.couponUrl({ ...payment, open_id }), invalid('params'))
  const withCallback = { ...params, notify_url: 'https://example.com/callback' }
  await assert.rejects(frontend.couponUrl(withCallback), invalid('params'))
})
