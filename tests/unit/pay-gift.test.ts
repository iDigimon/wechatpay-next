import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type PayGiftActivity,
  type PayGiftAddParams,
  type PayGiftCreateParams,
  type PayGiftRemoveParams,
  type PayGiftSummary,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { config, contracts, reply, routes, run, verifyRequest } from '../helpers.js'
import { findPayGift, updatePayGiftMerchants } from '../../examples/pay-gift.js'

function sample(action: string, variant = 'default') {
  return routes.find((r) => r.id === 'v3.marketing.payGifts.' + action && r.variant === variant)!
}
const input = sample('create').params as PayGiftCreateParams
const bundle = sample('create', 'bundle').params as PayGiftCreateParams
const detail = sample('get').success as PayGiftActivity
const { activity_id, creator_merchant_id, belong_merchant_id } = detail
const saved = { activity_id, creator_merchant_id, belong_merchant_id }
const add = sample('merchants.add').params as PayGiftAddParams
const remove = sample('merchants.remove').params as PayGiftRemoveParams
const members = sample('merchants.list').success!
const goods = sample('goods.list').success!
const ok = async () => true

function mock(...responses: unknown[]) {
  const sent: TransportRequest[] = []
  const events: RequestDetails[] = []
  const client = new WeChatPay({
    ...config,
    maxRetries: 0,
    onRequest: (entry) => events.push(entry),
    transport: {
      async send(req) {
        verifyRequest(req)
        sent.push(req)
        const next = responses.shift()
        if (next === 'disconnect') throw new Error('断连')
        if (next === 'timeout') return new Promise<Response>(() => {})
        if (next instanceof Response) return next
        assert(next)
        return reply(next)
      },
    },
  })
  return { client, gifts: client.marketing.payGiftActivity, sent, events }
}

test('支付有礼两种身份各八条路由，拒绝挪用其他身份或指定子商户，写请求禁止重放', async () => {
  const selected = contracts.filter((c) => c.id.includes('.marketing.payGifts.'))
  for (const partner of [false, true]) {
    const group = selected.filter((c) => c.role === (partner ? 'partner' : 'merchant'))
    assert.equal(group.length, 8)
    for (const { id, partnerTypes: allowed, status, method, retry } of group) {
      assert.equal(status, 200)
      assert.equal(retry, method === 'GET')
      assert.deepEqual(allowed, partner ? ['service_provider'] : undefined)
      const row = routes.find((r) => r.id === id)!
      const options = {
        ...config,
        transport: {
          async send() {
            assert.fail('身份不符时禁止发送')
          },
        },
      }
      const client = partner ? new PartnerClient(options) : new WeChatPay(options)
      for (const field of ['mchid', 'sp_mchid', 'sub_mchid']) {
        await assert.rejects(
          run(client, id, { ...row.params, [field]: '1900000003' }),
          RequestValidationError,
        )
      }
      if (partner)
        for (const partnerType of partnerTypes)
          if (partnerType !== 'service_provider')
            await assert.rejects(
              run(new PartnerClient({ ...options, partnerType }), id, row.params),
              PermissionError,
            )
    }
  }
})

test('校验支付有礼的签名方、流水日期、有效期、可用时段、图片和小程序跳转', async () => {
  const { gifts, sent } = mock()
  const base = input.activity_base_info
  const daily = (begin_day_time: string, end_day_time: string) => ({
    available_periods: { available_day_time: [{ begin_day_time, end_day_time }] },
  })
  const timed = (begin_time: string, end_time: string) => ({
    available_periods: { available_time: [{ begin_time, end_time }] },
  })
  for (const patch of [
    { out_request_no: '190000000220251001SEQ' },
    { out_request_no: config.mchId + '20250229SEQ' },
    { out_request_no: config.mchId + '20251001' },
    { out_request_no: config.mchId + '20251001?' },
    { begin_time: base.end_time },
    { end_time: '2026-02-01T23:59:59+08:00' },
    { begin_time: '2999-02-01T08:00:00Z', end_time: '2999-02-02T08:00:00Z' },
    { merchant_logo_url: 'https://user@wx.example/a.png' },
    { background_color: '#AABBCC' },
    { activity_second_title: '0123456789' },
    { delivery_purpose: 'JUMP_MINI_APP', mini_programs_appid: 'wxGift' },
    { delivery_purpose: 'JUMP_MINI_APP', mini_programs_path: '/pages/order' },
    { mini_programs_appid: 'wxGift', mini_programs_path: '/pages/order' },
    daily('235959', '240000'),
    daily('120059', '110000'),
    daily('000000', '126001'),
    timed(base.end_time, base.begin_time),
    timed('2025-01-01T00:00:00Z', base.end_time),
    timed(base.begin_time, '2026-01-01T00:00:00Z'),
  ])
    await assert.rejects(
      gifts.uniqueThresholdActivity({
        ...input,
        activity_base_info: { ...base, ...patch },
      } as never),
      RequestValidationError,
    )
  assert.equal(sent.length, 0)
})

test('商家券发放规则校验单张券、三至五张礼包、手动发券名单和仅会员投放', async () => {
  const { gifts, sent } = mock(sample('create').success)
  const rule = input.award_send_rule
  const one = rule.award_list[0]
  const gift = bundle.award_send_rule.award_list[0]
  for (const patch of [
    { award_list: [one, one] },
    { award_type: 'COUPON' },
    { transaction_amount_minimum: -1 },
    { merchant_option: 'IN_SEVICE_COUPON_MERCHANT' },
    { merchant_id_list: undefined },
    { merchant_id_list: ['1900000002', '1900000002'] },
    { merchant_id_list: ['1'.repeat(16)] },
    { award_list: [{ ...one, original_image_url: 'http://wx.example/test.png' }] },
    { award_list: [{ ...one, stock_id: '../old' }] },
    ...[
      [gift, gift],
      [gift, gift, one],
      [gift, gift, { ...gift, thumbnail_url: 'wrong' }],
      Array(6).fill(gift),
    ].map((award_list) => ({ send_content: 'GIFT_PACKAGE', award_list })),
  ])
    await assert.rejects(
      gifts.uniqueThresholdActivity({ ...input, award_send_rule: { ...rule, ...patch } } as never),
      RequestValidationError,
    )
  for (const advanced_setting of [
    { delivery_user_category: 'DELIVERY_MEMBER_PERSON' },
    { merchant_member_appid: 'wxGift' },
    { goods_tags: ['duplicate', 'duplicate'] },
    { payment_mode: { payment_scene_list: ['APP_SCENE'] } },
    { payment_method_information: { payment_method: 'CFT' } },
  ])
    await assert.rejects(
      gifts.uniqueThresholdActivity({ ...input, advanced_setting } as never),
      RequestValidationError,
    )
  const five = {
    ...bundle,
    award_send_rule: {
      ...bundle.award_send_rule,
      award_list: [
        ...bundle.award_send_rule.award_list,
        { ...gift, stock_id: '1280004' },
        { ...gift, stock_id: '1280005' },
      ],
    },
  }
  await gifts.uniqueThresholdActivity(five as never)
  assert.equal(sent.length, 1)
})

test('活动号仅放路径，活动列表按页查询，终止正文为空，拒绝错单和无关发券商户', async () => {
  const { gifts, sent, events } = mock(sample('terminate').success)
  for (const id of ['..', 'a/b', 'a\\b', 'a b', 'a'.repeat(21)]) {
    await assert.rejects(gifts.activities.get({ activity_id: id }), RequestValidationError)
    await assert.rejects(gifts.activities.terminate({ activity_id: id }), RequestValidationError)
    await assert.rejects(gifts.activities.goods.list({ activity_id: id }), RequestValidationError)
  }
  for (const list of [[], ['xyz'], ['1', '1'], ['1'.repeat(16)]]) {
    await assert.rejects(
      gifts.activities.merchants.add({ ...add, merchant_id_list: list }),
      RequestValidationError,
    )
    await assert.rejects(
      gifts.activities.merchants.delete({ ...remove, merchant_id_list: list }),
      RequestValidationError,
    )
  }
  for (const page of [
    { limit: 0, offset: 0 },
    { limit: 1, offset: -1 },
    { limit: 101, offset: 0 },
    { limit: 1.5, offset: 1 },
  ])
    await assert.rejects(gifts.activities.list(page), RequestValidationError)
  await gifts.activities.terminate({ activity_id })
  assert.equal(sent.length, 1)
  assert.equal(sent[0]!.body, undefined)
  assert(!JSON.stringify(events).includes(activity_id))
  for (const patch of [
    { activity_id: 'other' },
    { activity_id: '../' },
    { mchid: '20001' },
    { sub_mchid: '20002' },
    { sp_mchid: config.mchId },
    { creator_merchant_id: '1900000002' },
  ])
    await assert.rejects(
      mock({ ...detail, ...patch }).gifts.activities.get({ activity_id }),
      ResponseValidationError,
    )
  await assert.rejects(
    mock({ activity_id: 'other' }).gifts.activities.merchants.delete(remove),
    ResponseValidationError,
  )
  for (const ids of [['1900000004'], ['1900000002', '1900000002']])
    await assert.rejects(
      mock({
        invalid_merchant_id_list: ids.map((mchid) => ({ mchid })),
      }).gifts.activities.merchants.add(add),
      ResponseValidationError,
    )
  assert.deepEqual(await mock({}).gifts.activities.merchants.add(add), {})
  assert.deepEqual(
    await mock({
      invalid_merchant_id_list: [{ invalid_reason: '待核实' }],
    }).gifts.activities.merchants.add(add),
    { invalid_merchant_id_list: [{ invalid_reason: '待核实' }] },
  )
})

test('指定商品分别校验创建时间与更新时间，拒绝字段缺失或日期无效的回包', async () => {
  const params = { activity_id, offset: 0, limit: 5 }
  const page = await mock(goods).gifts.activities.goods.list(params)
  const item = page.data![0]!
  assert.equal(item.create_time, '2025-10-01T08:00:00.120+08:00')
  for (const field of ['create_time', 'update_time']) {
    for (const value of [undefined, 'invalid']) {
      const data = [{ ...item, [field]: value }]
      await assert.rejects(
        mock({ ...goods, data }).gifts.activities.goods.list(params),
        ResponseValidationError,
      )
    }
  }
})

test('支付有礼分页允许部分字段和其他活动类型，拒绝重复条目、错误页码和错状态', async () => {
  const params = { offset: 0, limit: 5 }
  const other = {
    activity_type: 'STEP_SEND_ACT_TYPE',
    award_send_rule: { step_send_rule: { future: true } },
  }
  for (const page of [
    {},
    { data: [other] },
    { data: [{ activity_id }] },
    {
      data: [
        {
          ...detail,
          advanced_setting: {
            payment_method_information: {
              payment_method: 'SPECIFIC_BANK_CARD',
              bank_abbreviation: 'ICBC',
            },
          },
        },
      ],
    },
  ])
    assert.deepEqual(await mock(page).gifts.activities.list(params), page)
  for (const page of [
    { offset: 1 },
    { limit: 10 },
    { data: [detail, detail] },
    { data: [detail], total_count: 0 },
    { data: [{ ...detail, creator_merchant_id: '1900000002' }] },
    { data: [{ ...detail, activity_status: 'OVER_TIME_ACT_STATUS' }] },
    { data: [{ ...detail, activity_type: 'STEP_SEND_ACT_TYPE' }] },
    {
      data: [{ ...detail, advanced_setting: { delivery_user_category: 'DELIVERY_MEMBER_PERSON' } }],
    },
    {
      data: [
        {
          ...detail,
          advanced_setting: {
            payment_method_information: { payment_method: 'SPECIFIC_BANK_CARD' },
          },
        },
      ],
    },
    {
      data: [
        {
          ...detail,
          activity_base_info: { ...detail.activity_base_info, delivery_purpose: 'JUMP_MINI_APP' },
        },
      ],
    },
    {
      data: [
        {
          ...detail,
          activity_base_info: { ...detail.activity_base_info, end_time: '2026-12-01T12:00:00Z' },
        },
      ],
    },
  ])
    await assert.rejects(
      mock(page).gifts.activities.list({ ...params, activity_status: 'ONGOING_ACT_STATUS' }),
      ResponseValidationError,
    )
  const batch = { activity_id, ...params }
  const empty = { ...batch, total_count: 0 }
  assert.deepEqual(await mock(empty).gifts.activities.goods.list(batch), empty)
  await assert.rejects(
    mock({ ...members, offset: 10 }).gifts.activities.merchants.list(batch),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({ ...goods, activity_id: 'other' }).gifts.activities.goods.list(batch),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({
      ...goods,
      total_count: 2,
      data: [
        { goods_id: 'A', create_time: detail.create_time, update_time: detail.create_time },
        { goods_id: 'A', create_time: detail.create_time, update_time: detail.create_time },
      ],
    }).gifts.activities.goods.list(batch),
    ResponseValidationError,
  )
  await assert.rejects(
    mock({ ...members, data: [{ mchid: '1' }, { mchid: '1' }] }).gifts.activities.merchants.list(
      batch,
    ),
    ResponseValidationError,
  )
})

test('创建结果不明时按原凭据分页查证，不根据名称、部分回包或不同归属确认活动', async () => {
  const { gifts, sent } = mock('timeout')
  await assert.rejects(gifts.uniqueThresholdActivity(input, { timeout: 100, maxRetries: 3 }), {
    name: 'TimeoutError',
  })
  assert.equal(sent.length, 1)
  const page = { data: [detail] }
  const { client, sent: checks } = mock(page, detail)
  assert.deepEqual(await findPayGift(client, saved, input), {
    state: 'found',
    activity_id,
    status: detail.activity_status,
  })
  assert(checks.every((req) => req.method === 'GET'))
  assert.match(checks[0]!.target, /offset=0&limit=100&activity_name=/)
  const partial: PayGiftSummary[] = Array.from({ length: 100 }, (_, i) => ({
    activity_id: String(i + 1),
  }))
  assert.deepEqual(await findPayGift(mock({ data: partial }).client, saved, input, 5), {
    state: 'next',
    offset: 6,
  })
  for (const response of [
    {},
    { data: [{ activity_id }] },
    { data: [detail, { ...detail, activity_id: 'other' }] },
  ])
    assert.deepEqual(await findPayGift(mock(response).client, saved, input), {
      state: 'unconfirmed',
    })
  await assert.rejects(
    findPayGift(mock(page, { ...detail, belong_merchant_id: '1900000002' }).client, saved, input),
    /原单/,
  )
})

test('只对已授权的进行中活动增删商户，部分失败和断连按原名单核实，禁用时不自动切到新产品', async () => {
  const current = { ...members, limit: 100 }
  const incomplete = mock(detail, 'disconnect', { ...current, total_count: 2 })
  assert.deepEqual(await updatePayGiftMerchants(incomplete.client, saved, add, ok), {
    state: 'unconfirmed',
  })
  assert.deepEqual(
    incomplete.sent.map((req) => req.method),
    ['GET', 'POST', 'GET'],
  )
  const rejected = mock(detail, sample('merchants.add').success)
  const actual = await updatePayGiftMerchants(rejected.client, saved, add, ok)
  assert.equal(actual.state, 'rejectedItems')
  const removed = mock(detail, sample('merchants.remove').success, {
    activity_id,
    limit: 100,
    offset: 0,
    total_count: 0,
  })
  assert.deepEqual(await updatePayGiftMerchants(removed.client, saved, remove, ok), {
    state: 'observed',
  })
  const restricted = mock(detail, reply({ code: 'NO_AUTH', message: '未开通旧版能力' }, 403))
  await assert.rejects(updatePayGiftMerchants(restricted.client, saved, add, ok), APIError)
  assert.equal(restricted.sent.length, 2)
  const blocked = mock({ ...detail, activity_status: 'TERMINATE_ACT_STATUS' }, detail)
  await assert.rejects(updatePayGiftMerchants(blocked.client, saved, add, ok), /活动状态/)
  await assert.rejects(
    updatePayGiftMerchants(blocked.client, saved, remove, async () => false),
    /活动状态/,
  )
  await assert.rejects(
    updatePayGiftMerchants(blocked.client, saved, { ...add, activity_id: 'other' }, ok),
    /活动号/,
  )
  assert(blocked.sent.every((req) => req.method === 'GET'))
})
