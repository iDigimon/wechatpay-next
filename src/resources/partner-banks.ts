import type { BankBranchList, BankList } from '../generated/models.js'

/** 平台验签、字段校验通过后，以本次请求的筛选条件和分页参数为准。 */
export function matchesBankList(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
): boolean {
  const page = data as BankList | BankBranchList
  if (
    page.offset !== (params.offset ?? 0) ||
    page.count !== (page.data?.length ?? 0) ||
    typeof params.limit !== 'number' ||
    page.count > params.limit ||
    page.count > Math.max(0, page.total_count - page.offset)
  )
    return false
  // 支行的 links 示例不含 city_code。只核对正文中实际回传的条件，不解析或跟随分页链接。
  return (
    model !== 'BankBranchList' ||
    (page.bank_alias_code === params.bank_alias_code &&
      (page.city_code === undefined || page.city_code === params.city_code))
  )
}
