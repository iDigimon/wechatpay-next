import {
  ConnectionError,
  TimeoutError,
  type InvoiceInsertParams,
  type InvoiceReverseParams,
  type PartnerClient,
} from 'wechatpay-next'

// 自开发票先获得用户授权，再上传完整 PDF，妥善保存三天内有效的文件 ID。
export function uploadInvoice(client: PartnerClient, sub_mchid: string, file: Uint8Array) {
  return client.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile({
    sub_mchid,
    filename: 'invoice.pdf',
    file,
  })
}

// 先保存请求和业务标识。超时或断连只补查，不再次插卡或冲红。
// 返回的查询快照需逐张核对单号、金额和卡券状态。未查到时保留待核实状态。
async function submit(client: PartnerClient, input: InvoiceInsertParams | InvoiceReverseParams) {
  const { fapiaoApplications: applications } = client.newTaxControlFapiao
  const { sub_mchid, fapiao_apply_id } = input
  try {
    if ('scene' in input) await applications.insertCards(input)
    else await applications.reverse(input)
    return { source: 'accepted' } as const
  } catch (error) {
    if (!(error instanceof TimeoutError || error instanceof ConnectionError)) throw error
    const snapshot = await applications.get({ sub_mchid, fapiao_apply_id })
    return { source: 'query', snapshot } as const
  }
}

// 同一微信支付订单一次提交全部发票，至多五张。仅传入核验后的抬头与票面。
export function insertInvoices(client: PartnerClient, input: InvoiceInsertParams) {
  return submit(client, input)
}

// 仅限微信支付侧开具的数电发票。先用申请单核对原票，避免选错发票或重复冲红。
export async function reverseInvoice(
  client: PartnerClient,
  identity: { sub_mchid: string; fapiao_apply_id: string; fapiao_id: string },
  reason: 'ISSUE_ERROR' | 'SALES_RETURN' | 'SERVICE_SUSPENTION' | 'SALES_DISCOUNT',
) {
  const { sub_mchid, fapiao_apply_id, fapiao_id } = identity
  const original = await client.newTaxControlFapiao.fapiaoApplications.get({
    sub_mchid,
    fapiao_apply_id,
    fapiao_id,
  })
  const invoice = original.fapiao_information?.find((item) => item.fapiao_id === fapiao_id)
  if (invoice?.status !== 'ISSUED' || !invoice.blue_fapiao) throw new Error('请先核实原蓝字发票')
  return submit(client, {
    sub_mchid,
    fapiao_apply_id,
    reverse_reason: reason,
    fapiao_information: [{ fapiao_id, fapiao_number: invoice.blue_fapiao.fapiao_number }],
  })
}
