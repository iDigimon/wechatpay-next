import type {
  BankBranch,
  BankInfo,
  BankListParams,
  PartnerClient,
  SubSettlementModifyParams,
} from 'wechatpay-next'

type Page<T> = { total_count: number; count: number; data?: T[] }

// 用本次实际条数推进偏移量，始终请求同一接口。支行示例中的 links 可能缺少城市编码。
async function collect<T>(load: (params: BankListParams) => Promise<Page<T>>) {
  const rows: T[] = []
  let total: number | undefined
  do {
    const page = await load({ offset: rows.length, limit: 100 })
    total ??= page.total_count
    if (total !== page.total_count || (page.count === 0 && rows.length < total))
      throw new Error('银行列表发生变化或分页中断，请稍后重新获取')
    rows.push(...(page.data ?? []))
  } while (rows.length < total)
  return rows
}

/** 普通服务商按账户类型缓存银行快照。定期刷新，整批读取成功后再替换本地数据。 */
export function refreshBanks(
  partner: PartnerClient,
  accountType: SubSettlementModifyParams['account_type'],
) {
  const { personalBanking, corporateBanking } = partner.capital.capitalLhh.banks
  return collect<BankInfo>(
    accountType === 'ACCOUNT_TYPE_PRIVATE' ? personalBanking : corporateBanking,
  )
}

/**
 * 使用银行别名编码检索支行。提交结算申请时使用 account_bank，并按需填写支行联行号或全称。
 * 缓存键须包含银行别名编码和城市编码，切勿将同一开户银行下不同别名的支行混用。
 */
export async function refreshBranches(partner: PartnerClient, bank: BankInfo, city_code: number) {
  if (!bank.need_bank_branch) return []
  const { bank_alias_code, account_bank_code, account_bank } = bank
  return collect<BankBranch>(async (page) => {
    const result = await partner.capital.capitalLhh.banks.branches({
      bank_alias_code,
      city_code,
      ...page,
    })
    if (result.account_bank_code !== account_bank_code || result.account_bank !== account_bank)
      throw new Error('开户银行与原银行列表不符，请先刷新银行列表')
    return result
  })
}
