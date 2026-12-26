import type {
  APIPromise,
  EcommerceSubjectChange,
  EcommerceSubjectChangeCreateParams,
  EcommerceSubjectChangeCreated,
  EcommerceSubjectChangeGetParams,
  EcommerceSubjectChangeLegalPerson,
  EcommerceSubjectChangeOwner,
  EcommerceSubjectChangeRevoked,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const partner: PartnerClient
declare const direct: WeChatPay
declare const saved: EcommerceSubjectChangeGetParams
declare const owner: EcommerceSubjectChangeOwner
const { create, get, revoke } = partner.mchAlterApply.mchSubjectAlterApplyment
const merchant_code = '1900000109'
const out_request_no = 'SHOP1_003'
const apply_id = '20261226000000000000000007001'
const update: EcommerceSubjectChangeCreateParams = {
  merchant_code,
  out_request_no,
  alter_scope: 'ALTER_SCOPE_UBO',
  ubo_info_list: [owner],
}
const accepted: APIPromise<EcommerceSubjectChangeCreated> = create(update)
const maybeId: string | undefined = (await accepted).apply_id
const byNumber: EcommerceSubjectChange = await get({ apply_id })
const byMerchant: APIPromise<EcommerceSubjectChange> = get({ merchant_code, out_request_no })
const status: string = (await get(saved)).state
const rejection: string | undefined = byNumber.audit_reject_detail?.[0]?.reject_reason
const withdraw: EcommerceSubjectChangeRevoked = await revoke({ apply_id })
const result: 'SUCCESS' | 'FAIL' = withdraw.result
const agent: EcommerceSubjectChangeLegalPerson = {
  id_holder_type: 'SUPER',
  authorize_letter_copy: 'mediaId',
}
void [maybeId, byMerchant, status, rejection, result, agent]

// @ts-expect-error 仅向合作伙伴提供
direct.mchAlterApply.mchSubjectAlterApplyment.get({ apply_id })
// @ts-expect-error 业务编号和商户号必须成对出现
get({ out_request_no })
// @ts-expect-error 商户号不能单独查单
get({ merchant_code })
// @ts-expect-error 编号不可混用
get({ merchant_code, out_request_no, apply_id })
// @ts-expect-error 业务申请编号不能与单号共用
get({ out_request_no, apply_id })
// @ts-expect-error 撤销只接受微信支付申请单号
revoke({ merchant_code, out_request_no })
// @ts-expect-error 单号保留原文
revoke({ apply_id: 1234 })
// @ts-expect-error 修改范围为固定枚举
create({ ...update, alter_scope: 'UBO' })
// @ts-expect-error 不接受其他商户身份参数
create({ ...update, sub_mchid: merchant_code })
// @ts-expect-error 经办人必须提供说明函
const missing: EcommerceSubjectChangeLegalPerson = { id_holder_type: 'SUPER' }
// @ts-expect-error 法人必须提交证件资料
const missingIdentity: EcommerceSubjectChangeLegalPerson = { id_holder_type: 'LEGAL' }
// @ts-expect-error 经办人不能传法人证件号码
const mixed: EcommerceSubjectChangeLegalPerson = { ...agent, card_number: 'X123' }
// @ts-expect-error 申请单号可省略
const assumedId: string = (await accepted).apply_id
void [missing, missingIdentity, mixed, assumedId]
