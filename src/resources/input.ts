export function isRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}
export function notificationURL(value: string) {
  try {
    const u = new URL(value)
    return (
      /^https:\/\/[^/?#\s]+/i.test(value) && !/[?#\\\s]/.test(value) && !u.username && !u.password
    )
  } catch {
    return false
  }
}

// 拒绝访问器、带 toJSON 的实例和循环结构，避免校验后序列化内容发生变化。
export function checkInput(value: unknown, depth = 0) {
  if (depth > 12 || typeof value === 'function') throw new Error()
  if (!value || typeof value !== 'object') return
  if (!isRecord(value) && !Array.isArray(value)) throw new Error()
  for (const k of Reflect.ownKeys(value)) {
    if (typeof k !== 'string' || k === '__proto__') throw new Error()
    const entry = Object.getOwnPropertyDescriptor(value, k)
    if (!entry || !('value' in entry)) throw new Error()
    checkInput(entry.value, depth + 1)
  }
}

// 只检查选项本身。通知正文、Headers 和 AbortSignal 等成员可以是平台对象。
export function hasOnlyDataFields(input: unknown, allowed: readonly string[]) {
  if (!isRecord(input)) return false
  return Reflect.ownKeys(input).every((key) => {
    if (typeof key !== 'string' || !allowed.includes(key)) return false
    const field = Object.getOwnPropertyDescriptor(input, key)
    return field !== undefined && 'value' in field
  })
}
