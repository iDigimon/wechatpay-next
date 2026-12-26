import { createHash, randomBytes } from 'node:crypto'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'
import type { PartnerMediaUploadParams } from '../generated/models.js'

const files: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  bmp: 'image/bmp',
  pdf: 'application/pdf',
}
const videos: Record<string, string> = {
  avi: 'video/x-msvideo',
  wmv: 'video/x-ms-wmv',
  mpeg: 'video/mpeg',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  flv: 'video/x-flv',
  f4v: 'video/x-f4v',
  m4v: 'video/x-m4v',
  rmvb: 'application/vnd.rn-realmedia-vbr',
}

/** 文件字节和摘要取自同一份快照。签名使用 meta 部分原文，不含分隔符或换行。 */
export function encodeMedia(
  operation: string,
  kind: NonNullable<Operation['upload']>,
  fields: Record<string, unknown>,
) {
  const { filename, file } = fields as unknown as PartnerMediaUploadParams
  const types = kind === 'video' ? videos : files
  const imageOnly = kind === 'complaint' || kind === 'marketing' || kind === 'legacyCancellation'
  const dot = filename.lastIndexOf('.')
  const ext = filename.slice(dot + 1).toLowerCase()
  if (
    dot < 1 ||
    !filename.slice(0, dot).trim() ||
    /["/\\\p{Cc}]/u.test(filename) ||
    (kind === 'invoice' && ext !== 'pdf') ||
    (imageOnly && !['jpg', 'bmp', 'png'].includes(ext)) ||
    !Object.hasOwn(types, ext)
  )
    throw new RequestValidationError(operation, 'filename')
  const limit = (imageOnly || kind === 'invoice' ? 2 : ext === 'pdf' ? 7.5 : 5) * 1024 * 1024
  if (!file.byteLength || file.byteLength > limit)
    throw new RequestValidationError(operation, 'file')
  const bytes = Buffer.from(file)
  if (kind === 'invoice' && !bytes.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new RequestValidationError(operation, 'file')
  // 发票协议使用 digest_alogrithm（原文字段拼写），签名和表单共用这份 meta。
  let meta: Buffer
  if (kind === 'invoice') {
    let digest: string
    try {
      digest = createHash('sm3').update(bytes).digest('hex')
    } catch {
      throw new ConfigurationError(operation, 'sm3')
    }
    meta = Buffer.from(
      JSON.stringify({
        sub_mchid: fields.sub_mchid,
        file_type: 'PDF',
        digest_alogrithm: 'SM3',
        digest,
      }),
    )
  } else {
    const sha256 = createHash('sha256').update(bytes).digest('hex')
    // 注销旧流程仅接受其专用上传接口返回的素材，meta 两个字段名也与通用图片上传不同。
    const fields =
      kind === 'legacyCancellation'
        ? { file_name: filename, file_digest: sha256 }
        : { filename, sha256 }
    meta = Buffer.from(JSON.stringify(fields))
  }
  const boundary = 'wxpay-' + randomBytes(24).toString('hex')
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="meta"\r\nContent-Type: application/json\r\n\r\n`,
    ),
    meta,
    Buffer.from(
      `\r\n--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${types[ext]}\r\n\r\n`,
    ),
    bytes,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ])
  return { meta, body, contentType: 'multipart/form-data; boundary=' + boundary }
}
