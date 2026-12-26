import {
  PartnerClient,
  WeChatPay,
  type APIPromise,
  type PartnerClientOptions,
  type ClientOptions,
  type PartnerType,
  type PartnerMedia,
  type InactiveVerification,
  type InactiveVerificationCreated,
} from 'wechatpay-next'

declare const credentials: ClientOptions
const partnerType: PartnerType = 'platform'
const options: PartnerClientOptions = { ...credentials, partnerType }
const platform = new PartnerClient(options)
const partner = new PartnerClient(credentials)
const direct = new WeChatPay(credentials)
const { upload, videoUpload } = partner.merchant.media
const material: APIPromise<PartnerMedia> = upload({ filename: 'paper.pdf', file: Buffer.alloc(5) })
const video: APIPromise<PartnerMedia> = videoUpload({
  filename: 'shop.mp4',
  file: new Uint8Array(5),
})
const sub_mchid = '1900000109'
const started: APIPromise<InactiveVerificationCreated> =
  platform.compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid })
const status: APIPromise<InactiveVerification> =
  platform.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get({
    sub_mchid,
    verification_id: (await started).verification_id,
  })
const failure: string | undefined = (await status).fail_reason
void [material, video, failure]
// @ts-expect-error 普通商户没有此上传入口
direct.merchant.media.upload({ filename: 'shop.png', file: new Uint8Array(5) })
// @ts-expect-error 普通商户没有平台商户核实入口
direct.compliance.inactiveMerchantIdentityVerification.merchants.create({ sub_mchid })
// @ts-expect-error 角色名称必须有效
new PartnerClient({ ...credentials, partnerType: 'partner' })
// @ts-expect-error 普通商户不能配置平台身份
new WeChatPay({ ...credentials, partnerType })
// @ts-expect-error 不能把 URL 或本地路径当作文件字节
upload({ filename: 'shop.png', file: 'shop.png' })
// @ts-expect-error 视频也须提供文件名
videoUpload({ file: Buffer.alloc(4) })
// @ts-expect-error 摘要由 SDK 计算
upload({ filename: 'shop.png', file: Buffer.alloc(4), sha256: 'override' })
// @ts-expect-error 必须指定子商户
platform.compliance.inactiveMerchantIdentityVerification.merchants.create({})
// @ts-expect-error 查询需要核实单号
platform.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get({ sub_mchid })
platform.compliance.inactiveMerchantIdentityVerification.merchants.verifications.get({
  sub_mchid,
  // @ts-expect-error 保留编号原文
  verification_id: 1,
})
