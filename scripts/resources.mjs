import assert from 'node:assert/strict'

export const publicName = (operation) => operation.name.replace(/^partner\./, '')

function resourceTrees(operations) {
  const trees = { merchant: {}, partner: {} }
  for (const operation of operations) {
    assert.equal(
      operation.name.startsWith('partner.'),
      operation.role === 'partner',
      operation.name,
    )
    const segments = publicName(operation).split('.')
    const method = segments.pop()
    let branch = trees[operation.role]
    for (const segment of segments) branch = branch[segment] ??= {}
    const overloads = (branch[method] ??= [])
    overloads.push(operation)
  }
  return trees
}

const retryPolicy = (route) => (route.retry ? '可显式开启瞬时故障重试' : '不自动重试')

function renderMethod(method, routes, definitions) {
  const first = routes[0]
  assert(routes.every((route) => route.params === first.params))
  const response = routes
    .map((route) => (route.result === 'void' ? 'void' : 'Types.' + route.result))
    .join('|')
  const requestType = `${JSON.stringify(first.name)}: {params:Types.${first.params}, result:${response}}`
  const members = []
  if (routes.length > 1) {
    for (const route of routes) {
      const selector = route.path.match(/\{(\w+)\}/)?.[1]
      assert(definitions[first.params].oneOf?.includes(selector), route.id)
      members.push(`/** ${route.title}。${retryPolicy(route)}。
         * @see ${route.url}
         */
        ${method}(params: Extract<Types.${first.params}, {${selector}:string}>, options?:RequestOptions): APIPromise<Types.${route.result}>`)
    }
  }
  const signature = `${method}(params: Types.${first.params}, options?:RequestOptions)`
  const title = routes.map((route) => route.title).join('或')
  const role = first.role === 'merchant' ? '普通商户' : '服务商'
  members.push(`/** ${title}。${role}，${retryPolicy(first)}。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   ${routes.map((route) => '* @see ' + route.url).join('\n')}
   */`)
  if (routes.length > 1) members.push(`${signature}: APIPromise<${response}>`)
  members.push(`${signature}{
   return this.#executor.request('${first.name}',params,options)
   }`)
  return { requestType, members }
}

export function renderResources(operations, definitions) {
  const trees = resourceTrees(operations)
  const requestMap = []
  const api = [
    `import type * as Types from './models.js'
import type {APIPromise} from '../core/api-promise.js'
import type {Executor} from '../core/execute.js'
import type {RequestOptions} from '../core/operation.js'`,
  ]
  function renderClass(tree, name) {
    const bindings = []
    const body = []
    for (const [key, value] of Object.entries(tree)) {
      if (Array.isArray(value)) {
        const { requestType, members } = renderMethod(key, value, definitions)
        requestMap.push(requestType)
        // 在构造时绑定方法，解构调用仍保留原始重载及客户端身份。
        bindings.push(`this.${key}=this.${key}.bind(this)`)
        body.push(...members)
      } else {
        const child = name.replace(/Resources$/, '') + key[0].toUpperCase() + key.slice(1)
        renderClass(value, child)
        body.push(`#${key}?: ${child}
   get ${key}(): ${child}Resource {return this.#${key}??=new ${child}(this.#executor)}`)
        // 具名接口继承私有成员的类型身份及全部重载，不导出运行时构造函数。
        api.push(`export interface ${child}Resource extends ${child} {}`)
      }
    }
    api.push(`export class ${name}{
      readonly #executor:Executor
      constructor(executor:Executor){this.#executor=executor
        ${bindings.join('\n')}
      }
      ${body.join('\n')}
    }`)
  }
  renderClass(trees.merchant, 'Resources')
  renderClass(trees.partner, 'PartnerResources')
  return { requestMap: requestMap.join('\n'), api: api.join('\n') }
}
