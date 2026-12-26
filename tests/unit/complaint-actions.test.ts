import { test } from 'node:test'
import assert from 'node:assert/strict'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  TimeoutError,
  type ComplaintMessage,
  type TransportRequest,
} from '../../src/index.js'
import { handleComplaint } from '../../examples/complaint-actions.js'
import { config, reply, verifyRequest } from '../helpers.js'

const complaint_id = '200201820200101080076610000'
const direct = { complaint_id, complainted_mchid: config.mchId }
const child = { complaint_id, complainted_mchid: '1900000109' }
const message: ComplaintMessage = {
  blocks: [{ type: 'TEXT', text: { text: '已受理' } }],
  sender_identity: 'MANUAL',
}
const immediate = { ...child, message, idempotent_id: 'REPLY1' }
const result = { log_id: '300285320210322170000071077' }
const detail = {
  complaint_id,
  complaint_time: '2026-09-10T00:00:00+08:00',
  complaint_detail: '未收到服务',
  complaint_state: 'PROCESSING',
  complaint_full_refunded: false,
  incoming_user_response: true,
  user_complaint_times: 1,
  problem_description: '申请退款',
  problem_type: 'REFUND',
  need_immediate_service: true,
}

test('回复和处理完成只接受所属身份，拒绝非法路径、超长内容、未配对链接和非投诉图片标识', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply(null, 204)
    },
  }
  const merchant = new WeChatPay({ ...config, transport })
  const partner = new PartnerClient({ ...config, transport })
  for (const [client, owner, other] of [
    [merchant, direct, child],
    [partner, child, direct],
  ] as const) {
    const { complete, response, responseImmediateService } = client.merchantService.complaintsV2
    await assert.rejects(complete(other), RequestValidationError)
    await assert.rejects(response({ ...other, response_content: '已联系' }), RequestValidationError)
    await assert.rejects(
      responseImmediateService({ ...immediate, ...other }),
      RequestValidationError,
    )
    for (const bad of ['', ' ', '..', '.', 'a/b', 'a\\b', 'wrong\npath', 'x'.repeat(65)])
      await assert.rejects(complete({ ...owner, complaint_id: bad }), RequestValidationError)
    const base = { ...owner, response_content: '已受理' }
    const jump_url = 'https://customer.example/help?q=detail'
    const jump_url_text = '查看进度'
    for (const patch of [
      { response_content: ' ' },
      { response_content: '好'.repeat(501) },
      { response_images: [] },
      { response_images: ['a', 'b', 'c', 'd', 'e'] },
      { response_images: [jump_url] },
      { jump_url },
      { jump_url_text },
      { jump_url, jump_url_text: '点'.repeat(11) },
      { jump_url: jump_url + 'a'.repeat(512), jump_url_text },
      { mini_program_jump_info: { appid: 'wxapp', text: '支持' } },
      { sub_mchid: '1' },
      { sp_mchid: '1' },
    ])
      await assert.rejects(response({ ...base, ...patch } as never), RequestValidationError)
    for (const bad of [
      'http://example.test',
      'file:///index',
      'https://user:pw@example.test',
      'https:///example.test',
      'https://a.test/ a',
      'https://[bad',
      'https://a.test/\\b',
    ])
      await assert.rejects(
        response({ ...base, jump_url: bad, jump_url_text }),
        RequestValidationError,
      )
  }
  const { complaintsV2: complaints } = new PartnerClient({
    ...config,
    transport,
    partnerType: 'platform',
  }).merchantService
  await assert.rejects(complaints.complete(child), PermissionError)
  assert.equal(sends, 0)
  await merchant.merchantService.complaintsV2.response({
    ...direct,
    response_content: '好'.repeat(500),
    response_images: ['a', 'b', 'c', 'd'],
    jump_url: 'https://help.example/orders?q=1#status',
    jump_url_text: '订单',
  })
  await partner.merchantService.complaintsV2.complete(child)
  assert.equal(sends, 2)
})

test('退款审批按动作互斥，支持当天发起、4 张拒绝举证，不代为退款', async () => {
  const sent: TransportRequest[] = []
  const transport = {
    async send(req: TransportRequest) {
      sent.push(req)
      return reply(null, 204)
    },
  }
  for (const {
    merchantService: { complaintsV2: complaints },
  } of [new WeChatPay({ ...config, transport }), new PartnerClient({ ...config, transport })]) {
    const { updateRefundProgress } = complaints
    const approve = { action: 'APPROVE', launch_refund_day: 0 } as const
    const reject = { action: 'REJECT', reject_reason: '已提供服务' } as const
    for (const decision of [
      {},
      { action: 'UNKNOWN' },
      { action: 'APPROVE' },
      { action: 'REJECT' },
      { ...approve, launch_refund_day: -1 },
      { ...approve, launch_refund_day: 0.1 },
      { ...approve, complainted_mchid: config.mchId },
      { ...approve, reject_reason: '不能退款' },
      { ...approve, reject_media_list: ['photo'] },
      { ...reject, launch_refund_day: 1 },
      { ...reject, reject_reason: ' ' },
      { ...reject, reject_reason: 'a'.repeat(201) },
      { ...reject, reject_media_list: ['a', 'b', 'c', 'd', 'e'] },
      { ...reject, reject_media_list: ['https://example.test/a'] },
      { ...reject, remark: 'b'.repeat(201) },
    ])
      await assert.rejects(
        updateRefundProgress({ complaint_id, ...decision } as never),
        RequestValidationError,
      )
    const evidence = { ...reject, reject_media_list: ['a', 'b', 'c', 'd'], remark: '已核实' }
    for (const decision of [approve, evidence]) {
      await updateRefundProgress({ complaint_id, ...decision })
      const req = sent.at(-1)!
      verifyRequest(req)
      assert.equal(
        req.target,
        '/v3/merchant-service/complaints-v2/' + complaint_id + '/update-refund-progress',
      )
      assert.deepEqual(JSON.parse(req.body!.toString()), decision)
    }
  }
  assert.equal(sent.length, 4)
})

test('即时服务按消息块和动作选择内容，拦截错误嵌套、无效时间及各层不安全跳转链接', async () => {
  let sends = 0
  const { responseImmediateService } = new PartnerClient({
    ...config,
    transport: {
      async send() {
        sends++
        return reply(result)
      },
    },
  }).merchantService.complaintsV2
  const unsafe = { action_type: 'ACTION_TYPE_JUMP_URL', jump_url: 'javascript:alert(1)' }
  const button = { text: '帮助', action: unsafe }
  const badBlocks = [
    {},
    { type: 'TEXT' },
    { type: 'TEXT', image: { media_id: 'pic' } },
    { type: 'TEXT', text: { text: '消息' }, image: { media_id: 'pic' } },
    { type: 'TEXT', text: { text: '消息', color: 'RED' } },
    { type: 'IMAGE', image: { media_id: 'https://merchant.example/invalid' } },
    { type: 'IMAGE', image: { media_id: 'a', image_style_type: 'BAD' } },
    { type: 'LINK', link: button },
    { type: 'BUTTON', button },
    { type: 'FAQ_LIST', faq_list: { faqs: [{ faq_title: '帮助', action: unsafe }] } },
    { type: 'BUTTON_GROUP', button_group: { buttons: [button] } },
    { type: 'BUTTON_GROUP', button_group: { buttons: [] } },
    {
      type: 'LINK',
      link: {
        ...button,
        action: { ...unsafe, jump_url: 'https://a.test' },
        invalid_info: { expired_time: '2026-02-29T00:00:00Z' },
      },
    },
    ...[
      {},
      { action_type: 'ACTION_TYPE_SEND_MESSAGE' },
      { action_type: 'ACTION_TYPE_JUMP_URL', message_info: { content: '内容' } },
      { action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM', mini_program_jump_info: { appid: 'wxabc' } },
      {
        action_type: 'ACTION_TYPE_SEND_MESSAGE',
        message_info: { content: '已处理' },
        jump_url: 'https://example.test',
      },
    ].map((action) => ({ type: 'BUTTON', button: { text: '查看', action } })),
  ]
  for (const patch of [
    { idempotent_id: '' },
    { idempotent_id: 'c'.repeat(129) },
    { message: {} },
    { message: { blocks: [] } },
    { message: { ...message, custom_data: 'd'.repeat(4097) } },
    { message: { ...message, sender_identity: 'bot' } },
    ...badBlocks.map((block) => ({ message: { blocks: [block] } })),
  ])
    await assert.rejects(
      responseImmediateService({ ...immediate, ...patch } as never),
      RequestValidationError,
    )
  assert.equal(sends, 0)
  assert.deepEqual(
    await responseImmediateService({
      ...immediate,
      idempotent_id: 'i'.repeat(128),
      message: { ...message, custom_data: 'd'.repeat(4096) },
    }),
    result,
  )
  assert.equal(sends, 1)
})

test('即时回复核对操作流水、投诉单、幂等标识与商户，允许未来扩展', async () => {
  let answer: unknown
  const transport = {
    async send() {
      return reply(answer)
    },
  }
  for (const [pay, owner, foreign] of [
    [new WeChatPay({ ...config, transport }), direct, { sp_mchid: '3' }],
    [new PartnerClient({ ...config, transport }), child, { sub_mchid: '3' }],
  ] as const) {
    const params = { ...immediate, ...owner }
    for (const extra of [
      foreign,
      { log_id: '' },
      { log_id: 'a'.repeat(65) },
      { complainted_mchid: '2' },
      { complaint_id: 'other' },
      { idempotent_id: 'other' },
      { mchid: '3' },
    ]) {
      answer = { ...result, ...extra }
      await assert.rejects(
        pay.merchantService.complaintsV2.responseImmediateService(params),
        ResponseValidationError,
      )
    }
    answer = { ...result, ...owner, idempotent_id: params.idempotent_id, future: true }
    assert.deepEqual(
      await pay.merchantService.complaintsV2.responseImmediateService(params),
      answer,
    )
  }
})

const job = { ...child, user_complaint_times: 1, jobId: 'MSG1' }
test('示例按最新详情核对被诉商户与轮次，关闭、平台协助、非即时或非退款场景不误提交', async () => {
  let current: unknown
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(current)
      },
    },
  })
  const store = {
    async reserve(): Promise<boolean> {
      assert.fail()
    },
    async save() {
      assert.fail()
    },
  }
  for (const [patch, task, reason] of [
    [{ complainted_mchid: '100' }, { kind: 'approve', launch_refund_day: 0 }, /重新核对/],
    [{ user_complaint_times: 2 }, { kind: 'complete', resolved: true }, /重新核对/],
    [{ complaint_state: 'PROCESSED' }, { kind: 'complete', resolved: true }, /当前状态/],
    [{ complaint_state: 'FUTURE' }, { kind: 'respond', content: '进度' }, /当前状态/],
    [{ in_platform_service: true }, { kind: 'respond', content: '进度' }, /平台协助/],
    [{ need_immediate_service: false }, { kind: 'immediate', message }, /即时服务/],
    [{ problem_type: 'OTHERS' }, { kind: 'approve', launch_refund_day: 0 }, /退款申请/],
    [{ complaint_full_refunded: true }, { kind: 'reject', reject_reason: '已到账' }, /退款申请/],
  ] as const) {
    current = { ...detail, ...child, ...patch }
    await assert.rejects(handleComplaint({ partner }, job, task, store), reason)
  }
})

test('示例先上传投诉图片，再用 media_id 回复，退款审批、完结和即时服务分别保存结果', async () => {
  const writes: TransportRequest[] = []
  const merchant = new WeChatPay({
    ...config,
    transport: {
      async send(req) {
        if (req.method === 'GET') return reply(detail)
        writes.push(req)
        if (req.target.endsWith('/images/upload')) return reply({ media_id: 'photo' })
        if (req.target.endsWith('response-immediate-service')) return reply(result)
        return reply(null, 204)
      },
    },
  })
  const completed: Array<string | undefined> = []
  const store = {
    async reserve() {
      return true
    },
    async save(_: unknown, logId?: string) {
      completed.push(logId)
    },
  }
  const channel = { merchant, mchId: config.mchId }
  const record = { ...job, ...direct }
  await handleComplaint(
    channel,
    record,
    {
      kind: 'respond',
      content: '请查看凭证',
      evidence: { filename: 'shop.png', file: new Uint8Array([1, 2, 3]) },
    },
    store,
  )
  assert.equal(writes[0]!.target, '/v3/merchant-service/images/upload')
  assert.deepEqual(JSON.parse(writes[1]!.body!.toString()), {
    complainted_mchid: direct.complainted_mchid,
    response_content: '请查看凭证',
    response_images: ['photo'],
  })
  await handleComplaint(
    channel,
    { ...record, jobId: 'MSG2' },
    { kind: 'immediate', message },
    store,
  )
  assert.equal(JSON.parse(writes[2]!.body!.toString()).idempotent_id, 'MSG2')
  assert.equal(
    await handleComplaint(
      channel,
      { ...record, jobId: 'MSG3' },
      { kind: 'approve', launch_refund_day: 0 },
      store,
    ),
    'refund-required',
  )
  await handleComplaint(
    channel,
    { ...record, jobId: 'MSG4' },
    { kind: 'reject', reject_reason: '拒绝', reject_media_list: ['photo'] },
    store,
  )
  await handleComplaint(
    channel,
    { ...record, jobId: 'MSG5' },
    { kind: 'complete', resolved: true },
    store,
  )
  assert.deepEqual(completed, [undefined, result.log_id, undefined, undefined, undefined])
  assert.equal(writes.length, 6)
})

test('即时服务回复超时不重放，示例保留幂等号与提交占位以核实协商记录', async () => {
  let reserved = false
  let writes = 0
  const partner = new PartnerClient({
    ...config,
    maxRetries: 3,
    transport: {
      async send(req) {
        if (req.method === 'GET') return reply({ ...detail, ...child })
        writes++
        throw new TimeoutError('offline')
      },
    },
  })
  const store = {
    async reserve() {
      if (reserved) return false
      reserved = true
      return true
    },
    async save() {
      assert.fail()
    },
  }
  const act = () => handleComplaint({ partner }, job, { kind: 'immediate', message }, store)
  await assert.rejects(act(), TimeoutError)
  assert.equal(await act(), 'check-history')
  assert.equal(writes, 1)
})
