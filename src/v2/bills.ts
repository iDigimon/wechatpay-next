import { constants } from 'node:buffer'
import { createHash } from 'node:crypto'
import { setImmediate as yieldToLoop } from 'node:timers/promises'
import { promisify } from 'node:util'
import { gunzip } from 'node:zlib'
import { AbortError, RequestValidationError, ResponseValidationError } from '../core/errors.js'
import { paymentDateTime } from '../resources/formats.js'
import { hasOnlyDataFields } from '../resources/input.js'

type BillType = 'trade' | 'fundFlow'
const unzip = promisify(gunzip)
export const billLimit = 64 * 1024 * 1024
const firstColumn = { trade: '交易时间', fundFlow: '记账时间' }

function isGzip(bytes: Buffer) {
  return bytes[0] === 0x1f && bytes[1] === 0x8b
}

async function unpack(bytes: Buffer, maxOutputLength: number) {
  if (isGzip(bytes)) return unzip(bytes, { maxOutputLength })
  if (bytes.length > maxOutputLength) throw new Error()
  return bytes
}

// V2 资金账单使用 SHA= 加 40 位十六进制。GZIP 兼容对下载文件或解压原文计算的摘要。
function matchesDigest(digest: string, bytes: Buffer, plain: Buffer) {
  if (!/^SHA=[a-f\d]{40}$/i.test(digest)) return false
  const expected = digest.slice(4).toLowerCase()
  const matches = (data: Buffer) => createHash('sha1').update(data).digest('hex') === expected
  return matches(bytes) || (plain !== bytes && matches(plain))
}

/** 保留旧版明细列及原始字节。实际解压可发现无效流、截断、CRC 和长度错误。 */
export async function decodeBill(
  kind: BillType,
  bytes: Buffer,
  gzip: boolean,
  digest: string | null,
) {
  try {
    if (gzip !== isGzip(bytes)) throw new Error()
    const plain = await unpack(bytes, billLimit)
    if (digest !== null && !matchesDigest(digest, bytes, plain)) throw new Error()
    const rows = lines(plain)
    const header = rows.next().value
    if (!header || header[0] !== firstColumn[kind] || !header[1] || !rows.next().value?.[0])
      throw new Error()
    return bytes
  } catch {
    throw new ResponseValidationError(
      kind === 'trade' ? 'v2.pay.downloadBill' : 'v2.pay.downloadFundFlow',
    )
  }
}

// 微信在写入文件前转义了商户字段内的逗号和换行。按行扫描以限制临时数组大小。
function* lines(bytes: Buffer) {
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let start = 0
  while (start < bytes.length) {
    const newline = bytes.indexOf(10, start)
    const end = newline < 0 ? bytes.length : newline
    if (end - start > 64 * 1024) throw new Error()
    const line = decoder.decode(bytes.subarray(start, end)).trim()
    yield line.split(',').map((value) => value.trim().replace(/^`/, ''))
    start = end + 1
  }
}

// 元转分后用整数加总，退款明细中的手续费允许为负。
function cents(value: string | undefined, signed = false) {
  if (!value || !/^-?\d{1,20}(?:\.\d{1,2})?$/.test(value) || (!signed && value.startsWith('-')))
    throw new Error()
  const [whole, fraction = ''] = value.split('.')
  return BigInt(whole + fraction.padEnd(2, '0'))
}

const tradeAmounts = {
  应结订单总金额: '应结订单金额',
  退款总金额: '退款金额',
  充值券退款总金额: '充值券退款金额',
  手续费总金额: '手续费',
  订单总金额: '订单金额',
  申请退款总金额: '申请退款金额',
}

function tradeSummary(header: string[]) {
  const columns = Object.entries(tradeAmounts).map(([label, name]) => ({
    label,
    index: header.indexOf(name),
  }))
  // SUCCESS 账单不含退款列，汇总中的对应金额应为零。
  const successOnly = !header.some((name) => name.includes('退款'))
  for (const name of ['商户号', '微信订单号', '商户订单号', ...Object.values(tradeAmounts)]) {
    if (successOnly && name.includes('退款')) continue
    if (!header.includes(name)) throw new Error()
  }
  const totals: Record<string, bigint> = {}
  for (const { label } of columns) totals[label] = 0n
  let count = 0
  return {
    add(row: string[]) {
      count++
      for (const { label, index } of columns) {
        if (index >= 0) totals[label] = totals[label]! + cents(row[index], label === '手续费总金额')
      }
    },
    totals: () => ({ 总交易单数: count, ...totals }),
  }
}

function fundSummary(header: string[]) {
  const direction = header.indexOf('收支类型')
  const amount = header.indexOf('收支金额（元）')
  const flow = header.indexOf('资金流水单号')
  const balance = header.indexOf('账户结余（元）')
  if (direction < 0 || amount < 0 || flow < 0 || !header.includes('微信支付业务单号'))
    throw new Error()
  const totals = { 资金流水总笔数: 0, 收入笔数: 0, 收入金额: 0n, 支出笔数: 0, 支出金额: 0n }
  return {
    add(row: string[]) {
      if (!row[flow]?.trim()) throw new Error()
      if (balance >= 0) cents(row[balance], true)
      totals.资金流水总笔数++
      if (row[direction] === '收入') {
        totals.收入笔数++
        totals.收入金额 += cents(row[amount])
      } else if (row[direction] === '支出') {
        totals.支出笔数++
        totals.支出金额 += cents(row[amount])
      } else throw new Error()
    },
    totals: () => totals,
  }
}

async function consistent(kind: BillType, bytes: Buffer, signal?: AbortSignal) {
  const rows = lines(bytes)
  const header = rows.next().value
  if (!header || header[0] !== firstColumn[kind] || new Set(header).size !== header.length)
    return false
  const summary = kind === 'trade' ? tradeSummary(header) : fundSummary(header)
  const labels = Object.keys(summary.totals())
  let batch = 0
  let started = performance.now()
  for (const row of rows) {
    if (row[0] === labels[0]) {
      if (row.length !== labels.length || row.some((name, index) => name !== labels[index]))
        return false
      const values = rows.next().value
      if (!values || values.length !== labels.length || !rows.next().done) return false
      return Object.values(summary.totals()).every((total, index) => {
        const value = values[index]
        return typeof total === 'number'
          ? /^\d+(?:\.0+)?$/.test(value ?? '') && Number(value) === total
          : cents(value, true) === total
      })
    }
    if (
      row.length !== header.length ||
      !row[0] ||
      !paymentDateTime(row[0].replace(/\s/, 'T') + 'Z')
    )
      return false
    summary.add(row)
    // 行数限制保证持续让出事件循环，时间限制兼顾较长的明细行。
    if (++batch >= 512 || performance.now() - started >= 8) {
      await yieldToLoop()
      signal?.throwIfAborted()
      batch = 0
      started = performance.now()
    }
  }
  return false
}

/** 校验现行 V2 明细表头、列数、统计行、笔数及金额汇总。支持原文和 GZIP，默认上限 64 MiB。 */
export async function validateV2Bill(
  kind: BillType,
  bytes: Buffer,
  options: { maxOutputBytes?: number; signal?: AbortSignal } = {},
): Promise<void> {
  const operation = 'v2.bills.validate'
  if (kind !== 'trade' && kind !== 'fundFlow') throw new RequestValidationError(operation, 'kind')
  if (!Buffer.isBuffer(bytes)) throw new RequestValidationError(operation, 'bytes')
  if (!hasOnlyDataFields(options, ['maxOutputBytes', 'signal']))
    throw new RequestValidationError(operation, 'options')
  const { maxOutputBytes = billLimit, signal } = options
  if (signal !== undefined && !(signal instanceof AbortSignal))
    throw new RequestValidationError(operation, 'options.signal')
  if (
    !Number.isSafeInteger(maxOutputBytes) ||
    maxOutputBytes <= 0 ||
    maxOutputBytes > constants.MAX_LENGTH
  )
    throw new RequestValidationError(operation, 'options.maxOutputBytes')
  try {
    signal?.throwIfAborted()
    const plain = await unpack(bytes, maxOutputBytes)
    signal?.throwIfAborted()
    if (!(await consistent(kind, plain, signal))) throw new Error()
  } catch {
    if (signal?.aborted) throw new AbortError(operation)
    throw new ResponseValidationError(
      kind === 'trade' ? 'v2.pay.downloadBill' : 'v2.pay.downloadFundFlow',
    )
  }
}
