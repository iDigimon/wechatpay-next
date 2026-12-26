import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { Notifications } from '../../src/callbacks/index.js'
import { headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  receiveBrandMember,
  receiveBrandSharing,
  type BrandMemberJob,
  type BrandTemplate,
} from '../../examples/brand-notifications.js'
import { ExampleSharingLedger } from '../../examples/sharing-notifications.js'

const receiver = new Notifications(notificationConfig)
const member = 'partner_brand_member'
const sharing = 'partner_brand_profitsharing'
const eventTypes = {
  create: 'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE',
  remove: 'BRAND_MEMBER_CARD_SP.USER_CARD.DELETE',
  exchange: 'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON',
  balance: 'BRAND_MEMBER_CARD_SP.SYNC_USER_POINT',
  movement: 'TRANSACTION.SUCCESS',
}
type Kind = keyof typeof eventTypes
function sample(kind: Kind) {
  return samples.find(
    (row) =>
      row.scenario === (kind === 'movement' ? sharing : member) && row.event === eventTypes[kind],
  )!
}

// 重新签名和加密不合法的业务数据，确保被拒原因在明文、身份或信封层。
function delivery(
  kind: Kind,
  patch: object = {},
  top: object = {},
  extra: { nonce?: string; fields?: object; token?: string } = {},
) {
  const { resource, ...envelope } = JSON.parse(sample(kind).raw)
  const { nonce = randomBytes(12).toString('base64'), fields, token } = extra
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  const meta = { ...resource, nonce, ...fields }
  cipher.setAAD(Buffer.from(meta.associated_data ?? ''))
  const plain = JSON.stringify({ ...sample(kind).plaintext, ...patch })
  const raw =
    token === undefined ? plain : plain.replace('"deduct_points":500', '"deduct_points":' + token)
  const ciphertext = Buffer.concat([
    cipher.update(raw),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const body = JSON.stringify({ ...envelope, ...top, resource: { ...meta, ciphertext } })
  return { headers: headersFor(body), rawBody: Buffer.from(body) }
}
function parse(
  kind: Kind,
  patch: object = {},
  top: object = {},
  extra: Parameters<typeof delivery>[3] = {},
) {
  return receiver.parse({ scenario: member, ...delivery(kind, patch, top, extra) })
}
const template: BrandTemplate = {
  brand_id: '70110',
  card_id: 'MC20261201',
  appid: v.appId,
  code_mode: 'MERCHANT_ALLOCATE',
}
const bad = { code: 'RESOURCE' }
test('品牌会员模板的同一回调入口按事件类型区分开卡、删卡、兑券和实时余额', async () => {
  for (const kind of ['create', 'remove', 'exchange', 'balance'] as const) {
    const event = await parse(kind, { extension: true })
    assert.equal(event.event_type, eventTypes[kind])
    assert.equal(event.plaintext.extension, true)
    await assert.rejects(parse(kind, {}, { event_type: 'UNKNOWN' }), { code: 'ENVELOPE' })
    await assert.rejects(parse(kind, {}, {}, { fields: { original_type: 'coupon' } }), {
      code: 'ENVELOPE',
    })
    for (const field of ['mchid', 'sp_mchid', 'sub_mchid', 'sub_appid', 'combine_mchid'])
      await assert.rejects(parse(kind, { [field]: '1001' }), bad)
    await assert.rejects(
      receiver.parse({ scenario: member, ...delivery(kind), subMchId: undefined } as never),
      { code: 'INPUT' },
    )
  }
  for (const extra of [
    { nonce: 'a'.repeat(11) },
    { nonce: 'a'.repeat(17) },
    { fields: { associated_data: 'x'.repeat(17) } },
  ]) {
    await assert.rejects(parse('create', {}, {}, extra), { code: 'ENVELOPE' })
  }
  for (const top of [
    { id: 'a'.repeat(37) },
    { create_time: '2026-02-29T03:45:03+08:00' },
    { summary: '汇'.repeat(65) },
  ]) {
    await assert.rejects(parse('remove', {}, top), { code: 'ENVELOPE' })
  }
  await assert.rejects(
    parse('exchange', {}, {}, { fields: { associated_data: 'sync_user_point' } }),
    { code: 'ENVELOPE' },
  )
  await assert.rejects(parse('balance', {}, {}, { fields: { associated_data: 'point_coupon' } }), {
    code: 'ENVELOPE',
  })
  await parse('balance', {}, {}, { fields: { associated_data: undefined } })
  await assert.rejects(
    parse(
      'exchange',
      {},
      { event_type: eventTypes.balance },
      { fields: { original_type: 'sync_user_point', associated_data: 'sync_user_point' } },
    ),
    bad,
  )
  await assert.rejects(parse('balance', { record_id: 'E001' }), bad)
  await assert.rejects(parse('balance', { user_card_state: 'EFFECTIVE' }), bad)
  await assert.rejects(parse('exchange', { phone_number: '13800000000' }), bad)
  await assert.rejects(parse('create', { deduct_points: 5 }), bad)
})

test('开卡和删除都可能没有卡码，校验开卡表单、有效期和所属模板的基本字段', async () => {
  const begin = '2026-11-01T08:00:00Z'
  const end = '2026-12-01T08:00:00Z'
  const range = { type: 'FIX_TIME_RANGE', available_begin_time: begin, available_end_time: end }
  const created = await parse('create', {
    user_card_code: 'A-7088!_#',
    valid_date_information: range,
  })
  assert.equal(created.event_type, eventTypes.create)
  if (created.event_type === 'BRAND_MEMBER_CARD_SP.USER_CARD.CREATE') {
    assert.equal(created.plaintext.phone_number, '13800000000')
    assert.equal(
      created.plaintext.user_information?.custom_field_list?.[0]?.user_chosen_values?.[1],
      '篮球',
    )
  }
  const del = await parse('remove', { user_card_code: undefined })
  assert.equal(del.plaintext.user_card_code, undefined)
  // 官方永久型示例还回传了附加日期，实际有效期由 type 决定。
  await parse('create', {
    valid_date_information: { ...range, type: 'PERMANENT', available_day_after_receive: 30 },
  })
  await parse('create', {
    valid_date_information: { type: 'FIX_TERM', available_day_after_receive: 10958 },
  })
  // 用户卡确认与更新的错误码表明确允许固定有效期的两个时间相等。
  await parse('create', { valid_date_information: { ...range, available_end_time: begin } })
  for (const patch of [
    { brand_id: '' },
    { openid: 'a'.repeat(129) },
    { user_card_code: '卡号' },
    { user_card_code: 'A\tB' },
    { user_card_code: 'MB/19' },
    { user_card_code: 'MB\\19' },
    { user_card_code: '..' },
    { card_color: 'FFFF00' },
    { card_color: '#gg00ff' },
    { card_picture_url: 'http://example.com/a.png' },
    { card_type: 'UNKNOWN' },
    { user_card_state: 'DELETED' },
    { pickup_time: '2026-12-23T12:15:32.12345678+08:00' },
    { modify_time: begin },
    { invalid_time: '2026-02-31T12:15:32Z' },
    { user_information: { common_field_list: [{ name: 'USER_FORM_FLAG_UNKNOWN' }] } },
    { user_information: { custom_field_list: [{ user_chosen_values: Array(11).fill('dog') }] } },
    { user_information: { custom_field_list: [{ user_chosen_values: ['a'.repeat(9)] }] } },
    ...[
      { ...range, available_begin_time: end, available_end_time: begin },
      { type: 'PERMANENT', available_day_after_receive: 4294967296 },
      { type: 'FIX_TERM' },
      { type: 'FIX_TERM', available_day_after_receive: 10959 },
      { type: 'FIX_TIME_RANGE', available_begin_time: begin },
    ].map((valid_date_information) => ({ valid_date_information })),
  ])
    await assert.rejects(parse('create', patch), bad)
})
test('积分兑券核对模板应用，uint64 按原始数字解析，超限和舍入拒收', async () => {
  for (const token of ['0', '9007199254740991', '9007199254740993', '18446744073709551615']) {
    const event = await parse('exchange', {}, {}, { token })
    assert.equal(event.event_type, 'BRAND_MEMBER_CARD_SP.POINT_EXCHANGE_COUPON')
    assert.equal(
      event.plaintext.deduct_points,
      Number.isSafeInteger(Number(token)) ? Number(token) : token,
    )
  }
  for (const token of [
    '-1',
    '1.1',
    '1e-400',
    '9007199254740991.01',
    '18446744073709551616',
    '999999999999999999999',
  ]) {
    await assert.rejects(parse('exchange', {}, {}, { token }), bad)
  }
  for (const patch of [
    { record_id: undefined },
    { product_coupon_stock_type: 'CASH' },
    { appid: 'wxOther' },
    { stock_id: '' },
    { user_card_code: undefined },
  ])
    await assert.rejects(parse('exchange', patch), bad)
  for (const suffix of ['BUSI', 'CASH', 'BRAND'])
    await parse('exchange', {
      product_coupon_stock_type: 'PRODUCT_COUPON_STOCK_TYPE_' + suffix + '_FAVOR',
    })
})

function store() {
  const jobs: BrandMemberJob[] = []
  const signatures = new Map<string, string>()
  return {
    jobs,
    async insert(job: BrandMemberJob) {
      const key = JSON.stringify(job.key)
      const id = job.event.id
      const signature = JSON.stringify([job.event.event_type, job.event.plaintext])
      const seen = signatures.get(id) ?? signatures.get(key)
      if (seen && seen !== signature) return 'conflict' as const
      signatures.set(id, signature)
      signatures.set(key, signature)
      if (seen) return 'duplicate' as const
      jobs.push(job)
      return 'created' as const
    },
  }
}

test('模板开卡和删除按同一代卡去重，旧删除仅入队复核，保护后续重开卡', async () => {
  const { jobs, insert } = store()
  const submit = (kind: Kind, patch: object, id: string) =>
    receiveBrandMember(receiver, template, delivery(kind, patch, { id }), insert)
  assert.equal((await submit('remove', { user_card_code: undefined }, 'del')).status, 204)
  assert.equal((await submit('create', {}, 'open')).status, 204)
  assert.equal((await submit('create', {}, 'again')).status, 204)
  assert.equal((await submit('create', { level: '银卡' }, 'changed')).status, 500)
  assert.equal((await submit('create', { user_card_code: 'ABC' }, 'wrongMode')).status, 500)
  const date = '2026-12-26T07:00:00Z'
  assert.equal(
    (await submit('create', { create_time: date, modify_time: date, pickup_time: date }, 'new'))
      .status,
    204,
  )
  assert.deepEqual(
    jobs.map((job) => job.action),
    ['checkRemoval', 'confirmMembership', 'confirmMembership'],
  )
  assert.notDeepEqual(jobs[1]?.key, jobs[2]?.key)
  const auto = { ...template, code_mode: 'SYSTEM_ALLOCATE' } as const
  assert.equal((await receiveBrandMember(receiver, auto, delivery('create'), insert)).status, 500)
  const q = store()
  assert.equal(
    (
      await receiveBrandMember(
        receiver,
        auto,
        delivery('create', { user_card_code: 'A2026' }),
        q.insert,
      )
    ).status,
    204,
  )
})
test('兑券按记录去重，余额按通知去重，模板冲突和落库失败不会成功应答', async () => {
  const { jobs, insert } = store()
  const submit = (kind: Kind, id: string, patch: object = {}) =>
    receiveBrandMember(receiver, template, delivery(kind, patch, { id }), insert)
  assert.equal((await submit('exchange', 'exchange')).status, 204)
  assert.equal((await submit('exchange', 'another-id')).status, 204)
  assert.equal((await submit('exchange', 'conflict', { deduct_points: 99 })).status, 500)
  assert.equal((await submit('balance', 'exchange')).status, 500)
  for (const id of ['balance', 'balance', 'balance2'])
    assert.equal((await submit('balance', id)).status, 204)
  for (const patch of [{ card_id: 'another' }, { brand_id: 'another' }])
    assert.equal((await submit('balance', 'bad', patch)).status, 500)
  assert.equal(
    (
      await receiveBrandMember(
        receiver,
        { ...template, appid: 'wxOther' },
        delivery('exchange'),
        insert,
      )
    ).status,
    500,
  )
  assert.deepEqual(
    jobs.map((job) => job.action),
    ['settleExchange', 'syncMemberBalance', 'syncMemberBalance'],
  )
  const failure = await receiveBrandMember(receiver, template, delivery('create'), async () => {
    throw new Error('sensitive')
  })
  assert.deepEqual(failure, receiver.reject())
  assert.doesNotMatch(JSON.stringify(failure), /13800000000|sensitive/)
})
test('连锁品牌动账绑定收款商户与出资商户，其他共享事件名仍需固定可信场景', async () => {
  const req = { scenario: sharing, ...delivery('movement') } as const
  const event = await receiver.parse(req)
  const { receiver: account, sub_mchid, sp_mchid } = event.plaintext
  assert.equal(account.account, v.mchId)
  assert.notEqual(account.account, sp_mchid)
  await assert.rejects(
    new Notifications({ ...notificationConfig, mchId: sp_mchid }).parse(req),
    bad,
  )
  await assert.rejects(receiver.parse({ ...req, scenario: 'partner_payment' }), {
    code: 'ENVELOPE',
  })
  await assert.rejects(receiver.forSubMerchant('901').parse(req), bad)
  assert.deepEqual(await receiver.forSubMerchant(sub_mchid).parse(req), event)
  for (const patch of [
    { mchid: sp_mchid },
    { sp_appid: v.appId },
    { sub_appid: v.appId },
    { combine_mchid: sub_mchid },
    { receiver: { ...account, type: 'PERSONAL_OPENID' } },
    { receiver: { ...account, account: sub_mchid } },
    { receiver: { ...account, amount: 0 } },
    { receiver: { ...account, amount: 1.1 } },
    { success_time: '2026-12-23T12:15:32.12345678+08:00' },
  ])
    await assert.rejects(receiver.parse({ scenario: sharing, ...delivery('movement', patch) }), bad)
})
test('连锁分账按原单和验签摘要认方向，重复、乱序、回退超额及错误来源不入账', async () => {
  const data = (await receiver.parse({ scenario: sharing, ...delivery('movement') })).plaintext
  const { receiver: account, sp_mchid, sub_mchid, order_id, out_order_no, transaction_id } = data
  const posted: string[] = []
  const movements = [
    { order_id: 'R-001', out_order_no: 'OUT-R1', amount: 500 },
    { order_id: 'R-002', out_order_no: 'OUT-R2', amount: 500 },
  ] as const
  const ledger = new ExampleSharingLedger(
    {
      receiverMchId: account.account,
      transactionId: transaction_id,
      source: { sp_mchid, sub_mchid },
      share: { order_id, out_order_no, amount: account.amount },
      returns: movements,
    },
    async (row) => {
      posted.push(row.direction)
    },
  )
  const submit = (id: string, patch: object = {}, summary = '分账') =>
    receiveBrandSharing(receiver, sub_mchid, ledger, delivery('movement', patch, { id, summary }))
  const reverse = (row: (typeof movements)[number]) =>
    submit(
      row.order_id,
      {
        order_id: row.order_id,
        out_order_no: row.out_order_no,
        receiver: { ...account, amount: row.amount },
      },
      '分账回退',
    )
  assert.equal((await reverse(movements[0])).status, 500)
  assert.equal((await submit('other', { sp_mchid: '1900000500' })).status, 500)
  assert.equal((await submit('wrong', {}, '分账回退')).status, 500)
  assert.equal((await submit('credit')).status, 204)
  assert.equal((await submit('duplicate')).status, 204)
  assert.equal((await reverse(movements[0])).status, 204)
  assert.equal((await reverse(movements[0])).status, 204)
  assert.equal((await reverse(movements[1])).status, 500)
  assert.deepEqual(posted, ['share', 'return'])
})
