import { getCipherInfo } from 'node:crypto'
import { decodeBase64 } from '../auth/shared.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import type { Bill, SubMerchantBill } from '../generated/models.js'
import { paymentDateTime } from './formats.js'

export function validateBillParams(operation: string, values: Record<string, unknown>) {
  // 三个月窗口与账单生成日期由平台判定，避免本地时区或测试时钟影响结果。
  if (
    typeof values.bill_date !== 'string' ||
    values.bill_date.startsWith('0000') ||
    !paymentDateTime(values.bill_date + 'T00:00:00Z')
  )
    throw new RequestValidationError(operation, 'bill_date')
  // 交易、分账和购付汇账单省略 sub_mchid 会返回全部子商户，拒绝意外传入的 undefined。
  if (
    Object.hasOwn(values, 'sub_mchid') &&
    (typeof values.sub_mchid !== 'string' ||
      values.sub_mchid.length > (operation === 'v3.partner.ecommerce.bills.overseas' ? 20 : 12))
  )
    throw new RequestValidationError(operation, 'sub_mchid')
  if (values.algorithm === 'SM4_GCM' && !getCipherInfo('sm4-gcm'))
    throw new ConfigurationError(operation, 'algorithm')
}

export const billOrigin = 'https://api.mch.weixin.qq.com'

/** 下载凭证只用于指定资源的官方路径。检查查询串后，签名与发送仍使用原文。 */
export function validDownloadURL(download_url: string, paths: readonly string[]) {
  if (
    !download_url.startsWith(billOrigin + '/') ||
    !/^[!-~]+$/.test(download_url) ||
    /[#\\]|%(?![a-f0-9]{2})/i.test(download_url)
  )
    return false
  const url = new URL(download_url)
  if (url.href !== download_url || !paths.includes(url.pathname)) return false
  try {
    // URLSearchParams 会把无效的 UTF-8 静默替换为 U+FFFD。先检查原始查询串再核对 token。
    decodeURIComponent(url.search)
    const [token, extra] = url.searchParams.getAll('token')
    return (
      extra === undefined &&
      !!token &&
      token.length <= 3000 &&
      token.trim() === token &&
      !/\p{Cc}/u.test(token)
    )
  } catch {
    return false
  }
}

function validFile({ hash_value, download_url }: Bill) {
  return (
    /^[a-f0-9]{40}$/i.test(hash_value) &&
    validDownloadURL(download_url, ['/v3/billdownload/file', '/v3/bill/downloadurl'])
  )
}

/** 在模型校验后检查下载地址、摘要、分片编号和加密材料。 */
export function validBill(resource: 'bill' | 'subMerchantBill', data: Record<string, unknown>) {
  try {
    if (resource === 'bill') return validFile(data as Bill)
    const { download_bill_count: count, download_bill_list: parts = [] } = data as SubMerchantBill
    if (count !== parts.length) return false
    const sequences = new Set<number>()
    const urls = new Set<string>()
    for (const part of parts) {
      if (
        !validFile(part) ||
        part.bill_sequence > count ||
        sequences.has(part.bill_sequence) ||
        urls.has(part.download_url) ||
        !/^[!-~]{12,16}$/.test(part.nonce) ||
        decodeBase64(part.encrypt_key).length !== 256
      )
        return false
      sequences.add(part.bill_sequence)
      urls.add(part.download_url)
    }
    return true
  } catch {
    return false
  }
}
