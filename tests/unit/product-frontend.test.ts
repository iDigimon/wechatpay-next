import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  productCouponReceiveLaunch,
  productCouponUseLaunch,
  type ProductCouponUseLaunchParams,
  type ProductUserPreSendParams,
  type ProductUserBundlePreSendParams,
  type ProductUserPreSendToken,
} from '../../src/index.js'
import { config, lines, reply, routes, verifyRequest } from '../helpers.js'
import {
  prepareProductReceive,
  prepareProductUse,
  openProductComponent,
} from '../../examples/product-frontend.js'

const cases = lines<{
  mode: 'single' | 'bundle'
  action: 'receive' | 'use'
  params: ProductUserPreSendToken & ProductCouponUseLaunchParams
  expected: unknown
}>('product-frontend')

test('领券与核销组件按四份单券和多次优惠文档逐项比对，原样传递 token', () => {
  assert.deepEqual(
    cases.map((c) => c.mode + '/' + c.action),
    ['single/receive', 'bundle/receive', 'single/use', 'bundle/use'],
  )
  for (const { params, action, expected } of cases) {
    const input = structuredClone(params)
    const result =
      action === 'receive' ? productCouponReceiveLaunch(input) : productCouponUseLaunch(input)
    assert.deepEqual(result, expected)
    assert.deepEqual(input, params)
    assert.notEqual(input, result.extraData)
  }
})

test('领券仅返回预发券凭据，避免传递私有字段、读取访问器或接受异常凭据', () => {
  const token = 'a'.repeat(1024)
  assert.deepEqual(productCouponReceiveLaunch({ token, additional: 'hidden' }).extraData, {
    action: 'receiveCoupon',
    token,
  })
  let reads = 0
  const getToken = {
    get token() {
      reads++
      return 't'
    },
  }
  for (const item of [
    { token: token + 'x' },
    getToken,
    {},
    null,
    [],
    { token: '' },
    { token: 123 },
    { token: '\u0000' },
    { token: 'token with space' },
  ])
    assert.throws(() => productCouponReceiveLaunch(item as never), RequestValidationError)
  assert.equal(reads, 0)
})

test('核销组件校验登录状态、原券码和实际批次，保留三种登录状态及卡包无参数入口', () => {
  const source = { coupon_code: 'a'.repeat(40), stock_id: '1'.repeat(40), openid: 'U' }
  const query = {
    couponCode: source.coupon_code,
    stockId: source.stock_id,
    action: 'wxpayCouponUse',
  }
  assert.equal(prepareProductUse({}, source), undefined)
  assert.throws(() => prepareProductUse({ ...query, couponCode: 'aaa' }, source), /核对/)
  for (const [who, auth] of [
    ['U', 'verified'],
    ['B', 'invalidCredentials'],
    [undefined, 'unauthenticated'],
  ]) {
    assert.equal(prepareProductUse(query, source, who)?.extraData.authState, auth)
  }
  const input = cases[2]!.params
  for (const patch of [
    { token: 't' },
    { action: 'receiveCoupon' },
    { authState: 'loggedIn' },
    { couponCode: ' ' },
    { couponCode: 'C'.repeat(41) },
    { stockId: '../x' },
    { stockId: 'x'.repeat(41) },
    { stockId: 3 },
  ])
    assert.throws(
      () => productCouponUseLaunch({ ...input, ...patch } as never),
      RequestValidationError,
    )
})

test('服务端仅为已保留的原发券单申请一次单券或券组 token', async () => {
  let attempts = 0
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        const record = routes.find((r) =>
          r.id.endsWith(attempts === 0 ? '.users.preSend' : '.userBundles.preSend'),
        )!
        attempts++
        assert.equal(req.target, record.target)
        assert.deepEqual(JSON.parse(req.body!.toString()), record.body)
        return reply(record.success)
      },
    },
  })
  for (const i of [0, 1]) {
    const key = i === 0 ? 'users' : 'userBundles'
    const row = routes.find((r) => r.id.endsWith('.productCoupons.' + key + '.preSend'))!
    const input = row.params as ProductUserPreSendParams | ProductUserBundlePreSendParams
    await assert.rejects(
      prepareProductReceive(client, input, async () => false),
      /发券单/,
    )
    assert.deepEqual(
      await prepareProductReceive(client, input, async (saved) => {
        saved.openid = 'changed'
        return true
      }),
      cases[i]!.expected,
    )
  }
  assert.equal(attempts, 2)
})

test('小程序先检查版本，再处理选品、切换、登录或退出，只使用已核实的商品路径', () => {
  const receive = productCouponReceiveLaunch(cases[0]!.params)
  const use = productCouponUseLaunch(cases[2]!.params)
  const paths = new Set(['pages/drink'])
  const steps: [string, string | undefined][] = []
  const handle = (event: string, path?: string) => steps.push([event, path])
  assert.throws(() => openProductComponent({}, receive, true, paths, handle), /升级/)
  assert.throws(
    () => openProductComponent({ openBusinessView() {} }, receive, false, paths, handle),
    /升级/,
  )
  const source = 'receiveProductCouponComponent'
  const productPath = 'pages/drink'
  const flows = [
    [receive, { action: 'selectProductInReceiving', source, productPath }, 'showProduct'],
    [receive, { action: 'useCouponInReceiving', source, productPath }, 'showProduct'],
    [receive, { action: 'selectProductInReceiving', productPath }, 'refresh'],
    [receive, { action: 'selectProduct', source, productPath }, 'refresh'],
    [use, { action: 'selectProduct', productPath }, 'showProduct'],
    [use, { action: 'selectProduct', productPath: 'https://example.org' }, 'refresh'],
    [use, { action: 'selectGlobalCoupon' }, 'choose'],
    [use, { action: 'auth' }, 'login'],
    [use, { action: 'switchAccount' }, 'switchAccount'],
    [use, { action: 'closePage' }, 'refresh'],
    [use, undefined, 'refresh'],
  ] as const
  for (const [launch, extraData, event] of flows) {
    openProductComponent(
      {
        openBusinessView(args) {
          args.success(extraData ? { extraData } : {})
        },
      },
      launch,
      true,
      paths,
      handle,
    )
    assert.deepEqual(steps.pop(), [event, event === 'showProduct' ? productPath : undefined])
  }
  openProductComponent(
    {
      openBusinessView(args) {
        args.fail()
      },
    },
    use,
    true,
    paths,
    handle,
  )
  assert.deepEqual(steps, [['refresh', undefined]])
})
