import assert from 'node:assert/strict'
import { createCipheriv, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { Notifications, type InvoiceNoticeItem } from '../../src/callbacks/index.js'
import { fixed, headersFor, notificationConfig, samples, v } from '../helpers.js'
import {
  receiveInvoiceNotice,
  type InvoiceReceipt,
  type LocalApplication,
} from '../../examples/invoice-notifications.js'

const receiver = new Notifications(notificationConfig)
const sub = '1900012305'
const bound = receiver.forSubMerchant(sub)
const rows = samples.filter((s) => s.scenario.startsWith('partner_invoice_'))
const title = rows.find((s) => s.event === 'FAPIAO.USER_APPLIED')!
const issue = rows.find((s) => s.event === 'FAPIAO.ISSUED')!
const reverse = rows.find((s) => s.event === 'FAPIAO.REVERSED')!
const insert = rows.find((s) => s.event === 'FAPIAO.CARD_INSERTED')!
const discard = rows.find((s) => s.event === 'FAPIAO.CARD_DISCARDED')!
type Sample = typeof title
const resourceError = { code: 'RESOURCE' }
const envelopeError = { code: 'ENVELOPE' }

function signed(raw: string) {
  return { headers: headersFor(raw), rawBody: Buffer.from(raw) }
}

// 独立的测试加密器，使畸形明文也能通过验签和 AES-GCM 认证。
function request(row: Sample, patch: object = {}, meta: object = {}, envelope: object = {}) {
  const parsed = JSON.parse(row.raw)
  const resource = { ...parsed.resource, nonce: randomBytes(8).toString('hex'), ...meta }
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(v.apiV3Key), Buffer.from(resource.nonce))
  cipher.setAAD(Buffer.from(resource.associated_data ?? ''))
  resource.ciphertext = Buffer.concat([
    cipher.update(JSON.stringify({ ...row.plaintext, ...patch })),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64')
  return signed(JSON.stringify({ ...parsed, resource, ...envelope }))
}

test('电子发票共用地址只在验签后分发五类通知，核对服务商与子商户', async (t) => {
  t.mock.method(Date, 'now', () => fixed.now() * 1000)
  assert.equal(rows.length, 5)
  const { parseInvoice } = receiver
  const other = new Notifications({ ...notificationConfig, mchId: '999' })
  for (const row of rows) {
    const input = { rawBody: Buffer.from(row.raw), headers: row.headers }
    const event = await parseInvoice(input)
    assert.equal(event.event_type, row.event)
    assert.deepEqual(event.plaintext, row.plaintext)
    assert.deepEqual(await bound.parseInvoice(input), event)
    assert.deepEqual(await parseInvoice({ ...input, subMchId: sub }), event)
    assert.equal(event.resource.original_type, undefined)
    assert.equal(event.summary, undefined)
    await assert.rejects(other.parseInvoice(input), resourceError)
    await assert.rejects(parseInvoice({ ...input, subMchId: '999' }), resourceError)
    await assert.rejects(receiver.forSubMerchant('999').parseInvoice(input), resourceError)
    await assert.rejects(parseInvoice({ ...input, rawBody: Buffer.from('<bad>') }), {
      code: 'SIGNATURE',
    })
    for (const alternate of rows) {
      if (alternate !== row)
        await assert.rejects(
          receiver.parse({ ...input, scenario: alternate.scenario }),
          envelopeError,
        )
    }
  }
  for (const row of samples.filter((s) => !s.scenario.startsWith('partner_invoice_')))
    await assert.rejects(
      parseInvoice({ rawBody: Buffer.from(row.raw), headers: row.headers }),
      envelopeError,
    )
})

test('发票共用入口拒绝伪造场景、请求访问器、重绑与密文篡改', async () => {
  const valid = request(title)
  const input = { code: 'INPUT' }
  for (const patch of [
    { subMchId: undefined },
    { subMchId: '' },
    { subMchId: 'bad' },
    { sub_mchid: sub },
    { scenario: 'partner_invoice_title' },
    { role: 'merchant' },
    { rawBody: new Uint8Array() },
  ])
    await assert.rejects(receiver.parseInvoice({ ...valid, ...patch } as never), input)
  await assert.rejects(bound.parseInvoice({ ...valid, subMchId: sub } as never), input)
  const accessor = Object.defineProperty({ ...valid }, 'subMchId', {
    get: () => assert.fail('不应读取'),
  })
  await assert.rejects(receiver.parseInvoice(accessor), input)
  const changed = JSON.parse(issue.raw)
  changed.resource.associated_data = 'other'
  await assert.rejects(receiver.parseInvoice(signed(JSON.stringify(changed))), {
    code: 'DECRYPTION',
  })
})

test('发票信封兼容表中的资源类型、示例的时间格式，其他场景保持严格', async () => {
  const event = await receiver.parseInvoice(
    request(
      issue,
      { extra: 1 },
      { original_type: '', associated_data: undefined },
      {
        id: 'A'.repeat(32),
        summary: '开具结果',
        create_time: '20240229125959',
        resource_type: 'encryptresource',
      },
    ),
  )
  assert.equal(event.resource_type, 'encryptresource')
  assert.equal(event.plaintext.extra, 1)
  const payment = samples.find((s) => s.scenario === 'payment')!
  const raw = JSON.stringify({ ...JSON.parse(payment.raw), resource_type: 'encryptresource' })
  await assert.rejects(receiver.parse({ ...signed(raw), scenario: 'payment' }), envelopeError)
  for (const patch of [
    { summary: null },
    { id: 'A'.repeat(33) },
    { create_time: '20250229125959' },
    { create_time: '2026-02-29T00:00:00Z' },
    { resource_type: 'other' },
    { event_type: 'FAPIAO.UNKNOWN' },
  ])
    await assert.rejects(bound.parseInvoice(request(title, {}, {}, patch)), envelopeError)
  for (const patch of [
    { nonce: 'a'.repeat(11) },
    { nonce: 'a'.repeat(17) },
    { associated_data: 'a'.repeat(17) },
    { algorithm: 'other' },
    { original_type: 'transaction' },
    { original_type: null },
  ])
    await assert.rejects(bound.parseInvoice(request(title, {}, patch)), envelopeError)
})

test('抬头通知仅未绑定时可省略子商户号，严格区分申请时间和信封时间', async () => {
  const noSub = request(title, { sub_mchid: undefined, fapiao_apply_id: 'a'.repeat(64) })
  assert.equal((await receiver.parseInvoice(noSub)).plaintext.sub_mchid, undefined)
  await assert.rejects(bound.parseInvoice(noSub), resourceError)
  for (const row of [issue, reverse, insert, discard])
    await assert.rejects(
      receiver.parseInvoice(request(row, { sub_mchid: undefined })),
      resourceError,
    )
  for (const patch of [
    { apply_time: undefined },
    { apply_time: '20261225100000' },
    { apply_time: '2025-02-29T09:00:00Z' },
    { fapiao_apply_id: '../other' },
    { fapiao_apply_id: 'a'.repeat(65) },
    { fapiao_information: [] },
    { mchid: undefined },
    { mchid: 'other' },
    { sub_mchid: 'x' },
    { sub_mchid: v.mchId },
    { mch_id: v.mchId },
    { sp_mchid: v.mchId },
    { appid: v.appId },
    { sub_appid: v.appId },
    { combine_mchid: v.mchId },
  ])
    await assert.rejects(receiver.parseInvoice(request(title, patch)), resourceError)
})

const issued = { fapiao_id: 'DEMO-C9-A', fapiao_status: 'ISSUED', card_status: 'INSERTED' } as const
const reversed = {
  fapiao_id: 'DEMO-C9-B',
  fapiao_status: 'REVERSED',
  card_status: 'DISCARDED',
} as const

test('逐张核对申请单快照的数量、单号、必填状态和事件，不以第一张代表整单', async () => {
  const parse = (row: Sample, items: unknown) =>
    bound.parseInvoice(request(row, { fapiao_information: items }))
  const five = Array.from({ length: 5 }, (_, i) => ({ ...issued, fapiao_id: 'A_*|-' + i }))
  await parse(issue, five)
  await bound.parseInvoice(request(issue, { fapiao_apply_id: 'DEMO.c9' }))
  await assert.rejects(bound.parseInvoice(request(issue, { fapiao_apply_id: '..' })), resourceError)
  await parse(issue, [{ ...issued, fapiao_status: 'ISSUE_FAILED' }])
  await parse(reverse, [{ ...reversed, fapiao_status: 'REVERSE_FAILED' }])
  await parse(insert, [reversed, issued])
  await parse(discard, [issued, reversed])
  for (const items of [
    undefined,
    {},
    [],
    [...five, issued],
    [issued, issued],
    [{ ...issued, fapiao_id: 'a'.repeat(33) }],
    [{ ...issued, fapiao_id: 'bad/path' }],
    [{ ...issued, fapiao_status: undefined }],
    [{ ...issued, card_status: 'SUCCESS' }],
    [issued, { ...reversed, card_status: undefined }],
    [issued, { ...reversed, fapiao_status: 'UNKNOWN' }],
  ])
    await assert.rejects(parse(issue, items), resourceError)
  await assert.rejects(
    bound.parseInvoice(request(issue, { apply_time: title.plaintext.apply_time })),
    resourceError,
  )
  await assert.rejects(parse(issue, [reversed]), resourceError)
  await assert.rejects(parse(reverse, [issued]), resourceError)
  await assert.rejects(parse(insert, [reversed]), resourceError)
  await assert.rejects(parse(discard, [issued]), resourceError)
  for (const row of [insert, discard])
    await assert.rejects(
      parse(row, [issued, { ...reversed, fapiao_status: 'ISSUE_FAILED' }]),
      resourceError,
    )
})

const application: LocalApplication = {
  mchid: v.mchId,
  sub_mchid: sub,
  fapiao_apply_id: 'DEMO-C9-APPLY-001',
  invoices: [issued, reversed],
}

test('抬头和查票示例先持久化再应答，去重并阻止迟到的插卡覆盖作废状态', async () => {
  const jobs: string[] = []
  const receipts = new Map<string, string>()
  const pending = new Set<string>()
  const commit = async (receipt: InvoiceReceipt) => {
    const key = JSON.stringify(receipt.key)
    const previous = receipts.get(receipt.id)
    if (previous !== undefined)
      return previous === key ? ('duplicate' as const) : ('conflict' as const)
    const result = receipt.decide(application)
    if ((result === 'query_invoices' || result === 'query_title') && !pending.has(key)) {
      pending.add(key)
      jobs.push(result)
    }
    if (result !== 'conflict') receipts.set(receipt.id, key)
    return result
  }
  const run = (row: Sample) => receiveInvoiceNotice(receiver, undefined, request(row), commit)
  for (const row of [title, title, discard, insert, insert])
    assert.deepEqual(await run(row), receiver.acknowledge())
  assert.deepEqual(jobs, ['query_title', 'query_invoices'])
  assert.deepEqual(application.invoices, [issued, reversed])
  const items = insert.plaintext.fapiao_information as InvoiceNoticeItem[]
  const reordered = request(insert, { fapiao_information: [...items].reverse() })
  assert.deepEqual(
    await receiveInvoiceNotice(receiver, sub, reordered, commit),
    receiver.acknowledge(),
  )
  const retried = request(insert, {}, {}, { id: 'another-id' })
  assert.deepEqual(
    await receiveInvoiceNotice(receiver, sub, retried, commit),
    receiver.acknowledge(),
  )
  const conflict = request(insert, { fapiao_information: [issued] })
  assert.deepEqual(await receiveInvoiceNotice(receiver, sub, conflict, commit), receiver.reject())
  assert.equal(jobs.length, 2)
  const failed = await receiveInvoiceNotice(receiver, sub, request(issue), async () => {
    throw new Error('数据库异常，含敏感原单号 DEMO-C9-APPLY-001')
  })
  assert.deepEqual(failed, receiver.reject())
  assert.doesNotMatch(JSON.stringify(failed), /DEMO-C9|数据库/)
})

test('发票示例核实申请单和全部本地单号，自开插卡先查票，错商户不进入业务处理', async () => {
  for (const row of [title, issue, reverse, insert, discard]) {
    let receipt: InvoiceReceipt | undefined
    const response = await receiveInvoiceNotice(receiver, sub, request(row), async (entry) => {
      receipt = entry
      return 'conflict'
    })
    assert.deepEqual(response, receiver.reject())
    assert.ok(receipt)
    assert.equal(receipt.decide(undefined), 'conflict')
    for (const patch of [{ mchid: '999' }, { sub_mchid: '999' }, { fapiao_apply_id: 'another' }])
      assert.equal(receipt.decide({ ...application, ...patch }), 'conflict')
    if (row === title) {
      assert.equal(
        receipt.decide({ ...application, apply_time: '2026-12-26T10:00:00Z' }),
        'duplicate',
      )
    } else {
      assert.equal(receipt.decide({ ...application, invoices: [issued] }), 'conflict')
      assert.equal(
        receipt.decide({ ...application, invoices: 'self_insert_pending' }),
        row === insert ? 'query_invoices' : 'conflict',
      )
    }
  }
  let calls = 0
  const commit = async () => {
    calls++
    return 'duplicate' as const
  }
  for (const bad of [
    request(title, { sub_mchid: undefined }),
    request(insert, { sub_mchid: '999' }),
    signed('{}'),
  ]) {
    const result = await receiveInvoiceNotice(receiver, sub, bad, commit)
    assert.deepEqual(result, receiver.reject())
  }
  const titleWithoutMerchant = request(title, { sub_mchid: undefined })
  assert.deepEqual(
    await receiveInvoiceNotice(receiver, undefined, titleWithoutMerchant, commit),
    receiver.reject(),
  )
  assert.equal(calls, 0)
})
