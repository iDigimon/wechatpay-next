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
