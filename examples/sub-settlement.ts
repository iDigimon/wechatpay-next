import {
  ResponseValidationError,
  type PartnerClient,
  type SubSettlement,
  type SubSettlementModifyParams,
} from 'wechatpay-next'

type RegisteredMerchant = {
  sub_mchid: string
  subject: '小微主体' | '个体工商户' | '企业' | '机关事业单位' | '其他组织'
}
type SavedApplication = Pick<SubSettlementModifyParams, 'sub_mchid' | 'account_type'> & {
  application_no: string
  firstTwo: string
  lastTwo: string
}

/**
 * 使用本服务商或平台进件且已签约的商户记录，以及对应对公或对私银行列表的查询结果。
 * 在本地事务中按服务商、子商户和业务申请去重，审核中禁止新申请，每个子商户每天最多提交 5 次。
 * reserve 仅在首次持久化待提交记录时返回 true。超时且未取得申请号时保留记录，人工核实，禁止重发。
 */
export async function submitSettlementChange(
  partner: PartnerClient,
  merchant: RegisteredMerchant,
  bank: { account_bank: string; need_bank_branch: boolean },
  input: SubSettlementModifyParams,
  store: {
    reserve(subMchId: string): Promise<boolean>
    save(application: SavedApplication): Promise<void>
  },
) {
  const request = { ...input }
  const { sub_mchid, account_type, account_number } = request
  if (merchant.sub_mchid !== sub_mchid) throw new Error('子商户号不匹配')
  if (
    merchant.subject !== '个体工商户' &&
    (merchant.subject === '小微主体') !== (account_type === 'ACCOUNT_TYPE_PRIVATE')
  )
    throw new Error('账户类型与商户主体不匹配')
  if (
    bank.account_bank !== request.account_bank ||
    (bank.need_bank_branch && !request.bank_name && !request.bank_branch_id)
  )
    throw new Error('请核对开户银行及支行')
  if (!(await store.reserve(sub_mchid))) throw new Error('请核实已有申请，勿重复提交')

  const { application_no } = await partner.apply4sub.subMerchants.modifySettlement(request)
  // 保存后即可以原申请号恢复查询。避免将完整账号和户名写入任务记录或日志。
  await store.save({
    sub_mchid,
    application_no,
    account_type,
    firstTwo: account_number.slice(0, 2),
    lastTwo: account_number.slice(-2),
  })
}

/** 从当前服务商的持久化记录获取申请号。审核通过后再核对生效账户及其独立的验证状态。 */
export async function checkSettlementChange(partner: PartnerClient, saved: SavedApplication) {
  const { sub_mchid, application_no, account_type, firstTwo, lastTwo } = saved
  const { subMerchants } = partner.apply4sub
  function check(row: Pick<SubSettlement, 'account_type' | 'account_number'>) {
    // 默认 V1 只暴露首尾各两位，掩码只能辅助核对，无法唯一识别账号。
    if (
      row.account_type !== account_type ||
      row.account_number.slice(0, 2) !== firstTwo ||
      row.account_number.slice(-2) !== lastTwo
    )
      throw new ResponseValidationError('partner.subMerchants.settlement')
  }
  const application = await subMerchants.application.get({ sub_mchid, application_no })
  check(application)
  // AUDITING 和未知状态继续等待，AUDIT_FAIL 先排查驳回原因。
  if (application.verify_result !== 'AUDIT_SUCCESS') return { application }
  const current = await subMerchants.settlement.get({ sub_mchid })
  check(current)
  return { application, current }
}
