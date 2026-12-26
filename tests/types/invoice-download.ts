import type {
  InvoiceDownloadOptions,
  InvoiceDownloadParams,
  InvoiceFiles,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const partner: PartnerClient
declare const merchant: WeChatPay
const { get, download } = partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles
const files: InvoiceFiles = await get({ sub_mchid: '1900000123', fapiao_apply_id: 'apply-001' })
const params: InvoiceDownloadParams = {
  fapiao_id: 'invoice-001',
  invoice_no: '00000001',
  openid: 'synthetic-openid',
}
const options: InvoiceDownloadOptions = {
  maxDownloadBytes: 1024 ** 2,
  signal: new AbortController().signal,
}
const pdf: Promise<Buffer> = download(files, params)
const other: Promise<Buffer>[] = [
  download(files, { ...params, file_format: 'OFD' }, options),
  download(
    files,
    { ...params, invoice_code: '010123456789', file_format: 'XML' },
    { timeout: 5000 },
  ),
]
void [pdf, other]
// @ts-expect-error 仅对普通服务商开放
merchant.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download(files, params)
// @ts-expect-error 禁止直接传入 URL
download('https://pay.wechatpay.cn/', params)
// @ts-expect-error 调用方不能覆盖短期凭据
download(files, { ...params, token: 'override' })
// @ts-expect-error 子商户由验签查询绑定
download(files, { ...params, sub_mchid: '1900000111' })
// @ts-expect-error 必须传入插卡 OpenID
download(files, { fapiao_id: params.fapiao_id, invoice_no: params.invoice_no })
// @ts-expect-error 只允许 PDF、XML、OFD
download(files, { ...params, file_format: 'PNG' })
// @ts-expect-error 下载不自动重放
download(files, params, { maxRetries: 1 })
// @ts-expect-error 不暴露免签响应元数据
download(files, params).withResponse()
