import { test } from 'node:test'
import assert from 'node:assert/strict'
import { publicEncrypt } from 'node:crypto'
import {
  PartnerClient,
  RequestValidationError,
  ResponseValidationError,
  PermissionError,
  SignatureError,
  HTTPError,
  type InvoiceApplication,
  type InvoiceInsertParams,
  type InvoiceTitleUrlParams,
  type TransportRequest,
} from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { RequestsTransport } from '../../src/transport/requests.js'
import {
  checkMerchant,
  inviteMerchant,
  setInvoiceCallback,
  createTemplate,
  requestTitle,
  readTitle,
} from '../../examples/invoice-merchants.js'
import { insertInvoices, reverseInvoice, uploadInvoice } from '../../examples/invoice-cards.js'
import { config, reply, routes, run, v, verifyRequest } from '../helpers.js'

const invoiceRows = routes.filter((x) => x.id.startsWith('v3.partner.invoice.'))
const find = (name: string) => invoiceRows.find((x) => x.id.endsWith('.' + name))!
const invite = find('merchants.getInviteUrl'),
  page = find('merchants.listInvited'),
  status = find('merchants.checkStatus')
const template = find('templates.create'),
  configure = find('merchants.configure'),
  url = find('titles.getUrl'),
  title = find('titles.get')
const reverse = find('applications.reverse'),
  application = find('applications.get'),
  files = find('files.get'),
  upload = find('files.upload'),
  insert = find('applications.insert')
const sub = '1900000109',
  applyId = 'INV-20261226-01'
const data = application.success as InvoiceApplication
const issued = data.fapiao_information![0]!
const params = insert.params as InvoiceInsertParams,
  card = params.fapiao_card_information[0]!
const key = { sub_mchid: sub, fapiao_apply_id: applyId }
const mock = (send: (req: TransportRequest) => Promise<Response>) =>
  new PartnerClient({ ...config, transport: { send } })
const noSend = mock(async () => assert.fail('无效参数不可发出请求'))
type Row = (typeof invoiceRows)[number]
function deny(row: Row, patch: Record<string, unknown>) {
  return assert.rejects(run(noSend, row.id, { ...row.params, ...patch }), RequestValidationError)
}
function send(row: Row, response: unknown, input = row.params) {
  return run(
    mock(async () => reply(response)),
    row.id,
    input,
  )
}
function reject(row: Row, patch: Record<string, unknown>) {
  return assert.rejects(send(row, { ...row.success, ...patch }), ResponseValidationError)
}

test('16 条路由只允许普通服务商，拒绝调用方注入身份、签名商户充当子商户', async () => {
  assert.equal(invoiceRows.length, 16)
  let calls = 0
  for (const partnerType of partnerTypes) {
    if (partnerType === 'service_provider') continue
    const client = new PartnerClient({
      ...config,
      partnerType,
      transport: {
        async send() {
          calls++
          return reply(null, 202)
        },
      },
    })
    for (const row of invoiceRows)
      await assert.rejects(run(client, row.id, row.params), PermissionError)
  }
  assert.equal(calls, 0)
  for (const row of invoiceRows) {
    await deny(row, { sp_mchid: v.mchId })
    if (row.params.sub_mchid) await deny(row, { sub_mchid: v.mchId })
    if (row.success) await reject(row, { sp_mchid: '1900000002' })
  }
  await deny(configure, { sub_mch_code: v.mchId })
  await deny(files, { fapiao_apply_id: '..' })
  await deny(application, { fapiao_id: '' })
})

test('开票和后续操作统一拒绝不能作为路径段的申请单号', async () => {
  for (const row of invoiceRows.filter((row) => row.params.fapiao_apply_id)) {
    for (const fapiao_apply_id of ['APPLY/1234', 'APPLY\\1234', '.', '..']) {
      await assert.rejects(run(noSend, row.id, { ...row.params, fapiao_apply_id }), {
        name: 'RequestValidationError',
        field: 'fapiao_apply_id',
      })
    }
  }
})

test('邀请的目标互斥、能力去重、查询窗口、分页和授权状态', async () => {
  for (const patch of [
    { taxpayer_id: '123' },
    { fapiao_mode: [] },
    { fapiao_mode: ['TENCENT_DIGITAL_TAX', 'TENCENT_DIGITAL_TAX'] },
    { fapiao_ability_type_list: undefined },
    { fapiao_ability_type_list: ['BASE_ABILITY', 'BASE_ABILITY'] },
    { operate_user: '' },
  ])
    await deny(invite, patch)
  const { sub_mchid, operate_user, ...taxInvite } = invite.params
  assert(sub_mchid && operate_user)
  await send(invite, invite.success, { ...taxInvite, taxpayer_id: 'TAX001' })
  await send(invite, invite.success, taxInvite)
  for (const link of ['https://u@example.com', 'http://example.com', 'https://bad:port'])
    await reject(invite, { invite_url: link })
  for (const patch of [
    { query_time_end: page.params.query_time_start },
    { query_time_end: '2026-12-26T09:00:01+08:00' },
    { offset: -1 },
    { limit: 0 },
    { mch_invite_status: 'ALL' },
  ])
    await deny(page, patch)
  const list = page.success!.mch_invite_result_list as Record<string, unknown>[]
  const entry = list[0]!
  for (const change of [
    { invite_code: 'other' },
    { sub_mchid: undefined },
    { sub_mchid: v.mchId },
    { mch_invite_status: 'MCH_INVITE_FAILED' },
    { sp_mchid: '1234' },
  ])
    await reject(page, { mch_invite_result_list: [{ ...entry, ...change }] })
  await reject(page, { offset: 1 })
  await reject(page, { total_count: 0 })
  const failed = {
    ...entry,
    mch_invite_status: 'MCH_INVITE_FAILED',
    sub_mchid: undefined,
    invite_failed_code: 'UNKNOWN_ERROR',
    invite_failed_reason: '模拟原因',
  }
  await send(
    page,
    { ...page.success, mch_invite_result_list: [failed] },
    { ...page.params, mch_invite_status: 'MCH_INVITE_FAILED' },
  )
  await deny(status, { sub_mchid: 'invalid' })
  await reject(status, { sub_mchid: '1900000101' })
  await reject(status, { digital_tax_mode: { status: 'ENABLED' } })
  await send(status, { sub_mchid: sub, digital_tax_mode: { status: 'APPROVAL_PENDING' } })
})

test('模板和开发选项区分跳转链接与回调地址，抬头来源及联系方式开关联动', async () => {
  const cell = { words: '详情', description: '点击' }
  const info = (extra: Record<string, unknown>) => ({
    card_template_information: { custom_cell: { ...cell, ...extra } },
  })
  await deny(template, info({ miniprogram_path: '/x' }))
  await deny(template, info({ jump_url: 'javascript:alert(1)' }))
  await deny(template, { card_template_information: { logo_url: 'https://bad:port' } })
  await send(template, template.success, {
    ...template.params,
    card_template_information: {
      logo_url: 'https://img.example.com/?id=2',
      custom_cell: { ...cell, jump_url: 'https://example.com/?page=1' },
    },
  })
  await reject(template, { card_appid: 'other' })
  await deny(configure, {
    callback_url: undefined,
    show_fapiao_cell: undefined,
    support_vat_fapiao: undefined,
  })
  await deny(configure, { callback_url: 'https://example.com/?key=1' })
  await reject(configure, { show_fapiao_cell: true })
  await reject(configure, { callback_url: 'https://example.com/other' })
  for (const patch of [
    { fapiao_apply_id: 'slash/' },
    { show_phone_cell: false },
    { must_input_email: true },
    { total_amount: 0 },
  ])
    await deny(url, patch)
  await reject(url, { miniprogram_user_name: undefined })
  await send(
    url,
    { ...url.success, miniprogram_user_name: undefined },
    { ...url.params, source: 'MINIPROGRAM' },
  )
  await deny(title, { scene: 'invalid' })
  await reject(title, { taxpayer_id: undefined })
})

function cipher(s: string) {
  return publicEncrypt({ key: v.merchantPublicKey, oaepHash: 'sha1' }, Buffer.from(s)).toString(
    'base64',
  )
}
test('先验签及核对原单，再解密抬头和每张发票。日志仅含请求元数据', async () => {
  const buyer = {
    ...title.success,
    phone: cipher('13900000001'),
    email: cipher('demo@example.com'),
  }
  const logs: string[] = []
  const client = new PartnerClient({
    ...config,
    onRequest: (x) => logs.push(JSON.stringify(x)),
    transport: {
      async send(req) {
        verifyRequest(req)
        return req.target.includes('user-title')
          ? reply(buyer)
          : reply({
              total_count: 2,
              fapiao_information: [
                { ...issued, buyer_information: buyer },
                {
                  ...issued,
                  fapiao_id: 'FP_02',
                  buyer_information: { ...buyer, phone: cipher('13900000002') },
                },
              ],
            })
      },
    },
  })
  const result = await readTitle(client, sub, applyId)
  assert.equal(result.email, 'demo@example.com')
  const invoices = (await client.newTaxControlFapiao.fapiaoApplications.get(key))
    .fapiao_information!
  assert.equal(invoices[0]!.buyer_information.email, result.email)
  assert.equal(invoices[1]!.buyer_information.phone, '13900000002')
  assert.equal(logs.length, 2)
  for (const text of [buyer.phone, '13900000001', applyId, sub, 'demo@example.com'])
    assert(!logs.join().includes(text))
  for (const phone of ['plaintext', cipher(' ')]) await reject(title, { phone })
  await reject(application, {
    fapiao_information: [{ ...issued, buyer_information: { ...buyer, email: 'bad' } }],
  })
  const bad = reply({ ...buyer, phone: 'bad' })
  bad.headers.set('wechatpay-signature', 'bad')
  await assert.rejects(
    run(
      mock(async () => bad),
      title.id,
      title.params,
    ),
    SignatureError,
  )
})

test('查票核对数量、子商户、申请单、发票编号、卡券、蓝票、红票和失败信息', async () => {
  for (const patch of [
    { total_count: 2 },
    { sub_mchid: '999' },
    { fapiao_apply_id: 'OTHER' },
    { total_count: 2, fapiao_information: [issued, issued] },
  ])
    await reject(application, patch)
  for (const patch of [
    { fapiao_id: 'OTHER' },
    { sub_mchid: '999' },
    { status: 'REVERSED' },
    { blue_fapiao: undefined },
    { red_fapiao: issued.blue_fapiao },
    { status: 'ISSUE_FAILED' },
    { blue_fapiao: { ...issued.blue_fapiao, password: 'x' } },
    { card_information: { ...issued.card_information, card_code: undefined } },
    { tax_amount: 0 },
    { buyer_information: { type: 'ORGANIZATION', name: '测试' } },
  ])
    await reject(application, { fapiao_information: [{ ...issued, ...patch }] })
  for (const patch of [
    { status: 'REVERSED', red_fapiao: { ...issued.blue_fapiao, fapiao_number: '1002' } },
    { status: 'ISSUE_ACCEPTED', blue_fapiao: undefined, card_information: undefined },
    {
      status: 'ISSUE_FAILED',
      blue_fapiao: undefined,
      card_information: undefined,
      fapiao_error_code: 'PARAM_ERROR',
      fapiao_error_message: '请核实',
    },
  ])
    await send(application, { total_count: 1, fapiao_information: [{ ...issued, ...patch }] })
  await send(application, { total_count: 0 })
})

test('冲红和插卡逐张核对，保护非数电字段和折扣金额，拒绝重号、超额及非安全整数', async () => {
  const list = reverse.params.fapiao_information as unknown[]
  await deny(reverse, { fapiao_information: [...list, ...list] })
  await deny(reverse, { reverse_reason: '' })
  await deny(insert, { buyer_information: { ...params.buyer_information, out_trade_no: 'TEST' } })
  const cards = Array.from({ length: 6 }, (_, i) => ({
    ...card,
    fapiao_number: String(i),
    fapiao_media_id: 'media-' + i,
  }))
  await deny(insert, { fapiao_card_information: cards })
  await deny(insert, { fapiao_card_information: [card, card] })
  const line = card.items![0]!
  for (const patch of [
    { check_code: '123' },
    { amount: 1 },
    { extra_information: { drawer: 'x'.repeat(21) } },
    { items: [{ ...line, total_amount: 1059 }] },
    { items: [{ ...line, quantity: Number.MAX_SAFE_INTEGER + 1 }] },
    { items: [{ ...line, discount: true }] },
    { items: [{ ...line, tax_amount: 59, total_amount: 1059 }] },
  ])
    await deny(insert, { fapiao_card_information: [{ ...card, ...patch }] })
  const discounted = {
    ...card,
    check_code: 'C',
    password: 'P',
    fapiao_code: 'N',
    amount: 900,
    tax_amount: 54,
    total_amount: 954,
    items: [line, { ...line, discount: true, amount: -100, tax_amount: -6, total_amount: -106 }],
  }
  const client = mock(async () => reply(null, 202))
  const result = await client.newTaxControlFapiao.fapiaoApplications
    .insertCards({ ...params, fapiao_card_information: [discounted, ...cards.slice(0, 4)] })
    .withResponse()
  assert.equal(result.data, undefined)
  assert.equal(result.response.status, 202)
  for (const row of [insert, reverse])
    await assert.rejects(
      run(
        mock(async () => reply(null, 204)),
        row.id,
        row.params,
      ),
      HTTPError,
    )
})

test('上传文件只允许 PDF、限制 2 MiB，元数据由 SDK 生成。动态传输禁止更换源或带签名', async () => {
  for (const patch of [
    { filename: 'sample.png' },
    { file: Buffer.from('hello') },
    { file: Buffer.alloc(0) },
    { file: Buffer.alloc(2097153) },
    { meta: {} },
    { file: 'PDF' },
    { filename: '../a.pdf' },
  ])
    await deny(upload, patch)
  const bytes = Buffer.alloc(2097152)
  bytes.write('%PDF-1.7')
  const client = mock(async (req) => {
    assert(req.body!.includes(bytes))
    return reply(upload.success)
  })
  assert.deepEqual(await uploadInvoice(client, sub, bytes), upload.success)
  const transport = new RequestsTransport()
  const input = {
    method: 'GET',
    target: '/invoicing/fapiao/fapiao-file?token=test',
    headers: {},
    origin: 'https://pay.wechatpay.cn',
    signal: new AbortController().signal,
  } as const
  for (const patch of [
    { method: 'POST' },
    { target: '/v3/test' },
    { origin: 'https://example.com' },
    { headers: { Authorization: 'secret' } },
    { body: Buffer.alloc(0) },
  ])
    assert.throws(() => transport.send({ ...input, ...patch } as TransportRequest))
})

test('接入示例保留用户授权和配置步骤，等待开票能力授权', async () => {
  const pending = [invite, page, status, template, configure, url]
  const client = mock(async (req) => {
    verifyRequest(req)
    const next = pending.shift()!
    return reply(next === configure ? { ...next.success, show_fapiao_cell: true } : next.success)
  })
  await inviteMerchant(client, sub, 'INVITE_120')
  const people = await checkMerchant(
    client,
    sub,
    'INVITE_120',
    page.params.query_time_start as string,
    page.params.query_time_end as string,
  )
  assert.equal(people?.[0]?.id, 'demo-person')
  await createTemplate(client, sub, 'wxSamplePublic', '示例企业')
  await setInvoiceCallback(client, sub, 'https://example.com/notify/invoice')
  await requestTitle(client, url.params as InvoiceTitleUrlParams)
  assert.equal(pending.length, 0)
  assert.equal(
    await checkMerchant(
      mock(async () => reply({ ...page.success, total_count: 0, mch_invite_result_list: [] })),
      sub,
      'INVITE_120',
      page.params.query_time_start as string,
      page.params.query_time_end as string,
    ),
    undefined,
  )
})

test('冲红和插卡示例遇到断连只按原申请单查询，禁止重放', async () => {
  for (const disconnected of [true, false]) {
    const methods: string[] = []
    const client = new PartnerClient({
      ...config,
      maxRetries: 2,
      transport: {
        async send(req) {
          verifyRequest(req)
          methods.push(req.method)
          if (req.method === 'GET') {
            assert(req.target.includes(applyId))
            return reply(application.success)
          }
          if (disconnected) throw new Error('closed')
          return reply(null, 202)
        },
      },
    })
    const a = await reverseInvoice(client, { ...key, fapiao_id: 'FP_01' }, 'ISSUE_ERROR')
    const b = await insertInvoices(client, params)
    assert.equal(a.source, disconnected ? 'query' : 'accepted')
    assert.equal(b.source, a.source)
    assert.deepEqual(
      methods,
      disconnected ? ['GET', 'POST', 'GET', 'POST', 'GET'] : ['GET', 'POST', 'POST'],
    )
  }
  await assert.rejects(
    reverseInvoice(
      mock(async () => reply({ total_count: 0 })),
      { ...key, fapiao_id: 'FP_01' },
      'ISSUE_ERROR',
    ),
    /蓝字发票/,
  )
})
