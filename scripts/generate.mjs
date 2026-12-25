import assert from 'node:assert/strict'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { replaceOutputs } from './generated-files.mjs'
import { format } from 'prettier'
import { compileModels, renderModels } from './models.mjs'
import { checkV2Contracts } from './v2-contracts.mjs'
import { checkV3Resources } from './v3-contracts.mjs'
import { renderApiDocs } from './api-docs.mjs'
import { renderResources } from './resources.mjs'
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
  assert.match(op.name, /^[a-zA-Z]+(?:\.[a-zA-Z]+)+$/)
  assert.match(op.path, /^\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)+$/)
  assert.equal(typeof op.cert, 'boolean')
  assert(['select', 'MD5', 'HMAC-SHA256'].includes(op.algorithm))
  assert(['signed', 'optional', 'bill'].includes(op.response))
  assert(op.required.every((key) => /^[a-z_]+$/.test(key)))
}
checkV2Contracts(v2, lines)
// 普通商户和服务商的境内退款共用 HTTP 路径，使用独立的请求模型。
unique(ops.map((x) => x.role + ' ' + x.method + ' ' + x.path))
unique(cases.map((x) => x.id + ' ' + x.variant))
assert.deepEqual(ids, unique(contracts.map((x) => x.id)))
assert.deepEqual(ids, new Set(cases.map((x) => x.id)))
const eventKey = (x) => x.scenario + ' ' + x.event
assert.deepEqual(unique(callbacks.map(eventKey)), unique(samples.map(eventKey)))
const channelKey = (c) => c.role + ' ' + c.channel
assert.deepEqual(unique(channels.map(channelKey)), unique(launches.map(channelKey)))
for (const launch of launches)
  assert(launch.prepay_id && launch.expected.paySign && Object.hasOwn(launch, 'invalid'))
for (const item of [...ops, ...callbacks, ...channels]) {
  assert(['merchant', 'partner'].includes(item.role))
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
const definitions = compileModels(input, output)
checkV3Resources(ops, callbacks, definitions, lines('tests/fixtures/v3-resources.jsonl'))
const models = renderModels(definitions, docs)
const { requestMap, api } = renderResources(ops, definitions)
const heading = '// 根据 spec 自动生成。请运行 pnpm api:generate 更新。\n'
const files = {
  'v2.ts': `export const v2Routes = ${stringify(Object.fromEntries(v2.map(({ name, ...route }) => [name, route])))} as const
  export type V2Operation = keyof typeof v2Routes`,
  'models.ts': models,
  'rules.ts': `import type {Rules} from '../core/operation.js'
 export const rules:Rules=${stringify(definitions)}`,
  'routes.ts': `import type {Operation} from '../core/operation.js'
 import type * as Types from './models.js'
 export interface RequestMap {${requestMap}}
 export const operations:readonly Operation[]=${stringify(ops)}`,
  'api.ts': api,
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
outputs.set('API.md', renderApiDocs({ ops, channels, callbacks, v2 }))
if (check) {
  for (const [path, content] of outputs)
    assert(
      lstatSync(path, { throwIfNoEntry: false })?.isFile() && read(path) === content,
      path + ' 过期，请运行 pnpm api:generate',
    )
} else replaceOutputs(outputs)
console.log(v2.length, '条 V2 路由')
console.log(ops.length, '条路由，', callbacks.length, '类通知，', cases.length, '组出站样例')
