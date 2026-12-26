import { paymentDateTime } from '../resources/formats.js'

/** 签约序列号使用十进制原文，避免 int64 经 Number 舍入。 */
export function validPapaySerial(value: string | undefined): value is string {
  return (
    !!value &&
    /^[1-9]\d{0,18}$/.test(value) &&
    (value.length < 19 || value <= '9223372036854775807')
  )
}

/** 协议时间使用北京时间 yyyy-MM-dd HH:mm:ss。 */
export function validPapayTime(value: string | undefined): value is string {
  return (
    !!value &&
    value[10] === ' ' &&
    value.length === 19 &&
    paymentDateTime(value.replace(' ', 'T') + '+08:00')
  )
}

export function validTerminationMode(
  value: string | undefined,
): value is '1' | '2' | '3' | '4' | '5' | '7' {
  return !!value && /^[123457]$/.test(value)
}
