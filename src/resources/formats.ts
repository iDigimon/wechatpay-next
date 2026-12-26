/** 路径段先按原值验证，再由执行器统一编码一次。 */
export function validPathSegment(value: string) {
  return value.length > 0 && value !== '.' && value !== '..' && !/[/\\]/.test(value)
}

/** 下单时间需要完整日期、时分秒以及 Z 或 ±HH:mm；统一不同 Zod 版本的行为。 */
export function paymentDateTime(value: string) {
  if (
    !/^[0-9]{4}-[0-9]{2}-[0-9]{2}T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\.[0-9]+)?(?:Z|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])$/.test(
      value,
    )
  )
    return false
  const day = value.slice(0, 10)
  const parsed = new Date(day + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(day)
}

export function validPrepayId(value: unknown): value is string {
  return typeof value === 'string' && /^[!-~]{1,64}$/.test(value)
}

// 普通下单、收付通和调起页的主机与路径有差异。只校验，保留原查询串和转义。
export function validNativeCodeUrl(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^weixin:\/\/(?:wxpay|pay\.weixin\.qq\.com|pay\.wechatpay\.cn)\/bizpayurl(?:\/up)?\?[!-~]+$/.test(
      value,
    ) ||
    /[\\#]|%(?![0-9a-f]{2})/i.test(value)
  )
    return false
  const query = new URL(value).searchParams
  const tokens = [...query.getAll('pr'), ...query.getAll('sr')]
  return tokens.length === 1 && !!tokens[0]?.trim()
}

/** uint64 超出 JS 安全整数范围时只接受原始十进制字符串。 */
export function validUint64(x: unknown): x is string | number {
  return typeof x === 'number'
    ? Number.isSafeInteger(x) && x >= 0
    : typeof x === 'string' &&
        /^(?:0|[1-9]\d{0,19})$/.test(x) &&
        (x.length < 20 || x <= '18446744073709551615')
}
