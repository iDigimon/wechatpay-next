import assert from 'node:assert/strict'

const scalarTypes = {
  positive: 'number',
  uint: 'number',
  boolean: 'boolean',
  mchId: 'string',
  appId: 'string',
  orderNo: 'string',
  tradeNo: 'string',
  refundNo: 'string',
  goodsId: 'string',
  ip: 'string',
  dateTime: 'string',
  prepayId: 'string',
}

function parseField(raw, models, path) {
  if (Array.isArray(raw)) {
    assert(
      raw.length &&
        raw.every((s) => typeof s === 'string' && s.trim()) &&
        new Set(raw).size === raw.length,
      path + ' 枚举需要互不重复的非空字符串',
    )
    return { kind: 'enum', values: raw }
  }
  assert(typeof raw === 'string', path + ' 字段规则应为字符串或枚举')
  if (raw.endsWith('[]')) return { kind: 'array', item: parseField(raw.slice(0, -2), models, path) }
  if (Object.hasOwn(models, raw)) return { kind: 'model', name: raw }
  if (Object.hasOwn(scalarTypes, raw)) return { kind: raw }
  if (raw === 'string' || raw === 'text') return { kind: raw }
  const match = /^(string|text|url|bytes):([1-9]\d*)$/.exec(raw)
  assert(match && Number.isSafeInteger(Number(match[2])), path + ' 不支持的字段规则或长度 ' + raw)
  return { kind: match[1], limit: Number(match[2]) }
}

function checkReferences(definitions) {
  const visiting = new Set()
  const done = new Set()
  function visit(name) {
    if (done.has(name)) return
    visiting.add(name)
    for (const [key, field] of Object.entries(definitions[name].fields)) {
      let item = field
      while (item.kind === 'array') item = item.item
      if (item.kind !== 'model') continue
      assert(!visiting.has(item.name), name + '.' + key + ' 模型引用形成循环')
      visit(item.name)
    }
    visiting.delete(name)
    done.add(name)
  }
  for (const name of Object.keys(definitions)) visit(name)
}

export function compileModels(input, output) {
  const definitions = Object.create(null)
  for (const models of [input, output]) {
    for (const [name, shape] of Object.entries(models)) {
      assert(/^[A-Z]\w*$/.test(name) && !definitions[name], name + ' 模型名无效或重复')
      const { $base, $oneOf, $requires, $resource, ...own } = shape
      if ($base !== undefined)
        assert(
          typeof $base === 'string' && Object.hasOwn(models, $base) && definitions[$base],
          name + '.$base 应指向已定义的同类模型',
        )
      const base = definitions[$base]
      const resource = $resource === undefined ? base?.resource : $resource
      if (resource !== undefined)
        assert(
          models === output && typeof resource === 'string' && resource.length,
          name + '.$resource 只能为响应模型指定类别',
        )
      const fields = { ...base?.fields }
      for (const [key, raw] of Object.entries(own)) {
        const clean = key.replace(/\?$/, '')
        const path = name + '.' + clean
        assert(/^[a-z]\w*\??$/.test(key), path + ' 字段名无效')
        assert(
          !(Object.hasOwn(own, clean) && Object.hasOwn(own, clean + '?')),
          path + ' 必填与选填重复',
        )
        delete fields[clean]
        delete fields[clean + '?']
        fields[key] = parseField(raw, models, path)
      }
      const oneOf = $oneOf === undefined ? base?.oneOf : $oneOf
      if (oneOf !== undefined)
        assert(
          models === input &&
            Array.isArray(oneOf) &&
            oneOf.length > 1 &&
            new Set(oneOf).size === oneOf.length &&
            oneOf.every((k) => typeof k === 'string' && Object.hasOwn(fields, k + '?')),
          name + '.$oneOf 必须引用不同的选填字段',
        )
      const requires = $requires ?? base?.requires
      if (requires !== undefined) {
        const { parent, key, required } = requires
        const child = fields[parent]
        assert(
          models === input &&
            child?.kind === 'model' &&
            definitions[child.name]?.fields[key + '?'] &&
            fields[required + '?'],
          name + '.$requires 应引用嵌套模型和当前模型的选填字段',
        )
      }
      definitions[name] = { fields, oneOf, requires, resource, open: models === output }
    }
  }
  checkReferences(definitions)
  return definitions
}

function typeOf(rule) {
  switch (rule.kind) {
    case 'enum':
      return rule.values.map((x) => JSON.stringify(x)).join(' | ')
    case 'array':
      return 'Array<' + typeOf(rule.item) + '>'
    case 'model':
      return rule.name
    case 'text':
    case 'string':
    case 'bytes':
    case 'url':
      return 'string'
    default:
      return scalarTypes[rule.kind]
  }
}

export function renderModels(definitions, docs) {
  return Object.entries(definitions)
    .map(([name, { fields, oneOf, requires, open }]) => {
      function comment(key, selector = false) {
        const text = docs[name + '.' + key] ?? docs[key] ?? ''
        const choice = !selector
          ? ''
          : oneOf.length === 2
            ? '与 ' + oneOf.find((x) => x !== key) + ' 二选一。'
            : oneOf.join('、') + ' 中只能指定一个。'
        return text || choice ? '/** ' + text + choice + ' */\n' : ''
      }
      const members = []
      for (const [key, rule] of Object.entries(fields)) {
        const clean = key.replace(/\?$/, '')
        if (!oneOf?.includes(clean)) members.push(comment(clean) + key + ': ' + typeOf(rule))
      }
      if (open) members.push('[key:string]:unknown')
      let result = '{\n' + members.join('\n') + '\n}'
      if (oneOf) {
        const union = oneOf
          .map((selected) => {
            const keys = oneOf.map(
              (key) =>
                comment(key, true) +
                key +
                (key === selected ? ':' + typeOf(fields[key + '?']) : '?:never'),
            )
            return '{\n' + keys.join('\n') + '\n}'
          })
          .join(' | ')
        result = (members.length ? result + ' & ' : '') + '(' + union + ')'
      }
      if (requires) {
        const { parent, key, required } = requires
        result += ` & ({${required}: ${typeOf(fields[required + '?'])}} | {${parent}: {${key}?: never}})`
      }
      return 'export type ' + name + ' = ' + result
    })
    .join('\n')
}
