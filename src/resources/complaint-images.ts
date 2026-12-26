import { ResponseValidationError } from '../core/errors.js'

/** 只接受微信支付投诉凭证原始地址。返回解码一次的 media_id，下载时由 SDK 重新编码签名。 */
export function complaintImageId(url: string): string | undefined {
  if (typeof url !== 'string' || url.length > 512) return
  const match =
    /^https:\/\/api2?\.mch\.weixin\.qq\.com\/v3\/merchant-service\/images\/((?:[A-Za-z0-9_+-]|%2[Bb])+(?:=|%3[Dd]){0,2})$/.exec(
      url,
    )
  if (!match) return
  const id = decodeURIComponent(match[1]!)
  return id.length <= 256 ? id : undefined
}

// 图片接口没有摘要字段。仅检查媒体类型和基础格式，不能替代业务侧的文件安全检查。
function imageType(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 14 && bytes[0] === 0x42 && bytes[1] === 0x4d) return 'image/bmp'
  const prefix = bytes.toString('latin1', 0, 6)
  if (prefix === 'GIF87a' || prefix === 'GIF89a') return 'image/gif'
  if (prefix.startsWith('RIFF') && bytes.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return undefined
}

export function complaintImageResponse(
  operation: string,
  raw: Buffer,
  headers: Headers,
  requestId?: string,
) {
  const type = imageType(raw)
  const declared = headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase()
  const length = headers.get('content-length')
  if (
    !type ||
    (length !== null && Number(length) !== raw.length) ||
    headers.has('content-range') ||
    (declared &&
      declared !== 'application/octet-stream' &&
      declared !== type &&
      !(declared === 'image/jpg' && type === 'image/jpeg'))
  )
    throw new ResponseValidationError(operation)
  const safe = new Headers({ 'content-type': type })
  if (requestId) safe.set('request-id', requestId)
  return { data: raw, response: { status: 200, headers: safe } }
}
