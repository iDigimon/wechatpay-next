export function validVerificationId(value: unknown) {
  return (
    typeof value === 'string' &&
    value !== '.' &&
    value !== '..' &&
    !/[/\\\p{Cc}\u{10000}-\u{10ffff}\ud800-\udfff]/u.test(value) &&
    value.length <= 32
  )
}

export function validVerification(model: string, data: Record<string, unknown>) {
  const { verification_id, state, finish_time, create_time, fail_reason } = data
  if (!validVerificationId(verification_id)) return false
  if (model === 'InactiveVerificationCreated') return true
  if (typeof create_time !== 'string' || create_time.length > 32) return false
  if (
    finish_time !== undefined &&
    (typeof finish_time !== 'string' ||
      finish_time.length > 32 ||
      Date.parse(finish_time) < Date.parse(create_time))
  )
    return false
  switch (state) {
    case 'PROCESSING':
      return finish_time === undefined && fail_reason === undefined
    case 'SUCCESS':
      return finish_time !== undefined && fail_reason === undefined
    case 'FAIL':
      return finish_time !== undefined && fail_reason !== undefined
    default:
      return true
  }
}
