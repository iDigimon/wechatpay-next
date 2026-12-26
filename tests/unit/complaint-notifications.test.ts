import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import {
  ConnectionError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  type TransportRequest,
} from '../../src/index.js'
import { Notifications } from '../../src/callbacks/index.js'
import {
  changeComplaintAddress,
  receiveComplaintNotification,
  reconcileComplaintNotification,
  type ComplaintNoticeJob,
} from '../../examples/complaint-notifications.js'
import {
  config,
  headersFor,
  notificationConfig,
  reply,
  samples,
  v,
  verifyRequest,
} from '../helpers.js'

const address = 'https://example.test/complaints'
const changed = address + '/new'
const result = { mchid: v.mchId, url: address }
const path = '/v3/merchant-service/complaint-notifications'
for (const Client of [WeChatPay, PartnerClient]) {
  test(Client.name + ' 创建、查询和更新绑定签名方地址，删除以空正文签名并接收 204', async () => {
    const seen: TransportRequest[] = []
    const client = new Client({
      ...config,
      transport: {
        async send(request) {
          seen.push(request)
          if (request.method === 'DELETE') return reply(null, 204)
          return reply({ ...result, url: request.method === 'PUT' ? changed : address })
        },
      },
    })
    assert.deepEqual(
      await changeComplaintAddress(client, { action: 'create', url: address }),
      result,
    )
    assert.deepEqual(
      await changeComplaintAddress(client, { action: 'update', previous: address, url: changed }),
      { ...result, url: changed },
    )
    await assert.rejects(
      changeComplaintAddress(client, { action: 'delete', previous: changed }),
      /已变动/,
    )
    assert.equal(
      await changeComplaintAddress(client, { action: 'delete', previous: address }),
      undefined,
    )
    assert.deepEqual(
      seen.map((req) => req.method),
      ['POST', 'GET', 'PUT', 'GET', 'GET', 'DELETE'],
    )
    for (const req of seen) {
      assert.equal(req.target, path)
      verifyRequest(req)
      const url = req.method === 'POST' ? address : req.method === 'PUT' ? changed : undefined
      assert.equal(req.body?.toString(), url ? JSON.stringify({ url }) : undefined)
      assert.equal(req.headers['Content-Type'], url ? 'application/json' : undefined)
    }
  })

  test(
    Client.name + ' 回调仅限 HTTPS 地址，不能指定其他身份，验签后比对商户和写入地址',
    async () => {
      let calls = 0
      let answer: object = result
      const { complaintNotifications: notifications } = new Client({
        ...config,
        transport: {
          async send() {
            calls++
            return reply(answer)
          },
        },
      }).merchantService
      for (const url of [
        null,
        '',
        'http://example.test',
        'https://user:pwd@example.test',
        'https://example.test?a=1',
        address + '#fragment',
        address + ' '.repeat(3),
        address + 'x'.repeat(256 - address.length),
      ]) {
        await assert.rejects(notifications.create({ url } as never), RequestValidationError)
        await assert.rejects(notifications.update({ url } as never), RequestValidationError)
      }
      for (const fields of [
        { mchid: v.mchId },
        { sp_mchid: '1' },
        { sub_mchid: '2' },
        { complainted_mchid: '3' },
      ]) {
        await assert.rejects(
          notifications.create({ ...fields, url: address }),
          RequestValidationError,
        )
        await assert.rejects(notifications.get(fields as never), RequestValidationError)
        await assert.rejects(
          notifications.update({ ...fields, url: address }),
          RequestValidationError,
        )
        await assert.rejects(notifications.delete(fields as never), RequestValidationError)
      }
      assert.equal(calls, 0)
      for (const patch of [
        { mchid: '1' },
        { sp_mchid: '2' },
        { sub_mchid: '3' },
        { complainted_mchid: '4' },
        { url: 'http://example.test' },
        { url: undefined },
        { mchid: undefined },
      ]) {
        answer = { ...result, ...patch }
        await assert.rejects(notifications.get({}), ResponseValidationError)
      }
      answer = { ...result, url: changed }
      await assert.rejects(notifications.create({ url: address }), ResponseValidationError)
      await assert.rejects(notifications.update({ url: address }), ResponseValidationError)
      answer = { ...result, extension: true }
      assert.deepEqual(await notifications.get({}), answer)
    },
  )
}

test('回调地址管理仅允许文档列出的身份，允许查询重试时 PUT 与 DELETE 断连仍只发一次', async () => {
  const calls: string[] = []
  const transport = {
    async send(request: TransportRequest) {
      calls.push(request.method)
      throw new ConnectionError('offline', true)
    },
  }
  for (const partnerType of [
    'service_provider',
    'payment_institution',
    'bank',
    'channel',
    'clearing',
    'platform',
  ] as const) {
    const { complaintNotifications: notifications } = new PartnerClient({
      ...config,
      partnerType,
      transport,
      maxRetries: 2,
    }).merchantService
    const expected = partnerType === 'platform' ? PermissionError : ConnectionError
    await assert.rejects(notifications.update({ url: changed }), expected)
    await assert.rejects(notifications.delete({}), expected)
  }
  assert.deepEqual(calls, Array(5).fill(['PUT', 'DELETE']).flat())
})

const receiver = new Notifications(notificationConfig)
const matching = samples.filter(
  (sample) => sample.scenario === 'complaint' || sample.scenario === 'partner_complaint',
)
function deliver(raw: string) {
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}
function encrypted(
  sample: (typeof samples)[number],
  patch: object,
  nonce = randomBytes(6).toString('hex'),
) {
  const envelope = JSON.parse(sample.raw)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(nonce))
  cipher.setAAD(Buffer.from(envelope.resource.associated_data ?? ''))
  const body = JSON.stringify({ ...sample.plaintext, ...patch })
  const ciphertext = Buffer.concat([
    cipher.update(body),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return JSON.stringify({ ...envelope, resource: { ...envelope.resource, nonce, ciphertext } })
}

test('两种投诉场景核对通知信封、动作、投诉单号和可选身份扩展，未知变更动作保留', async () => {
  assert.equal(matching.length, 4)
  for (const sample of matching) {
    const parse = (raw: string) => receiver.parse({ scenario: sample.scenario, ...deliver(raw) })
    const env = JSON.parse(sample.raw)
    for (const patch of [
      { id: 'a'.repeat(37) },
      { create_time: '2026-13-01T00:00:00Z' },
      { create_time: '2026-01-01T00:00:00.1234567891234Z' },
      { summary: '字'.repeat(65) },
      { summary: undefined },
      { resource: { ...env.resource, original_type: undefined } },
      { resource: { ...env.resource, original_type: 'transaction' } },
    ]) {
      await assert.rejects(parse(JSON.stringify({ ...env, ...patch })), { code: 'ENVELOPE' })
    }
    for (const patch of [
      { action_type: sample.event === 'COMPLAINT.CREATE' ? 'USER_RESPONSE' : 'CREATE_COMPLAINT' },
      { action_type: 'a'.repeat(65) },
      { action_type: '' },
      { action_type: undefined },
      { complaint_id: 123 },
      { complaint_id: 'bad/path' },
      { complaint_id: 'a'.repeat(65) },
      { mchid: '1' },
      { sp_mchid: '2' },
      ...(sample.scenario === 'complaint' ? [{ complainted_mchid: '3' }] : []),
    ]) {
      await assert.rejects(parse(encrypted(sample, patch)), { code: 'RESOURCE' })
    }
    for (const size of [11, 17]) {
      await assert.rejects(
        parse(encrypted(sample, {}, randomBytes(size).toString('hex').slice(0, size))),
        { code: 'ENVELOPE' },
      )
    }
    if (sample.event === 'COMPLAINT.STATE_CHANGE') {
      const actions = [
        'CONTINUE_COMPLAINT',
        'USER_RESPONSE',
        'RESPONSE_BY_PLATFORM',
        'SELLER_REFUND',
        'MERCHANT_RESPONSE',
        'MERCHANT_CONFIRM_COMPLETE',
        'USER_APPLY_PLATFORM_SERVICE',
        'USER_CANCEL_PLATFORM_SERVICE',
        'PLATFORM_SERVICE_FINISHED',
        'MERCHANT_APPROVE_REFUND',
        'MERCHANT_REJECT_REFUND',
        'REFUND_SUCCESS',
        'FUTURE_ACTION',
      ]
      for (const action_type of actions) {
        const patch = { action_type, extra: 'x' }
        const event = await parse(encrypted(sample, patch, randomBytes(8).toString('hex')))
        assert.deepEqual(event.plaintext, { ...sample.plaintext, ...patch })
      }
    }
  }
})

for (const scenario of ['complaint', 'partner_complaint'] as const) {
  test(scenario + ' 验签解密后持久化，相同通知幂等应答，冲突、错投和入库失败不确认', async () => {
    const sample = matching.find((x) => x.scenario === scenario)!
    const endpoint = { scenario, account: 'configured' }
    const incoming = deliver(sample.raw)
    const stored = new Map<string, ComplaintNoticeJob>()
    const receive = (request: typeof incoming) =>
      receiveComplaintNotification(receiver, endpoint, request, async (job) => {
        const previous = stored.get(job.id)
        if (previous)
          return previous.complaint_id === job.complaint_id &&
            previous.event_type === job.event_type &&
            previous.action_type === job.action_type
            ? 'duplicate'
            : 'conflict'
        stored.set(job.id, job)
        return 'created'
      })
    assert.deepEqual(
      await receive({ ...incoming, rawBody: Buffer.from(sample.invalidRaw) }),
      receiver.reject(),
    )
    assert.deepEqual(await receive(deliver(samples[0]!.raw)), receiver.reject())
    assert.equal(stored.size, 0)
    assert.deepEqual(
      await receiveComplaintNotification(receiver, endpoint, incoming, async () => {
        throw new Error('存储故障')
      }),
      receiver.reject(),
    )
    const accepted = receiver.acknowledge()
    assert.deepEqual(await Promise.all([receive(incoming), receive(incoming)]), [
      accepted,
      accepted,
    ])
    assert.equal(stored.size, 1)
    assert.deepEqual([...stored.values()][0], {
      ...endpoint,
      id: JSON.parse(sample.raw).id,
      event_type: sample.event,
      ...sample.plaintext,
    })
    assert.deepEqual(
      await receive(deliver(encrypted(sample, { complaint_id: 'other' }))),
      receiver.reject(),
    )
  })
}

test('补查使用对应账户，迟到的新建通知不能覆盖最新状态，合作伙伴错单不能分派', async () => {
  const jobs: ComplaintNoticeJob[] = []
  const account = 'configured'
  for (const sample of [...matching].reverse()) {
    const scenario = sample.scenario
    if (scenario !== 'complaint' && scenario !== 'partner_complaint') assert.fail('测试场景不符')
    await receiveComplaintNotification(
      receiver,
      { account, scenario },
      deliver(sample.raw),
      async (job) => {
        jobs.push(job)
        return 'created'
      },
    )
  }
  let calls = 0
  let authorized = true
  const transport = {
    async send(request: TransportRequest) {
      calls++
      verifyRequest(request)
      assert.equal(request.method, 'GET')
      const complaint_id = request.target.split('/').at(-1)!
      return reply({
        complaint_id,
        complaint_time: '2026-12-25T12:00:01+08:00',
        complaint_detail: '订单售后',
        complaint_state: 'PROCESSED',
        complaint_full_refunded: false,
        incoming_user_response: false,
        user_complaint_times: 1,
        problem_description: '服务未完成',
        ...(complaint_id.endsWith('2') ? { complainted_mchid: '1900000109' } : {}),
      })
    },
  }
  const direct = {
    account,
    scenario: 'complaint',
    client: new WeChatPay({ ...config, transport }),
  } as const
  const partner = {
    account,
    scenario: 'partner_complaint',
    client: new PartnerClient({ ...config, transport }),
    async ownsComplaint(complaintId: string, id: string) {
      return authorized && complaintId.endsWith('2') && id === '1900000109'
    },
  } as const
  const job = jobs[0]!
  await assert.rejects(reconcileComplaintNotification(direct, job), /场景不匹配/)
  await assert.rejects(
    reconcileComplaintNotification({ ...partner, account: 'other' }, job),
    /账户/,
  )
  assert.equal(calls, 0)
  assert.deepEqual(
    jobs.map((job) => job.event_type),
    ['COMPLAINT.STATE_CHANGE', 'COMPLAINT.CREATE', 'COMPLAINT.STATE_CHANGE', 'COMPLAINT.CREATE'],
  )
  for (const task of jobs) {
    const fresh = await reconcileComplaintNotification(
      task.scenario === 'complaint' ? direct : partner,
      task,
    )
    assert.equal(fresh.complaint_state, 'PROCESSED')
    assert.equal(fresh.complaint_id, task.complaint_id)
  }
  assert.equal(calls, 4)
  authorized = false
  await assert.rejects(reconcileComplaintNotification(partner, job), /归属/)
})
