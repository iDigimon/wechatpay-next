import type {
  APIPromise,
  EcommerceCancellation,
  EcommerceCancellationCreated,
  EcommerceCancellationCreateParams,
  EcommerceCancellationEligibility,
  EcommerceSubjectList,
  EcommerceSubjectListParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'
declare const platform: PartnerClient
declare const provider: PartnerClient
declare const direct: WeChatPay

const { create, get } = platform.ecommerce.account.applyCancelWithdraw
const sub_mchid = '1900000109'
const byOut = { out_request_no: 'P20261226001' }
const byId = { applyment_id: 'X20261226001' }
const base = { sub_mchid, ...byOut }
const eligible: APIPromise<EcommerceCancellationEligibility> =
  provider.ecommerce.account.applyCancelWithdraw.validateCancel({ sub_mchid })
const bank_account_info = {
  account_name: '李四',
  account_bank: '示例银行',
  account_number: '6100000000000000',
}
const identity_info = {
  id_doc_type: 'IDENTIFICATION_TYPE_ID_CARD',
  identification_name: '李四',
  identification_no: '110101199001010010',
} as const
const individual = { account_type: 'ACCOUNT_TYPE_PERSONAL', bank_account_info } as const
const corporate = { account_type: 'ACCOUNT_TYPE_CORPORATE', bank_account_info } as const
const application: EcommerceCancellationCreateParams = {
  ...base,
  withdraw: 'APPLY_WITHDRAW',
  payee_info: { ...individual, identity_info },
  proof_medias: [{ proof_media_type: 'WITHDRAWAL_APPLICATION', proof_media: 'mediaId' }],
  additional_materials: ['otherMedia'],
}
const submitted: APIPromise<EcommerceCancellationCreated> = create(application)
create({ ...base, withdraw: 'APPLY_WITHDRAW', payee_info: corporate })
create({ ...base, withdraw: 'NOT_APPLY_WITHDRAW' })
create(base)
const requestId: string | undefined = (await submitted).applyment_id
const result: APIPromise<EcommerceCancellation> = get(byOut)
const sub: string = (await get(byId)).sub_mchid
const state: EcommerceCancellation['cancel_state'] = (await result).cancel_state
const { subjectSubMerchants: listSubMerchants } = platform.ecommerce
const subject: EcommerceSubjectListParams = {
  organization_type: 'SUBJECT_TYPE_INSTITUTIONS_CLONED',
  cert_number: 'TEST01',
}
const page: APIPromise<EcommerceSubjectList> = listSubMerchants({
  ...subject,
  limit: 10,
  offset: 0,
})
const sign: string = (await page).data[0]!.sign_time
void [eligible, requestId, sub, state, sign]
// @ts-expect-error 平台收付通接口只在合作伙伴客户端提供
direct.ecommerce.account.applyCancelWithdraw.create(base)
// @ts-expect-error 必填申请单号
create({ sub_mchid })
// @ts-expect-error 提现必须提交银行账户
create({ ...base, withdraw: 'APPLY_WITHDRAW' })
// @ts-expect-error 仅注销不能填写收款账户
create({ ...base, withdraw: 'NOT_APPLY_WITHDRAW', payee_info: corporate })
// @ts-expect-error 省略提现标记时不能提供收款账户
create({ ...base, payee_info: corporate })
// @ts-expect-error 对私账户需要开户人证件
create({ ...base, withdraw: 'APPLY_WITHDRAW', payee_info: individual })
// @ts-expect-error 对公账户不接收对私证件信息
create({ ...base, withdraw: 'APPLY_WITHDRAW', payee_info: { ...corporate, identity_info } })
// @ts-expect-error 注销单号不是进件单号，必须使用字符串
get({ applyment_id: 123 })
// @ts-expect-error 只接受一种申请标识
get({ ...byOut, ...byId })
// @ts-expect-error 注销进度查询不接受单个商户号
get({ sub_mchid })
// @ts-expect-error 资格接口只按子商户号查询
provider.ecommerce.account.applyCancelWithdraw.validateCancel(byOut)
// @ts-expect-error 主体证件号码必填
listSubMerchants({ organization_type: 'SUBJECT_TYPE_ENTERPRISE' })
// @ts-expect-error 事业单位类型使用接口声明的枚举
listSubMerchants({ ...subject, organization_type: 'SUBJECT_TYPE_INSTITUTIONS' })
// @ts-expect-error 只允许整数分页参数
listSubMerchants({ ...subject, offset: '0' })
