import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
} from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import {
  receiveMerchantSubscription,
  reconcileMerchantSubscription,
  verifySubscriptionAddress,
  type MerchantNoticeJob,
} from '../../examples/merchant-subscription.js'
import {
  config,
  headersFor,
  notificationConfig,
  reply,
  routes,
  samples,
  v,
  verifyRequest,
} from '../helpers.js'

const sub_mchid = '1900000109'
const sample = samples.find((sample) => sample.scenario === 'partner_merchant_notify')!
const notifications = new Notifications(notificationConfig)
const limitations = routes.find(
  (r) => r.id === 'v3.partner.subMerchants.limitations.get' && r.variant === 'default',
)!.success!

test('管控查询限具备资格的服务商身份，路径使用子商户号，签名使用服务商号', async () => {
  assert.equal('mchOperationManage' in new WeChatPay(config), false)
  for (const partnerType of [
    'service_provider',
    'channel',
    'bank',
    'payment_institution',
    'platform',
  ] as const) {
    let calls = 0
    const pay = new PartnerClient({
      ...config,
      partnerType,
      transport: {
        async send(request) {
          calls++
          verifyRequest(request)
          assert.equal(request.method, 'GET')
          assert.equal(
            request.target,
            '/v3/mch-operation-manage/merchant-limitations/sub-mchid/' + sub_mchid,
          )
          assert.equal(request.body, undefined)
          return reply({ mchid: sub_mchid })
        },
      },
    })
    const call = pay.mchOperationManage.merchantLimitations.get({ sub_mchid })
    if (partnerType === 'platform') {
      await assert.rejects(call, PermissionError)
      assert.equal(calls, 0)
    } else {
      assert.deepEqual(await call, { mchid: sub_mchid })
      assert.equal(calls, 1)
    }
  }
})

test('管控查询在发送前校验子商户号，业务拒绝不重试也不透出敏感描述', async () => {
  let calls = 0
  const pay = new PartnerClient({
    ...config,
    maxRetries: 1,
    transport: {
      async send() {
        calls++
        return reply({ code: 'INVALID_REQUEST', message: '商户受理关系信息' }, 400)
      },
    },
  })
  const { get } = pay.mchOperationManage.merchantLimitations
  for (const params of [
    {},
    { sub_mchid, sp_mchid: v.mchId },
    { sub_mchid, mchid: sub_mchid },
    ...[123, '', 'x', '123/4', '1'.repeat(33)].map((sub_mchid) => ({ sub_mchid })),
  ])
    await assert.rejects(get(params as never), RequestValidationError)
  assert.equal(calls, 0)
  await assert.rejects(
    get({ sub_mchid }),
    (err) =>
      err instanceof APIError &&
      err.code === 'INVALID_REQUEST' &&
      !JSON.stringify(err).includes('受理关系'),
  )
  assert.equal(calls, 1)
})

test('管控查询核对子商户、服务商和嵌套字段，兼容立即管控样例、未知原因及能力', async () => {
  let response: object = {}
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(response)
      },
    },
  })
  const { get } = pay.mchOperationManage.merchantLimitations
  const at = '2026-12-26T09:00:00+08:00'
  for (const patch of [
    { mchid: undefined },
    { mchid: v.mchId },
    { sub_mchid: '999' },
    { sp_mchid: '999' },
    { sp_appid: 'wxOther' },
    { appid: v.appId },
    { combine_mchid: v.mchId },
    { limited_functions: 'NO_PAYMENT' },
    { limited_functions: ['NO_REFUND', 1] },
    { recovery_specifications: [null] },
    ...[
      { limitation_case_id: 111 },
      { limitation_reason: '证'.repeat(513) },
      { limitation_start_date: '2026-02-30T12:00:00+08:00' },
      { limitation_action_type: 'LIMIT_ACTION_TYPE_DELAY_CONTROL' },
      { limitation_date: '2026-12-25' },
      { relate_limitations: [''] },
      { recover_way_param: 'a'.repeat(1025) },
    ].map((entry) => ({ recovery_specifications: [entry] })),
  ]) {
    response = { mchid: sub_mchid, ...patch }
    await assert.rejects(get({ sub_mchid }), ResponseValidationError)
  }
  response = {
    mchid: sub_mchid,
    limited_functions: ['FUTURE_FUNCTION'],
    recovery_specifications: [
      {
        limitation_action_type: 'LIMIT_ACTION_TYPE_IMMEDIATE_CONTROL',
        limitation_start_date: at,
        limitation_date: at,
      },
      {
        limitation_reason_type: 'FUTURE_REASON',
        recover_way: 'FUTURE_WAY',
        extension: { value: 1 },
      },
    ],
  }
  assert.deepEqual(await get({ sub_mchid }), response)
})

const topic = 'synthetic_limitations'
const content = {
  merchant_code: sub_mchid,
  business_code: 'L202612250001',
  business_time: '2026-12-25T19:40:01+08:00',
  business_state: 'PUNISHMENT',
}

function request(patch: object = {}, id = 'notice-1') {
  const envelope = JSON.parse(sample.raw)
  const nonce = randomBytes(6).toString('hex')
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(envelope.resource.associated_data))
  const data = {
    message_content: content,
    topic_name: { topic_english_name: topic, topic_chinese_name: '模拟管控流水' },
    ...patch,
  }
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(data)),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  const raw = JSON.stringify({
    ...envelope,
    id,
    resource: { ...envelope.resource, nonce, ciphertext },
  })
  return {
    scenario: 'partner_merchant_notify' as const,
    headers: headersFor(raw),
    rawBody: Buffer.from(raw),
  }
}

test('订阅明文检查主题结构和身份，未知主题及扩展原样交付，固定入口必须能核实商户', async () => {
  for (const patch of [
    { mchid: sub_mchid },
    { sp_mchid: '999' },
    { sp_appid: 'wxOther' },
    { sub_mchid: '999' },
    { message_content: undefined },
    { message_content: [] },
    { topic_name: { topic_english_name: '', topic_chinese_name: '未识别' } },
    { topic_name: { topic_english_name: 'test' } },
    ...[
      { merchant_code: 'invalid' },
      { merchant_code: 123 },
      { business_state: false },
      { business_code: 123 },
      { sp_mchid: '999' },
      { sub_mchid: '999' },
    ].map((fields) => ({ message_content: { ...content, ...fields } })),
  ])
    await assert.rejects(notifications.parse(request(patch)), { code: 'RESOURCE' })
  const notice = {
    topic_name: { topic_english_name: 'future', topic_chinese_name: '平台公告' },
    message_content: { announcement: { title: '新主题' } },
    extra: true,
  }
  assert.deepEqual((await notifications.parse(request(notice))).plaintext, notice)
  await assert.rejects(notifications.forSubMerchant(sub_mchid).parse(request(notice)), {
    code: 'RESOURCE',
  })
  const testMessage = request({
    ...sample.plaintext,
    message_content: {
      merchant_code: '00000000000',
      business_time: '000000',
      business_state: 'TEST',
    },
  })
  assert.equal(
    (await notifications.parse(testMessage)).plaintext.message_content.business_time,
    '000000',
  )
  assert.equal((await verifySubscriptionAddress(notifications, testMessage)).status, 204)
  assert.equal((await verifySubscriptionAddress(notifications, request())).status, 500)
  const wrongTopic = request({
    message_content: { merchant_code: '00000000000', business_state: 'TEST' },
  })
  assert.equal((await verifySubscriptionAddress(notifications, wrongTopic)).status, 500)

  // 两条可信路由共用密钥。相同业务单号的另一商户消息不能通过当前绑定。
  const other = '1900000110'
  const first = notifications.forSubMerchant(sub_mchid)
  const second = notifications.forSubMerchant(other)
  const secondRequest = request({ message_content: { ...content, merchant_code: other } })
  const deliveries = await Promise.all([
    first.parse(request()),
    second.parse(secondRequest),
    assert.rejects(first.parse(secondRequest), { code: 'RESOURCE' }),
    assert.rejects(second.parse(request()), { code: 'RESOURCE' }),
  ])
  assert.equal(deliveries[0].plaintext.message_content.merchant_code, sub_mchid)
  assert.equal(deliveries[1].plaintext.message_content.merchant_code, other)
})

test('订阅接收先核对商户，再按通知 ID 持久化。重复应答成功，冲突、失败和归属不明时拒绝', async () => {
  const jobs = new Map<string, MerchantNoticeJob>()
  const receive = (patch: object) =>
    receiveMerchantSubscription(notifications, sub_mchid, request(patch), async (job) => {
      const existing = jobs.get(job.id)
      if (existing) return existing.businessState === job.businessState ? 'duplicate' : 'conflict'
      jobs.set(job.id, job)
      return 'created'
    })
  for (const message_content of [{}, { merchant_code: '999' }])
    assert.equal((await receive({ message_content })).status, 500)
  assert.equal(jobs.size, 0)
  assert.equal(
    (
      await receiveMerchantSubscription(notifications, sub_mchid, request(), async () => {
        throw new Error('存储失败')
      })
    ).status,
    500,
  )
  const results = await Promise.all([receive({}), receive({})])
  assert.deepEqual(
    results.map((r) => r.status),
    [204, 204],
  )
  assert.equal(jobs.size, 1)
  assert.equal(
    (await receive({ message_content: { ...content, business_state: 'RECOVERY' } })).status,
    500,
  )
  assert.equal(jobs.get('notice-1')!.businessState, 'PUNISHMENT')
})

test('未知订阅消息留待核实，管控和解除均补查现状并按业务单号关联，补查失败可重试', async () => {
  const job: MerchantNoticeJob = {
    id: 'notice-1',
    subMchId: sub_mchid,
    topic,
    businessState: 'PUNISHMENT',
    businessCode: content.business_code,
    businessTime: content.business_time,
  }
  let calls = 0
  let snapshot: object = limitations
  const pay = new PartnerClient({
    ...config,
    transport: {
      async send() {
        calls++
        return calls === 1 ? reply({ code: 'SYSTEM_ERROR' }, 500) : reply(snapshot)
      },
    },
  })
  const reconcile = (patch: Partial<MerchantNoticeJob>) =>
    reconcileMerchantSubscription(pay, topic, { ...job, ...patch })
  for (const patch of [
    { topic: 'future' },
    { topic: 'test' },
    { businessState: 'FUTURE' },
    { businessState: undefined },
  ])
    assert.deepEqual(await reconcile(patch), { action: 'review' })
  assert.equal(calls, 0)
  await assert.rejects(reconcile({}), APIError)
  for (const businessState of [
    'RECOVERY',
    'PUNISHMENT',
    'DELAYPUNISHMENT',
    'PUNISHMENTCANCELLED',
  ]) {
    const result = await reconcile({ businessState })
    assert.equal(result.action, 'queried')
    assert.deepEqual(result.current, limitations)
    assert.equal(result.related?.limitation_case_id, content.business_code)
  }
  const absent = await reconcile({ businessCode: undefined })
  assert.equal(absent.action, 'queried')
  assert.equal(absent.related, undefined)
  assert.equal(calls, 6)

  // 先收到解除，再收到旧管控。以补查的当前状态为准，不重新设置已解除的限制。
  snapshot = { mchid: sub_mchid }
  for (const [id, businessState] of [
    ['new', 'RECOVERY'],
    ['old', 'PUNISHMENT'],
  ] as const) {
    const result = await reconcile({ id, businessState })
    assert.deepEqual(result, { action: 'queried', current: snapshot, related: undefined })
  }
  assert.equal(calls, 8)
})
