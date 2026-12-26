import assert from 'node:assert/strict'
import { publicEncrypt } from 'node:crypto'
import { test } from 'node:test'
import WeChatPay, {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type RequestDetails,
  type TransportRequest,
} from '../../src/index.js'
import { Merchant } from '../../src/auth/merchant.js'
import { config, reply, v, verifyRequest } from '../helpers.js'
import { loadComplaintThread, scanComplaintIds } from '../../examples/complaint-query.js'

const dates = { begin_date: '2024-02-29', end_date: '2024-03-30' }
const id = { complaint_id: 'CMPL+42' }
const child = { complainted_mchid: '1900000109' }
const complaint = {
  ...id,
  complaint_time: '2024-02-29T01:02:03.456+08:00',
  complaint_detail: '测试投诉',
  complaint_state: 'PENDING',
  complaint_full_refunded: false,
  incoming_user_response: true,
  user_complaint_times: 1,
  problem_description: '重复扣费',
}
const page = { limit: 50, offset: 0 }
const entry = {
  log_id: 'L001',
  operator: '用户',
  operate_time: complaint.complaint_time,
  operate_type: 'USER_RESPONSE',
}
const image = 'https://api.mch.weixin.qq.com/v3/merchant-service/images/abc%2B12%3D%3D'
const evidence = { media_type: 'OPERATION_IMAGE', media_url: [image] }
const root = '/v3/merchant-service/complaints-v2'
async function collect(ids: AsyncIterable<string>) {
  const result: string[] = []
  for await (const id of ids) result.push(id)
  return result
}
function encrypt(text: string, key = v.merchantPublicKey) {
  return publicEncrypt({ key, oaepHash: 'sha1' }, Buffer.from(text)).toString('base64')
}

test('查询投诉按两种分页上限、真实日历日期和被诉商户身份校验，参数错误不发请求', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply({})
    },
  }
  const direct = new WeChatPay({ ...config, transport }).merchantService
  const partner = new PartnerClient({ ...config, transport }).merchantService
  for (const { complaintsV2: api } of [direct, partner]) {
    for (const patch of [
      { limit: 0 },
      { limit: 51 },
      { limit: 1.25 },
      { offset: -1 },
      { offset: '1' },
      { offset: 2 ** 53 },
      { begin_date: '2025-02-29' },
      { end_date: '2024-02-30' },
      { end_date: '2024/03/01' },
      { begin_date: undefined },
      { end_date: '2024-02-28' },
      { end_date: '2024-03-31' },
      { complainted_mchid: 'bad' },
      { complainted_mchid: undefined },
      { sub_mchid: '1900000109' },
    ])
      await assert.rejects(api.list({ ...dates, ...patch } as never), RequestValidationError)
    for (const complaint_id of ['', ' ', '.', '..', 'a/b', 'a\\b', 'a\nb', 'x'.repeat(65), 0]) {
      await assert.rejects(api.get({ complaint_id } as never), RequestValidationError)
      await assert.rejects(
        api.negotiationHistorys({ complaint_id } as never),
        RequestValidationError,
      )
    }
    for (const patch of [{ limit: 301 }, { limit: 0 }, { offset: -1 }, child, dates]) {
      await assert.rejects(
        api.negotiationHistorys({ ...id, ...patch } as never),
        RequestValidationError,
      )
      await assert.rejects(api.get({ ...id, ...patch } as never), RequestValidationError)
    }
  }
  await assert.rejects(direct.complaintsV2.list({ ...dates, ...child }), {
    field: 'complainted_mchid',
  })
  await assert.rejects(partner.complaintsV2.list({ ...dates, complainted_mchid: config.mchId }), {
    field: 'complainted_mchid',
  })
  const platform = new PartnerClient({ ...config, partnerType: 'platform', transport })
    .merchantService
  await assert.rejects(platform.complaintsV2.list(dates), PermissionError)
  await assert.rejects(platform.complaintsV2.get(id), PermissionError)
  await assert.rejects(platform.complaintsV2.negotiationHistorys(id), PermissionError)
  assert.equal(sends, 0)
})

test('列表和协商历史对 GET 查询串逐字节签名，伙伴可筛选子商户，省略时按行核对归属', async () => {
  const calls: TransportRequest[] = []
  const rows = [
    { ...complaint, ...child },
    { ...complaint, complaint_id: 'CMPL2', complainted_mchid: '1900000110' },
  ]
  const answers = [
    { ...page, data: [complaint] },
    { ...page, data: rows },
    { ...page, data: [rows[0]], offset: 3 },
    { ...complaint, ...child },
    { limit: 300, offset: 0, total_count: 0 },
  ]
  const transport = {
    async send(req: TransportRequest) {
      calls.push(req)
      return reply(answers.shift())
    },
  }
  const direct = new WeChatPay({ ...config, transport })
  const { list, get, negotiationHistorys } = new PartnerClient({
    ...config,
    partnerType: 'clearing',
    transport,
  }).merchantService.complaintsV2
  await direct.merchantService.complaintsV2.list({ ...dates, complainted_mchid: config.mchId })
  assert.deepEqual((await list(dates)).data, rows)
  await list({ ...dates, ...child, offset: 3, limit: 50 })
  assert.equal((await get(id)).complainted_mchid, child.complainted_mchid)
  assert.equal((await negotiationHistorys({ ...id, limit: 300, offset: 0 })).total_count, 0)
  assert.deepEqual(
    calls.map((call) => call.target),
    [
      root + '?begin_date=2024-02-29&end_date=2024-03-30&complainted_mchid=' + config.mchId,
      root + '?begin_date=2024-02-29&end_date=2024-03-30',
      root +
        '?limit=50&offset=3&begin_date=2024-02-29&end_date=2024-03-30&complainted_mchid=1900000109',
      root + '/CMPL%2B42',
      root + '/CMPL%2B42/negotiation-historys?limit=300&offset=0',
    ],
  )
  for (const call of calls) {
    assert.equal(call.method, 'GET')
    assert.equal(call.body, undefined)
    verifyRequest(call)
  }
})

test('验签和整页身份核对后才解密联系方式，明文、错误密钥和带控制字符的电话均拒绝且不泄露', async (t) => {
  const decrypt = t.mock.method(Merchant.prototype, 'decryptText')
  const phone = '13800001111'
  const ciphertext = encrypt(phone)
  const row = { ...complaint, ...child, payer_phone: ciphertext }
  const observed: RequestDetails[] = []
  let answer: unknown
  const options = {
    ...config,
    transport: {
      async send() {
        return answer instanceof Response ? answer : reply(answer)
      },
    },
    onRequest: (info: RequestDetails) => observed.push(info),
  }
  const api = new PartnerClient(options).merchantService
  answer = new Response(JSON.stringify(row))
  await assert.rejects(api.complaintsV2.get(id), SignatureError)
  for (const patch of [
    { complaint_id: 'other' },
    { sp_mchid: '2' },
    { mchid: '3' },
    { sub_mchid: '4' },
    { complainted_mchid: undefined },
    { complainted_mchid: config.mchId },
  ]) {
    answer = { ...row, ...patch }
    await assert.rejects(api.complaintsV2.get(id), ResponseValidationError)
  }
  answer = { ...page, data: [row, { ...row, complaint_id: 'C2', complainted_mchid: '99' }] }
  await assert.rejects(api.complaintsV2.list({ ...dates, ...child }), ResponseValidationError)
  assert.equal(decrypt.mock.callCount(), 0)
  answer = {
    ...page,
    data: [row, { ...row, complaint_id: 'C2', payer_phone: encrypt('13800002222') }],
  }
  assert.deepEqual(
    (await api.complaintsV2.list({ ...dates, ...child })).data?.map((x) => x.payer_phone),
    [phone, '13800002222'],
  )
  answer = row
  assert.equal((await api.complaintsV2.get(id)).payer_phone, phone)
  const direct = new WeChatPay(options).merchantService
  answer = { ...complaint, payer_phone: ciphertext }
  assert.equal((await direct.complaintsV2.get(id)).payer_phone, phone)
  for (const payer_phone of [
    phone,
    encrypt(phone, v.platformPublicKey),
    encrypt('    '),
    encrypt('1\n2'),
  ]) {
    answer = { ...complaint, payer_phone }
    await assert.rejects(
      direct.complaintsV2.get(id),
      (err) => err instanceof ResponseValidationError && !JSON.stringify(err).includes(payer_phone),
    )
  }
  assert(!JSON.stringify(observed).includes(phone))
  assert(!JSON.stringify(observed).includes(ciphertext))
})

test('列表和历史的页码、条数、总数以及投诉单号与操作流水号不可冲突', async () => {
  let answer: unknown
  const api = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(answer)
      },
    },
  }).merchantService
  for (const patch of [
    { offset: 1 },
    { limit: 2 },
    { offset: undefined },
    { limit: undefined },
    { mchid: '1' },
    { sp_mchid: '1' },
    { total_count: 0 },
    { total_count: 0.1 },
    { complainted_mchid: '2' },
  ]) {
    answer = { ...page, data: [complaint], ...patch }
    await assert.rejects(api.complaintsV2.list({ ...dates, limit: 50 }), ResponseValidationError)
    answer = { ...page, data: [entry], ...patch }
    await assert.rejects(
      api.complaintsV2.negotiationHistorys({ ...id, limit: 50 }),
      ResponseValidationError,
    )
  }
  for (const limit of [1, 50]) {
    answer = { ...page, limit, data: [complaint, complaint] }
    await assert.rejects(api.complaintsV2.list(dates), ResponseValidationError)
    answer = { ...page, limit, data: [entry, entry] }
    await assert.rejects(api.complaintsV2.negotiationHistorys(id), ResponseValidationError)
  }
  answer = { ...page, limit: 51 }
  await assert.rejects(api.complaintsV2.list(dates), ResponseValidationError)
  answer = { ...page, limit: 301 }
  await assert.rejects(api.complaintsV2.negotiationHistorys(id), ResponseValidationError)
  answer = { ...page, offset: 1, total_count: 1, data: [complaint] }
  await assert.rejects(api.complaintsV2.list({ ...dates, offset: 1 }), ResponseValidationError)
  answer = { ...page, offset: 1000 }
  assert.equal(
    (await api.complaintsV2.negotiationHistorys({ ...id, offset: 1000 })).data,
    undefined,
  )
})

test('投诉详情与列表同样核对金额、辅助信息、地理坐标和图片地址，保留未知状态', async () => {
  let value: unknown
  const api = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(value)
      },
    },
  }).merchantService
  const location = (longitude: string, latitude: string) => ({
    type: 'SHARE_POWER_TYPE',
    share_power_info: {
      return_address_info: { longitude, latitude, return_address: '门店' },
      return_time: '2024-02-29T05:45:00Z',
      is_returned_to_same_machine: false,
    },
  })
  for (const patch of [
    { complaint_id: undefined },
    { complaint_time: '2024-02-31T10:00:00Z' },
    { complaint_time: '2024-02-29T10:00:00.1234567890123Z' },
    { user_complaint_times: 0 },
    { complainted_mchid: '2' },
    { sub_mchid: '3' },
    { mchid: '4' },
    { complaint_full_refunded: 1 },
    { complaint_order_info: [{ out_trade_no: 'M1', transaction_id: 'T1', amount: 1.2 }] },
    { problem_type: 'OTHERS', apply_refund_amount: 1 },
    { problem_type: 'REFUND', apply_refund_amount: -1 },
    { additional_info: { share_power_info: {} } },
    { additional_info: location('180.00000000000000001', '0') },
    { additional_info: location('0', '-91') },
    { additional_info: location('0x10', '0') },
    { complaint_media_list: evidence },
    ...[
      [],
      ['https://example.invalid/x'],
      ['https://api.mch.weixin.qq.com/v3/foo/../merchant-service/images/ok'],
    ].map((media_url) => ({ complaint_media_list: [{ ...evidence, media_url }] })),
  ]) {
    const row = { ...complaint, ...patch }
    value = row
    await assert.rejects(api.complaintsV2.get(id), ResponseValidationError)
    value = { ...page, data: [row] }
    await assert.rejects(api.complaintsV2.list(dates), ResponseValidationError)
  }
  value = {
    ...complaint,
    complainted_mchid: config.mchId,
    complaint_state: 'FUTURE_STATE',
    service_order_info: [{ state: 'FUTURE_STATE', order_id: 'O1' }],
    complaint_media_list: [evidence, { media_type: 'FUTURE_MEDIA', media_url: ['future-format'] }],
    problem_type: 'REFUND',
    apply_refund_amount: 10,
    user_tag_list: ['HIGH_RISK', 'FUTURE_TAG'],
    additional_info: location('-180.00', '89.999999999999999999'),
    need_immediate_service: true,
    in_platform_service: false,
    is_agent_mode: true,
    extra: '保留',
  }
  assert.deepEqual(await api.complaintsV2.get(id), value)
})

test('协商历史区分单个凭证对象、即时服务消息和点击回复，检查动作内容及扩展字段', async () => {
  let value: unknown
  const api = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(value)
      },
    },
  }).merchantService
  const send = {
    action_type: 'ACTION_TYPE_SEND_MESSAGE',
    message_info: { content: '我要继续咨询', custom_data: 'B1' },
  }
  const jump = {
    action_type: 'ACTION_TYPE_JUMP_URL',
    jump_url: 'https://merchant.example/help?a=1',
  }
  const mini = {
    action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM',
    mini_program_jump_info: { appid: 'wx12345', path: 'pages/help' },
  }
  const control = {
    text: '帮助',
    action: jump,
    invalid_info: { expired_time: '2026-10-01T09:30:00+08:00', multi_clickable: false },
  }
  const blocks = [
    { type: 'TEXT', text: { text: '请确认订单', color: 'DEFAULT', is_bold: true } },
    { type: 'IMAGE', image: { media_id: 'img_abc+==', image_style_type: 'IMAGE_STYLE_TYPE_WIDE' } },
    { type: 'LINK', link: control },
    { type: 'BUTTON', button: { ...control, action: mini } },
    {
      type: 'BUTTON_GROUP',
      button_group: { buttons: [{ text: '继续', action: send }], button_layout: 'LAYOUT_VERTICAL' },
    },
    {
      type: 'FAQ_LIST',
      faq_list: { faqs: [{ faq_id: 'FAQ1', faq_title: '了解进度', action: jump }] },
    },
    { type: 'FUTURE', button: { action: { action_type: 'FUTURE', data: 'extra' } } },
  ]
  const message = {
    ...entry,
    operate_type: 'MERCHANT_RESPONSE',
    normal_message: { blocks, sender_identity: 'MANUAL', custom_data: 'A' },
    complaint_media_list: evidence,
  }
  const click = {
    ...entry,
    log_id: 'L002',
    operate_type: 'USER_CLICK_RESPONSE',
    click_message: { message_content: '继续', action_id: 'A', clicked_log_id: 'L001' },
  }
  value = { ...page, data: [message, click] }
  assert.deepEqual(await api.complaintsV2.negotiationHistorys(id), value)
  // 旧协商记录可能只保留消息元数据，历史返回模型允许省略内容块。
  value = { ...page, data: [{ ...message, normal_message: { sender_identity: 'UNKNOWN' } }] }
  assert.deepEqual(await api.complaintsV2.negotiationHistorys(id), value)
  for (const row of [
    { ...entry, complaint_id: 'other' },
    { ...entry, sp_mchid: 'other' },
    { ...entry, complaint_media_list: [evidence] },
    { ...entry, complaint_media_list: { ...evidence, media_url: ['url'] } },
    { ...message, operate_type: 'USER_RESPONSE' },
    { ...click, operate_type: 'MERCHANT_RESPONSE' },
    { ...click, click_message: { clicked_log_id: 'x'.repeat(129) } },
    ...[
      { text: { is_bold: 0 } },
      { image: { media_id: image } },
      { link: { action: { action_type: 'ACTION_TYPE_JUMP_URL' } } },
      { button: { action: { action_type: 'ACTION_TYPE_JUMP_MINI_PROGRAM' } } },
      { button_group: { buttons: [{ action: { action_type: 'ACTION_TYPE_SEND_MESSAGE' } }] } },
      {
        faq_list: {
          faqs: [
            { action: { action_type: 'ACTION_TYPE_SEND_MESSAGE', message_info: { content: ' ' } } },
          ],
        },
      },
    ].map((block) => ({ ...message, normal_message: { blocks: [block] } })),
  ]) {
    value = { ...page, data: [row] }
    await assert.rejects(api.complaintsV2.negotiationHistorys(id), ResponseValidationError)
  }
})

test('示例先按子商户分页，再核对详情后查历史，拒绝向不匹配的子商户展示投诉内容', async () => {
  const row = { ...complaint, ...child }
  const values = [
    { ...page, data: [row], total_count: 2 },
    { ...page, data: [{ ...row, complaint_id: 'C2' }], offset: 1 },
    { ...row, complainted_mchid: '1900000108' },
    row,
    { limit: 100, offset: 0, total_count: 2, data: [entry] },
    { limit: 100, offset: 1, data: [{ ...entry, log_id: 'L002' }] },
  ]
  const calls: string[] = []
  const client = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        calls.push(req.target)
        return reply(values.shift())
      },
    },
  })
  const owner = { kind: 'partner', client, ...child } as const
  assert.deepEqual(await collect(scanComplaintIds(owner, dates)), [id.complaint_id, 'C2'])
  await assert.rejects(loadComplaintThread(owner, id.complaint_id), /商户不匹配/)
  assert.equal(calls.length, 3)
  const { state, entries } = await loadComplaintThread(owner, id.complaint_id)
  assert.equal(state, complaint.complaint_state)
  assert.deepEqual(
    entries.map((x) => x.log_id),
    ['L001', 'L002'],
  )
  assert.deepEqual(calls, [
    ...[0, 1].map(
      (offset) =>
        root +
        '?limit=50&offset=' +
        offset +
        '&begin_date=2024-02-29&end_date=2024-03-30&complainted_mchid=1900000109',
    ),
    root + '/CMPL%2B42',
    root + '/CMPL%2B42',
    ...[0, 1].map((offset) => root + '/CMPL%2B42/negotiation-historys?limit=100&offset=' + offset),
  ])
})

test('示例处理首页以外缺总数、重复记录及提前中断', async () => {
  const first = { ...page, total_count: 2, data: [complaint] }
  const second = { ...page, offset: 1, data: [complaint] }
  const values = [
    { ...page, data: [complaint] },
    first,
    second,
    first,
    { ...page, offset: 1 },
    first,
    { ...second, total_count: 3 },
    complaint,
    { limit: 100, offset: 0 },
  ]
  const client = new WeChatPay({
    ...config,
    transport: {
      async send() {
        return reply(values.shift())
      },
    },
  })
  const owner = { kind: 'merchant', client } as const
  const list = () => collect(scanComplaintIds(owner, dates))
  assert.deepEqual(await list(), [id.complaint_id])
  await assert.rejects(list(), /重复记录/)
  await assert.rejects(list(), /分页中断/)
  await assert.rejects(list(), /数据已变化/)
  assert.deepEqual(await loadComplaintThread(owner, id.complaint_id), {
    state: 'PENDING',
    entries: [],
  })
})
