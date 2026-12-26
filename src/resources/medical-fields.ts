export function validMedicalId(value: unknown) {
  return (
    typeof value === 'string' &&
    !/[\s/\\\p{Cc}\p{Cs}]/u.test(value) &&
    value !== '.' &&
    value !== '..'
  )
}

export function validMedicalLocation(value: unknown) {
  if (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(value)) return false
  const [lng, lat] = value.split(',')
  return Math.abs(Number(lng)) <= 180 && Math.abs(Number(lat)) <= 90
}
