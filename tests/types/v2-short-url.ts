import type { PayV2Client, V2Params, V2Result } from 'wechatpay-next/v2'

declare const pay: PayV2Client
const params: V2Params<'tools.shortUrl'> = { long_url: 'weixin://wxpay/bizpayurl?sr=123' }
const { shortUrl } = pay.tools
const result: V2Result<'tools.shortUrl'> = await shortUrl(params, { timeout: 1200 })
const url: string = result.short_url
// @ts-expect-error 使用原始字符串
shortUrl({ long_url: new URL(params.long_url) })
// @ts-expect-error 身份由客户端注入
shortUrl({ ...params, mch_id: '1900000001' })
// @ts-expect-error 不允许覆盖客户端签名策略
shortUrl({ ...params, sign_type: 'MD5' })
// @ts-expect-error 缺少必填链接
shortUrl({})
void url
