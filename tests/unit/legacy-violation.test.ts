import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { Notifications } from '../../src/callbacks/index.js'
import { APIError, PartnerClient } from '../../src/index.js'
import {
  reconcileViolations,
  receiveLegacyViolation,
  receiveLimitationSubscription,
  type ViolationSignal,
} from '../../examples/legacy-violation.js'
import { config, headersFor, notificationConfig, reply, samples, v } from '../helpers.js'

const scenario = 'partner_legacy_violation'
const notices = new Notifications(notificationConfig)
const sub = '1900000109'
const bound = notices.forSubMerchant(sub)
const rows = samples.filter((row) => row.scenario === scenario)
const first = rows.find((row) => row.event === 'VIOLATION.PUNISH')!
const topic = 'synthetic_limitations'

function signed(raw: string) {
  return { scenario, rawBody: Buffer.from(raw), headers: headersFor(raw) } as const
}

// 变更任意单一明文或信封字段后重新签名，确保各条拒收规则独立生效。
function delivery(data: object = {}, envelopePatch: object = {}, resourcePatch: object = {}) {
  const envelope = JSON.parse(first.raw)
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from('violation'))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...first.plaintext, ...data })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return signed(
    JSON.stringify({
      ...envelope,
      ...envelopePatch,
      resource: {
        ...envelope.resource,
        nonce,
        associated_data: 'violation',
        ciphertext,
        ...resourcePatch,
      },
    }),
  )
}

test('旧处置的三种事件只交给专属场景，字段表的 complaint 不能当成投诉事件', async () => {
  assert.deepEqual(rows.map((row) => row.event).sort(), [
    'VIOLATION.APPEAL',
    'VIOLATION.INTERCEPT',
    'VIOLATION.PUNISH',
  ])
  for (const row of rows) {
    const request = signed(row.raw)
    const notice = await bound.parse(request)
    assert.equal(notice.event_type, row.event)
    assert.deepEqual(notice.plaintext, row.plaintext)
    for (const other of ['partner_complaint', 'complaint', 'partner_merchant_notify'] as const)
      await assert.rejects(notices.parse({ ...request, scenario: other }), { code: 'ENVELOPE' })
  }
  for (const row of samples.filter((s) =>
    ['partner_complaint', 'partner_merchant_notify'].includes(s.scenario),
  ))
    await assert.rejects(bound.parse(signed(row.raw)), { code: 'ENVELOPE' })
  const mixed = delivery(
    {},
    { event_type: 'COMPLAINT.CREATE', create_time: '2026-12-25T16:00:00+08:00' },
    { original_type: 'complaint' },
  )
  await assert.rejects(bound.parse(mixed), { code: 'ENVELOPE' })
  await assert.rejects(notices.parse({ ...mixed, scenario: 'partner_complaint' }), {
    code: 'RESOURCE',
  })
})

test('处置通知拒收过时签名、签名探测和密文错误，密钥错误不泄露明文', async () => {
  const signedSample = signed(first.raw)
  for (const headers of [
    headersFor(first.raw, Math.floor(Date.now() / 1000) - 600),
    { ...signedSample.headers, 'Wechatpay-Signature': 'WECHATPAY/SIGNTEST/invalid' },
    { ...signedSample.headers, 'Wechatpay-Serial': 'PUB_KEY_ID_9999999999' },
  ])
    await assert.rejects(bound.parse({ ...signedSample, headers }), { code: 'SIGNATURE' })
  await assert.rejects(bound.parse({ ...signedSample, rawBody: Buffer.from(first.invalidRaw) }), {
    code: 'SIGNATURE',
  })
  await assert.rejects(bound.parse(delivery({}, {}, { associated_data: 'changed' })), {
    code: 'DECRYPTION',
  })
  const invalid = new Notifications({ ...notificationConfig, apiV3Key: 'b'.repeat(32) })
  await assert.rejects(invalid.parse(signedSample), { code: 'DECRYPTION' })
})

test('处置信封仅兼容文档中的两种时间与原始类型，摘要、资源和加密字段仍须完整', async () => {
  const time = '2026-12-25T16:00:00+08:00'
  for (const patch of [
    { id: 'x'.repeat(33) },
    { create_time: '20260230010203' },
    { create_time: '2026-12-25 16:00:00' },
    { create_time: '2026-12-25T16:00:00.1234567890123Z' },
    { event_type: 'VIOLATION.FUTURE' },
    { summary: undefined },
    { summary: '' },
    { summary: '录'.repeat(65) },
    { resource_type: 'encryptresource' },
  ])
    await assert.rejects(bound.parse(delivery({}, patch)), { code: 'ENVELOPE' })
  for (const patch of [
    { original_type: undefined },
    { original_type: 'merchant_notify' },
    { original_type: 'VIOLATION' },
    { algorithm: 'unsupported' },
    { nonce: 'a'.repeat(11) },
    { nonce: 'b'.repeat(17) },
    { associated_data: 'a'.repeat(17) },
  ])
    await assert.rejects(bound.parse(delivery({}, {}, patch)), { code: 'ENVELOPE' })
  const accepted = await bound.parse(
    delivery(
      {},
      { create_time: time, id: 'a'.repeat(32), summary: '录'.repeat(64) },
      { original_type: 'complaint' },
    ),
  )
  assert.equal(accepted.create_time, time)
  assert.equal(accepted.resource.original_type, 'complaint')
})

test('旧处置按服务商与子商户核对归属，检查全部八项必填字段及 34 种风险的边界', async () => {
  // 4012079216 的风险类型字段表。风险类型与处罚方案中的自由文本分别校验。
  for (const risk_type of [
    'ONE_YUAN_PURCHASES',
    'MULTI_LEVEL_DISTRIBUTION_REBATE',
    'PROHIBITED_BUSINESS_CATEGORIES',
    'CASH_ADVANCE_VIA_CREDIT_CARD',
    'INDUCING_USERS_TO_MAKE_PAYMENTS',
    'FRAUD',
    'MALICIOUS_FAN_COUNT_BOOSTING',
    'CROSS_CATEGORY_ACTIVITIES',
    'CROSS_CATEGORY_BUSINESS',
    'GAMBLING',
    'LEWD_CONTENT',
    'UNLICENSED_PAYMENT_AND_SETTLEMENT_BUSINESS',
    'INVESTMENT',
    'TRANSACTION_DISPUTE',
    'CROSS_BORDER_USE_OF_DOMESTIC_PAYMENT_API',
    'OVERSEAS_ACTIVITIES_OUTSIDE_THE_BUSINESS_SCOPE_APPROVED_BY_REGULATORY_AUTHORITIES',
    'UNUSUAL_TRANSACTION',
    'UNLICENSED_BUSINESS',
    'WEALTH_INVESTMENT',
    'AFFILIATED_TO_A_VIOLATING_ENTITY',
    'INVOLVED_IN_A_JUDICIAL_CASE',
    'INCORRECT_INFORMATION_SUBMITTED',
    'APPEAL_SUCCESSFUL',
    'REPORTED_BY_OTHERS',
    'VIOLATING_SMART_CATERING_ACTIVITIES',
    'MORE_THAN_ONE_MERCHANT_UNDER_A_SINGLE_MERCHANT_ID',
    'CROSS_REGION_USE_OF_INTERNATIONAL_PAYMENT_API',
    'UNUSUAL_REAL_TIME_TRANSACTION',
    'UNACCEPTABLE_DOCUMENTS',
    'LARGE_AMOUNT_TRANSACTION',
    'ALL_MERCHANTS_HAVE_CONFIRMED_THE_WILLINGNESS_TO_OPEN_AN_ACCOUNT',
    'UNCONFIRMED_WILLINGNESS_TO_OPEN_AN_ACCOUNT',
    'INACTIVE_TRANSACTION',
    'OTHER_UNUSUAL_ACTIVITIES',
  ]) {
    const { plaintext } = await bound.parse(delivery({ risk_type }))
    assert.equal(plaintext.risk_type, risk_type)
  }
  for (const key of [
    'sub_mchid',
    'company_name',
    'record_id',
    'punish_plan',
    'punish_time',
    'punish_description',
    'risk_type',
    'risk_description',
  ])
    await assert.rejects(bound.parse(delivery({ [key]: undefined })), { code: 'RESOURCE' })
  for (const patch of [
    { sub_mchid: 'bad' },
    { sub_mchid: '999' },
    { sp_mchid: '999' },
    { sp_appid: 'wxOther' },
    { mchid: sub },
    { mch_id: sub },
    { sub_mch_id: sub },
    { sub_appid: config.appId },
    { company_name: '名'.repeat(65) },
    { record_id: 'x'.repeat(129) },
    { record_id: ' ' },
    { punish_plan: '措'.repeat(2049) },
    { punish_time: '20261225160001' },
    { punish_time: '2026-02-30T01:00:00Z' },
    { punish_description: '描'.repeat(129) },
    { risk_type: 'UNKNOWN' },
    { risk_description: '说'.repeat(2049) },
  ])
    await assert.rejects(bound.parse(delivery(patch)), { code: 'RESOURCE' })
  await assert.rejects(notices.parse(delivery({ sub_mchid: config.mchId })), { code: 'RESOURCE' })
  const patch = {
    sp_mchid: config.mchId,
    sp_appid: config.appId,
    record_id: 'x'.repeat(128),
    company_name: '名'.repeat(64),
    punish_plan: '措'.repeat(2048),
    punish_description: '描'.repeat(128),
    risk_type: 'OTHER_UNUSUAL_ACTIVITIES',
    risk_description: '说'.repeat(2048),
    future: '扩展',
  }
  const actual = await bound.parse(delivery(patch))
  assert.deepEqual(actual.plaintext, { ...first.plaintext, ...patch })
})

function subscription(state: string, businessCode = 'LIMIT-001', merchant = sub, name = topic) {
  const plain = {
    message_content: {
      merchant_code: merchant,
      business_code: businessCode,
      business_state: state,
    },
    topic_name: { topic_english_name: name, topic_chinese_name: '管控流水' },
  }
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(plain)),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return signed(
    JSON.stringify({
      id: 'topic-' + state,
      create_time: '2026-12-25T16:01:00+08:00',
      event_type: 'MERCHANT_NOTIFY.NOTIFY',
      resource_type: 'encrypt-resource',
      summary: '管控订阅消息',
      resource: {
        algorithm: 'AEAD_AES_256_GCM',
        original_type: 'merchant_notify',
        ciphertext,
        nonce,
      },
    }),
  )
}

test('旧入口按通知与记录去重并隔离申诉变化，落库失败、冲突、错商户和错主题不得应答成功', async () => {
  const records = new Map<string, ViolationSignal>()
  const events = new Map<string, ViolationSignal>()
  async function persist(signal: ViolationSignal) {
    if (signal.source !== 'legacy') throw new Error()
    // 同一记录可收到多条申诉进度通知，每次变化独立留存。
    const key = JSON.stringify([
      signal.subMchId,
      signal.event,
      signal.recordId,
      signal.event === 'VIOLATION.APPEAL' ? signal.id : null,
    ])
    const known = events.get(signal.id) ?? records.get(key)
    if (known) {
      if (
        known.source !== 'legacy' ||
        known.riskType !== signal.riskType ||
        known.recordId !== signal.recordId ||
        known.event !== signal.event ||
        known.punishTime !== signal.punishTime
      )
        return 'conflict' as const
      events.set(signal.id, signal)
      return 'duplicate' as const
    }
    records.set(key, signal)
    events.set(signal.id, signal)
    return 'created' as const
  }
  const receive = (request: ReturnType<typeof delivery>) =>
    receiveLegacyViolation(notices, sub, request, persist)
  const firstRequest = signed(first.raw)
  const repeated = await Promise.all([
    receive(firstRequest),
    receive(firstRequest),
    receive(delivery({}, { id: 'another' })),
  ])
  for (const answer of repeated) assert.deepEqual(answer, notices.acknowledge())
  assert.equal(records.size, 1)
  assert.equal((await receive(delivery({ risk_type: 'FRAUD' }))).status, 500)
  assert.equal((await receive(delivery({ sub_mchid: '999' }))).status, 500)
  assert.equal((await receive(subscription('PUNISHMENT'))).status, 500)
  assert.equal(
    (
      await receive(
        delivery(
          { risk_type: 'APPEAL_SUCCESSFUL' },
          { event_type: 'VIOLATION.APPEAL', id: 'appeal' },
        ),
      )
    ).status,
    204,
  )
  const changed = delivery(
    { risk_type: 'APPEAL_SUCCESSFUL', punish_time: '2026-12-26T16:00:00+08:00' },
    { event_type: 'VIOLATION.APPEAL', id: 'appeal-update' },
  )
  assert.equal((await receive(changed)).status, 204)
  assert.equal((await receive(changed)).status, 204)
  assert.equal(records.size, 3)
  assert.doesNotMatch(
    JSON.stringify([...records.values()]),
    /示例子商户|处罚记录|付款记录|ciphertext/,
  )
  const failed = await receiveLegacyViolation(notices, sub, firstRequest, async () => {
    throw new Error('敏感信息')
  })
  assert.deepEqual(failed, notices.reject())
  assert.doesNotMatch(JSON.stringify(failed), /敏感信息/)
  let writes = 0
  for (const request of [
    subscription('PUNISHMENT', 'L', '999'),
    subscription('TEST'),
    subscription('PUNISHMENT', 'L', sub, 'different'),
    firstRequest,
  ]) {
    const answer = await receiveLimitationSubscription(notices, sub, topic, request, async () => {
      writes++
      return 'created'
    })
    assert.equal(answer.status, 500)
  }
  assert.equal(writes, 0)
})

test('旧处置与订阅乱序到达时只按同一子商户补查一次，保留申诉和拦截，单据号只关联订阅流水', async () => {
  const jobs: ViolationSignal[] = []
  const collect = async (signal: ViolationSignal) => {
    jobs.push(signal)
    return 'created' as const
  }
  for (const state of [
    'RECOVERY',
    'PUNISHMENT',
    'DELAYPUNISHMENT',
    'PUNISHMENTCANCELLED',
    'FUTURE',
  ])
    assert.equal(
      (await receiveLimitationSubscription(notices, sub, topic, subscription(state), collect))
        .status,
      204,
    )
  for (const row of rows)
    assert.equal((await receiveLegacyViolation(notices, sub, signed(row.raw), collect)).status, 204)
  let calls = 0
  const current = {
    mchid: sub,
    limited_functions: ['NO_TRANSACTION_AND_RECHARGE'],
    recovery_specifications: [
      { limitation_case_id: first.plaintext.record_id },
      { limitation_case_id: 'LIMIT-001' },
    ],
  }
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send(request) {
        assert.equal(request.method, 'GET')
        assert.equal(
          request.target,
          '/v3/mch-operation-manage/merchant-limitations/sub-mchid/' + sub,
        )
        if (++calls === 1) return reply({ code: 'SYSTEM_ERROR' }, 500)
        return reply(current)
      },
    },
  })
  await assert.rejects(reconcileViolations(pay, sub, []), /子商户/)
  await assert.rejects(
    reconcileViolations(pay, sub, [...jobs, { ...jobs[0]!, subMchId: '999' }]),
    /跨商户/,
  )
  assert.equal(calls, 0)
  await assert.rejects(reconcileViolations(pay, sub, jobs), APIError)
  assert.equal(calls, 1)
  const result = await reconcileViolations(pay, sub, jobs)
  assert.equal(calls, 2)
  assert.deepEqual(result.current, current)
  assert.deepEqual(result.related, [{ limitation_case_id: 'LIMIT-001' }])
  assert.deepEqual(
    result.review.map((s) => (s.source === 'legacy' ? s.event : s.businessState)),
    ['FUTURE', 'VIOLATION.INTERCEPT', 'VIOLATION.APPEAL'],
  )
})
