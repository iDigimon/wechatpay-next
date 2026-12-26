import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Notifications, ParkingFeeResponder, type Scenario } from '../../src/callbacks/index.js'
import type { FieldRule } from '../../src/core/operation.js'
import { events } from '../../src/generated/events.js'
import { rules } from '../../src/generated/rules.js'
import { config, headersFor, lines, notificationConfig, samples } from '../helpers.js'

// 官方表格中的字段以完整路径记录，? 表示表格标记为可选。
// conditional 单列与静态模型必填性不同、需要按业务条件校验的字段。
type Fields = Record<string, string>
interface Variant {
  source?: string
  event?: string
  model: string
  fields: Fields
  conditional?: string
}
interface Page {
  role: 'merchant' | 'partner'
  scenario: Scenario
  docs: string[]
  events: string[]
  original: string
  alias?: string
  optionalOriginal?: true
  fields?: Fields
  conditional?: string
  variants?: Variant[]
  reply: '204' | '200-json' | '200-signed'
  response?: Fields
}
const pages = lines<Page>('callback-docs')
const kinds: Record<string, FieldRule['kind'][]> = {
  number: ['uint', 'uint64', 'positive', 'positiveInt32'],
  boolean: ['trueOnly', 'boolean'],
  object: ['model'],
  array: ['array'],
  string: [
    'dateTime',
    'prepayId',
    'enum',
    'refundNo',
    'tradeNo',
    'mchId',
    'string',
    'text',
    'complaintId',
    'mobilePlateColor',
    'sharingNo',
    'transferBillNo',
    'appId',
    'url',
    'ip',
  ],
}

function lookup(model: string, path: string): { field: FieldRule; optional: boolean } {
  const [name, ...rest] = path.split('.')
  const fields = rules[model]?.fields
  assert(fields && name, model)
  const field = fields[name] ?? fields[name + '?']
  assert(field, model + '.' + path)
  if (!rest.length) return { field, optional: Object.hasOwn(fields, name + '?') }
  const child = field.kind === 'array' ? field.item : field
  assert(child.kind === 'model', model + '.' + path)
  return lookup(child.name, rest.join('.'))
}

function checkFields(model: string, fields: Fields, conditional = '') {
  const exceptions = new Set(conditional.split(' ').filter(Boolean))
  for (const [type, paths] of Object.entries(fields)) {
    for (const item of paths.split(' ')) {
      const path = item.replace(/\?$/, '')
      const { field, optional } = lookup(model, path)
      assert(kinds[type]?.includes(field.kind), model + '.' + path + ' 应为 ' + type)
      assert.equal(optional, item.endsWith('?') !== exceptions.delete(path), model + '.' + path)
    }
  }
  assert.equal(exceptions.size, 0, model + ' 未列出条件字段')
}

test('逐页核对 V3 回调的角色、事件、资源类型、独立样例和解密字段', () => {
  const docs = new Set<string>()
  const covered = new Set<string>()
  for (const page of pages) {
    const { role, scenario } = page
    for (const id of page.docs) {
      assert.match(id, /^\d{10}$/)
      const key = role + '/' + id
      assert(!docs.has(key), key)
      docs.add(key)
    }
    assert(page.events.length && page.docs.length)
    for (const event of page.events) {
      const id = scenario + ' ' + event
      assert(!covered.has(id), id)
      covered.add(id)
      const rule = events.find((e) => e.scenario === scenario && e.event === event)
      assert(rule, id)
      assert(
        samples.some((sample) => sample.scenario === scenario && sample.event === event),
        id,
      )
      assert.equal(rule.role, role, id)
      assert.equal(rule.original, page.original, id)
      assert.equal('originalAlias' in rule ? rule.originalAlias : undefined, page.alias, id)
      assert.equal(
        'optionalOriginal' in rule ? rule.optionalOriginal : undefined,
        page.optionalOriginal,
        id,
      )
      for (const url of [rule.url, ...('relatedDocs' in rule ? rule.relatedDocs : [])]) {
        const path = new URL(url).pathname.replace(/\.md$/, '')
        const sources = [
          ...page.docs,
          ...(page.variants ?? []).flatMap((v) => (v.source ? [v.source] : [])),
        ]
        assert(
          sources.some((source) => path === '/doc/v3/' + role + '/' + source),
          url,
        )
      }
      if (page.fields) {
        checkFields(rule.model, page.fields, page.conditional)
      } else {
        // 提现通知沿用三种查单响应。存量转账批次通知分别定义完成与关闭两张明文表。
        const variants = page.variants?.filter((v) => v.event === undefined || v.event === event)
        assert(variants?.length, id)
        for (const variant of variants) {
          if (variant.source) {
            assert(
              'relatedDocs' in rule &&
                rule.relatedDocs.some((url) => url.endsWith('/' + variant.source + '.md')),
            )
          } else assert.equal(rule.model, variant.model)
          checkFields(variant.model, variant.fields, variant.conditional)
        }
      }
    }
  }
  assert.equal(docs.size, 104)
  assert.equal(covered.size, 89)
  assert.deepEqual(covered, new Set(events.map((e) => e.scenario + ' ' + e.event)))
})

test('普通通知、商圈应答与停车同步查费分别验证成功响应和签名要求', async () => {
  const receiver = new Notifications(notificationConfig)
  for (const page of pages) {
    if (page.scenario.includes('business_circle_')) {
      assert.equal(page.reply, '200-json')
      const response = receiver.acknowledgeBusinessCircle()
      assert.equal(response.status, 200)
      assert.deepEqual(JSON.parse(response.body), { code: 'SUCCESS', message: '成功' })
    } else if (page.scenario === 'partner_parking_fee') {
      assert.equal(page.reply, '200-signed')
      const { raw } = samples.find((s) => s.scenario === page.scenario)!
      const service = new ParkingFeeResponder({
        ...config,
        ...notificationConfig,
        parkingInfoScvUrl: 'https://merchant.example/parking/fees',
      })
      const reply = await service.respond(
        { rawBody: Buffer.from(raw), headers: headersFor(raw) },
        () => ({
          code: 'SUCCESS',
          message: '',
          total_amount: 600,
          parking_timestamp: 7200,
          parking_state: 'PARKING_STATUS_PARKING',
          pay_state: 'PAY_STATUS_UNPAID',
          paid_amount: 100,
          payable_amount: 500,
          allowed_exit_timestamp: 900,
          next_raise_price: 750,
          next_raise_timestamp: 1800000000,
        }),
      )
      assert.equal(reply.status, 200)
      assert.match(reply.headers.Authorization, /^WECHATPAY2-SHA256-RSA2048 /)
      const body = JSON.parse(reply.body)
      assert(page.response)
      const names = new Set<string>()
      for (const [type, paths] of Object.entries(page.response)) {
        for (const field of paths.split(' ')) {
          const name = field.replace(/\?$/, '')
          names.add(name)
          assert.equal(typeof body[name], type, name)
        }
      }
      assert.deepEqual(new Set(Object.keys(body)), names)
    } else {
      assert.equal(page.reply, '204')
      assert.deepEqual(receiver.acknowledge(), { status: 204, headers: {}, body: null })
    }
  }
})
