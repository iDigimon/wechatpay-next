import { decodeBase64 } from '../auth/shared.js'
import type { PlatformCertificates } from '../generated/models.js'

/** 已通过生成的结构校验后，再核对密文字节数与证书列表约束。 */
export function validSecurity(resource: string, data: Record<string, unknown>): boolean {
  try {
    if (resource === 'certificates') {
      const list = (data as PlatformCertificates).data
      if (!list.length || new Set(list.map((item) => item.serial_no)).size !== list.length)
        return false
      return list.every(
        ({ serial_no, effective_time, expire_time, encrypt_certificate }) =>
          /^[A-F0-9]+$/.test(serial_no) &&
          (!effective_time ||
            !expire_time ||
            Date.parse(effective_time) < Date.parse(expire_time)) &&
          Buffer.byteLength(encrypt_certificate.nonce) === 12 &&
          decodeBase64(encrypt_certificate.ciphertext).length > 16,
      )
    }
    // 通知的 encrypt_echo_message 与同步响应的 encrypted_echo_message 拼写不同。
    const ciphertext =
      resource === 'securityEcho' ? data.encrypted_echo_message : data.encrypt_echo_message
    return (
      ciphertext === undefined ||
      (typeof ciphertext === 'string' && decodeBase64(ciphertext).length === 256)
    )
  } catch {
    return false
  }
}
