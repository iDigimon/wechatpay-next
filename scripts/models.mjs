import assert from 'node:assert/strict'
import { refineOperationType } from './operation-types.mjs'

const scalarTypes = {
  mobilePlateColor:
    "'BLUE' | 'YELLOW' | 'BLACK' | 'WHITE' | 'GREEN' | 'LIMEGREEN' | 1 | 2 | 3 | 4 | 5 | 6",
  papayDays: '1 | 2 | 3',
  papayContractId: 'string',
  int64Id: 'string | number',
  uint64: 'string | number',
  integer: 'number',
  int32: 'number',
  bankAliasCode: 'string',
  mediaId: 'string',
  complaintId: 'string',
  complaintMediaId: 'string',
  binary: 'Uint8Array',
  positiveInt32: 'number',
  positive: 'number',
  uint: 'number',
  boolean: 'boolean',
  trueOnly: 'true',
  mchId: 'string',
  mchId64: 'string',
  appId: 'string',
  orderNo: 'string',
  tradeNo: 'string',
  refundNo: 'string',
  sharingNo: 'string',
  transferBillNo: 'string',
  orderNo64: 'string',
  goodsId: 'string',
  ip: 'string',
  dateTime: 'string',
  prepayId: 'string',
}

function parseField(raw, models, path) {
  if (Array.isArray(raw)) {
    if (raw.length === 1 && Array.isArray(raw[0])) {
      const item = parseField(raw[0], models, path)
      assert(item.kind === 'enum', path + ' 只允许一维枚举数组')
      return { kind: 'array', item }
    }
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
      const {
        $base,
        $oneOf,
        $paired,
        $requires,
        $when,
        $onlyIfTrue,
        $requiredIf,
        $resource,
        ...own
      } = shape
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
      // 某个查询标识需要配套字段。例如按业务编号查主体变更还须提供商户号。
      const paired = $paired === undefined ? base?.paired : $paired
      if (paired !== undefined) {
        assert(
          oneOf &&
            paired &&
            typeof paired === 'object' &&
            !Array.isArray(paired) &&
            Object.keys(paired).length &&
            new Set(Object.values(paired)).size === Object.keys(paired).length &&
            Object.entries(paired).every(
              ([key, extra]) =>
                oneOf.includes(key) &&
                typeof extra === 'string' &&
                !oneOf.includes(extra) &&
                Object.hasOwn(fields, extra + '?'),
            ),
          name + '.$paired 应为互斥标识指定不同的配套选填字段',
        )
      }
      const requires = $requires ?? base?.requires
      if (requires !== undefined) {
        const { parent, key, required, equals } = requires
        const child = fields[parent]
        const item = child?.kind === 'array' ? child.item : child
        const nested = item?.kind === 'model' ? definitions[item.name]?.fields : undefined
        assert(
          models === input &&
            fields[required + '?'] &&
            nested &&
            (child.kind === 'array'
              ? nested[key]?.kind === 'enum' && nested[key].values.includes(equals)
              : equals === undefined && nested[key + '?']),
          name + '.$requires 应引用嵌套对象的选填字段或列表项的枚举值，以及当前模型的选填字段',
        )
      }
      // 允许填入可选金额的前提是显式启用对应开关。
      const onlyIfTrue = $onlyIfTrue ?? base?.onlyIfTrue
      if (onlyIfTrue !== undefined) {
        const { flag, field } = onlyIfTrue
        assert(
          models === input &&
            fields[flag + '?']?.kind === 'boolean' &&
            flag !== field &&
            fields[field + '?'],
          name + '.$onlyIfTrue 应引用选填布尔开关和选填字段',
        )
      }
      // 条件字段组成一个整体。命中枚举时全部必填，其他分支不能传入。
      const when = $when === undefined ? base?.when : $when
      if (when !== undefined) {
        const { field, equals, required } = when ?? {}
        const selector = fields[field] ?? fields[field + '?']
        assert(
          models === input &&
            !oneOf &&
            !requires &&
            typeof field === 'string' &&
            !field.endsWith('?') &&
            selector?.kind === 'enum' &&
            selector.values.includes(equals) &&
            selector.values.length > 1 &&
            Array.isArray(required) &&
            required.length &&
            new Set(required).size === required.length &&
            required.every(
              (key) => typeof key === 'string' && key !== field && Object.hasOwn(fields, key + '?'),
            ),
          name + '.$when 应引用枚举值和不同的可选字段',
        )
      }
      // 命中指定枚举值时必填，其他分支仍可填写。例如商户接收方要求全称，个人姓名选填。
      const requiredIf = $requiredIf === undefined ? base?.requiredIf : $requiredIf
      if (requiredIf !== undefined) {
        assert(
          models === input &&
            Array.isArray(requiredIf) &&
            requiredIf.length &&
            requiredIf.every((condition) => {
              const { field, equals, required, optional } = condition ?? {}
              const selector = fields[field]
              return (
                typeof field === 'string' &&
                !field.endsWith('?') &&
                selector?.kind === 'enum' &&
                selector.values.length > 1 &&
                selector.values.includes(equals) &&
                typeof required === 'string' &&
                Object.hasOwn(fields, required + '?') &&
                (optional === undefined ||
                  (Array.isArray(optional) &&
                    optional.length > 0 &&
                    optional.every(
                      (k) => typeof k === 'string' && Object.hasOwn(fields, k + '?'),
                    ))) &&
                !when?.required.includes(required)
              )
            }),
          name + '.$requiredIf 应引用必填枚举值与可选字段',
        )
        // 当枚举选择互斥字段（如投诉消息块）时，每个枚举值恰好对应一种内容。
        // optional 中的附加字段仅在该分支允许，例如拒绝退款的举证图片。
        if (requiredIf.some((c) => c.optional || oneOf?.includes(c.required))) {
          const field = requiredIf[0].field
          const optional = requiredIf.flatMap((c) => c.optional ?? [])
          assert(
            oneOf?.length === requiredIf.length &&
              fields[field].values.length === oneOf.length &&
              requiredIf.every((c) => c.field === field && oneOf.includes(c.required)) &&
              new Set(requiredIf.map((c) => c.equals)).size === oneOf.length &&
              new Set([...requiredIf.map((c) => c.required), ...optional]).size ===
                oneOf.length + optional.length,
            name + '.$requiredIf 必须将枚举值与互斥字段一一对应，分支选填字段不能重复',
          )
        }
      }
      definitions[name] = {
        fields,
        oneOf,
        paired,
        requires,
        when,
        onlyIfTrue,
        requiredIf,
        resource,
        open: models === output,
      }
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
    .map(([name, { fields, oneOf, paired, requires, when, onlyIfTrue, requiredIf, open }]) => {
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
      const variants = requiredIf?.filter((c) => oneOf?.includes(c.required)) ?? []
      const optional = variants.flatMap((c) => c.optional ?? [])
      for (const [key, rule] of Object.entries(fields)) {
        const clean = key.replace(/\?$/, '')
        if (
          clean === variants[0]?.field ||
          optional.includes(clean) ||
          (paired && Object.values(paired).includes(clean))
        )
          continue
        if (!oneOf?.includes(clean) && when?.field !== clean && !when?.required.includes(clean))
          members.push(comment(clean) + key + ': ' + typeOf(rule))
      }
      if (open) members.push('[key:string]:unknown')
      let result = members.length ? '{\n' + members.join('\n') + '\n}' : 'Record<string, never>'
      if (when) {
        const { field, equals, required } = when
        // 非命中值共用相同的禁填约束，合并为一个分支以免重复生成相同声明。
        const union = [true, false].map((matched) => {
          const values = (fields[field] ?? fields[field + '?']).values.filter(
            (v) => (v === equals) === matched,
          )
          const keys = required.map(
            (key) => comment(key) + key + (matched ? ': ' + typeOf(fields[key + '?']) : '?: never'),
          )
          return (
            '{\n' +
            comment(field) +
            field +
            (!matched && fields[field + '?'] ? '?: ' : ': ') +
            typeOf({ kind: 'enum', values }) +
            '\n' +
            keys.join('\n') +
            '\n}'
          )
        })
        result = (members.length ? result + ' & ' : '') + '(' + union.join(' | ') + ')'
      }
      if (oneOf) {
        const union = oneOf
          .map((selected) => {
            const variant = variants.find((c) => c.required === selected)
            const keys = oneOf.map(
              (key) =>
                comment(key, !variant) +
                key +
                (key === selected ? ':' + typeOf(fields[key + '?']) : '?:never'),
            )
            for (const [key, extra] of Object.entries(paired ?? {}))
              keys.push(
                comment(extra) +
                  extra +
                  (key === selected ? ':' + typeOf(fields[extra + '?']) : '?:never'),
              )
            if (variant) {
              keys.unshift(
                comment(variant.field) + variant.field + ': ' + JSON.stringify(variant.equals),
              )
              for (const key of optional)
                keys.push(
                  comment(key) +
                    key +
                    '?: ' +
                    (variant.optional?.includes(key) ? typeOf(fields[key + '?']) : 'never'),
                )
            }
            return '{\n' + keys.join('\n') + '\n}'
          })
          .join(' | ')
        result = (members.length ? result + ' & ' : '') + '(' + union + ')'
      }
      if (requires) {
        const { parent, key, required, equals } = requires
        const rule = fields[parent]
        // 若未传依赖字段，则列表中不能出现触发条件的枚举值。
        const without =
          rule.kind === 'array'
            ? `Array<{${key}:Exclude<${typeOf(rule.item)}["${key}"],${JSON.stringify(equals)}> }>`
            : `{${key}?: never}`
        result += ` & ({${required}: ${typeOf(fields[required + '?'])}} | {${parent}: ${without}})`
      }
      for (const { field, equals, required } of requiredIf ?? []) {
        if (oneOf?.includes(required)) continue
        const other = fields[field].values.filter((v) => v !== equals).map((v) => JSON.stringify(v))
        result += ` & ({${field}: ${JSON.stringify(equals)}; ${required}: ${typeOf(fields[required + '?'])}} | {${field}: ${other.join(' | ')}})`
      }
      if (onlyIfTrue) {
        const { flag, field } = onlyIfTrue
        result += ' & ({' + flag + ':true} | {' + field + '?:never})'
      }
      return 'export type ' + name + ' = ' + refineOperationType(name, result)
    })
    .join('\n')
}
