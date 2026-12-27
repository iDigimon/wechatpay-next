import assert from 'node:assert/strict'
import { publicName } from './resources.mjs'
import { bindings, methodImports, renderDownloads, renderMethod } from './v3-methods.mjs'

// 仅使用名称确定产品归属，保留原始请求名和 ID 交给执行器选路。
export function buildEntities(operations, spec, downloads, expected, expectedDownloads) {
  const mapping = new Map()
  for (const [key, methods] of Object.entries(spec)) {
    assert.match(key, /^[a-z][a-z0-9-]*(?:\/[a-z][a-z0-9-]*)*\.[A-Z][a-zA-Z0-9]+API$/)
    const [product, name] = key.split('.')
    assert(Object.keys(methods).length, key)
    for (const [path, method] of Object.entries(methods)) {
      assert(!mapping.has(path), '重复的 V3 入口 ' + path)
      assert.match(method, /^[a-z][a-zA-Z0-9]*$/, path)
      assert(!['constructor', 'then', 'prototype'].includes(method), method)
      mapping.set(path, { product, name, method })
    }
  }

  const classes = new Map()
  const targets = new Map()
  const used = new Set()
  for (const op of operations) {
    const path = publicName(op)
    assert(mapping.has(path), '缺少 V3 业务入口 ' + path)
    used.add(path)
    const { product, name, method } = mapping.get(path)
    const entity = (op.role === 'partner' ? 'Partner' : '') + name
    const key = product + '.' + entity
    if (!classes.has(key)) classes.set(key, { product, entity, role: op.role, methods: new Map() })
    const group = classes.get(key)
    assert.equal(group.role, op.role, key)
    if (!group.methods.has(method)) group.methods.set(method, [])
    const routes = group.methods.get(method)
    if (routes.length) {
      assert.equal(routes[0].name, op.name, '不同操作不能共用方法 ' + key + '.' + method)
      assert.deepEqual(routes[0].partnerTypes, op.partnerTypes, op.id)
    }
    routes.push(op)
    assert(!targets.has(op.id), op.id)
    targets.set(op.id, { product, entity, method })
    assert.equal(expected[op.id], key + '.' + method, op.id)
  }
  assert.deepEqual(used, new Set(mapping.keys()), '未使用的 V3 业务入口')
  assert.deepEqual(new Set(targets.keys()), new Set(Object.keys(expected)), 'V3 实体 ID')
  const sources = new Map()
  for (const download of downloads) {
    const { role, entity, path, source } = download
    const group = classes.get(entity)
    assert(group && group.role === role && !group.download, entity)
    for (const method of ['download', 'downloadToFile'])
      assert(!group.methods.has(method), entity + '.' + method)
    group.download = download
    const key = role + '.' + path
    assert(!sources.has(key), key)
    sources.set(key, entity + '.' + source)
  }
  assert.deepEqual(Object.fromEntries(sources), expectedDownloads, 'V3 动态下载与来源')
  return { classes, targets, downloads }
}

function renderClass({ entity, role, methods, download }, definitions) {
  const owner = role === 'partner' ? 'PartnerClient' : 'Client'
  const keys = [...methods.keys()]
  const body = []
  for (const [method, routes] of methods) body.push(...renderMethod(method, routes, definitions))
  if (download) {
    keys.push('download')
    if (download.source !== 'invoice') keys.push('downloadToFile')
    body.push(renderDownloads(download))
  }
  return `/** 绑定已有的${role === 'partner' ? '合作伙伴' : '普通商户'}客户端，复用其身份、传输和授权。 */
  export class ${entity}{
    readonly #executor: ClientPort
    constructor(client: ${owner}){
      this.#executor=bindClient(client,'${role}')
      ${bindings(keys)}
    }
    ${body.join('\n')}
  }`
}

export function renderEntities({ classes }, definitions) {
  const files = {}
  for (const [product, group] of Map.groupBy(classes.values(), (item) => item.product)) {
    const name = 'v3-api-' + product.replaceAll('/', '-') + '.ts'
    assert(!Object.hasOwn(files, name), 'V3 产品路径冲突 ' + product)
    const body = group.map((item) => renderClass(item, definitions)).join('\n')
    const types = new Set(
      group.map((item) => (item.role === 'partner' ? 'type PartnerClient' : 'type Client')),
    )
    // 封装库只导入当前产品并导出实例方法时，声明也应能引用公开的入参和返回类型。
    const models = new Set(Array.from(body.matchAll(/\bTypes\.(\w+)/g), ([, model]) => model))
    const options = [
      'RequestOptions',
      'BillDownloadOptions',
      'InvoiceDownloadParams',
      'InvoiceDownloadOptions',
    ].filter((type) => body.includes(type))
    files[name] = `${methodImports(body)}
      import {bindClient,type ClientPort, ${[...types].join(',')}} from '../v3/client.js'
      export { APIPromise } from '../core/api-promise.js'
      export type {${[...models].join(',')}} from './models.js'
      export type {${options.join(',')}}
      ${body}`
  }
  return files
}
