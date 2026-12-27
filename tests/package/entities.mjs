import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// 从独立测试契约构造安装包的预期接口，不读取生成的源码或声明。
const fixture = (name) =>
  JSON.parse(readFileSync(new URL('../fixtures/' + name + '.json', import.meta.url), 'utf8'))
export const entities = { x402: { OrderAPI: ['preorder', 'paymentRequired'] }, v2: {} }
function add(path, name, method) {
  const classes = (entities[path] ??= {})
  const methods = (classes[name] ??= [])
  if (!methods.includes(method)) methods.push(method)
}
for (const [name, method, partner] of Object.values(fixture('v2-entities'))) {
  add('v2', name, method)
  if (partner) add('v2', 'Partner' + name, method)
}
for (const path of Object.values(fixture('v3-entities'))) {
  const [product, name, method] = path.split('.')
  add('v3/api/' + product, name, method)
}
// 凭已验签结果下载文件，不对应新的操作 ID。
for (const path of Object.values(fixture('v3-downloads'))) {
  const [product, name, kind] = path.split('.')
  add('v3/api/' + product, name, 'download')
  if (kind !== 'invoice') add('v3/api/' + product, name, 'downloadToFile')
}

export const products = Object.keys(entities).filter((key) => key.startsWith('v3/api/'))
assert.equal(products.length, 23)
assert.equal(products.flatMap((path) => Object.keys(entities[path])).length, 116)

// 用不同的本地别名检查同名业务类，覆盖所有实例及其解构方法的类型。
export const entityMembers = new Map()
const types = []
for (const [path, classes] of Object.entries(entities)) {
  for (const [name, methods] of Object.entries(classes)) {
    const local = path.replace(/[-/]/g, '_') + '_' + name
    entityMembers.set(local, methods)
    types.push(`declare const ${local}: import('wechatpay-next/${path}').${name}`)
  }
}

export const editorEntities = [
  ...types,
  ...Array.from(entityMembers, ([name, [first]]) => 'void ' + name + '.' + first),
].join('\n')
