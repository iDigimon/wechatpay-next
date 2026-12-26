import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { operations } from '../../src/generated/routes.js'
import { rules } from '../../src/generated/rules.js'
import { x402Route } from '../../src/generated/x402.js'
import type { FieldRule, Operation, PartnerType } from '../../src/core/operation.js'
import catalog from '../fixtures/official-catalog.json' with { type: 'json' }
import { lines } from '../helpers.js'

const locations = ['path', 'query', 'body', 'form', 'response'] as const
type Location = (typeof locations)[number]
type Page = {
  docs: string[]
  id: string
  method: string
  route: string
  status: number
  partnerTypes?: PartnerType[]
} & Partial<Record<Location, Record<string, string>>>
interface Difference {
  field: string
  sdkRequired?: boolean
  sdkLimit?: number
  published?: number
}

const groups = lines<Page>('v3-outbound-pages')
const reviewed = new Map(lines<Difference>('v3-field-differences').map((row) => [row.field, row]))
const byId = new Map(operations.map((o) => [o.id, o]))
const docId = (url: string) => new URL(url).pathname.split('/').at(-1)!.replace(/\.md$/, '')
const retired = readFileSync(new URL('../../spec/retired-v3.jsonl', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as { url: string; method: string; path: string })

test('三份目录保留来源与渠道，逐一核对 922 个计划编号和目录外补录项', () => {
  const sources = Object.values(catalog)
  const all = sources.flatMap((c) => [...c.fixed, ...c.callback, ...c.launch, ...c.download])
  assert.equal(
    sources.reduce((n, c) => n + c.documents, 0),
    1728,
  )
  assert.equal(
    sources.reduce((n, c) => n + c.apiPages, 0),
    918,
  )
  assert.equal(all.length, 922)
  assert.equal(new Set(all).size, 922)
  const callbacks = lines<{ role: string; docs: string[] }>('callback-docs')
  const outsideCallbacks: string[] = []
  const outsideFixed: string[] = []
  for (const role of ['merchant', 'partner'] as const) {
    const fixed = groups
      .filter((g) => byId.get(g.id)?.role === role && g.id !== 'v3.papay.notify')
      .flatMap((g) => g.docs)
    if (role === 'merchant') fixed.push(docId(x402Route.url))
    else
      for (const r of retired) {
        assert(
          !operations.some((o) => o.method === r.method && o.path === r.path && o.role === role),
        )
        fixed.push(docId(r.url))
      }
    const inbound = callbacks.filter((c) => c.role === role).flatMap((c) => c.docs)
    for (const [ids, expected, extra] of [
      [fixed, catalog[role].fixed, outsideFixed],
      [inbound, catalog[role].callback, outsideCallbacks],
    ] as const) {
      assert.equal(new Set(ids).size, ids.length)
      assert.deepEqual(ids.filter((id) => expected.includes(id)).sort(), [...expected].sort())
      extra.push(...ids.filter((id) => !expected.includes(id)))
    }
  }
  assert.equal(outsideFixed.length, 26)
  // 两篇高速签约正文同时具体说明通知，另有三篇目录外通知。
  assert.deepEqual(outsideCallbacks.sort(), [
    '4012269028',
    '4015878622',
    '4016096820',
    '4070001490',
    '4070029516',
  ])
  const v2 = lines<{ name: string; docs: string[] }>('v2-inventory')
  for (const kind of ['fixed', 'callback', 'launch'] as const) {
    const ids = v2
      .filter(
        (g) =>
          (g.name.includes('notifications.')
            ? 'callback'
            : g.name.startsWith('frontend.')
              ? 'launch'
              : 'fixed') === kind,
      )
      .flatMap((g) => g.docs)
    assert.deepEqual(ids.sort(), [...catalog.v2[kind]].sort())
  }
  assert.deepEqual(groups.find((g) => g.id === 'v3.papay.notify')!.docs, ['4011987402'])
  assert.equal(retired.length, 2)
})

test('V3 逐页核对公开身份、方法、模板路径与成功状态，同路径不同产品保留各自模型', () => {
  assert.equal(groups.length, 447)
  assert.equal(groups.flatMap((g) => g.docs).length, 626)
  assert.deepEqual(new Set(groups.map((g) => g.id)), new Set(byId.keys()))
  assert.equal(operations.length, 446)
  assert.equal(new Set(operations.map((o) => [o.role, o.method, o.path].join(' '))).size, 418)
  for (const page of groups) {
    const op = byId.get(page.id)!
    assert.deepEqual(
      [op.method, op.path, op.status],
      [page.method, page.route, page.status],
      page.id,
    )
    assert.equal(op.role, page.partnerTypes ? 'partner' : 'merchant')
    assert.deepEqual(new Set(op.partnerTypes), new Set(page.partnerTypes), page.id)
    const docs = groups.filter((g) => g.id === page.id).flatMap((g) => g.docs)
    assert(docs.includes(docId(op.url)), page.id)
  }
})

// 仅豁免文档明确不能在当前产品提交的入参，以及由 SDK 生成的报文字段。
// 对应自动注入值、multipart 元数据及加密字段的实际字节另由 routes.test.ts 校验。
function disposition(model: string, name: string) {
  if (
    name === 'appid' &&
    /^(?:(?:Partner)?ProfitSharingCreate|BrandSharingCreate|EcommerceSharing(?:Create|ReceiverAdd|ReceiverDelete))Params$/.test(
      model,
    )
  )
    return 'identity'
  if (name === 'sub_orders.mchid' && /^(?:Ecommerce|Partner)Combine/.test(model)) return 'identity'
  if (
    /^(?:PartnerMediaUpload|MarketingImage|LegacyCancellationUpload|ComplaintImageUpload|InvoiceFileUpload|ProductCouponUpload)Params$/.test(
      model,
    ) &&
    /^meta(?:\.(?:filename|sha256|file_name|file_digest|file_type|sub_mchid|digest_alogrithm|digest))?$/.test(
      name,
    )
  )
    return 'multipart'
  if (name === 'sub_mchid' && /^BusinessCircle/.test(model)) return 'partnerOnly'
  if (model === 'PartnerMobilePlusTerminateParams' && name === 'sub_openid')
    return 'guideRequiresOpenid'
  if (model === 'SubApplicationCreateParams' && name === 'settlement_info.activities_rate')
    return 'retired'
  if (
    model === 'BrandMemberCardCreateParams' &&
    /^(balance|purchase)_information(?:\.|$)/.test(name)
  )
    return 'normalCardOnly'
  if (
    model === 'PayGiftCreateParams' &&
    /^advanced_setting\.payment_(mode|method_information)(\.|$)/.test(name)
  )
    return 'unavailable'
  if (model === 'FavorCouponSendParams' && ['coupon_value', 'coupon_minimum'].includes(name))
    return 'unavailable'
  if (
    model === 'FavorStockCreateParams' &&
    (name === 'ext_info' ||
      name === 'coupon_use_rule.unavailable_items' ||
      name.startsWith('coupon_use_rule.coupon_available_time'))
  )
    return 'unavailable'
  if (
    /^(Partner)?BusiFavorStockCreateParams$/.test(model) &&
    [
      'subsidy',
      'display_pattern_info.merchant_name',
      'stock_send_rule.max_amount',
      'stock_send_rule.max_amount_by_day',
      'stock_send_rule.shareable',
      'stock_send_rule.transferable',
    ].includes(name)
  )
    return 'unavailable'
  return undefined
}

function lookup(
  model: string,
  path: string,
): { field: string; rule: FieldRule; required: boolean } | undefined {
  const [name, ...rest] = path.split('.')
  const fields = rules[model]?.fields
  if (!fields || !name) return
  const required = Object.hasOwn(fields, name)
  const rule = fields[required ? name : name + '?']
  if (!rule) return
  if (!rest.length) return { field: model + '.' + name, rule, required }
  const inner = rule.kind === 'array' ? rule.item : rule
  if (inner.kind === 'model') return lookup(inner.name, rest.join('.'))
  return
}

function placement(op: Operation, name: string) {
  if (
    op.path.includes('{' + name + '}') ||
    (op.id === 'v3.partner.openingConfirmations.cancel' && name === 'applyment_id')
  )
    return 'path'
  return op.method === 'GET' || op.queryFields?.includes(name) ? 'query' : 'body'
}

function compatible(type: string, rule: FieldRule, field: string) {
  const base = type.split(/[[(]/)[0]!.toLowerCase()
  switch (base) {
    case 'string':
      return [
        'sharingNo',
        'orderNo64',
        'orderNo',
        'refundNo',
        'complaintId',
        'mchId',
        'string',
        'ip',
        'bytes',
        'papayContractId',
        'appId',
        'goodsId',
        'url',
        'text',
        'dateTime',
        'bankAliasCode',
        'complaintMediaId',
        'mchId64',
        'transferBillNo',
        'enum',
        'prepayId',
        'mediaId',
        'tradeNo',
      ].includes(rule.kind)
    case 'int':
    case 'integer':
      if (
        [
          'PlatformCertificateEntry.effective_time',
          'PlatformCertificateEntry.expire_time',
        ].includes(field)
      )
        return rule.kind === 'dateTime'
      return [
        'int64Id',
        'int32',
        'positiveInt32',
        'positive',
        'integer',
        'uint64',
        'papayDays',
        'uint',
      ].includes(rule.kind)
    case 'boolean':
      return rule.kind === 'boolean' || rule.kind === 'trueOnly'
    case 'array':
      return rule.kind === 'array'
    case 'object':
    case 'partnerjsapireqpayerinfo':
    case 'h5info':
      return rule.kind === 'model'
    case 'file':
    case 'message':
      return rule.kind === 'binary'
    default:
      return false
  }
}

test('逐层核对请求和应答字段、位置、类型以及已审查的必填性和长度差异', () => {
  const used = new Set<string>()
  let input = 0,
    output = 0,
    handled = 0,
    requiredDifferences = 0,
    lengthDifferences = 0
  for (const page of groups) {
    const op = byId.get(page.id)!
    for (const loc of locations) {
      const request = loc !== 'response'
      const model = request ? op.params : op.result
      for (const [key, type] of Object.entries(page[loc] ?? {})) {
        const name = key.replace(/\?$/, '')
        const message = [page.docs[0], page.id, loc, name].join(' ')
        if (request) {
          input += page.docs.length
          assert.equal(placement(op, name), loc === 'form' ? 'body' : loc, message)
          if (op.inject[loc + '.' + name]) {
            assert(type.startsWith('string'), message)
            assert(!lookup(model, name), message)
            continue
          }
          if (disposition(model, name)) {
            assert(!lookup(model, name), message)
            handled += page.docs.length
            continue
          }
        } else output += page.docs.length
        const found = lookup(model, name)
        assert(found, message)
        const { field, rule, required } = found
        assert(compatible(type, rule, field), message + ' ' + type + ' ' + rule.kind)
        const accepted = reviewed.get(field)
        if (required === key.endsWith('?')) {
          assert.equal(required, accepted?.sdkRequired, message)
          used.add(field)
          requiredDifferences += page.docs.length
        }
        const limit = type.match(/^string\((\d+)\)$/)?.[1]
        if (limit && 'limit' in rule && rule.limit !== Number(limit)) {
          assert.deepEqual(
            [Number(limit), rule.limit],
            [accepted?.published, accepted?.sdkLimit],
            message,
          )
          used.add(field)
          lengthDifferences += page.docs.length
        }
      }
    }
  }
  assert.deepEqual(
    [input, output, handled, requiredDifferences, lengthDifferences],
    [5686, 12659, 128, 243, 94],
  )
  assert.deepEqual(used, new Set(reviewed.keys()))
})
