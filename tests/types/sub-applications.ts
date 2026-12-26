import type {
  APIPromise,
  PartnerClient,
  SubApplication,
  SubApplicationContact,
  SubApplicationCreated,
  SubApplicationCreateParams,
  SubApplicationGetParams,
  SubApplicationMp,
  SubApplicationSales,
  SubApplicationSubject,
  WeChatPay,
} from 'wechatpay-next'

declare const partner: PartnerClient
declare const merchant: WeChatPay
declare const params: SubApplicationCreateParams
declare const selector: SubApplicationGetParams
const { create, get } = partner.subMerchants.applications
const business_code = '1900000001_shop_001'
const applyment_id = 2000002124775691
const submitted: APIPromise<SubApplicationCreated> = create(params)
const byCode: APIPromise<SubApplication> = get({ business_code })
const byNumber: SubApplication = await get({ applyment_id })
const byString: SubApplication = await get({ applyment_id: '9223372036854775807' })
const row: SubApplication = await get(selector)
const id: string | number = row.applyment_id
const reason: string | undefined = row.audit_detail?.[0]?.reject_reason
const sales: SubApplicationSales = {
  sales_scenes_type: ['SALES_SCENES_MP'],
  mp_info: { mp_sub_appid: 'wxExample', mp_pics: ['media1'] },
}
const contact: SubApplicationContact = {
  contact_type: 'LEGAL',
  contact_name: '李四',
  contact_email: 'test@example.com',
  mobile_phone: '13800000001',
}
void [submitted, byCode, byNumber, byString, id, reason, sales, contact]
// @ts-expect-error 直连商户不支持特约商户进件
merchant.subMerchants.applications.create(params)
// @ts-expect-error 服务商号只用于身份签名
create({ ...params, sp_mchid: '123' })
// @ts-expect-error 申请前没有子商户号
create({ ...params, sub_mchid: '123' })
// @ts-expect-error 申请单号由微信支付生成
create({ ...params, applyment_id })
// @ts-expect-error 查询必须指定一个编号
get({})
// @ts-expect-error 查询只能指定一个编号
get({ business_code, applyment_id })
// @ts-expect-error 不接受 BigInt
get({ applyment_id: 42n })
// @ts-expect-error 经办人须提供证件与有效期
const incomplete: SubApplicationContact = { ...contact, contact_type: 'SUPER' }
// @ts-expect-error 企业必须提供营业执照
const company: SubApplicationSubject = {
  subject_type: 'SUBJECT_TYPE_ENTERPRISE',
  identity_info: {},
}
// @ts-expect-error 公众号二选一
const mp: SubApplicationMp = { mp_appid: 'wxA', mp_sub_appid: 'wxB', mp_pics: ['media1'] }
// @ts-expect-error 经营场景枚举封闭
const unsupported: SubApplicationSales = { sales_scenes_type: ['STORE'] }
// @ts-expect-error 活动费率必须使用信用卡与非信用卡两个独立字段
create({ ...params, settlement_info: { ...params.settlement_info, activities_rate: '0.54' } })
void [incomplete, company, mp, unsupported]
