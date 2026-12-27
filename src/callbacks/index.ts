import { Merchant, type MerchantConfig } from '../auth/merchant.js'
import { Deadline } from '../core/deadline.js'
import { parkingFeeBody, type ParkingFeeResult, type ParkingFeeReply } from './parking-fee.js'
import { notificationURL } from '../resources/input.js'
import { validAppId, validMerchant, systemSources } from '../auth/shared.js'
import { TrustStore, type TrustConfig, type SignatureHeaders } from '../auth/platform.js'
import { CallbackError, ConfigurationError } from '../core/errors.js'
import { events, type EventMap } from '../generated/events.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { unwrap, type InvoiceEvent } from './envelope.js'

export type { ParkingFeeSuccess, ParkingFeeReply, ParkingFeeResult } from './parking-fee.js'
export { CallbackError, ConfigurationError }
export type { EventMap, SignatureHeaders, InvoiceEvent }
export type {
  EncryptedResource,
  Notification,
  InvoiceNotification,
  MedicalNotification,
} from './envelope.js'
export type { PartnerEcommerceWithdrawalNotificationData } from '../resources/ecommerce-withdrawal-notification.js'
export type {
  InvoiceNoticeItem,
  InvoiceCardNoticeItem,
  InvoiceTitleNotificationData,
  InvoiceIssueNotificationData,
  InvoiceReverseNotificationData,
  InvoiceInsertNotificationData,
  InvoiceDiscardNotificationData,
  MedicalNoticeCashAdd,
  MedicalNoticeCashReduce,
  MedicalPaymentNotificationData,
  PartnerMedicalPaymentNotificationData,
  TrafficNoticeAmount,
  TrafficNoticeParkingAmount,
  TrafficNoticeDevice,
  TrafficNoticeMobilePromotion,
  TrafficNoticeScoreGoods,
  TrafficNoticeScorePromotion,
  TrafficNoticeParkingPromotion,
  TrafficNoticeScorePayment,
  TrafficNoticeScoreDiscount,
  TrafficNoticeScoreRisk,
  TrafficNoticeScoreRange,
  TrafficNoticeScoreLocation,
  TrafficNoticeScoreCollectionDetail,
  TrafficNoticeScoreCollection,
  TrafficNoticeParkingInfo,
  TrafficNoticePayer,
  TrafficMobileContractNotificationData,
  TrafficMobilePaymentNotificationData,
  TrafficPayScoreNotificationData,
  TrafficParkingEntryNotificationData,
  TrafficParkingPaymentNotificationData,
  TrafficRefundNotificationData,
  PartnerTrafficNoticePayer,
  PartnerTrafficMobileContractNotificationData,
  PartnerTrafficMobilePaymentNotificationData,
  PartnerTrafficPayScoreNotificationData,
  PartnerTrafficParkingEntryNotificationData,
  PartnerTrafficParkingPaymentNotificationData,
  PartnerTrafficRefundNotificationData,
  PartnerParkingFeeQueryData,
  PartnerDeliveryPlanNotificationData,
  PartnerProductCouponNotificationData,
  PartnerProductImageNotificationData,
  ProductImageNoticeResult,
  BrandMemberNoticeValidity,
  BrandMemberNoticeUserInformation,
  BrandMemberNoticeCommonField,
  BrandMemberNoticeCustomField,
  PartnerBrandMemberCardNotificationData,
  PartnerBrandMemberExchangeNotificationData,
  PartnerBrandMemberPointsNotificationData,
  PartnerBrandProfitSharingNotificationData,
  MarketingUseSingleItem,
  MarketingUseDiscountTo,
  MarketingUseNormalCoupon,
  MarketingUseGoods,
  MarketingUseConsumption,
  MarketingFavorUseData,
  PartnerMarketingFavorUseData,
  MarketingCircleAuthorizationData,
  PartnerMarketingCircleAuthorizationData,
  MarketingCirclePaymentData,
  PartnerMarketingCirclePaymentData,
  MarketingCircleRefundData,
  PartnerMarketingCircleRefundData,
  PartnerEcommercePaidTransaction,
  PartnerEcommercePaidCombineTransaction,
  PartnerEcommercePaidCombineOrder,
  PartnerEcommerceProfitSharingNotificationData,
  PartnerEcommerceRefundNotificationData,
  ComplaintNotificationData,
  PartnerComplaintNotificationData,
  MerchantSubscriptionData,
  LegacyViolationData,
  MerchantSubscriptionTopic,
  MerchantSubscriptionContent,
  TransferNotificationData,
  TransferBatchNotificationData,
  TransferAuthorizationNotificationData,
  TransferAuthorizationCloseInfo,
  ProfitSharingNotificationReceiver,
  ProfitSharingNotificationData,
  PartnerProfitSharingNotificationData,
  PaidCombineTransaction,
  PartnerPaidCombineTransaction,
  SecurityNotificationData,
  PartnerSecurityNotificationData,
  PaidTransaction,
  RefundNotificationData,
  PartnerPaidTransaction,
  PartnerRefundNotificationData,
} from '../generated/models.js'
export type { PlatformKey } from '../auth/platform.js'
export type Scenario = keyof EventMap
// 这些服务商场景均不带可供核对的子商户号。类型声明和运行时使用同一份清单。
const withoutSubMerchant = [
  'partner_security',
  'partner_complaint',
  'partner_favor_use',
  'partner_brand_member',
  'partner_parking_fee',
  'partner_delivery_plan',
  'partner_product_coupon',
] as const satisfies readonly Scenario[]
type PartnerScenario = Exclude<
  Extract<Scenario, `partner_${string}`>,
  (typeof withoutSubMerchant)[number]
>
export interface NotificationConfig extends TrustConfig {
  /** 接收通知的商户号。分账动账通知填接收方商户号，服务商交易和订阅通知填服务商号，代金券填批次创建方商户号。商圈代管通过 forSubMerchant 绑定商圈号。 */
  mchId: string
  /** 免确认收款授权及医保混合收款通知须配置 AppID。医保使用接收方 appid。配置后，普通交易和平台收付通的支付、合单核对发起方 appid、sp_appid 或 combine_appid。商圈支付及退款核对授权小程序 AppID。品牌积分兑券核对模板中的商家 AppID，商品券领券核对批次的 notify_appid。 */
  appId?: string
  /** 32 字节的 APIv3 密钥，不接受商户私钥。 */
  apiV3Key: string | Uint8Array
}
type Delivery<S extends Scenario, Sub> = {
  /** 商户服务端指定的可信场景。 */
  scenario: S
  /** 服务商可按可信路由指定预期子商户号。订阅通知据此核对 merchant_code，商圈通知核对 mchid。 */
  subMchId?: Sub
  headers: SignatureHeaders
  /** JSON 中间件处理前保留的原始请求体。 */
  rawBody: Uint8Array
}
export type NotificationRequest<S extends Scenario = Scenario> = {
  [K in S]: Delivery<K, K extends PartnerScenario ? string : never>
}[S]
// 场景较多时 TypeScript 不再自动拆分动态 scenario。未传子商户号的动态入口单独处理，
// 保留具体场景的推断及对传入 subMchId 的约束。
type ParseRequest<S extends Scenario> = NotificationRequest<S> | Delivery<S, never>
type InvoiceRequest = Pick<NotificationRequest, 'headers' | 'rawBody'> & { scenario?: never }
type Acknowledgement = { status: 204; headers: Record<string, string>; body: null }
type Rejection = { status: 500; headers: Record<string, string>; body: string }
/** 可直接交给 new Response(reply.body, reply)。普通成功应答为 204，同步查费应答为带签名的 200。 */
export type NotificationReply = Acknowledgement | Rejection | ParkingFeeReply
type BusinessCircleAcknowledgement = { status: 200; headers: Record<string, string>; body: string }
/** 商圈授权、场内支付和退款要求成功应答包含 JSON 正文。 */
export type BusinessCircleReply = BusinessCircleAcknowledgement | Rejection

/** 只接收指定子商户的服务商通知，单次请求不能改绑。 */
export interface SubMerchantNotifications {
  parse<S extends PartnerScenario>(
    request: ParseRequest<S> & { subMchId?: never },
  ): Promise<EventMap[S]>
  /** 微信电子发票共用回调地址。须携带与绑定值相同的子商户号。 */
  parseInvoice(request: InvoiceRequest & { subMchId?: never }): Promise<InvoiceEvent>
  acknowledge(): Acknowledgement
  acknowledgeBusinessCircle(): BusinessCircleAcknowledgement
  reject(): Rejection
}

const requestFields = ['scenario', 'headers', 'rawBody', 'subMchId']

function expectedSubMerchant<S extends Scenario>(request: ParseRequest<S>, boundId?: string) {
  if (!hasOnlyDataFields(request, requestFields)) throw new CallbackError('INPUT')
  const rule = events.find((event) => event.scenario === request.scenario)
  if (!rule) throw new CallbackError('INPUT')
  const supplied = Object.hasOwn(request, 'subMchId')
  if (
    withoutSubMerchant.some((scenario) => scenario === rule.scenario) &&
    (boundId !== undefined || supplied)
  )
    throw new CallbackError('INPUT')
  if (boundId !== undefined) {
    if (rule.role !== 'partner' || supplied) throw new CallbackError('INPUT')
    return boundId
  }
  if (!supplied) return undefined
  const { subMchId } = request
  if (rule.role !== 'partner' || !validMerchant(subMchId)) throw new CallbackError('INPUT')
  return subMchId
}

/** 独立接收普通商户或服务商 V3 通知，无需出站客户端。 */
export class Notifications {
  readonly #mchId: string
  readonly #appId: string | undefined
  readonly #trust: TrustStore
  readonly #key: Buffer
  constructor(config: NotificationConfig) {
    if (!validMerchant(config?.mchId)) throw new ConfigurationError('notifications', 'mchId')
    if (config.appId !== undefined && !validAppId(config.appId))
      throw new ConfigurationError('notifications', 'appId')
    if (
      Object.keys(config).some(
        (key) => !['mchId', 'appId', 'platformKeys', 'apiV3Key'].includes(key),
      )
    )
      throw new ConfigurationError('notifications', 'options', 'unknown_field')
    if (typeof config.apiV3Key !== 'string' && !(config.apiV3Key instanceof Uint8Array))
      throw new ConfigurationError('notifications', 'apiV3Key', 'invalid_key')
    this.#mchId = config.mchId
    this.#appId = config.appId
    this.#key = Buffer.from(config.apiV3Key)
    if (this.#key.length !== 32)
      throw new ConfigurationError('notifications', 'apiV3Key', 'invalid_key')
    this.#trust = new TrustStore(config, Math.floor(Date.now() / 1000))
    this.parse = this.parse.bind(this)
    this.parseInvoice = this.parseInvoice.bind(this)
    this.forSubMerchant = this.forSubMerchant.bind(this)
  }
  /** 在启动时绑定可信配置中的子商户号，配置为空或非法时立即报错。 */
  forSubMerchant(subMchId: string): SubMerchantNotifications {
    if (!validMerchant(subMchId)) throw new ConfigurationError('notifications', 'subMchId')
    return {
      parse: (request) => this.#parse(request, subMchId),
      parseInvoice: (request) => this.#parseInvoice(request, subMchId),
      acknowledge: this.acknowledge,
      acknowledgeBusinessCircle: this.acknowledgeBusinessCircle,
      reject: this.reject,
    }
  }
  /**
   * 先验证原始通知的签名，再解密并按场景核对归属。此方法不会自动应答。
   * 安全测试通知没有商户号。合作伙伴订阅明文通常没有服务商号，须按可信路由选择密钥。
   * 投诉通知不含被诉商户号，需按当前客户端和投诉单号查询详情确认归属。
   * 代金券按批次创建方核对。服务商代管商圈时传入 subMchId 核对商圈号，省略时按 mchId 核对。
   * 品牌会员事件共用模板回调地址，明文不含服务商号。通过可信入口选择密钥，并按 brand_id、card_id 核对本地授权。
   * 存量处置通知选择 partner_legacy_violation。使用可信路径选择接收方密钥，并核对 sub_mchid。
   * 连锁品牌动账通知绑定收款方商户号。subMchId 指出资商户，发起方另按本地原单核对。
   * 支付分和高速手机免密用 mchid 或签解约里的 mch_id 核对，停车入场和扣费两种模式均返回 sp_mchid。
   * 交通退款按原扣款交易号核对。停车查费必须使用商户签名同步应答，不能使用 acknowledge()。
   * 医保收款按入口选择密钥并核对 appid。服务商和从业机构还应按本地订单核对医疗机构与用户。
   * 微信电子发票按 mchid 核对服务商，绑定子商户时还须匹配 sub_mchid。抬头与开票结果须核对本地申请单。
   * 投放计划按 plan_id 核对原计划。商品券的领券与图片生成共用一个回调地址，分别核对批次及任务归属。
   * 平台自身的提现通知不含平台商户号，需按可信路由选择密钥，再核对本地提现单。
   * 存量商家转账到零钱使用 transfer_batch。完成通知可能没有 mchid，须从可信入口选密钥并核对本地批次和金额。
   */
  parse<S extends Scenario>(request: ParseRequest<S>): Promise<EventMap[S]> {
    return this.#parse(request)
  }
  /**
   * 电子发票的五种通知共用 callback_url。使用可信入口的服务商密钥先验签，再按事件分发。
   * 共用入口还须核对本地申请单归属。传入 subMchId 时拒绝缺少子商户号的抬头通知。
   * @see https://pay.weixin.qq.com/doc/v3/partner/4015792563.md
   */
  parseInvoice(request: InvoiceRequest & { subMchId?: string }): Promise<InvoiceEvent> {
    return this.#parseInvoice(request)
  }
  async #parseInvoice(request: InvoiceRequest & { subMchId?: string }, boundId?: string) {
    if (!hasOnlyDataFields(request, ['headers', 'rawBody', 'subMchId']))
      throw new CallbackError('INPUT')
    let subMchId = boundId
    if (Object.hasOwn(request, 'subMchId')) {
      if (boundId !== undefined || !validMerchant(request.subMchId))
        throw new CallbackError('INPUT')
      subMchId = request.subMchId
    }
    return unwrap('partner_invoice', this.#verify(request), this.#mchId, this.#key, subMchId)
  }
  async #parse<S extends Scenario>(
    request: ParseRequest<S>,
    boundId?: string,
  ): Promise<EventMap[S]> {
    const subMchId = expectedSubMerchant(request, boundId)
    if (
      (request.scenario === 'transfer_authorization' ||
        request.scenario === 'medical_payment' ||
        request.scenario === 'partner_medical_payment') &&
      !this.#appId
    )
      throw new ConfigurationError('notifications.parse', 'appId', 'missing_app_id')
    return unwrap(
      request.scenario,
      this.#verify(request),
      this.#mchId,
      this.#key,
      subMchId,
      this.#appId,
    )
  }
  #verify(request: Pick<NotificationRequest, 'headers' | 'rawBody'>) {
    if (
      !(request.rawBody instanceof Uint8Array) ||
      !request.rawBody.length ||
      request.rawBody.length > 2 * 1024 * 1024
    )
      throw new CallbackError('INPUT')
    const raw = Buffer.from(request.rawBody)
    try {
      this.#trust.verify('notifications.parse', request.headers, raw, Math.floor(Date.now() / 1000))
    } catch {
      throw new CallbackError('SIGNATURE')
    }
    return raw
  }
  /** 在可靠持久化或确认已处理后才应答成功。 */
  acknowledge(): Acknowledgement {
    return { status: 204, headers: {}, body: null }
  }
  /** 商圈授权、支付和退款使用此应答，须先持久化或确认已处理。 */
  acknowledgeBusinessCircle(): BusinessCircleAcknowledgement {
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'SUCCESS', message: '成功' }),
    }
  }
  /** 返回统一失败信息，不包含业务数据。 */
  reject(): Rejection {
    return {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FAIL', message: '处理失败' }),
    }
  }
}

/** 同步查费独立使用商户 API 证书签名。普通异步通知仍只需 NotificationConfig。 */
export interface ParkingFeeConfig extends NotificationConfig, MerchantConfig {
  /** 服务商进件登记的 parking_info_scv_url。固定配置，不能来自请求头。 */
  parkingInfoScvUrl: string
}
export type ParkingFeeLookup = (
  event: EventMap['partner_parking_fee'],
  signal: AbortSignal,
) => ParkingFeeResult | Promise<ParkingFeeResult>

/**
 * 停车缴费同步查费，先验签解密，再查询当前费用并签名回复。按可信入口选择服务商身份。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4024070065.md
 */
export class ParkingFeeResponder {
  readonly #receiver: Notifications
  readonly #merchant: Merchant
  readonly #path: string
  constructor(config: ParkingFeeConfig) {
    if (
      !hasOnlyDataFields(config, [
        'parkingInfoScvUrl',
        'mchId',
        'appId',
        'platformKeys',
        'apiV3Key',
        'merchantSerialNo',
        'merchantPrivateKey',
      ]) ||
      typeof config.parkingInfoScvUrl !== 'string' ||
      !notificationURL(config.parkingInfoScvUrl)
    )
      throw new ConfigurationError('parkingFee', 'parkingInfoScvUrl')
    const {
      merchantPrivateKey,
      merchantSerialNo,
      parkingInfoScvUrl,
      mchId,
      appId,
      apiV3Key,
      platformKeys,
    } = config
    this.#path = new URL(parkingInfoScvUrl).pathname
    this.#receiver = new Notifications({
      mchId,
      apiV3Key,
      platformKeys,
      ...(appId === undefined ? {} : { appId }),
    })
    this.#merchant = new Merchant({ mchId, merchantPrivateKey, merchantSerialNo }, 'partner')
    this.respond = this.respond.bind(this)
  }
  /**
   * 默认给验签、业务查询及签名共 2500 毫秒。应按收到 HTTP 请求后的剩余时间缩短预算。
   * 回调必须核对本地停车单和车场归属。重复请求应返回最新费用。查无记录时返回 FAIL。
   */
  async respond(
    request: Pick<NotificationRequest<'partner_parking_fee'>, 'rawBody' | 'headers'>,
    lookup: ParkingFeeLookup,
    timeoutMs = 2500,
  ): Promise<ParkingFeeReply> {
    if (
      !Number.isInteger(timeoutMs) ||
      timeoutMs < 1 ||
      timeoutMs > 3000 ||
      typeof lookup !== 'function' ||
      !hasOnlyDataFields(request, ['rawBody', 'headers'])
    )
      throw new CallbackError('INPUT')
    const deadline = new Deadline('parkingFee.respond', timeoutMs)
    try {
      const event = await this.#receiver.parse({ ...request, scenario: 'partner_parking_fee' })
      deadline.check()
      const result = await deadline.wait(Promise.resolve(lookup(event, deadline.signal)))
      deadline.check()
      const body = parkingFeeBody(result)
      const Authorization = this.#merchant.authorize(
        'parkingFee.respond',
        'POST',
        this.#path,
        Buffer.from(body),
        systemSources,
      )
      deadline.check()
      return { status: 200, headers: { 'Content-Type': 'application/json', Authorization }, body }
    } finally {
      deadline.close()
    }
  }
}
