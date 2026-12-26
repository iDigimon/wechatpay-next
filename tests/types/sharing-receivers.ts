import type {
  APIPromise,
  PartnerClient,
  PartnerProfitSharingReceiverAddParams,
  PartnerProfitSharingReceiverAddResponse,
  ProfitSharingReceiverAddParams,
  ProfitSharingReceiverDeleteResponse,
  WeChatPay,
} from 'wechatpay-next'

declare const client: WeChatPay
declare const partner: PartnerClient
const merchant = { type: 'MERCHANT_ID', account: '190001001' } as const
const person = { type: 'PERSONAL_OPENID', account: 'synthetic-openid' } as const
const owner = {
  type: 'PERSONAL_SUB_OPENID',
  account: 'synthetic-sub-openid',
  sub_mchid: '1900000109',
} as const
const sub = { ...owner, sub_appid: 'wxSub' }
const { add, delete: remove } = client.profitSharing.receivers
const supplier: ProfitSharingReceiverAddParams = {
  ...merchant,
  name: '测试供应商',
  relation_type: 'SUPPLIER',
}
const personal: PartnerProfitSharingReceiverAddParams = {
  ...sub,
  relation_type: 'CUSTOM',
  custom_relation: '代理商',
}
const result: APIPromise<PartnerProfitSharingReceiverAddResponse> =
  partner.profitSharing.receivers.add(personal)
const deleted: APIPromise<ProfitSharingReceiverDeleteResponse> = remove(merchant)
const name: string | undefined = (await add(supplier)).name
void [result, deleted, name]
add({ ...person, relation_type: 'STAFF' })
add({ ...person, relation_type: 'CUSTOM', custom_relation: '店长', name: '示例用户' })
partner.profitSharing.receivers.add({
  ...supplier,
  sub_mchid: '1900000109',
  relation_type: 'SERVICE_PROVIDER',
})
partner.profitSharing.receivers.add({ ...person, sub_mchid: '1900000109', relation_type: 'USER' })
partner.profitSharing.receivers.delete(sub)
// @ts-expect-error 商户接收方须填写全称
add({ ...merchant, relation_type: 'STORE' })
// @ts-expect-error 服务商添加商户接收方时也须填写全称
partner.profitSharing.receivers.add({
  ...merchant,
  sub_mchid: '1900000109',
  relation_type: 'PARTNER',
})
// @ts-expect-error CUSTOM 需要说明
add({ ...person, relation_type: 'CUSTOM' })
// @ts-expect-error 非自定义关系不能提供自定义说明
add({ ...person, relation_type: 'SUPPLIER', custom_relation: '店长' })
// @ts-expect-error 直连不能使用服务商关系类型
add({ ...supplier, relation_type: 'SERVICE_PROVIDER' })
// @ts-expect-error 子商户应用 OpenID 仅限服务商
remove(sub)
// @ts-expect-error 添加缺少子商户号
partner.profitSharing.receivers.add(supplier)
// @ts-expect-error 删除缺少子商户号
partner.profitSharing.receivers.delete(merchant)
// @ts-expect-error 即使指定姓名，子商户应用 OpenID 仍需子商户 AppID
partner.profitSharing.receivers.add({ ...owner, relation_type: 'STORE_OWNER', name: '测试店主' })
// @ts-expect-error 删除子商户应用 OpenID 也需要子商户 AppID
partner.profitSharing.receivers.delete(owner)
// @ts-expect-error 由 SDK 注入应用 ID
add({ ...supplier, appid: 'wxOverride' })
// @ts-expect-error 删除无需提供姓名
remove({ ...person, name: '不应发送' })
