import type { InvoiceDownloadParams, PartnerClient } from 'wechatpay-next'

/**
 * 仅用于微信支付侧开具的蓝字发票。调用方应先核对登录用户与本地订单的归属。
 * 先查单取得插卡 OpenID 与发票号码，最后再取 30 秒链接。过期时重新查询。
 * 不记录查询结果、下载 URL 或文件内容。仅将通过 SM3 校验的文件交给获授权用户。
 */
export async function downloadInvoice(
  partner: PartnerClient,
  identity: { sub_mchid: string; fapiao_apply_id: string; fapiao_id: string },
  format?: InvoiceDownloadParams['file_format'],
) {
  const { fapiaoApplications: applications } = partner.newTaxControlFapiao
  const { fapiaoFiles: files } = applications
  const query = { ...identity }
  const application = await applications.get(query)
  const invoice = application.fapiao_information?.find((item) => item.fapiao_id === query.fapiao_id)
  if (
    invoice?.status !== 'ISSUED' ||
    !invoice.blue_fapiao ||
    invoice.card_information?.card_status !== 'INSERTED'
  )
    throw new Error('请先确认蓝字发票已开票且已有插卡信息')
  const { fapiao_code, fapiao_number } = invoice.blue_fapiao
  const links = await files.get(query)
  return files.download(links, {
    fapiao_id: invoice.fapiao_id,
    openid: invoice.card_information.card_openid,
    invoice_no: fapiao_number,
    ...(fapiao_code ? { invoice_code: fapiao_code } : {}),
    ...(format ? { file_format: format } : {}),
  })
}
