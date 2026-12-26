import type {
  APIPromise,
  EcommerceApplication,
  EcommerceApplicationCreated,
  EcommerceApplicationCreateParams,
  EcommerceApplicationGetParams,
  EcommerceApplicationRevoked,
  EcommerceApplicationRevokeParams,
  EcommerceApplicationContact,
  EcommerceApplicationSales,
  PartnerClient,
  PartnerEcommerceApplicationsResource,
  WeChatPay,
} from 'wechatpay-next'

declare const partner: PartnerClient
declare const merchant: WeChatPay
declare const params: EcommerceApplicationCreateParams
declare const byQuery: EcommerceApplicationGetParams
declare const byRevoke: EcommerceApplicationRevokeParams
const { create, get, revoke }: PartnerEcommerceApplicationsResource = partner.ecommerce.applications
const out_request_no = 'EC_123'
const applyment_id = '9223372036854775807'
const created: APIPromise<EcommerceApplicationCreated> = create(params)
const receipt: EcommerceApplicationRevoked = await revoke({ applyment_id })
const byNumber: EcommerceApplication = await get({ applyment_id: 123 })
const byNo: APIPromise<EcommerceApplication> = get({ out_request_no })
get(byQuery)
revoke({ out_request_no })
revoke(byRevoke)
const id: string | number = receipt.applyment_id
const amount: number | undefined = byNumber.account_validation?.pay_amount
const number: string | undefined = byNumber.account_validation?.account_no
const legal: EcommerceApplicationContact = {
  contact_type: '65',
  contact_name: '张三',
  mobile_phone: '13800000001',
}
const sales: EcommerceApplicationSales = { store_name: '示例商家', store_qr_code: 'mediaQr' }
void [created, byNo, id, amount, number, sales]
// @ts-expect-error 直连客户端不支持平台二级商户进件
merchant.ecommerce.applications.get({ applyment_id })
// @ts-expect-error 平台申请使用 out_request_no
get({ business_code: 'B3' })
// @ts-expect-error 普通特约商户查询不能混用平台申请参数
partner.subMerchants.applications.get({ out_request_no })
// @ts-expect-error 两种查询编号互斥
get({ out_request_no, applyment_id })
// @ts-expect-error 撤销必须指定原单
revoke({})
// @ts-expect-error 撤销两种编号互斥
revoke({ out_request_no, applyment_id })
// @ts-expect-error 撤销只传路径参数
revoke({ applyment_id, sub_mchid: '123' })
// @ts-expect-error 申请单号不能是 BigInt
get({ applyment_id: 42n })
// @ts-expect-error 平台商户号由签名身份决定
create({ ...params, sp_mchid: '1900000001' })
// @ts-expect-error 经办人须填写证件号码等资料
const contact: EcommerceApplicationContact = { ...legal, contact_type: '66' }
// @ts-expect-error 店铺链接与二维码互斥
const invalid: EcommerceApplicationSales = { ...sales, store_url: 'https://shop.example' }
// @ts-expect-error 资质为 JSON 数组字符串
create({ ...params, qualifications: ['media'] })
// @ts-expect-error 企业需提供营业执照
create({
  out_request_no,
  organization_type: '2',
  account_info: params.account_info,
  merchant_shortname: '示例商家',
  contact_info: legal,
  sales_scene_info: sales,
})
// @ts-expect-error 个人卖家须提供声明
create({
  out_request_no,
  organization_type: '2500',
  account_info: params.account_info,
  id_card_info: params.id_card_info!,
  merchant_shortname: '示例商家',
  contact_info: legal,
  sales_scene_info: sales,
})
void [contact, invalid]
