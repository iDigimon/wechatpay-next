import { hasWechatpayHeaders, type TrustStore } from '../auth/platform.js'
import { ResponseValidationError } from '../core/errors.js'

/** 自定义传输可提供最终 URL。原生 Response 构造的响应没有 URL，仍须检查完整文件及摘要。 */
export function downloadVerification(
  operation: string,
  response: Response,
  expectedURL: string,
  trust: TrustStore,
  now: () => number,
) {
  const { headers, url } = response
  if (
    (url !== '' && url !== expectedURL) ||
    headers.has('content-range') ||
    (headers.get('content-encoding') ?? 'identity').toLowerCase() !== 'identity'
  )
    throw new ResponseValidationError(operation)
  if (!hasWechatpayHeaders(headers)) return
  const signature = trust.verification(operation, headers)
  return { update: signature.update, finish: () => signature.finish(now()) }
}
