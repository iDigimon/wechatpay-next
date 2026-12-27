// JSON.parse 已检查数字语法。只对 JS 读成整数的值检查小数点实际位置，
// 允许 1.25e2 等精确整数，拒绝 1e-400 等先舍入再变成整数的值。
function integerToken(source: string) {
  if (/^-?\d+$/.test(source)) return true
  const [coefficient = '', exponent = '0'] = source.split(/[eE]/)
  const point = coefficient.indexOf('.')
  const scale = (point < 0 ? 0 : coefficient.length - point - 1) - Number(exponent)
  if (scale <= 0) return true
  const digits = coefficient.replace(/[-.]/g, '')
  let end = digits.length
  while (end && digits[end - 1] === '0') end--
  return end === 0 || digits.length - end >= scale
}

// JSON.parse 会用末项覆盖同名字段。语法校验后，字符串外的每个冒号都
// 对应一个对象成员。与实际保留的成员总数对比，也能识别转义后同名的键。
function memberCount(input: string) {
  let count = 0
  let quoted = false
  for (let i = 0; i < input.length; i++) {
    const c = input[i]
    if (c === '\\') i++
    else if (c === '"') quoted = !quoted
    else if (c === ':' && !quoted) count++
  }
  return count
}

// 在类型校验前保持数值与 JSON 字符串可区分。校验通过后，剩下的标记
// 只存在于未声明的扩展字段中，此时才把原始数值文本交给调用方。
const imprecise = Symbol('imprecise number')
export function parseJSON(input: string, int64Key?: string | ReadonlySet<string>) {
  let members = 0
  const pending: { parent: Record<string, unknown>; key: string; source: string }[] = []
  const value: unknown = JSON.parse(
    input,
    function (
      this: Record<string, unknown>,
      key: string,
      item: unknown,
      context?: { source: string },
    ) {
      if (item !== null && typeof item === 'object' && !Array.isArray(item))
        members += Object.keys(item).length
      if (typeof item !== 'number') return item
      if (!Number.isFinite(item) || !context) throw new RangeError('Invalid JSON number')
      if (!Number.isInteger(item) || (Number.isSafeInteger(item) && integerToken(context.source)))
        return item
      // 兑券积分、开户意愿申请单号和医保回调金额按 uint64 解析，保留超过安全整数范围的原始十进制数。
      if (
        (typeof int64Key === 'string'
          ? int64Key === 'deduct_points' && key === int64Key
          : int64Key?.has(key)) &&
        /^[1-9]\d{0,19}$/.test(context.source)
      )
        return context.source
      // 进件单号是 int64。保留原始十进制词元，随后仍须通过该字段的范围检查。
      if (key === int64Key && /^[1-9]\d{0,18}$/.test(context.source)) return context.source
      pending.push({ parent: this, key, source: context.source })
      return imprecise
    },
  )
  if (members !== memberCount(input)) throw new SyntaxError('Duplicate JSON field')
  return {
    value,
    restoreExtensions() {
      for (const { parent, key, source } of pending) parent[key] = source
    },
  }
}
