import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  brandMemberLaunch,
  brandMemberAttach,
  PartnerClient,
  RequestValidationError,
  type BrandMemberAttachParams,
  type BrandMemberPreAuthToken,
} from '../../src/index.js'
import { config, reply, verifyRequest, routes, lines } from '../helpers.js'
import {
  attachPoints,
  prepareJoin,
  checkMembership,
  openH5Join,
  openMiniappJoin,
} from '../../examples/brand-frontend.js'

test('会员调起和下单附加字段与渠道样例逐字一致，token 只编码一次', () => {
  const samples = lines<{
    channel: string
    params: BrandMemberPreAuthToken & BrandMemberAttachParams
    expected: unknown
  }>('brand-frontend')
  assert.deepEqual(
    samples.map((x) => x.channel),
    ['miniapp', 'h5', 'attach', 'attach'],
  )
  for (const { params, expected, channel } of samples)
    assert.deepEqual(
      channel === 'attach' ? brandMemberAttach(params) : brandMemberLaunch(params),
      expected,
    )
})
test('调起拒绝过期或无效的预授权结果，不执行 getter，不泄露 token', () => {
  const data = { token: 'secret_1', expire_time: '2099-01-01T00:00:00Z' }
  let calls = 0
  for (const invalid of [
    undefined,
    null,
    { ...data, token: 'x'.repeat(33) },
    { ...data, token: 'a\n1' },
    { ...data, expire_time: '2000-01-01T00:00:00Z' },
    { ...data, expire_time: '2099-02-29T00:00:00Z' },
    {
      ...data,
      get token() {
        calls++
        return 'secret_1'
      },
    },
  ]) {
    assert.throws(
      () => brandMemberLaunch(invalid as never),
      (e) => e instanceof RequestValidationError && !JSON.stringify(e).includes('secret_1'),
    )
  }
  assert.equal(calls, 0)
})
test('下单保留已有 attach，拒绝重复标记、分隔符注入和超过 128 字符的拼接值', () => {
  const base = { card_id: 'card', cell: '0' }
  const suffix = 'cell=[0]&card_id=[card]'
  assert.equal(brandMemberAttach(base), suffix)
  assert.equal(attachPoints('wx=demo', 'card', 400), 'wx=demo&cell=[1_400]&card_id=[card]')
  assert.throws(() => attachPoints('', 'card', 0))
  const attach = '好'.repeat(127 - suffix.length)
  assert.equal(brandMemberAttach({ ...base, attach }).length, 128)
  for (const extra of [
    { extra: 1 },
    { attach: attach + 'a' },
    { attach: 'z&card_id=[c]' },
    { attach: 'cell=[1]' },
    { attach: 'user_card_code=[x]' },
    { card_id: 'a&x' },
    { user_card_code: 'abc]' },
    { user_card_code: 'MB/19' },
    { user_card_code: 'MB\\19' },
    { user_card_code: '..' },
    ...['1_', '-5', '1__x', '[1_2]', '1_&abc', '123456_1', '1_[]'].map((cell) => ({ cell })),
  ])
    assert.throws(() => brandMemberAttach({ ...base, ...extra } as never), RequestValidationError)
})
test('入会预授权后按渠道调起，返回组件时以服务端用户查卡作为依据', async () => {
  const auth = routes.find((r) => r.id.endsWith('members.preAuthTokens.create'))!
  const list = routes.find((r) => r.id.endsWith('members.userCards.list'))!
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        verifyRequest(req)
        if (req.target === auth.target) return reply(auth.success)
        assert.equal(req.target, list.target)
        return reply(list.success)
      },
    },
  })
  const params = await prepareJoin(client, auth.params as never)
  let callbacks = 0
  const query = () => {
    callbacks++
  }
  openMiniappJoin(
    {
      openBusinessView({ complete, ...input }) {
        assert.deepEqual(input, params)
        complete()
      },
    },
    params,
    query,
  )
  assert.throws(() => openMiniappJoin({}, params, query), /升级/)
  openH5Join(
    {
      invoke(method, input, callback) {
        assert.equal(method, 'openBusinessView')
        assert.deepEqual(input, params)
        callback()
      },
    },
    params,
    query,
  )
  assert.equal(callbacks, 2)
  assert.equal((await checkMembership(client, auth.params as never))?.user_card_code, 'MB+19')
})
