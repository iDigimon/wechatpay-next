import assert from 'node:assert/strict'
import { methodImports, renderMethod, renderDownloads, bindings } from './v3-methods.mjs'
export { partnerLabels } from './v3-methods.mjs'

export const publicName = (operation) => operation.name.replace(/^partner\./, '')

export const isOrderQuery = (name) =>
  /^(?:pay\.(?:partner\.)?transactions|combineTransactions)(?:\.ecommerce)?$/.test(name)

// 路径参数由 params 提供。标明单号类型的片段用于选路，不拆成多个重载入口。
const selectors = new Set([
  'id',
  'out-trade-no',
  'mix-trade-no',
  'out-refund-no',
  'out-bill-no',
  'transfer-bill-no',
  'out-authorization-no',
  'batch-id',
  'out-batch-no',
  'detail-id',
  'out-detail-no',
  'applyment-id',
  'business-code',
  'sub-mchid',
  'out-request-no',
  'withdraw-id',
  'out-apply-no',
])

export function checkResourcePath(op) {
  const segments = op.path.slice('/v3/'.length).split('/')
  const path = segments
    .filter((part, i) => {
      if (!part || part.startsWith('{')) return false
      if (part === 'merchant' && segments[i + 1] === '{merchant_code}') return false
      if (!selectors.has(part.replaceAll('_', '-'))) return true
      return !segments[i + 1]?.startsWith('{') && !op.selector
    })
    .map((s) => s.replace(/[-_]/g, ''))
    .join('.')
  const name = publicName(op)
  assert.match(name, /^[a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)*$/, op.id)
  // 同一路径的增删改查等操作增加方法名。显式动作路径直接保留末段。
  const actions = {
    GET: ['get', 'list', 'download'],
    POST: ['create', 'update', 'apply', 'send', 'set'],
    PUT: ['update'],
    PATCH: ['update'],
    DELETE: ['delete'],
  }
  assert(
    name.toLowerCase() === path ||
      actions[op.method].some((action) => name.toLowerCase() === path + '.' + action),
    op.id + ' 的调用名与路径不一致：' + name + ' / ' + path,
  )
}

function resourceTrees(operations) {
  const node = () => ({ children: new Map(), routes: [] })
  const trees = { merchant: node(), partner: node() }
  for (const operation of operations) {
    assert.equal(
      operation.name.startsWith('partner.'),
      operation.role === 'partner',
      operation.name,
    )
    let branch = trees[operation.role]
    for (const segment of publicName(operation).split('.')) {
      if (!branch.children.has(segment)) branch.children.set(segment, node())
      branch = branch.children.get(segment)
    }
    branch.routes.push(operation)
  }
  return trees
}

// 旧客户端和业务类使用相同的会话，不在兼容层重新构造执行器。
function renderClient(tree, role, comments) {
  const merchant = role === 'merchant'
  const owner = merchant ? 'Client' : 'PartnerClient'
  const resources = merchant ? 'Resources' : 'PartnerResources'
  const name = merchant ? 'MerchantResourcesClient' : 'PartnerResourcesClient'
  assert.deepEqual(new Set(tree.children.keys()), new Set(Object.keys(comments)), role)
  const getters = Array.from(tree.children.keys(), (key) => {
    const doc = comments[key]
    assert(typeof doc === 'string' && doc.length && !doc.includes('*/'), key)
    return `/** ${doc} */
     get ${key}(){ return this.#resources.${key} }`
  })
  return `export abstract class ${name} extends ${owner} {
   readonly #resources = new ${resources}(bindClient(this,'${role}'))
   ${getters.join('\n')}
 }`
}

export function renderResources(operations, definitions, downloads, comments) {
  const trees = resourceTrees(operations)
  const api = []
  const types = []
  for (const download of downloads) {
    let node = trees[download.role]
    for (const part of download.path.split('.')) {
      node = node.children.get(part)
      assert(node, download.path)
    }
    assert(
      node.children.size &&
        !node.download &&
        !node.children.has('download') &&
        !node.children.has('downloadToFile'),
      download.path,
    )
    node.download = download
  }
  function renderClass(tree, name) {
    const keys = []
    const body = []
    function method(key, routes) {
      keys.push(key)
      body.push(...renderMethod(key, routes, definitions))
    }
    if (tree.routes.length) method('invoke', tree.routes)
    for (const [key, value] of tree.children) {
      if (!value.children.size) {
        method(key, value.routes)
      } else {
        const child = name.replace(/Resources$/, '') + key[0].toUpperCase() + key.slice(1)
        renderClass(value, child)
        types.push(child + 'Resource')
        if (value.routes.length) {
          // 资源本身可调用时保留全部重载，并只附加契约声明的子路径。
          const keys = [...value.children.keys()]
          api.push(
            `export type ${child}Resource = ${child}['invoke'] & Pick<${child}, ${keys.map((k) => JSON.stringify(k)).join('|')}>`,
          )
          body.push(`#${key}?: ${child}Resource
            /** ${value.routes.map((route) => route.title).join('或')}。 */
            get ${key}(): ${child}Resource {
              if (this.#${key}) return this.#${key}
              const resource = new ${child}(this.#executor)
              return this.#${key} = Object.assign(resource.invoke, {${keys.map((k) => k + ':resource.' + k).join(',')}})
            }`)
          continue
        }
        body.push(`#${key}?: ${child}
   get ${key}(): ${child}Resource {return this.#${key}??=new ${child}(this.#executor)}`)
        // 具名接口继承私有成员的类型身份及全部重载，不导出运行时构造函数。
        api.push(`export interface ${child}Resource extends ${child} {}`)
      }
    }
    if (tree.download) {
      keys.push('download')
      if (tree.download.source !== 'invoice') keys.push('downloadToFile')
      body.push(renderDownloads(tree.download))
    }
    api.push(`export class ${name}{
      readonly #executor:ClientPort
      constructor(executor:ClientPort){this.#executor=executor
        ${bindings(keys)}
      }
      ${body.join('\n')}
    }`)
  }
  renderClass(trees.merchant, 'Resources')
  renderClass(trees.partner, 'PartnerResources')
  const code = api.join('\n')
  return {
    'api.ts': `${methodImports(code)}
      import type { ClientPort } from '../v3/client.js'
      ${code}`,
    'resource-types.ts': `export type {${types.join(',')}} from './api.js'`,
    'clients.ts': `import { Client, PartnerClient, bindClient } from '../v3/client.js'
      import { Resources,PartnerResources } from './api.js'
      ${renderClient(trees.merchant, 'merchant', comments.merchant)}
      ${renderClient(trees.partner, 'partner', comments.partner)}`,
  }
}
