import {
  Client,
  PartnerClient,
  V3Credentials,
  type V3CredentialsOptions,
  type ClientOptions,
  type PartnerClientOptions,
  type MedicalOrder,
  type PartnerMedicalOrder,
  type MedicalPaymentLaunchResult,
} from 'wechatpay-next/v3'
import type {
  ClientOptions as LegacyOptions,
  WeChatPay,
  PartnerClient as LegacyPartner,
} from 'wechatpay-next'

declare const input: V3CredentialsOptions
declare const legacy: WeChatPay
declare const legacyPartner: LegacyPartner
declare const flat: LegacyOptions

const credentials = new V3Credentials(input)
const options: ClientOptions = { credentials, timeout: 1000, maxRetries: 0 }
const partnerOptions: PartnerClientOptions = { ...options, partnerType: 'platform' }
const merchant = new Client(options)
const partner = new PartnerClient(partnerOptions)
legacy satisfies Client
legacyPartner satisfies PartnerClient
merchant.frontend.payment({ channel: 'jsapi', prepay_id: 'p' })
partner.frontend.payment({ channel: 'jsapi', prepay_id: 'p', sub_appid: 'wxsub' })
declare const medical: MedicalOrder
declare const partnerMedical: PartnerMedicalOrder
const { medicalPayment } = merchant.frontend
medicalPayment(medical, { channel: 'jsapi' }) satisfies Promise<MedicalPaymentLaunchResult<'jsapi'>>
partner.frontend.medicalPayment(partnerMedical, { channel: 'miniapp' }) satisfies Promise<
  MedicalPaymentLaunchResult<'miniapp'>
>
// @ts-expect-error 医保调起只接受公众号和小程序
medicalPayment(medical, { channel: 'app' })
// @ts-expect-error 服务商医保订单需要医疗机构身份
partner.frontend.medicalPayment(medical, { channel: 'miniapp' })
// @ts-expect-error 不允许调用方覆盖下单时的预支付标识
medicalPayment(medical, { channel: 'jsapi', prepay_id: 'OTHER' })

// @ts-expect-error 扁平配置仅用于根入口
new Client(flat)
// @ts-expect-error 需要解析后的凭据
new PartnerClient({ credentials: input })
// @ts-expect-error 客户端不能混用扁平配置
new Client({ credentials, mchId: '123' })
// @ts-expect-error 合作伙伴类别属于客户端
new V3Credentials({ ...input, partnerType: 'platform' })
// @ts-expect-error 直连客户端不接受合作伙伴类别
new Client({ credentials, partnerType: 'platform' })
// @ts-expect-error 两个角色不能互换
merchant satisfies PartnerClient
// @ts-expect-error 两个角色不能互换
partner satisfies Client
// @ts-expect-error 业务方法从 API 导入
void merchant.pay
// @ts-expect-error 不暴露通用请求
void merchant.request
// @ts-expect-error 不暴露已解析的签名能力
void credentials.sign
// @ts-expect-error 合作伙伴不提供直连商家转账调起方法
void partner.frontend.transfer
