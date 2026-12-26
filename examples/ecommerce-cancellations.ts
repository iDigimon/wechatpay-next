import type {
  EcommerceCancellation,
  EcommerceCancellationCreateParams,
  EcommerceSubjectListParams,
  PartnerClient,
} from 'wechatpay-next'

interface SavedRequest {
  sub_mchid: string
  out_request_no: string
  applyment_id?: string
  cancel_state?: EcommerceCancellation['cancel_state']
}

interface LocalChecks {
  /** 已核实商户意愿、不可解除的管控及该商户和平台的绑定关系。 */
  sub_mchid: string
  approved: boolean
  /** 根据经营证照状态、主体类型、是否再次提现判断材料要求。 */
  proofRequired: boolean
  /** 在数据库内锁住商户并重新核实授权。保存原申请号，已有申请或授权撤销时返回 false。 */
  reserve(request: SavedRequest): Promise<boolean>
}

/**
 * 示例仅用于首次注销。注销后因退票等原因再次提现需另行审核并补充材料。
 * 两个客户端分别使用具有注销校验权限、平台收付通权限的合作伙伴配置。
 */
export async function submitCancellation(
  serviceProvider: PartnerClient,
  platform: PartnerClient,
  input: EcommerceCancellationCreateParams,
  local: LocalChecks,
) {
  const request = structuredClone(input)
  const { sub_mchid, out_request_no } = request
  if (!local.approved || sub_mchid !== local.sub_mchid) throw new Error('请核实商户授权与管控状态')
  if (local.proofRequired && !request.proof_medias?.length) throw new Error('缺少提现申请材料')
  // 余额是实时快照，提交前重新查询。只要仍有阻塞原因就先核查。
  const eligibility = await serviceProvider.ecommerce.account.applyCancelWithdraw.validateCancel({
    sub_mchid,
  })
  if (
    eligibility.merchant_state !== 'NORMAL' ||
    eligibility.validate_result !== 'ALLOW_CANCEL_WITHDRAW' ||
    eligibility.block_reasons?.length
  )
    throw new Error('商户已注销或暂不能申请注销')
  if (!(await local.reserve({ sub_mchid, out_request_no })))
    throw new Error('请先核对授权和已有申请')
  // 断线、超时、ALREADY_EXISTS 时保留预占记录，用原 out_request_no 补查，不换号重发。
  const { applyment_id } = await platform.ecommerce.account.applyCancelWithdraw.create(request)
  return { sub_mchid, out_request_no, ...(applyment_id ? { applyment_id } : {}) }
}

// CANCELED 表示商户已注销，仍可能有多笔清退。REVOKED 只表示这次申请撤销。
const irreversible = ['CANCELED', 'FUND_PROCESSING', 'FINISH']

/**
 * 先从当前平台的存储取原申请。写回时仍需在事务中复核原状态，防止并发查单互相覆盖。
 * 等待确认的申请审核通过超过 30 天后可能撤销，以查单为准。
 */
export async function checkCancellation(platform: PartnerClient, saved: SavedRequest) {
  const { applyment_id, out_request_no, sub_mchid, cancel_state: previous } = saved
  const result = await platform.ecommerce.account.applyCancelWithdraw.get(
    applyment_id ? { applyment_id } : { out_request_no },
  )
  if (result.sub_mchid !== sub_mchid || result.out_request_no !== out_request_no)
    throw new Error('申请单与本地商户不符')
  const { cancel_state: state } = result
  if (
    previous &&
    ((['REVOKED', 'REJECTED', 'FINISH'].includes(previous) && previous !== state) ||
      irreversible.indexOf(previous) > irreversible.indexOf(state))
  )
    throw new Error('申请状态冲突，请重新核实')
  const updated = {
    sub_mchid,
    out_request_no,
    applyment_id: result.applyment_id,
    cancel_state: state,
  }
  // 确认链接只交给对应商户的授权人员，勿记日志。其他状态即使携带该字段也不展示。
  const url = result.confirm_cancel?.confirm_cancel_url
  if (
    state === 'WAITING_MERCHANT_CONFIRM' &&
    url &&
    new URL(url).origin === 'https://pay.weixin.qq.com'
  )
    return { updated, confirmUrl: url }
  // 逐笔比对账户和银行流水。即使申请完成，也要单独排查失败和退票。
  return {
    updated,
    balances: result.account_info,
    payments: result.account_withdraw_result,
    withdrawal: result.withdraw_state,
  }
}

/** 列出当前平台下仍有绑定且未注销的子商户。证件号码由 SDK 加密，禁止记录完整请求。 */
export async function* listSubjectMerchants(
  platform: PartnerClient,
  subject: Pick<EcommerceSubjectListParams, 'organization_type' | 'cert_number'>,
) {
  const { organization_type, cert_number } = subject
  let offset = 0
  let total: number | undefined
  const seen = new Set<string>()
  for (;;) {
    const page = await platform.ecommerce.subjectSubMerchants({
      organization_type,
      cert_number,
      limit: 200,
      offset,
    })
    if (total !== undefined && total !== page.total_count)
      throw new Error('主体列表总数变化，请重新查询')
    total = page.total_count
    for (const item of page.data) {
      if (seen.has(item.sub_mchid)) throw new Error('跨页商户重复，请重新查询')
      seen.add(item.sub_mchid)
      yield item
    }
    offset += page.data.length
    if (offset >= page.total_count) return
    if (!page.data.length) throw new Error('分页未前进，请重新核实主体列表')
  }
}
