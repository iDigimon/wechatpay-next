import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { format } from 'prettier'
import { callbackTypes } from './callback-types.mjs'

const check = process.argv.includes('--check')
const read = (path) => readFileSync(path, 'utf8')
const lines = (path) =>
  read(path)
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
const stringify = JSON.stringify
const ops = readdirSync('spec')
  .filter((x) => /^B\d+\.jsonl$/.test(x))
  .sort()
  .flatMap((x) => lines('spec/' + x))
const callbacks = lines('spec/callback_contracts.jsonl')
const channels = lines('spec/frontend.jsonl')
const launches = lines('tests/fixtures/frontend.jsonl')
const contracts = lines('tests/fixtures/contracts.jsonl')
const cases = lines('tests/fixtures/routes.jsonl')
const samples = lines('tests/fixtures/callback_samples.jsonl')
const { input, output, docs } = JSON.parse(read('spec/models.json'))
function unique(values) {
  assert.equal(new Set(values).size, values.length, '契约或样例有重复键')
  return new Set(values)
}
const ids = unique(ops.map((x) => x.id))
unique(ops.map((x) => x.method + ' ' + x.path))
unique(cases.map((x) => x.id + ' ' + x.variant))
assert.deepEqual(ids, unique(contracts.map((x) => x.id)))
assert.deepEqual(ids, new Set(cases.map((x) => x.id)))
const eventKey = (x) => x.scenario + ' ' + x.event
assert.deepEqual(unique(callbacks.map(eventKey)), unique(samples.map(eventKey)))
assert.deepEqual(unique(channels.map((c) => c.channel)), unique(launches.map((l) => l.channel)))
for (const launch of launches)
  assert(launch.prepay_id && launch.expected.paySign && Object.hasOwn(launch, 'invalid'))
for (const item of [...ops, ...callbacks, ...channels]) {
  assert(['official', 'snapshot', 'reference'].includes(item.evidence))
  assert.match(item.url, /^https:\/\/pay\.wechatpay\.cn\/doc\//)
  assert.match(item.checked, /^\d{4}-\d{2}-\d{2}$/)
}
for (const contract of contracts) {
  const op = ops.find((x) => x.id === contract.id)
  for (const key of ['role', 'method', 'path', 'auth', 'verify', 'status', 'retry']) {
    assert.notEqual(contract[key], undefined, key)
    assert.deepEqual(op[key], contract[key], op.id + ': ' + key)
  }
  assert.equal(typeof op.retry, 'boolean')
  assert(!op.retry || op.method === 'GET')
  assert(input[op.params] && (op.result === 'void' || output[op.result]))
  assert.match(op.path, /^\/v3\/[a-zA-Z0-9_{}/-]+$/)
  const examples = cases.filter((x) => x.id === op.id)
  assert.deepEqual(unique(examples.map((x) => x.variant)), unique(contract.variants), op.id)
  for (const test of examples) {
    assert.deepEqual(
      test.target.split('?')[0],
      op.path.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(test.params[k])),
    )
    assert(test.failure.status >= 400 && test.failure.body.code && Object.hasOwn(test, 'success'))
    assert.equal(test.success === null, op.status === 204)
    assert.equal(test.body === null, op.method === 'GET')
  }
}
for (const c of callbacks) assert(output[c.model])
const definitions = {}
function typeOf(field) {
  if (Array.isArray(field)) return field.map((x) => stringify(x)).join(' | ')
  if (field.endsWith('[]')) return typeOf(field.slice(0, -2)) + '[]'
  if (input[field] || output[field]) return field
  const kind = field.split(':')[0]
  if (['uint', 'positive'].includes(kind)) return 'number'
  if (kind === 'boolean') return kind
  assert(
    [
      'string',
      'text',
      'orderNo',
      'tradeNo',
      'refundNo',
      'url',
      'ip',
      'goodsId',
      'dateTime',
      'bytes',
    ].includes(kind),
    field,
  )
  return 'string'
}
function model(name, shape, open) {
  const { $base, $oneOf, ...own } = shape
  if ($base) assert(definitions[$base], '父模型必须在前')
  const base = definitions[$base]
  const fields = { ...base?.fields }
  for (const [k, rule] of Object.entries(own)) {
    const key = k.replace(/\?$/, '')
    delete fields[key]
    delete fields[key + '?']
    fields[k] = rule
  }
  const oneOf = $oneOf ?? base?.oneOf
  definitions[name] = { fields, oneOf, open }
  const members = []
  for (const [key, rule] of Object.entries(fields)) {
    const clean = key.replace(/\?$/, '')
    if (oneOf?.includes(clean)) continue
    if (docs[clean]) members.push('/** ' + docs[clean] + ' */')
    members.push(key + ': ' + typeOf(rule))
  }
  if (open) members.push('[key:string]:unknown')
  let result = '{\n' + members.join('\n') + '\n}'
  if (oneOf) {
    const union = oneOf
      .map(
        (selected) =>
          '{' +
          oneOf
            .map((key) => key + (key === selected ? ':' + typeOf(fields[key + '?']) : '?:never'))
            .join(';') +
          '}',
      )
      .join(' | ')
    result = (members.length ? result + ' & ' : '') + '(' + union + ')'
  }
  return 'export type ' + name + ' = ' + result
}
const models = [
  ...Object.entries(input).map(([n, s]) => model(n, s, false)),
  ...Object.entries(output).map(([n, s]) => model(n, s, true)),
]
const tree = {}
for (const op of ops) {
  const keys = op.name.split('.')
  const method = keys.pop()
  let branch = tree
  for (const k of keys) branch = branch[k] ??= {}
  ;(branch[method] ??= []).push(op)
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const api = [
  `import type * as Types from './models.js'
import type {APIPromise} from '../core/api-promise.js'
import type {Executor} from '../core/execute.js'
import type {RequestOptions} from '../core/operation.js'`,
]
function resource(obj, name) {
  const body = [
    'readonly #executor:Executor',
    'constructor(executor:Executor){this.#executor=executor}',
  ]
  for (const [key, value] of Object.entries(obj)) {
    if (!Array.isArray(value)) {
      const sub = (name === 'Resources' ? '' : name) + cap(key)
      resource(value, sub)
      body.push(`#${key}?: ${sub}
   get ${key}(){return this.#${key}??=new ${sub}(this.#executor)}`)
      continue
    }
    const first = value[0]
    assert(value.every((x) => x.params === first.params))
    const response = value
      .map((x) => (x.result === 'void' ? 'void' : 'Types.' + x.result))
      .join('|')
    if (value.length > 1) {
      for (const route of value) {
        const selector = route.path.match(/\{(\w+)\}/)?.[1]
        assert(definitions[first.params].oneOf.includes(selector))
        body.push(`/** ${route.title}。可显式开启瞬时故障重试。
         * @see ${route.url}
         */
        ${key}(params: Extract<Types.${first.params}, {${selector}:string}>, options?:RequestOptions): APIPromise<Types.${route.result}>`)
      }
    }
    const signature = `${key}(params: Types.${first.params}, options?:RequestOptions)`
    body.push(`/** ${value.map((x) => x.title).join('或')}。普通商户，${first.retry ? '可显式开启瞬时故障重试' : '不自动重试'}。
   * @throws 请求校验失败、验签失败或平台拒绝时抛出 WeChatPayError 的子类。
   ${value.map((x) => '* @see ' + x.url).join('\n')}
   */
   ${value.length > 1 ? signature + ': APIPromise<' + response + '>\n' : ''}${signature}{
   return this.#executor.request<${response}>('${first.name}',params,options)
   }`)
  }
  api.push(`export class ${name}{\n${body.join('\n')}\n}`)
}
resource(tree, 'Resources')
const heading = '// 根据 spec 自动生成。请运行 pnpm api:generate 更新。\n'
const files = {
  'models.ts': models.join('\n'),
  'rules.ts': `import type {Rules} from '../core/operation.js'
 export const rules:Rules=${stringify(definitions)}`,
  'routes.ts': `import type {Operation} from '../core/operation.js'
 export const operations:readonly Operation[]=${stringify(ops)}`,
  'api.ts': api.join('\n'),
  'events.ts': callbackTypes(callbacks),
}
if (!check) mkdirSync('src/generated', { recursive: true })
function save(file, content) {
  if (check) assert.equal(read(file) === content, true, file + ' 过期，请运行 pnpm api:generate')
  else writeFileSync(file, content)
}
for (const [name, body] of Object.entries(files)) {
  save(
    'src/generated/' + name,
    await format(heading + body, {
      parser: 'typescript',
      singleQuote: true,
      semi: false,
      printWidth: 100,
    }),
  )
}
assert.deepEqual(
  readdirSync('src/generated')
    .filter((f) => f.endsWith('.ts'))
    .sort(),
  Object.keys(files).sort(),
)
const tick = (s) => '`' + s + '`'
const doc = [
  '# 微信支付 API v3 索引',
  '',
  '由 spec 生成。适用普通商户，全部出站请求使用商户签名，成功响应需平台验签。默认不重试。仅标明允许的 GET 可显式开启重试。时间为协议核对日期，离线覆盖不代表实际商户授权。',
  '',
  '## 出站请求',
  '',
  '| 调用与参数 | 路由 | 成功 | 允许重试 | 依据 |',
  '| --- | --- | --- | --- | --- |',
  ...ops.map(
    (x) =>
      `| ${tick(x.name)} · ${tick(x.params)} | ${tick(x.method + ' ' + x.path)} | ${x.status} ${tick(x.result)} | ${x.retry ? '是' : '否'} | [${x.title}](${x.url})${x.miniapp ? ' / [小程序](' + x.miniapp + ')' : ''} · ${x.evidence} ${x.checked} |`,
  ),
  '',
  '## 本地调起签名',
  '',
  '调用 `frontend.payment({ channel, prepay_id })`。调起后使用查单或通知确认结果。',
  '',
  ...channels.map((c) => `- [${c.channel}](${c.url}) · ${c.evidence} ${c.checked}`),
  '',
  '## 通知',
  '',
  '在 `wechatpay-next/callbacks` 使用 `Notifications.parse`。可信路由选择场景，应用完成持久化后再应答。',
  '',
  '| 场景 | 事件 | 明文类型 | 依据 |',
  '| --- | --- | --- | --- |',
  ...callbacks.map(
    (c) =>
      `| ${tick(c.scenario)} | ${tick(c.event)} | ${tick(c.model)} | [${c.title}](${c.url}) · ${c.evidence} ${c.checked} |`,
  ),
  '',
]
save('API.md', doc.join('\n'))
console.log(ops.length, '条路由，', callbacks.length, '类通知，', cases.length, '组出站样例')
