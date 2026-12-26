import type {
  APIPromise,
  BrandApplication,
  BrandApplicationCertificate,
  BrandApplicationReceipt,
  BrandAuthority,
  BrandCardCustomerService,
  BrandCardLink,
  BrandCardLinkCanceled,
  BrandCardLinkCreated,
  BrandCardPreview,
  BrandStore,
  PartnerBrandResource,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const provider: PartnerClient
declare const merchant: WeChatPay
const { applyments: applications } = provider.brand satisfies PartnerBrandResource
const { cardConfigs: cards } = provider.brand.card
const { brandStores: stores } = provider.brand.partner.store
const { productAuthorities: authorities } = provider.brandBasic.partner.brands
const business_code = 'DEMO_001'
const applyment_id = '9007199254740993'
const brand_id = '787878'
const account = { brand_id, business_code }
const store = { brand_id, store_id: '001' }
const location = { address_code: '440305', address_detail: '示例路一号' }
const basic = { business_code, brand_basic_info: { brand_name: '云茶', brand_logo: 'mediaA' } }
const certificate = {
  name: '云茶',
  number: 'A901',
  holder: '云茶公司',
  international_class: '30',
  valid_end_time: '2099-01-01',
  certificate_list: ['img1'],
} satisfies BrandApplicationCertificate
const trademark = {
  trademark_exists: 'TRADEMARK_EXISTS',
  trademark_registration_certificate: certificate,
} as const
applications.create({
  ...basic,
  trademark,
  sub_mchid: '1234',
}) satisfies APIPromise<BrandApplicationReceipt>
applications.get({ business_code }) satisfies APIPromise<BrandApplication>
applications.get({ applyment_id }) satisfies APIPromise<BrandApplication>
applications.cancelApplyment({ business_code }) satisfies APIPromise<BrandApplicationReceipt>
// @ts-expect-error 品牌入驻只在服务商入口
void merchant.brand.applyments
// @ts-expect-error 必须传入超管与主体，或复用有收单关系的子商户
applications.create({ ...basic, trademark })
applications.create({
  ...basic,
  sub_mchid: '123',
  // @ts-expect-error 有商标时必须提供注册证
  trademark: { trademark_exists: 'TRADEMARK_EXISTS' },
})
// @ts-expect-error 单图和多图互斥
const duplicated: BrandApplicationCertificate = { ...certificate, certificate: 'old' }
// @ts-expect-error 授权书还须提供授权截止时间
const noExpiry: BrandApplicationCertificate = { ...certificate, license_list: ['L001'] }
void duplicated
void noExpiry
// @ts-expect-error 业务申请编号和申请单号二选一
applications.get({ business_code, applyment_id })
// @ts-expect-error 品牌申请单号是数字字符串
applications.cancelApplyment({ applyment_id: 12345 })

const phone = {
  customer_service_type: 'SERVICE_PHONE',
  customer_service_phone: '12345678',
} as const
cards.create({
  ...account,
  brand_customer_service: phone,
  service_list: [],
}) satisfies APIPromise<BrandCardPreview>
cards.previewUrl({ brand_id, applyment_id }) satisfies APIPromise<BrandCardPreview>
cards
  .publish({
    ...account,
    publish_type: 'SCHEDULED_PUBLISH',
    scheduled_publish_time: '2030-02-01T06:00:00Z',
  })
  .then((row) => {
    if (row.publish_type === 'SCHEDULED_PUBLISH') row.scheduled_publish_time satisfies string
  })
cards.cancelApplyment(account).then((row) => row.applyment_state satisfies 'CANCELED')
// @ts-expect-error 自建小程序客服必须有小程序标识和路径
const wrongCustomerService: BrandCardCustomerService = {
  customer_service_type: 'CUSTOMIZE_MP',
  appid: 'wx1',
}
void wrongCustomerService
// @ts-expect-error 发布方式为预约时须提交计划发布时间
cards.publish({ ...account, publish_type: 'SCHEDULED_PUBLISH' })
// @ts-expect-error 立即发布不允许传定时时间
cards.publish({
  ...account,
  publish_type: 'IMMEDIATE_PUBLISH',
  scheduled_publish_time: '2030-02-01T06:00:00Z',
})
// @ts-expect-error 名片查询须指定业务编号或申请单号
cards.get({ brand_id })
// @ts-expect-error 名片申请不能同时提供业务编号和申请单号
cards.cancelApplyment({ ...account, applyment_id })
provider.brand.card.cardLinks.create({
  ...account,
  payment_scene: 'MINI_PROGRAM',
  appid: 'wx1',
  card_link_mchid: '123',
}) satisfies APIPromise<BrandCardLinkCreated>
provider.brand.card.cardLinks.get(account) satisfies APIPromise<BrandCardLink>
provider.brand.card.cardLinks.cancelApplyment(account) satisfies APIPromise<BrandCardLinkCanceled>
provider.brand.card.cardLinks.unbindCardLink({
  brand_id,
  payment_scene: 'PAYMENT_CODE',
  card_link_mchid: '123',
})
// @ts-expect-error 支付分场景必须指定服务 ID
provider.brand.card.cardLinks.create({ ...account, payment_scene: 'PAYMENT_SCORE' })
// @ts-expect-error APP 场景不允许指定商户号
provider.brand.card.cardLinks.unbindCardLink({
  brand_id,
  payment_scene: 'APP',
  appid: 'wx1',
  card_link_mchid: '123',
})
// @ts-expect-error 付款码场景不能使用 AppID 解除连接
provider.brand.card.cardLinks.unbindCardLink({
  brand_id,
  payment_scene: 'PAYMENT_CODE',
  appid: 'wx1',
})

stores.create({ brand_id, store_address: location }) satisfies APIPromise<BrandStore>
stores.get(store) satisfies APIPromise<BrandStore>
stores.update({ ...store, store_business: { service_phone: '12345678' } })
stores.delete(store) satisfies APIPromise<void>
stores.close(store)
stores.resume(store)
authorities.get({ brand_id }) satisfies APIPromise<BrandAuthority>
// @ts-expect-error 不允许空修改
stores.update(store)
// @ts-expect-error 空的营业信息不能作为更新
stores.update({ ...store, store_business: {} })
// @ts-expect-error 门店删除也必须指定品牌
stores.delete({ store_id: '001' })
// @ts-expect-error 门店状态查询须使用营业状态
stores.list({ brand_id, store_state: 'PROCESSING' })
// @ts-expect-error 使用品牌 ID 查询授权，不能使用品牌商户号
authorities.get({ brand_mchid: '123' })
