import {
  APIError,
  ConnectionError,
  TimeoutError,
  type InvoiceIssueGeneralParams,
  type InvoiceIssuePassengerTransportParams,
  type InvoiceIssueRealEstateLeasingParams,
  type InvoiceIssueRefinedOilParams,
  type PartnerClient,
} from 'wechatpay-next'

type Issue =
  | { industry: 'general'; input: InvoiceIssueGeneralParams }
  | { industry: 'realEstateLeasing'; input: InvoiceIssueRealEstateLeasingParams }
  | { industry: 'refinedOil'; input: InvoiceIssueRefinedOilParams }
  | { industry: 'passengerTransport'; input: InvoiceIssuePassengerTransportParams }

// 先按子商户、申请单和发票单号保存原请求并串行处理。手机、邮箱和证件号传明文，勿记录日志。
function issue(client: PartnerClient, job: Issue) {
  const applications = client.newTaxControlFapiao.fapiaoApplications
  switch (job.industry) {
    case 'general':
      return applications.issueGeneral(job.input)
    case 'realEstateLeasing':
      return applications.realEstateLeasing(job.input)
    case 'refinedOil':
      return applications.issueRefinedOil(job.input)
    case 'passengerTransport':
      return applications.issuePassengerTransport(job.input)
  }
}

// 202 仅表示受理，随后等待开票结果通知或主动查单。超时、重复申请或状态冲突时只补查原单。
// 蓝票开具失败或已冲红后才考虑换 fapiao_id。同一申请单最多对应五个发票单号。
export async function submitInvoice(client: PartnerClient, job: Issue) {
  const { sub_mchid, fapiao_apply_id, fapiao_information, buyer_information } = job.input
  const { fapiao_id, total_amount } = fapiao_information
  try {
    await issue(client, job)
    return { source: 'accepted' } as const
  } catch (error) {
    if (!(
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      (error instanceof APIError &&
        ['RESOURCE_ALREADY_EXISTS', 'INVALID_REQUEST', 'SYSTEM_ERROR'].includes(error.code))
    ))
      throw error
    const original = await client.newTaxControlFapiao.fapiaoApplications.get({
      sub_mchid,
      fapiao_apply_id,
      fapiao_id,
    })
    const invoice = original.fapiao_information?.find((row) => row.fapiao_id === fapiao_id)
    if (
      !invoice ||
      invoice.total_amount !== total_amount ||
      invoice.buyer_information.type !== buyer_information.type ||
      invoice.buyer_information.name !== buyer_information.name ||
      invoice.buyer_information.taxpayer_id !== buyer_information.taxpayer_id
    )
      throw error
    return { source: 'query', status: invoice.status } as const
  }
}
