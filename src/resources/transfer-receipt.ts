import { validDownloadURL } from './bill.js'

function validReceiptFile(data: Record<string, unknown>, paths: readonly string[]) {
  const { hash_type, hash_value, download_url } = data
  if (
    (hash_type !== 'SHA1' && hash_type !== 'SHA256' && hash_type !== 'SM3') ||
    typeof hash_value !== 'string' ||
    typeof download_url !== 'string'
  )
    return false
  const digest = hash_type === 'SHA1' ? /^[a-f0-9]{40}$/i : /^[a-f0-9]{64}$/i
  return digest.test(hash_value) && validDownloadURL(download_url, paths)
}

/** 模型校验后只为已完成且带有完整摘要与地址的电子回单登记下载权限。 */
export function validTransferReceipt(data: Record<string, unknown>) {
  const { state, hash_type, hash_value, download_url } = data
  if (state !== 'FINISHED')
    return hash_type === undefined && hash_value === undefined && download_url === undefined
  // 查询文档列出 SHA256 和 SM3，下载文档的示例另有 SHA1 及另一条下载路径。
  return validReceiptFile(data, [
    '/v3/transferbilldownload/file',
    '/v3/transferdownload/signfile',
    // 业务示例 4018940876 的下载地址另带 source=elecsign，签名保留原查询串。
    '/v3/transferdownload/elecvoucherfile',
  ])
}

/** 存量批量转账与企业付款。4012458972 示例受理时也返回完整文件信息，仍须等到 FINISHED。 */
export function validBatchReceipt(data: Record<string, unknown>) {
  const { signature_status, hash_type, hash_value, download_url } = data
  if (hash_type === undefined && hash_value === undefined && download_url === undefined)
    return signature_status === undefined || signature_status === 'ACCEPTED'
  return (
    (signature_status === 'FINISHED' || signature_status === 'ACCEPTED') &&
    validReceiptFile(data, ['/v3/transferdownload/signfile', '/v3/billdownload/file'])
  )
}
