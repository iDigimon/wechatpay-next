import assert from 'node:assert/strict'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { replaceOutputs } from './generated-files.mjs'
import { format } from 'prettier'
import { compileModels, renderModels } from './models.mjs'
import { checkX402 } from './x402-contract.mjs'
import { checkV2Contracts } from './v2-contracts.mjs'
import { checkV3Resources } from './v3-contracts.mjs'
import { renderApiDocs } from './api-docs.mjs'
import { renderV2Entities } from './v2-entities.mjs'
import { renderRequestMap } from './v3-methods.mjs'
import { buildEntities, renderEntities } from './v3-entities.mjs'
import { renderResources, partnerLabels, publicName, checkResourcePath } from './resources.mjs'
import { callbackTypes } from './callback-types.mjs'

const check = process.argv.includes('--check')
const read = (path) => readFileSync(path, 'utf8')
const lines = (path) =>
  read(path)
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
const stringify = JSON.stringify
const x402 = JSON.parse(read('spec/x402.json'))
checkX402(x402, JSON.parse(read('tests/fixtures/x402.json')))
const fixed = readdirSync('spec')
  .filter((x) => /^B\d+\.jsonl$/.test(x))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .flatMap((x) => lines('spec/' + x))
// 平台收付通下单等操作复用已有方法与路径。按场景指定参数、响应、身份与文档。
const shared = [...lines('spec/ecommerce-payments.jsonl'), ...lines('spec/ecommerce-bills.jsonl')]
const ecommerceVariants = shared.map(
  ({ route, params, title, url, miniapp, checked, partnerTypes, result }) => {
    const base = fixed.find((op) => op.id === route)
    assert(base && /^v3\.partner\.(transactions?|combineTransactions?|bills)\./.test(route), route)
    assert.equal(Boolean(miniapp), base.path.endsWith('/jsapi'), route)
    assert.equal(Boolean(params), base.params.endsWith('PrepayParams'), route)
    // 同一 URL 的平台版挂在原资源上，操作 ID 保持稳定，供鉴权、日志和通知关联使用。
    const name = base.name.replace(
      /^partner\.(pay\.partner\.transactions|combineTransactions|bill\.\w+|profitSharing\.bills)/,
      '$&.ecommerce',
    )
    assert.notEqual(name, base.name, route)
    return {
      ...base,
      id: route.replace('partner.', 'partner.ecommerce.'),
      name,
      title,
      params: params ?? base.params,
      partnerTypes,
      result: result ?? base.result,
      url,
      miniapp,
      relatedDocs: undefined,
      checked,
      evidence: 'official',
    }
  },
)
const refundProducts = ['payScore', 'mobilePlus', 'parking']
const refundRoutes = lines('spec/traffic-refunds.jsonl')
const trafficRefunds = refundRoutes.map(
  ({ route, product, title, params, result, url, checked }) => {
    const base = fixed.find((op) => op.id === route)
    assert(base && /^v3\.(?:partner\.)?refunds\.(?:get|create)$/.test(route), route)
    assert(refundProducts.includes(product))
    return {
      ...base,
      id: route.replace('refunds.', product + '.refunds.'),
      name: base.name.replace('refunds.', 'refunds.' + product + '.'),
      title,
      url,
      checked,
      params: params ?? base.params,
      result,
      ...(base.role === 'partner' ? { partnerTypes: ['service_provider'] } : {}),
    }
  },
)
assert.equal(trafficRefunds.length, refundProducts.length * 4)
const ops = [...fixed, ...ecommerceVariants, ...trafficRefunds]
// 处置通知的写接口仍在目录中，但专页已明确下线。只记录迁移依据，不生成请求入口。
const retired = lines('spec/retired-v3.jsonl')
assert.deepEqual(retired.map((x) => x.method).sort(), ['POST', 'PUT'])
for (const row of retired) {
  const id = row.method === 'POST' ? '4012471333' : '4012471330'
  assert.equal(row.role, 'partner')
  assert.equal(row.path, '/v3/merchant-risk-manage/violation-notifications')
  assert.equal(row.url, 'https://pay.weixin.qq.com/doc/v3/partner/' + id + '.md')
  assert.equal(row.status, 400)
  assert.equal(row.code, 'INVALID_REQUEST')
  assert(
    !ops.some((op) => op.method === row.method && op.path === row.path),
    row.method + ' ' + row.path + ' 已下线',
  )
}
const callbacks = lines('spec/callback_contracts.jsonl')
const channels = lines('spec/frontend.jsonl')
const launches = lines('tests/fixtures/frontend.jsonl')
const transferLaunches = lines('spec/transfer_launches.jsonl')
const transferSamples = lines('tests/fixtures/transfer-launches.jsonl')
const contracts = lines('tests/fixtures/contracts.jsonl')
const cases = lines('tests/fixtures/routes.jsonl')
const samples = lines('tests/fixtures/callback_samples.jsonl')
const { input, output, docs } = JSON.parse(read('spec/models.json'))
function unique(values) {
  assert.equal(new Set(values).size, values.length, '契约或样例有重复键')
  return new Set(values)
}
const ids = unique(ops.map((x) => x.id))
const v2 = lines('spec/v2.jsonl')
unique(v2.map((x) => x.name))
unique(v2.map((x) => x.path))
for (const item of [...v2, ...ops, ...callbacks]) {
  const key = item.id ?? item.name ?? item.scenario
  assert.match(item.title, /^[^\r\n|[\]]+$/u, key + '.title')
  assert(item.title.trim(), key + '.title')
}
for (const op of v2) {
  assert.match(op.doc, /^(?:\d+|face)$/, op.name + '.doc')
  assert.match(op.name, /^[a-zA-Z]+(?:\.[a-zA-Z][a-zA-Z0-9]*)+$/)
  assert.match(op.path, /^\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)+$/)
  // V2 逐段保留请求地址，连字符、下划线和大小写只影响 SDK 的拼写。
  assert.equal(
    op.name.toLowerCase(),
    op.path.slice(1).replaceAll('/', '.').replace(/[-_]/g, ''),
    op.name + '.path',
  )
  assert.equal(typeof op.cert, 'boolean')
  assert(['select', 'MD5', 'HMAC-SHA256'].includes(op.algorithm))
  assert(['signed', 'optional', 'bill'].includes(op.response))
  assert(op.required.every((key) => /^[a-z][a-z0-9_]*$/.test(key)))
}
checkV2Contracts(v2, lines)
// 两个角色可共用路径。身份、模型与操作键需按角色分别核对。
unique(fixed.map((x) => x.role + ' ' + x.method + ' ' + x.path))
for (const op of fixed) checkResourcePath(op)
unique(shared.map((x) => x.route))
unique(cases.map((x) => x.id + ' ' + x.variant))
assert.deepEqual(ids, unique(contracts.map((x) => x.id)))
assert.deepEqual(ids, new Set(cases.map((x) => x.id)))
const eventKey = (x) => x.scenario + ' ' + x.event
assert.deepEqual(unique(callbacks.map(eventKey)), unique(samples.map(eventKey)))
const channelKey = (c) => c.role + ' ' + c.channel
assert.deepEqual(unique(channels.map(channelKey)), unique(launches.map(channelKey)))
for (const launch of launches) {
  assert(launch.prepay_id && Object.hasOwn(launch, 'invalid'))
  if (launch.channel === 'app') {
    assert(['ios', 'android', 'harmony'].includes(launch.platform))
    assert(launch.expected.sign && launch.expected.partnerId && launch.expected.appId)
    assert.equal(launch.expected.prepayId, launch.prepay_id)
    const ios = launch.platform === 'ios'
    assert.equal(launch.expected[ios ? 'package' : 'packageValue'], 'Sign=WXPay')
    assert(!Object.hasOwn(launch.expected, ios ? 'packageValue' : 'package'))
  } else assert(launch.expected.paySign)
}
const transferKey = (item) => item.purpose + ' ' + item.platform
const transferPlatforms = ['jsapi', 'android', 'ios', 'harmony']
const expectedLaunches = new Set(
  ['transfer', 'authorization'].flatMap((purpose) =>
    transferPlatforms.map((platform) => purpose + ' ' + platform),
  ),
)
assert.deepEqual(unique(transferLaunches.map(transferKey)), expectedLaunches)
assert.deepEqual(unique(transferSamples.map(transferKey)), expectedLaunches)
for (const { platform, package_info, expected } of transferSamples) {
  assert(package_info)
  if (platform === 'jsapi') assert.equal(expected.package, package_info)
  else {
    assert.equal(expected.businessType, 'requestMerchantTransfer')
    assert.equal(new URLSearchParams(expected.query).get('package'), package_info)
  }
}
for (const c of callbacks) {
  assert.equal(c.role === 'partner', c.scenario.startsWith('partner_'))
  const hasState = c.state !== undefined
  assert.equal(hasState, c.value !== undefined, c.scenario)
  assert.equal(
    hasState,
    c.event !== 'COMPLAINT.STATE_CHANGE' &&
      ![
        'combine',
        'partner_combine',
        'partner_invoice_title',
        'partner_invoice_issue',
        'partner_invoice_reverse',
        'partner_invoice_insert',
        'partner_invoice_discard',

        'partner_ecommerce_combine',
        'partner_ecommerce_profitsharing',
        'partner_ecommerce_withdrawal',
        'favor_use',
        'business_circle_authorization',
        'business_circle_payment',
        'business_circle_refund',
        'parking_entry',
        'partner_parking_entry',
        'partner_parking_fee',
        'partner_delivery_plan',
        'partner_product_coupon',
        'partner_brand_member',
        'partner_brand_profitsharing',
        'partner_favor_use',
        'partner_business_circle_authorization',
        'partner_business_circle_payment',
        'partner_business_circle_refund',
        'security',
        'partner_security',
        'profitsharing',
        'partner_profitsharing',
        'partner_legacy_violation',
        'partner_merchant_notify',
        'transfer',
      ].includes(c.scenario),
    c.scenario,
  )
}
for (const item of [...ops, ...callbacks, ...channels, ...transferLaunches]) {
  assert(['merchant', 'partner'].includes(item.role))
  assert(['official', 'snapshot', 'reference'].includes(item.evidence))
  // 此接口在 V2 委托代扣目录发布，实际请求使用 V3 签名和 JSON。
  const papayNotice = item.id === 'v3.papay.notify'
  if (papayNotice) {
    assert.equal(item.role, 'merchant')
    assert.equal(item.url, 'https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md')
    assert.deepEqual(item.inject, { 'body.mchid': 'mchId', 'body.appid': 'appId' })
  }
  const docURL =
    /^https:\/\/pay\.(?:wechatpay\.cn|weixin\.qq\.com)\/doc\/v3\/(merchant|partner)\/\d+(?:\.md)?$/
  for (const url of [
    item.url,
    ...[item.miniapp, item.authorized].filter(Boolean),
    ...(item.relatedDocs ?? []),
  ])
    if (!papayNotice || url !== item.url) assert.equal(docURL.exec(url)?.[1], item.role, url)
  assert.match(item.checked, /^\d{4}-\d{2}-\d{2}$/)
}
for (const contract of contracts) {
  const op = ops.find((x) => x.id === contract.id)
  assert.equal(publicName(op), contract.name, op.id + '.name')
  for (const key of ['role', 'method', 'path', 'auth', 'verify', 'status', 'retry']) {
    assert.notEqual(contract[key], undefined, key)
    assert.deepEqual(op[key], contract[key], op.id + ': ' + key)
  }
  assert.deepEqual(op.partnerTypes, contract.partnerTypes, op.id + '.partnerTypes')
  if (op.role === 'partner') assert(op.partnerTypes, op.id + ' 缺少支持商户范围')
  if (op.partnerTypes) {
    assert(
      op.role === 'partner' &&
        unique(op.partnerTypes).size > 0 &&
        op.partnerTypes.every((type) => Object.hasOwn(partnerLabels, type)),
      op.id,
    )
  }
  assert.equal(op.idempotencyKey, contract.idempotencyKey, op.id)
  if (op.idempotencyKey)
    assert(
      op.method === 'POST' &&
        op.path === '/v3/marketing/partnerships/build' &&
        input[op.params].idempotency_key === 'text',
      op.id,
    )
  assert.equal(op.upload, contract.upload, op.id + '.upload')
  if (op.upload !== undefined)
    assert(
      ['file', 'video', 'complaint', 'marketing', 'invoice', 'legacyCancellation'].includes(
        op.upload,
      ) &&
        op.method === 'POST' &&
        !op.emptyBody &&
        input[op.params]?.file === 'binary' &&
        !Object.keys(op.inject).length,
      op.id,
    )
  if (op.path === '/v3/med-ins/refunds/notify') {
    assert.equal(op.method, 'POST')
    assert.deepEqual(op.queryFields, ['mix_trade_no'])
  } else assert.equal(op.queryFields, undefined, op.id)
  assert.equal(op.selector, contract.selector, op.id + '.selector')
  if (op.selector !== undefined)
    assert(
      op.method === 'POST' && input[op.params]?.$oneOf?.includes(op.selector),
      op.id + '.selector',
    )
  assert.equal(op.emptyBody, contract.emptyBody, op.id + '.emptyBody')
  if (op.emptyBody !== undefined)
    assert(
      op.emptyBody === true &&
        ['POST', 'DELETE'].includes(op.method) &&
        !Object.keys(op.inject).length,
    )
  assert.equal(op.downloadTTL, contract.downloadTTL, op.id + '.downloadTTL')
  if (op.downloadTTL !== undefined)
    assert(
      (op.method === 'GET' ||
        (op.method === 'POST' &&
          /^v3\.transferBatches\.receipts\.apply(?:Detail)?$/.test(op.id))) &&
        output[op.result] &&
        Number.isSafeInteger(op.downloadTTL) &&
        op.downloadTTL > 0,
    )
  assert.equal(typeof op.retry, 'boolean')
  assert(!op.retry || op.method === 'GET')
  assert(input[op.params] && (op.result === 'void' || op.result === 'Buffer' || output[op.result]))
  if (op.verify === 'imageStream' || op.result === 'Buffer') {
    assert(
      op.verify === 'imageStream' &&
        op.result === 'Buffer' &&
        op.method === 'GET' &&
        op.path === '/v3/merchant-service/images/{media_id}' &&
        op.status === 200 &&
        input[op.params].media_id === 'complaintMediaId',
      op.id,
    )
  } else if (op.verify === 'favorFlow') {
    assert(
      op.result === 'FavorFlow' &&
        op.method === 'GET' &&
        op.status === 200 &&
        op.downloadTTL === 30 &&
        /^\/v3\/marketing\/favor\/stocks\/\{stock_id\}\/(use|refund)-flow$/.test(op.path),
      op.id,
    )
  } else assert.equal(op.verify, 'platformSignature', op.id)
  if (op.method === 'DELETE') {
    // 删除品牌门店必须对包含 brand_id 的请求体签名。投诉通知地址仍为无正文 DELETE。
    if (op.path === '/v3/brand/partner/store/brandstores/{store_id}') {
      assert.equal(op.emptyBody, undefined, op.id)
      assert.equal(op.role, 'partner')
    } else assert.equal(op.emptyBody, true, op.id)
  }
  assert.match(op.path, /^\/v3\/[a-zA-Z0-9_{}/-]+$/)
  if (op.path.includes('{sp_mchid}')) {
    assert.equal(op.role, 'partner')
    assert.equal(op.inject['path.sp_mchid'], 'mchId')
    assert(!Object.hasOwn(input[op.params], 'sp_mchid'))
  }
  const examples = cases.filter((x) => x.id === op.id)
  assert.deepEqual(unique(examples.map((x) => x.variant)), unique(contract.variants), op.id)
  for (const test of examples) {
    assert.deepEqual(
      test.target.split('?')[0],
      op.path.replace(/\{(\w+)\}/g, (_, k) => {
        if (op.params === 'OpeningApplicationCancelParams' && k === 'business_code')
          return encodeURIComponent(test.params.business_code ?? test.params.applyment_id)
        return encodeURIComponent(
          op.inject['path.' + k] === 'mchId' ? '1900000001' : test.params[k],
        )
      }),
    )
    if (
      op.params === 'OpeningApplicationCancelParams' ||
      op.params === 'OpeningApplicationGetParams'
    ) {
      const { business_code, applyment_id } = test.params
      assert(business_code || applyment_id, op.id)
      const expected = new URLSearchParams()
      if (applyment_id && (op.method === 'GET' || business_code))
        expected.set('applyment_id', String(applyment_id))
      if (op.method === 'GET' && business_code) expected.set('business_code', business_code)
      assert.equal(test.target.split('?')[1] ?? '', expected.toString(), op.id)
    }
    assert(test.failure.status >= 400 && test.failure.body.code && Object.hasOwn(test, 'success'))
    assert.equal(test.success === null, op.status === 204 || op.status === 202)
    assert.equal(test.body === null, op.method === 'GET' || op.emptyBody === true)
    assert.equal(Boolean(test.binary), op.verify === 'imageStream', op.id)
    if (test.binary)
      assert(
        test.success?.base64 &&
          Buffer.from(test.success.base64, 'base64').toString('base64') === test.success.base64,
        op.id,
      )
    assert.equal(Boolean(test.multipart), Boolean(op.upload), op.id)
    if (op.idempotencyKey) {
      assert(
        test.idempotencyKey &&
          test.idempotencyKey === test.params.idempotency_key &&
          !('idempotency_key' in test.body),
        op.id,
      )
    } else assert.equal(test.idempotencyKey, undefined, op.id)
    if (
      op.params === 'EcommerceSubjectListParams' ||
      (op.params === 'InvoiceInviteUrlParams' && test.params.operate_user !== undefined) ||
      (op.params.endsWith('SmartGuideListParams') && test.params.mobile !== undefined)
    ) {
      const field =
        op.params === 'EcommerceSubjectListParams'
          ? 'cert_number'
          : op.params === 'InvoiceInviteUrlParams'
            ? 'operate_user'
            : 'mobile'
      assert.equal(op.method, 'GET', op.id)
      assert.deepEqual(test.encryptedQuery, [field], op.id + '.encryptedQuery')
      assert.equal(
        new URLSearchParams(test.target.split('?')[1]).get(field),
        test.params[field],
        op.id,
      )
    } else assert.equal(test.encryptedQuery, undefined, op.id)

    if (op.partnerTypes)
      assert(op.partnerTypes.includes(test.partnerType ?? 'service_provider'), op.id)
    for (const key of op.queryFields ?? []) {
      assert(!Object.hasOwn(test.body, key), op.id)
      assert.deepEqual(
        new URLSearchParams(test.target.split('?')[1]).getAll(key),
        [test.params[key]],
        op.id,
      )
    }
    if (op.selector) assert.equal(test.body[op.selector], test.params[op.selector], op.id)
    if (op.authorized)
      assert(
        examples.some((x) => x.variant === 'authorized'),
        op.id,
      )
  }
}
const definitions = compileModels(input, output)
// 相同响应模型沿用原路由的独立字段预期。平台合单查单另有更严格的币种规则。
const resourceCases = lines('tests/fixtures/v3-resources.jsonl')
for (const [i, variant] of ecommerceVariants.entries()) {
  if (!shared[i].result && variant.result !== 'void') {
    const source = resourceCases.find((c) => c.routes?.includes(shared[i].route))
    assert(source, variant.id)
    source.routes.push(variant.id)
  }
}
checkV3Resources(ops, callbacks, definitions, resourceCases)
const models = renderModels(definitions, docs)
const requestMap = renderRequestMap(ops)
const downloads = JSON.parse(read('spec/v3-downloads.json'))
const entities = buildEntities(
  ops,
  JSON.parse(read('spec/v3-entities.json')),
  downloads,
  JSON.parse(read('tests/fixtures/v3-entities.json')),
  JSON.parse(read('tests/fixtures/v3-downloads.json')),
)
const heading = '// 根据 spec 自动生成。请运行 pnpm api:generate 更新。\n'
const files = {
  'x402.ts': `export const x402Route = ${stringify(x402)} as const`,
  'v2.ts': `export const v2Routes = ${stringify(Object.fromEntries(v2.map(({ name, ...route }) => [name, route])))} as const
  export type V2Operation = keyof typeof v2Routes`,
  'models.ts': models,
  'rules.ts': `import type {Rules} from '../core/operation.js'
 export const rules:Rules=${stringify(definitions)}`,
  'routes.ts': `import type {Operation} from '../core/operation.js'
 import type * as Types from './models.js'
 export interface RequestMap {${requestMap}}
 export const operations:readonly Operation[]=${stringify(ops)}`,
  'v2-entities.ts': renderV2Entities(v2),
  ...renderResources(ops, definitions, downloads, JSON.parse(read('spec/v3-resources.json'))),
  ...renderEntities(entities, definitions),
  'events.ts': callbackTypes(callbacks),
}
for (const dir of ['src', 'src/generated']) {
  const stat = lstatSync(dir, { throwIfNoEntry: false })
  assert(!stat || stat.isDirectory(), dir + ' 必须是目录')
}
const existing = lstatSync('src/generated', { throwIfNoEntry: false })
  ? readdirSync('src/generated')
  : []
for (const file of existing.filter((name) => name.endsWith('.ts')))
  assert(Object.hasOwn(files, file), '多余的生成文件 ' + file)
const outputs = new Map()
for (const [name, body] of Object.entries(files)) {
  outputs.set(
    'src/generated/' + name,
    await format(heading + body, {
      parser: 'typescript',
      singleQuote: true,
      semi: false,
      printWidth: 100,
    }),
  )
}
outputs.set(
  'API.md',
  renderApiDocs({
    x402,
    ops,
    entities,
    channels,
    callbacks,
    v2,
    v2Entities: JSON.parse(read('spec/v2-entities.json')),
    transferLaunches,
    retired,
  }),
)
if (check) {
  for (const [path, content] of outputs)
    assert(
      lstatSync(path, { throwIfNoEntry: false })?.isFile() && read(path) === content,
      path + ' 过期，请运行 pnpm api:generate',
    )
} else replaceOutputs(outputs)
console.log(
  entities.classes.size,
  '个 V3 业务类，',
  new Set(ops.map((op) => op.name)).size,
  '个出站方法',
)
console.log('1 条 SKILLHUB 开发者路由')
console.log(v2.length, '条 V2 路由')
console.log(
  fixed.length,
  '条路由，',
  shared.length,
  '组平台共用路径，',
  trafficRefunds.length,
  '组支付分与交通退款路径，',
  callbacks.length,
  '类通知，',
  cases.length,
  '组出站样例',
)
