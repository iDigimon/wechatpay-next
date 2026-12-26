import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  isParkingRepaymentDue,
  mobilePlusSignLaunch,
  parkingServiceLaunch,
  parkingRepaymentLaunch,
  RequestValidationError,
} from '../../src/index.js'
import { lines } from '../helpers.js'

const launch = { mobilePlusSignLaunch, parkingServiceLaunch, parkingRepaymentLaunch }
const vectors = lines<{
  role: 'merchant' | 'partner'
  method: keyof typeof launch
  params: Record<string, unknown>
  expected: Record<string, unknown>
  url: string
}>('traffic-frontend')
test('两种身份的签约、车牌开通和还款参数覆盖十份指引', () => {
  assert.equal(vectors.length, 12)
  assert.equal(new Set(vectors.map((row) => row.url)).size, 10)
  for (const { method, params, expected, role, url } of vectors) {
    assert(url.startsWith('https://pay.weixin.qq.com/doc/v3/' + role + '/'))
    const original = structuredClone(params)
    const invoke: (input: never) => unknown = launch[method]
    assert.deepEqual(invoke(params as never), expected, url)
    assert.deepEqual(params, original)
    const accessor = Object.defineProperty({ ...params }, Object.keys(params)[0]!, {
      get() {
        throw new Error('不要调用访问器')
      },
    })
    for (const bad of [null, [], accessor, { ...params, sign: 'untrusted' }])
      assert.throws(() => invoke(bad as never), RequestValidationError)
  }
})

test('签约跳转按值编码 token，来源只接收业务分配的英文字母，不接受凭据注入', () => {
  const params = { pre_sign_token: 'a&from=other?x#y+z%', from: 'Highway' }
  const { path } = mobilePlusSignLaunch(params)
  assert.deepEqual(
    [...new URLSearchParams(path.slice(path.indexOf('?') + 1))],
    [
      ['pre_sign_token', params.pre_sign_token],
      ['from', 'Highway'],
      ['product', 'phoneplus'],
    ],
  )
  assert.doesNotThrow(() => mobilePlusSignLaunch({ ...params, pre_sign_token: 'a'.repeat(64) }))
  for (const patch of [
    { from: 0 },
    { from: 'W1' },
    { from: 'x&product=x' },
    { pre_sign_token: '' },
    { pre_sign_token: 'a'.repeat(65) },
    { pre_sign_token: 'hidden\ninput' },
  ])
    assert.throws(
      () => mobilePlusSignLaunch({ ...params, ...patch } as never),
      (e) => e instanceof RequestValidationError && !JSON.stringify(e).includes('other?'),
    )
})

test('停车服务按身份绑定来源，编码车牌与 OpenID，拒绝非法车牌、场景和混用身份', () => {
  const direct = {
    role: 'merchant',
    platform: 'h5',
    mchid: '19',
    openid: 'o+123&x=1',
    plate_number: '粤Z1234港',
    plate_color: 'BLACK',
  } as const
  const web = parkingServiceLaunch(direct)
  assert.match(web.path, /plate_number=%E7%B2%A4Z1234%E6%B8%AF/)
  assert.match(web.path, /openid=o%2B123%26x%3D1/)
  assert.equal(web.username, 'gh_518c42c65952')
  for (const patch of [
    { role: 'partner' },
    { role: 'channel' },
    { role: 'partner', sub_mchid: '19' },
    { mchid: 'bad' },
    { sub_mchid: '18' },
    { platform: 'other' },
    { plate_number: '粵B-12345' },
    { plate_number: '港AB123' },
    { plate_color: 'UNKNOWN' },
    { openid: 'x'.repeat(33) },
    { trade_scene: 'PARKING' },
  ])
    assert.throws(
      () => parkingServiceLaunch({ ...direct, ...patch } as never),
      RequestValidationError,
    )
})

test('只有支付成功且微信垫资未还的订单可提示还款，不能只看 user_repaid', () => {
  for (const trade_state of ['SUCCESS', 'PAY_FAIL', 'ACCEPTED', 'REFUND'] as const)
    for (const bank_type of ['BPA', 'CMC'])
      for (const user_repaid of ['Y', 'N'] as const)
        assert.equal(
          isParkingRepaymentDue({ trade_state, bank_type, user_repaid }),
          trade_state === 'SUCCESS' && bank_type === 'BPA' && user_repaid === 'N',
        )
  assert.equal(isParkingRepaymentDue({ trade_state: 'SUCCESS', bank_type: 'BPA' }), false)
})

test('垫资还款只接收一种用户标识，子用户须配套子应用，App 与小程序的来源字段分开', () => {
  const params = {
    role: 'partner',
    platform: 'app',
    mchid: '19',
    sub_mchid: '29',
    appid: 'wxAgent',
    nonce_str: 'x'.repeat(32),
    openid: 'oabc',
    sub_appid: 'wxSub',
  } as const
  const app = parkingRepaymentLaunch(params)
  assert.equal(app.userName, 'gh_5e259b7a73b1')
  const query = new URLSearchParams(app.path.split('?')[1])
  assert.equal(query.get('sub_mch_id'), params.sub_mchid)
  assert.equal(query.get('appid'), params.appid)
  assert.equal(query.get('sub_appid'), params.sub_appid)
  for (const patch of [
    { platform: 'miniapp' },
    { platform: 'h5' },
    { sub_mchid: undefined },
    { appid: undefined },
    { mchid: '19', sub_mchid: '19' },
    { role: 'merchant', sub_mchid: undefined },
    {
      role: 'merchant',
      sub_mchid: undefined,
      sub_appid: undefined,
      sub_openid: 'osub',
      openid: undefined,
    },
    { sub_appid: '?' },
    { openid: undefined },
    { openid: '' },
    { sub_openid: 'o2' },
    { sub_openid: 'o2', openid: undefined, sub_appid: undefined },
    { openid: undefined, sub_openid: '' },
    { nonce_str: '' },
    { nonce_str: 'y'.repeat(33) },
  ])
    assert.throws(
      () => parkingRepaymentLaunch({ ...params, ...patch } as never),
      RequestValidationError,
    )
})
