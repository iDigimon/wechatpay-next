import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const json = (path) => JSON.parse(readFileSync(path, 'utf8'))

// 普通操作与代扣共用 URL 和底层编解码，仍以业务名确定模型和签名策略。
const variants = {
  'papay.orderQuery': 'pay.orderQuery',
  'papay.refund': 'secapi.pay.refund',
  'papay.refundQuery': 'pay.refundQuery',
}

export function renderV2Entities(v2) {
  const entities = json('spec/v2-entities.json')
  const expected = json('tests/fixtures/v2-entities.json')
  const sandbox = json('spec/v2-sandbox.json').routes
  const cases = readFileSync('tests/fixtures/v2-entity-cases.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
  const routes = new Map(v2.map((v) => [v.name, v]))
  const keys = [...routes.keys(), ...Object.keys(variants), ...Object.keys(sandbox)].sort()
  assert.deepEqual(Object.keys(entities).sort(), keys, 'V2 业务入口')
  assert.deepEqual(Object.keys(expected).sort(), keys, 'V2 入口样例')
  const classes = new Map()
  const policies = {}
  for (const [name, entry] of Object.entries(entities)) {
    const { api, partner } = entry
    const [type, method] = api.split('.')
    assert.match(api, /^[A-Z][a-zA-Z0-9]+API\.[a-z][a-zA-Z0-9]+$/, name)
    assert.deepEqual([type, method, !!partner], expected[name], name)
    if (Object.hasOwn(sandbox, name)) continue
    assert.equal(entry.route, variants[name], name)
    const route = routes.get(entry.route ?? name)
    if (partner) {
      assert(['required', 'choice', 'optional', 'none'].includes(partner.subMerchant), name)
      assert.equal(typeof partner.subApp, 'boolean', name)
      if (partner.path) assert.match(partner.path, /^\/(papay|pay)\/partner\/[a-z0-9]+$/, name)
      if (partner.algorithm) assert.equal(partner.algorithm, 'MD5', name)
      policies[name] = {
        subMerchant: partner.subMerchant,
        subApp: partner.subApp,
        ...(partner.brand && { brand: true }),
        ...(partner.algorithm && { algorithm: partner.algorithm }),
        ...(partner.path && { path: partner.path }),
      }
    }
    for (const role of partner ? ['merchant', 'partner'] : ['merchant']) {
      const override = role === 'partner' ? partner : undefined
      if (override || entry.route) {
        const rows = cases.filter((row) => row.name === name && row.role === role)
        assert.equal(rows.length, 1, name)
        const [row] = rows
        for (const key of ['path', 'method', 'cert', 'profile', 'algorithm', 'response'])
          assert.equal(override?.[key] ?? route[key], row[key], name + '.' + key)
        if (override) assert.equal(override.doc, row.doc, name)
      }
      const className = (override ? 'Partner' : '') + type
      if (!classes.has(className)) classes.set(className, { role, methods: new Map() })
      const group = classes.get(className)
      assert(group.role === role && !group.methods.has(method), api)
      const selector = "'" + name + "'"
      const params = (override ? 'PartnerParams' : 'MerchantParams') + '<' + selector + '>'
      const result = (override ? 'PartnerResult' : 'MerchantResult') + '<' + selector + '>'
      const signature =
        name === 'pay.unifiedOrder'
          ? `UnifiedOrderMethod<'${role}'>`
          : name === 'pay.contractOrder'
            ? 'ContractOrderMethod'
            : undefined
      const input = params + (name === 'risk.getPublicKey' ? ' = {}' : '')
      const doc = override?.doc ?? entry.doc ?? route.doc
      const reference =
        doc === 'face'
          ? ''
          : '\n * @see https://pay.weixin.qq.com/doc/v2/' + role + '/' + doc + '.md'
      group.methods.set(
        method,
        `/** ${entry.title ?? route.title}。${route.cert ? '需双向 TLS。' : ''}只发送一次。${reference}
        */
        readonly ${method} = ${signature ? '(' : ''}(params:${input},options?:V2RequestOptions):APIPromise<${result}> =>
          this.#request<${selector}>(${selector},params,options)${signature ? ') as ' + signature : ''}`,
      )
    }
  }
  assert.equal(Object.keys(policies).length, 32)
  assert.equal(cases.length, 35)
  const source = [
    `import type { APIPromise } from '../core/api-promise.js'
     import type { V2RequestOptions } from '../v2/client.js'
     import type { Client, PartnerClient } from '../v2/session.js'
     import { bindV2, type V2Request } from '../v2/binding.js'
     import type { MerchantParams,PartnerParams,MerchantResult,PartnerResult,ContractOrderMethod,UnifiedOrderMethod } from '../v2/operations.js'
     export const papayRoutes = ${JSON.stringify(variants)} as const
     export const partnerPolicies = ${JSON.stringify(policies)} as const`,
  ]
  for (const [name, { role, methods }] of classes) {
    source.push(`/** 微信支付 V2 ${role === 'partner' ? '服务商' : '普通商户'}。 */
      export class ${name} {
        readonly #request: V2Request<'${role}'>
        constructor(client: ${role === 'partner' ? 'PartnerClient' : 'Client'}) {
          this.#request = bindV2(client, '${role}')
        }
        ${[...methods.values()].join('\n')}
      }`)
  }
  return source.join('\n')
}
