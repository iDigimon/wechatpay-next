import type {
  APIPromise,
  PartnerClient,
  SubSettlement,
  SubSettlementApplication,
  SubSettlementGetApplicationParams,
  SubSettlementGetParams,
  SubSettlementModifyParams,
  SubSettlementModifyResponse,
  WeChatPay,
} from 'wechatpay-next'

declare const merchant: WeChatPay
declare const partner: PartnerClient
const { modifySettlement } = partner.apply4sub.subMerchants
const { get } = partner.apply4sub.subMerchants.settlement
const { get: getApplication } = partner.apply4sub.subMerchants.application
const sub_mchid = '1900000109'
const account = { account_bank: '工商银行', account_number: '0123456789012345' }
const request: SubSettlementModifyParams = {
  ...account,
  sub_mchid,
  account_type: 'ACCOUNT_TYPE_PRIVATE',
}
const submission: APIPromise<SubSettlementModifyResponse> = modifySettlement(request)
modifySettlement({
  ...request,
  account_type: 'ACCOUNT_TYPE_BUSINESS',
  account_name: '测试公司',
  account_bank: '其他银行',
  bank_branch_id: '402713354941',
})
const query: SubSettlementGetParams = {
  sub_mchid,
  account_number_rule: 'ACCOUNT_NUMBER_RULE_MASK_V2',
}
const lookup: SubSettlementGetApplicationParams = {
  sub_mchid,
  application_no: (await submission).application_no,
  account_number_rule: 'ACCOUNT_NUMBER_RULE_MASK_V1',
}
const current: APIPromise<SubSettlement> = get(query)
const application: APIPromise<SubSettlementApplication> = getApplication(lookup)
const maskedName: string = (await application).account_name
const finish: string | undefined = (await application).verify_finish_time
void [current, maskedName, finish]
// @ts-expect-error 直连客户端无特约商户管理接口
merchant.apply4sub.subMerchants.settlement.get({ sub_mchid })
// @ts-expect-error 不可使用进件时的 bank_account_type 枚举
modifySettlement({ ...request, account_type: 'BANK_ACCOUNT_TYPE_PERSONAL' })
// @ts-expect-error 必须指定本次修改的子商户号
modifySettlement({ ...account, account_type: 'ACCOUNT_TYPE_PRIVATE' })
// @ts-expect-error 账号必须传数字字符串
modifySettlement({ ...request, account_number: 123456 })
// @ts-expect-error 提交不接受查询掩码
modifySettlement({ ...request, account_number_rule: 'ACCOUNT_NUMBER_RULE_MASK_V1' })
// @ts-expect-error 不允许请求无掩码的银行卡号
get({ sub_mchid, account_number_rule: 'FULL' })
// @ts-expect-error 查询当前账户必须指定子商户
get({})
// @ts-expect-error 当前账户查询不接收申请单号
get({ sub_mchid, application_no: '123' })
// @ts-expect-error 修改申请查询必须传申请单号
getApplication({ sub_mchid })
// @ts-expect-error 申请号不允许传数字
getApplication({ sub_mchid, application_no: 123 })
// @ts-expect-error 申请查询无开户名称输入
getApplication({ ...lookup, account_name: '示例姓名' })
