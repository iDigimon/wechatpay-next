import type {
  APIPromise,
  LegacyCancellationApplication,
  LegacyCancellationCreateParams,
  LegacyCancellationImage,
  LegacyCancellationWithdrawal,
  LegacyCancellationWithdrawalCreated,
  LegacyCancellationWithdrawalCreateParams,
  PartnerClient,
  PartnerEcommerceAccountCancelApplicationsResource,
  PartnerMchOperateRiskWithdrawlApplyResource,
  WeChatPay,
} from 'wechatpay-next'
import {
  uploadLegacyForms,
  submitLegacyCancellation,
  submitLegacyWithdrawal,
  checkLegacyWithdrawal,
} from '../../examples/legacy-cancellation.js'

declare const platform: PartnerClient
declare const provider: PartnerClient
declare const direct: WeChatPay
const api = platform.ecommerce.account
  .cancelApplications satisfies PartnerEcommerceAccountCancelApplicationsResource
const withdrawals = platform.mchOperate.risk
  .withdrawlApply satisfies PartnerMchOperateRiskWithdrawlApplyResource
const file = { filename: 'form.png', file: Buffer.from('form') }
const form = {
  application_type: 'SP_CANCEL_ACCOUNT_APPLICATION',
  application_media_id: 'sp',
} as const
const sub = {
  application_type: 'SUB_CANCEL_ACCOUNT_APPLICATION',
  application_media_id: 'sub',
} as const
const sub_mchid = '1900000109'
const out_apply_no = 'A20261226001'
const original = {
  sub_mchid,
  out_apply_no,
  application_info: [form, sub],
} satisfies LegacyCancellationCreateParams
api.create(original) satisfies APIPromise<LegacyCancellationApplication>
api.create({ ...original, application_info: [sub, form] })
api.media(file) satisfies APIPromise<LegacyCancellationImage>
provider.ecommerce.account.cancelApplications.get({
  out_apply_no,
}) satisfies APIPromise<LegacyCancellationApplication>
const uploaded = await uploadLegacyForms(platform, file, file)
api.create({ ...original, application_info: uploaded })
submitLegacyCancellation(platform, provider, original, async () => true)
// @ts-expect-error 普通商户无平台旧注销入口
void direct.ecommerce.account.cancelApplications
// @ts-expect-error 上传由 SDK 生成 meta
api.media({ ...file, meta: {} })
// @ts-expect-error 缺少第二份材料
api.create({ ...original, application_info: [form] })
// @ts-expect-error 不能重复使用平台表单
api.create({ ...original, application_info: [form, form] })
api.create({
  ...original,
  // @ts-expect-error 废弃的材料类型
  application_info: [{ ...form, application_type: 'SP_MERCHANT_APPLICATION' }, sub],
})
// @ts-expect-error 查询注销不接受提现申请单号
api.get({ out_request_no: 'W1' })
// @ts-expect-error 新旧流程请求字段不同
platform.ecommerce.account.applyCancelWithdraw.create(original)
const account = {
  account_name: '李四',
  account_bank: '其他银行',
  bank_name: '示例支行',
  account_number: '6100000000000000',
}
const corporate = { account_type: 'ACCOUNT_TYPE_CORPORATE', bank_account_info: account } as const
const identity = {
  id_doc_type: 'IDENTIFICATION_TYPE_IDCARD',
  identification_name: '李四',
  identification_no: '110101199001010010',
} as const
const personal = {
  account_type: 'ACCOUNT_TYPE_PERSONAL',
  bank_account_info: account,
  identity_info: identity,
} as const
const source = {
  sub_mchid,
  out_request_no: 'B20261226001',
  amount: 125,
  out_account_type: 'MARGIN_ACCOUNT',
} as const
const business = {
  ...source,
  payee_type: 'CONTRIBUTION_MERCHANT',
  payee_mchid: sub_mchid,
  payee_info: corporate,
} satisfies LegacyCancellationWithdrawalCreateParams
const person = {
  ...source,
  payee_type: 'INDIVIDUAL',
  payee_info: personal,
  proof_media_list: {
    proof_payee_media: [{ proof_media_type: 'PAYEE_ID_CARD', proof_media: 'photo' }],
  },
} satisfies LegacyCancellationWithdrawalCreateParams
withdrawals.create(person) satisfies APIPromise<LegacyCancellationWithdrawalCreated>
withdrawals.create({ ...person, additional_materials: { additional_media: ['proof1', 'proof2'] } })
// @ts-expect-error 旧流程补充材料是包含图片列表的对象，不能传新流程的数组
withdrawals.create({ ...person, additional_materials: ['proof1'] })
withdrawals.create(business)
withdrawals.create({
  ...business,
  payee_type: 'SERVICE_PROVIDER_MERCHANT',
  payee_mchid: '1900000001',
})
withdrawals.create({
  ...business,
  payee_type: 'OTHER_MERCHANT',
  payee_mchid: '1900000110',
  payee_info: personal,
})
submitLegacyWithdrawal(platform, provider, original, person, async () => true)
checkLegacyWithdrawal(platform, source)
const { get } = withdrawals
get({ out_request_no: 'B1' }) satisfies APIPromise<LegacyCancellationWithdrawal>
const { data } = await get({ applyment_id: '00001' }).withResponse()
data.withdrawl_apply.state satisfies
  'SUBMITTED' | 'PASSED' | 'PAY_SUCCEED' | 'PAY_FAILED' | 'REJECTED' | 'BANK_REFUNDED'
// @ts-expect-error 平台只能对公收款
withdrawals.create({ ...business, payee_type: 'SERVICE_PROVIDER_MERCHANT', payee_info: personal })
// @ts-expect-error 非个人收款必须指定收款商户号
withdrawals.create({ ...source, payee_type: 'OTHER_MERCHANT', payee_info: corporate })
// @ts-expect-error 个人收款不得指定商户号
withdrawals.create({ ...person, payee_mchid: sub_mchid })
// @ts-expect-error 个人收款仅支持对私银行卡
withdrawals.create({ ...person, payee_info: corporate })
// @ts-expect-error 个人收款必须提供对应函件
withdrawals.create({ ...source, payee_type: 'INDIVIDUAL', payee_info: personal })
withdrawals.create({
  ...person,
  proof_media_list: {
    proof_payee_media: [
      // @ts-expect-error 废弃附件不可提交
      { proof_media_type: 'WECHAT_PAY_WITHDRAWAL_APPLICATION_TYPE_2', proof_media: 'x' },
    ],
  },
})
withdrawals.create({
  ...person,
  // @ts-expect-error 对私必须有证件
  payee_info: { account_type: 'ACCOUNT_TYPE_PERSONAL', bank_account_info: account },
})
withdrawals.create({
  ...person,
  payee_info: {
    ...personal,
    // @ts-expect-error 旧流程使用 IDCARD，不能套用新流程 ID_CARD
    identity_info: { ...identity, id_doc_type: 'IDENTIFICATION_TYPE_ID_CARD' },
  },
})
withdrawals.create({
  ...person,
  // @ts-expect-error 开户行全称与联行号二选一
  payee_info: { ...personal, bank_account_info: { ...account, bank_branch_id: '123' } },
})
// @ts-expect-error 出款账户不含手续费户
withdrawals.create({ ...business, out_account_type: 'TRADE_FEE_ACCOUNT' })
// @ts-expect-error 提现金额以分传数字
withdrawals.create({ ...business, amount: '125' })
// @ts-expect-error 必须有一项定位单号
get({})
// @ts-expect-error 单号互斥
get({ out_request_no: 'A', applyment_id: 'B' })
// @ts-expect-error 微信申请单号保持字符串
get({ applyment_id: 123 })
