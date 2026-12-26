import type {
  APIPromise,
  BankBranch,
  BankBranchList,
  BankBranchListParams,
  BankInfo,
  BankList,
  BankListParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const partner: PartnerClient
declare const merchant: WeChatPay
const { personalBanking, corporateBanking, branches } = partner.capital.capitalLhh.banks
const page: BankListParams = { limit: 100 }
const params: BankBranchListParams = {
  ...page,
  bank_alias_code: '001234',
  city_code: 10,
  offset: 100,
}
const banks: APIPromise<BankList> = personalBanking(page)
const companies: APIPromise<BankList> = corporateBanking({ ...page, offset: 0 })
const result: APIPromise<BankBranchList> = branches(params)
const bank: BankInfo | undefined = (await banks).data?.[0]
const branch: BankBranch | undefined = (await result).data?.[0]
const code: string = (await result).bank_alias_code
const display: string | undefined = bank?.bank_alias
const id: string | undefined = branch?.bank_branch_id
void [companies, code, display, id]

// @ts-expect-error 普通商户不提供服务商银行列表
merchant.capital.capitalLhh.banks.personalBanking(page)
// @ts-expect-error 必须指定每页条数
personalBanking({ offset: 0 })
// @ts-expect-error 分页参数使用整数
corporateBanking({ ...page, offset: '10' })
// @ts-expect-error 银行列表不接受自行拼装的筛选字段
corporateBanking({ ...page, account_bank: '其他银行' })
// @ts-expect-error 支行按银行别名编码查询，不能传开户银行编码
branches({ ...page, account_bank_code: 1099, city_code: 10 })
// @ts-expect-error 别名编码使用数字字符串以保留前导零
branches({ ...params, bank_alias_code: 123 })
// @ts-expect-error 支行查询必须指定城市
branches({ ...page, bank_alias_code: '123' })
// @ts-expect-error 城市编码为整数
branches({ ...params, city_code: '10' })
