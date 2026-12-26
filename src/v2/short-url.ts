import { RequestValidationError } from '../core/errors.js'
import { validNativeCodeUrl } from '../resources/formats.js'
import type { V2Credentials } from './sign.js'
import type { Fields } from './xml.js'

// 只读取链接中的身份信息。重新拼装 URL 会改变参数顺序、百分号转义或加号的含义。
export function validateNativeUrl(value: string, config: V2Credentials) {
  const invalid = () => new RequestValidationError('v2.tools.shortUrl', 'long_url')
  if (
    // 旧模式一允许商户自行签名的完整参数，模式二接受微信返回的各官方域名。
    (!validNativeCodeUrl(value) && !/^weixin:\/\/wxpay\/bizpayurl(?:\/up)?\?./.test(value)) ||
    /[\s#\\]|%(?![0-9a-f]{2})/i.test(value)
  )
    throw invalid()
  const seen = new Set<string>()
  for (const pair of value.slice(value.indexOf('?') + 1).split('&')) {
    const at = pair.indexOf('=')
    const key = pair.slice(0, at)
    const data = pair.slice(at + 1)
    if (
      at <= 0 ||
      !data ||
      !/^[a-zA-Z0-9_]+$/.test(key) ||
      seen.has(key) ||
      (key === 'mch_id' && data !== config.mchId) ||
      (key === 'appid' && data !== config.appId) ||
      key === 'sub_appid' ||
      key === 'sub_mch_id'
    )
      throw invalid()
    seen.add(key)
  }
  if (seen.has('sr') && seen.has('pr')) throw invalid()
}

// H5 专页明确链接长度和参数数量可能调整。禁止额外的跳转参数与伪造主机。
export function validH5Url(value: unknown) {
  return (
    typeof value === 'string' &&
    /^https:\/\/wx\.tenpay\.com\/[!-~]+$/.test(value) &&
    !/[\\#]|%(?![0-9a-f]{2})/i.test(value) &&
    !new URL(value).searchParams.has('redirect_url')
  )
}

export function validShortUrl({ short_url }: Fields) {
  return (
    !!short_url &&
    short_url.length <= 64 &&
    /^weixin:\/\/wxpay\/s\/[A-Za-z0-9_~-]+$/.test(short_url)
  )
}
