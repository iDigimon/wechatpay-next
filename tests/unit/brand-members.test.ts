import assert from 'node:assert/strict'
import { privateDecrypt, publicEncrypt } from 'node:crypto'
import { test } from 'node:test'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  ConnectionError,
  type BrandMemberCardCreateParams,
  type BrandMemberDiscountActivityCreateParams,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, verifyRequest, v } from '../helpers.js'
import {
  createMemberCard,
  findMemberCard,
  importMember,
  confirmMembership,
  invalidateMember,
  syncMemberFeed,
  syncMemberBalance,
  settleExchange,
  createMemberActivity,
  pinCard,
} from '../../examples/brand-members.js'

const brand_id = 'B101',
  card_id = 'C_AB',
  appid = 'wxCafeB',
  openid = 'UID9',
  user_card_code = 'A+B%3'
const ref = { brand_id, card_id }
const member = { ...ref, openid }
const holder = { ...member, user_card_code }
const start = '2026-01-10T00:00:00Z',
  end = '2099-01-10T00:00:00Z'
const times = { create_time: start, modify_time: start }
const jump = { jump_appid: appid, jump_path: 'pages/card' }
const basic = {
  brand_id,
  appid,
  card_type: 'NORMAL',
  out_request_no: 'M-11',
  card_title: '春茶会',
  member_information: jump,
} as const
const template = {
  ...basic,
  benefits: '会员折扣',
  notify_url: 'https://example.org/member',
  legal_agreement: '入会协议',
} satisfies BrandMemberCardCreateParams
const permanent = { type: 'PERMANENT' } as const
const fixed = {
  type: 'FIX_TIME_RANGE',
  available_begin_time: start,
  available_end_time: end,
} as const
const term = { type: 'FIX_TERM', available_day_after_receive: 10958 } as const
const card = {
  ...template,
  card_id,
  ...times,
  state: 'CARD_EFFECTIVE',
  card_color: '#ABCDEF',
  code_mode: 'MERCHANT_ALLOCATE',
  code_type: 'BAR_CODE',
  valid_date_information: permanent,
}
const user = {
  ...holder,
  card_type: 'NORMAL',
  valid_date_information: permanent,
  pickup_time: start,
  user_card_state: 'EFFECTIVE',
  ...times,
}
const page = { offset: 0, limit: 20, total_count: 1 }
const field = 'USER_FORM_FLAG_NAME'
const allow = async () => true,
  deny = async () => false
const encrypt = (s: string) => publicEncrypt(v.merchantPublicKey, Buffer.from(s)).toString('base64')
const decode = (s: string) =>
  privateDecrypt(v.platformPrivateKey, Buffer.from(s, 'base64')).toString()
function mock(...responses: unknown[]) {
  const requests: TransportRequest[] = []
  const logs: RequestDetails[] = []
  const client = new PartnerClient({
    ...config,
    maxRetries: 2,
    onRequest(e) {
      logs.push(e)
    },
    transport: {
      async send(req) {
        requests.push(req)
        verifyRequest(req)
        assert.equal(req.headers['Wechatpay-Serial'], v.platformId)
        const value = responses.shift()
        if (value instanceof Error) throw value
        return value instanceof Response ? value : reply(value)
      },
    },
  })
  const {
    cards,
    userCards,
    preAuthTokens,
    userFeeds: feeds,
    userPoints: points,
    memberDiscountActivities: discountActivities,
  } = client.brand.partner.cardMember
  return {
    client,
    requests,
    logs,
    cards,
    userCards,
    preAuthTokens,
    feeds,
    points,
    discountActivities,
  }
}

test('品牌会员模板的默认主动入会、等级、码型、表单和图片均在签名前校验', async () => {
  const { client, requests, cards } = mock(card)
  const custom = { name: '茶类', type: 'RADIO', values: ['红茶'] }
  const configErrors = [
    basic,
    { ...template, notify_url: 'http://example.org/cb' },
    { ...template, legal_agreement: undefined },
    { ...template, benefits: undefined },
    ...[
      { brand_id: '../B' },
      { card_type: 'PURCHASE' },
      { balance_information: jump },
      { purchase_information: { ...jump, price: 10 } },
      { card_title: 'a\nb' },
      { card_title: 'abcdefghijk' },
      { card_color: '#rgb' },
      { card_picture_url: 'file:///a.png' },
      { out_request_no: 'M+11' },
      { need_display_level: true },
      { need_display_level: false, init_level: '普通' },
      { code_type: 'JUMP_MINI_PROGRAM' },
      { code_type: 'BAR_CODE', code_jump_information: jump },
      { user_information: {} },
      { user_information: { common_field_list: [field, field] } },
      ...[
        [custom, custom],
        [{ ...custom, values: Array.from({ length: 11 }, (_, i) => String(i)) }],
        [{ ...custom, values: ['123456789'] }],
        [{ ...custom, values: ['甲', '甲'] }],
      ].map((custom_field_list) => ({ user_information: { custom_field_list } })),
    ].map((bad) => ({ ...template, ...bad })),
  ]
  for (const invalid of configErrors)
    await assert.rejects(cards.create(invalid as never), RequestValidationError)
  await assert.rejects(createMemberCard(client, template, deny), /已提交/)
  assert.equal(requests.length, 0)
  const saved = await createMemberCard(client, template, async (original) => {
    original.member_information.jump_path = 'changed'
    return true
  })
  assert.equal(saved.card_id, card_id)
  assert.deepEqual(JSON.parse(requests[0]!.body!.toString()), template)
})
test('模板变更不套用创建默认值，禁止空 PATCH 并按原单和品牌应用核对详情', async () => {
  const { client, cards, requests } = mock(card, card, { ...page, data: [card] }, card)
  await assert.rejects(cards.update(ref as never), RequestValidationError)
  await assert.rejects(
    cards.update({ ...ref, need_display_level: false, init_level: '新会员' }),
    RequestValidationError,
  )
  await cards.update({ ...ref, support_user_active_join: true })
  await pinCard(client, ref)
  assert.deepEqual(
    requests.map((req) => JSON.parse(req.body!.toString())),
    [
      { brand_id, support_user_active_join: true },
      { brand_id, need_pinned: true },
    ],
  )
  assert.deepEqual(await findMemberCard(client, template), card)
  const one = { ...page, data: [card] }
  await assert.rejects(
    findMemberCard(mock(one, { ...card, appid: 'wxOther' }).client, template),
    /不一致/,
  )
  assert.equal(await findMemberCard(mock({ ...page, total_count: 0 }).client, template), undefined)
  for (const bad of [
    { brand_id: 'bad' },
    { appid: 'wxOther' },
    { out_request_no: 'old' },
    { sp_mchid: '123' },
    { mchid: config.mchId },
    { sub_mchid: '123' },
    { card_color: 'bad' },
    { notify_url: 'ftp://host/file' },
    { user_information: { custom_field_list: [{ name: '喜好', values: ['重复', '重复'] }] } },
    { valid_date_information: { type: 'FIX_TERM' } },
    { user_information: { common_field_list: [field, field] } },
    { modify_time: '2000-01-01T00:00:00Z' },
  ])
    await assert.rejects(mock({ ...card, ...bad }).cards.create(template), ResponseValidationError)
})
test('有效期互斥，导入相对有效期要求领取时间，响应仅按 type 选择适用字段', async () => {
  const { userCards, cards, requests } = mock(user, user, {
    ...card,
    valid_date_information: { ...fixed, type: 'PERMANENT', available_day_after_receive: 30 },
  })
  for (const invalid of [
    { ...term, available_day_after_receive: 10959 },
    { ...term, available_end_time: end },
    { ...fixed, available_end_time: '2000-12-31T23:59:59Z' },
    { ...fixed, available_day_after_receive: 1 },
    { ...fixed, available_begin_time: undefined },
    { ...permanent, available_day_after_receive: 1 },
  ])
    await assert.rejects(
      cards.update({ ...ref, valid_date_information: invalid } as never),
      RequestValidationError,
    )
  for (const bad of [
    { valid_date_information: term },
    { valid_date_information: term, pickup_time: end },
    { valid_date_information: { ...fixed, available_end_time: start } },
    { user_card_code: '卡123' },
    { user_card_code: '..' },
  ])
    await assert.rejects(
      userCards.importByOpenid({ ...holder, ...bad } as never),
      RequestValidationError,
    )
  assert.equal(requests.length, 0)
  await userCards.importByOpenid({ ...holder, valid_date_information: term, pickup_time: start })
  await userCards.update({ ...holder, valid_date_information: fixed })
  assert.equal((await cards.get(ref)).valid_date_information.type, 'PERMANENT')
})
test('导入、修改和回查统一拒绝无法作为路径段的会员卡号', async () => {
  const { userCards, requests } = mock()
  for (const code of ['MB/19', 'MB\\19', '.', '..']) {
    const params = { ...holder, user_card_code: code }
    for (const call of [
      () => userCards.importByOpenid(params),
      () => userCards.get(params),
      () => userCards.update({ ...params, valid_date_information: fixed }),
    ])
      await assert.rejects(call(), { name: 'RequestValidationError', field: 'user_card_code' })
    await assert.rejects(
      mock({ ...user, user_card_code: code }).userCards.importByOpenid(holder),
      ResponseValidationError,
    )
  }
  assert.equal(requests.length, 0)
})
test('会员卡号只编码一次，签名前加密手机号和嵌套个人资料，验签后逐字段解密', async () => {
  const phone_number = '13800138001'
  const common = [
    { name: 'USER_FORM_FLAG_BIRTHDAY', value: '2000-02-29' },
    { name: 'USER_FORM_FLAG_EMAIL', value: 'demo@example.org' },
    { name: 'USER_FORM_FLAG_SEX', value: '女' },
    { name: 'USER_FORM_FLAG_CITY', value: '江苏,苏州' },
  ] as const
  const picked = ['红茶', '白茶']
  const names = { name: '偏好', user_chosen_values: picked }
  const user_information = { common_field_list: [...common], custom_field_list: [names] }
  const encrypted = {
    ...user,
    phone_number: encrypt(phone_number),
    user_information: {
      common_field_list: common.map((c) => ({ ...c, value: encrypt(c.value) })),
      custom_field_list: [{ ...names, user_chosen_values: picked.map(encrypt) }],
    },
  }
  const { userCards, requests, logs } = mock(encrypted, { ...page, data: [encrypted] })
  const params = { ...holder, phone_number, user_information }
  const original = structuredClone(params)
  const receipt = await userCards.update(params)
  assert.deepEqual(receipt, { ...user, phone_number, user_information })
  assert.deepEqual(params, original)
  const req = requests[0]!
  assert.ok(req.target.endsWith('/user-cards/A%2BB%253'))
  const raw = req.body!.toString()
  const data = JSON.parse(raw)
  assert.equal(decode(data.phone_number), phone_number)
  for (const [idx, entry] of common.entries())
    assert.equal(decode(data.user_information.common_field_list[idx].value), entry.value)
  assert.deepEqual(
    data.user_information.custom_field_list[0].user_chosen_values.map(decode),
    picked,
  )
  assert.deepEqual((await userCards.list({ brand_id, openid, limit: 20, offset: 0 })).data, [
    receipt,
  ])
  for (const field of [phone_number, ...picked, ...common.map((c) => c.value)]) {
    assert.ok(!raw.includes(field))
    assert.ok(!JSON.stringify(logs).includes(field))
  }
})
test('拒绝泄露的明文、伪造响应和解密后的错误格式，个人资料不写入错误或观察器', async () => {
  const { userCards, requests } = mock()
  const choice = { name: '偏好', user_chosen_values: ['1'] }
  const invalid = [
    ['SEX', 'x'],
    ['BIRTHDAY', '2025-02-29'],
    ['CITY', '杭州'],
    ['EMAIL', '123@'],
  ].map(([name, value]) => ({ name: 'USER_FORM_FLAG_' + name, value }))
  for (const bad of [
    {},
    { phone_number: 'invalid' },
    ...invalid.map((x) => ({ user_information: { common_field_list: [x] } })),
    {
      user_information: {
        common_field_list: [
          { name: field, value: '一' },
          { name: field, value: '二' },
        ],
      },
    },
    { user_information: { custom_field_list: [choice, choice] } },
  ])
    await assert.rejects(userCards.update({ ...holder, ...bad } as never), RequestValidationError)
  assert.equal(requests.length, 0)
  await assert.rejects(mock(Response.json(user)).userCards.get(holder), SignatureError)
  for (const bad of [
    { phone_number: '13800000001' },
    { phone_number: encrypt('a') },
    { user_information: { common_field_list: [{ name: field, value: '明文' }] } },
    ...invalid.map((x) => ({
      user_information: { common_field_list: [{ name: x.name, value: encrypt(x.value!) }] },
    })),
    {
      user_information: {
        custom_field_list: [{ name: '偏好', user_chosen_values: [encrypt('123456789')] }],
      },
    },
    { user_information: { custom_field_list: [choice, choice] } },
  ]) {
    const one = mock({ ...user, ...bad })
    await assert.rejects(one.userCards.get(holder), ResponseValidationError)
    assert.ok(!JSON.stringify(one.logs).includes('13800000001'))
  }
  await assert.rejects(
    mock({ ...user, phone_number: encrypt('13800000002') }).userCards.update({
      ...holder,
      phone_number: '13800000001',
    }),
    ResponseValidationError,
  )
})
test('按用户和品牌查询时校验每一条结果、状态过滤、偏移量和条数', async () => {
  const { cards, requests } = mock()
  for (const q of [
    { offset: 0, limit: 21 },
    { offset: -1, limit: 2 },
    { offset: 0, limit: 1, state: undefined },
  ])
    await assert.rejects(cards.list({ brand_id, ...q } as never), RequestValidationError)
  assert.equal(requests.length, 0)
  for (const bad of [
    { limit: 10 },
    { offset: 1 },
    { total_count: 0 },
    ...[
      { brand_id: 'other' },
      { openid: 'other' },
      { user_card_state: 'EXPIRED' },
      { sub_appid: 'wxOther' },
      { user_card_code: 'bad code' },
      { user_card_code: 'MB/19' },
      { user_card_code: 'MB\\19' },
    ].map((row) => ({ data: [{ ...user, ...row }] })),
  ])
    await assert.rejects(
      mock({ ...page, data: [user], ...bad }).userCards.list({
        brand_id,
        openid,
        user_card_state: 'EFFECTIVE',
        limit: 20,
        offset: 0,
      }),
      ResponseValidationError,
    )
  await assert.rejects(
    mock({ ...user, user_card_code: 'other' }).userCards.get(holder),
    ResponseValidationError,
  )
  await assert.rejects(mock({ ...card, card_id: 'other' }).cards.get(ref), ResponseValidationError)
  await assert.rejects(
    mock({ token: 'bad token', expire_time: end }).preAuthTokens.create(member),
    ResponseValidationError,
  )
})
test('导入、开卡确认、作废各自检查身份和提交权，用户作废前须征得同意', async () => {
  const empty = { ...page, total_count: 0 }
  const { client, requests } = mock(
    card,
    empty,
    user,
    user,
    user,
    user,
    { ...user, user_card_state: 'INVALID' },
    { ...user, user_card_state: 'INVALID' },
  )
  assert.deepEqual(await importMember(client, holder, allow), user)
  assert.deepEqual(
    await confirmMembership(
      client,
      { ...holder, user_card_confirm_state: 'CREATE_CARD_SUCCESS' },
      allow,
    ),
    user,
  )
  await assert.rejects(invalidateMember(client, holder, deny), /未满足/)
  assert.equal((await invalidateMember(client, holder, allow)).user_card_state, 'INVALID')
  assert.equal(requests.filter((r) => r.target.endsWith('/invalidate')).length, 1)
  await assert.rejects(
    importMember(mock(card, { ...page, data: [user] }).client, holder, allow),
    /已有/,
  )
  await assert.rejects(
    importMember(mock({ ...card, state: 'CARD_INVALID' }).client, holder, allow),
    /停用/,
  )
  await assert.rejects(importMember(mock(card, page).client, holder, allow), /未查全/)
  await assert.rejects(importMember(mock(card, empty).client, holder, deny), /未获用户授权/)
  await assert.rejects(
    confirmMembership(
      mock().client,
      { ...holder, user_card_confirm_state: 'CREATE_CARD_FAIL' },
      deny,
    ),
    /已提交/,
  )
})
test('非微信支付渠道同步动态和余额保留原单，拒绝篡改的动态、余额和卡号', async () => {
  const scores = { ...holder, out_request_no: 'Sync01', point_balance: 0 }
  const feed = { ...holder, out_request_no: 'Feed01', cell: '15_1200_1' }
  const { client, points, feeds, requests } = mock(feed, scores)
  await assert.rejects(syncMemberFeed(client, feed, deny), /原动态/)
  assert.equal(await syncMemberBalance(client, async () => undefined), undefined)
  await assert.rejects(points.sync({ ...scores, point_balance: -1 }), RequestValidationError)
  await assert.rejects(feeds.create({ ...feed, cell: 'cell=[1_0]' }), RequestValidationError)
  assert.equal(requests.length, 0)
  assert.deepEqual(await syncMemberFeed(client, feed, allow), feed)
  assert.deepEqual(await syncMemberBalance(client, async () => scores), scores)
  await assert.rejects(
    mock({ ...scores, point_balance: 2 }).points.sync(scores),
    ResponseValidationError,
  )
  await assert.rejects(mock({ ...feed, cell: '1_2' }).feeds.create(feed), ResponseValidationError)
  await assert.rejects(mock({ ...feed, cell: 'bad' }).feeds.create(feed), ResponseValidationError)
})
test('兑券以已核验的具体结果结转，允许后失败才回滚，断连时保留未决记录', async () => {
  const key = { ...holder, record_id: 'EX1', exchange_coupon_template_id: 'ET1' }
  const accepted = { ...key, result: 'POINT_EXCHANGE_COUPON_ALLOW' } as const
  const rejected = {
    ...key,
    result: 'POINT_EXCHANGE_COUPON_REJECT',
    reject_reason: '不足',
  } as const
  const fail = {
    ...key,
    product_coupon_id: 'PC1',
    stock_id: 'S1',
    product_coupon_stock_type: 'PRODUCT_COUPON_STOCK_TYPE_BRAND_FAVOR',
    state: 'POINT_EXCHANGE_COUPON_FAIL',
  }
  const success = { ...fail, state: 'POINT_EXCHANGE_COUPON_SUCCESS', coupon_code: 'COUPON1' }
  const { client, points, requests } = mock(
    success,
    fail,
    { ...fail, reject_reason: '不足' },
    new Error('closed'),
  )
  const steps: unknown[] = []
  const once = async (_: unknown, result: unknown) => {
    steps.push(result)
  }
  await assert.rejects(
    points.exchangeCoupon.confirm({ ...rejected, reject_reason: undefined } as never),
    RequestValidationError,
  )
  await assert.rejects(
    points.exchangeCoupon.confirm({ ...accepted, reject_reason: 'no' } as never),
    RequestValidationError,
  )
  await assert.rejects(settleExchange(client, accepted, deny, once), /重复/)
  await settleExchange(client, accepted, allow, once)
  await settleExchange(client, accepted, allow, once)
  await settleExchange(client, rejected, allow, once)
  await assert.rejects(settleExchange(client, accepted, allow, once), ConnectionError)
  assert.equal(requests.length, 4)
  assert.deepEqual(steps, [{ coupon_code: 'COUPON1' }, { rollback: true }, { rollback: false }])
  for (const bad of [
    { record_id: 'R2' },
    { exchange_coupon_template_id: 'ET2' },
    { coupon_code: undefined },
    { openid: 'other' },
  ])
    await assert.rejects(
      mock({ ...success, ...bad }).points.exchangeCoupon.confirm(accepted),
      ResponseValidationError,
    )
  await assert.rejects(
    mock(success).points.exchangeCoupon.confirm(rejected),
    ResponseValidationError,
  )
})
test('活动玩法与券标识严格对应，有礼活动至少两轮且库存、时长和场景合法', async () => {
  const first = { product_coupon_id: 'P1', stock_id: 'S1' }
  const next = { ...first, stock_id: 'S2' }
  const base = {
    ...ref,
    out_request_no: 'Act01',
    name: '入会礼',
    quota: 10,
    begin_time: '2099-02-01T00:00:00Z',
    end_time: '2099-02-08T00:00:00Z',
    scene: 'MERCHANT_OWNED',
    gift_coupon_type: 'PRODUCT_COUPON',
  } as const
  const rule = {
    stock_list: [first, next],
    image: 'https://wxpaylogo.qpic.cn/demo/cafe.png',
    promotion_name: '入会礼',
  }
  const gift = {
    ...base,
    activity_type: 'MEMBER_GIFT',
    activity_gift_rule: 'NEW_MEMBER_JOIN',
    member_gift_rule: rule,
  } satisfies BrandMemberDiscountActivityCreateParams
  const receipt = {
    ...gift,
    ...times,
    activity_id: 'Activity1',
    activity_state: 'CREATED',
    review_state: 'REVIEW_REJECTED',
  }
  const { client, discountActivities, requests } = mock(receipt)
  for (const patch of [
    { quota: 1000000001 },
    { end_time: '2099-02-07T23:59:59Z' },
    { scene: 'UNLIMITED' },
    { activity_gift_rule: undefined },
    { gift_coupon_type: 'BUSI_FAVOR' },
    { single_coupon_rule: first },
    ...[[first], [first, first], Array(16).fill(next)].map((stock_list) => ({
      member_gift_rule: { ...rule, stock_list },
    })),
    { member_gift_rule: { ...rule, image: 'file:///bad' } },
  ])
    await assert.rejects(
      discountActivities.create({ ...gift, ...patch } as never),
      RequestValidationError,
    )
  for (const bad of [
    { activity_type: 'SINGLE_COUPON' },
    { activity_type: 'SINGLE_COUPON', single_coupon_rule: { stock_id: 'S1' } },
    { activity_type: 'SINGLE_COUPON', single_coupon_rule: first, gift_coupon_type: 'BUSI_FAVOR' },
    {
      activity_type: 'SINGLE_COUPON',
      single_coupon_rule: first,
      activity_gift_rule: 'MEMBER_ONLY',
    },
    { activity_type: 'MULTI_COUPON' },
    { activity_type: 'MULTI_COUPON', multi_coupon_rule: first },
    { activity_type: 'MULTI_COUPON', multi_coupon_rule: first, gift_coupon_type: 'BUSI_FAVOR' },
  ])
    await assert.rejects(
      discountActivities.create({ ...base, ...bad } as never),
      RequestValidationError,
    )
  await assert.rejects(createMemberActivity(client, gift, deny), /查证/)
  assert.equal(requests.length, 0)
  const created = await createMemberActivity(client, gift, allow)
  assert.equal(created.approvedAndRunning, false)
  const running = {
    ...times,
    activity_id: 'Approved',
    activity_state: 'RUNNING',
    review_state: 'REVIEW_APPROVED',
  }
  const single = { ...base, activity_type: 'SINGLE_COUPON', single_coupon_rule: first } as const
  const multi = {
    ...base,
    activity_type: 'MULTI_COUPON',
    multi_coupon_rule: { product_coupon_id: 'P1', stock_bundle_id: 'Bundle1' },
  } as const
  const approved = await createMemberActivity(mock({ ...single, ...running }).client, single, allow)
  assert.equal(approved.approvedAndRunning, true)
  await assert.rejects(
    mock({ ...single, ...running, single_coupon_rule: next }).discountActivities.create(single),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({
      ...multi,
      ...running,
      multi_coupon_rule: { ...multi.multi_coupon_rule, stock_bundle_id: 'Other' },
    }).discountActivities.create(multi),
    ResponseValidationError,
  )
  for (const bad of [
    { quota_used: 11 },
    { member_gift_rule: { ...rule, stock_list: [next, first] } },
    { activity_gift_rule: 'ALL_USERS' },
    { activity_state: 'OTHER' },
    { out_request_no: 'new' },
  ])
    await assert.rejects(
      mock({ ...receipt, ...bad }).discountActivities.create(gift),
      ResponseValidationError,
    )
})
