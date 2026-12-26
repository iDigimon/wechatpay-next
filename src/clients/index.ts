import type { PartnerType } from '../core/operation.js'
import { Merchant } from '../auth/merchant.js'
import { Executor, type ClientOptions } from '../core/execute.js'
import { PartnerResources, Resources } from '../generated/api.js'
import { MerchantFrontend } from '../frontend/transfer.js'
import { Frontend, type PartnerPaymentParams, type PaymentParams } from '../frontend/index.js'

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 声明生成需具名接口保留私有成员的身份。
export interface FrontendResource<
  P extends PartnerPaymentParams = PaymentParams,
> extends Frontend<P> {}

/** 普通商户 V3 客户端。构造时绑定商户，导入时不读取凭据。 */
export class WeChatPay {
  readonly #resources
  readonly #merchant
  #frontend?: MerchantFrontend
  constructor(options: ClientOptions) {
    this.#merchant = new Merchant(options)
    this.#resources = new Resources(new Executor(options, this.#merchant))
  }
  /** Native、JSAPI、APP 和 H5 下单。 */
  get transaction() {
    return this.#resources.transaction
  }
  /** 按微信支付订单号或商户订单号查单，也可按商户订单号关单。 */
  get transactions() {
    return this.#resources.transactions
  }
  /** 境内退款申请、单笔查询和异常退款处理。 */
  get refunds() {
    return this.#resources.refunds
  }
  /** 医保自费混合下单、双号查询和医保侧退款成功同步。 */
  get medical() {
    return this.#resources.medical
  }
  /** 支付分服务订单，使用实际扣款交易号申请退款。 */
  get payScore() {
    return this.#resources.payScore
  }
  /** 高速手机免密签约、代扣与退款。 */
  get mobilePlus() {
    return this.#resources.mobilePlus
  }
  /** 支付分停车入场、扣费和退款。 */
  get parking() {
    return this.#resources.parking
  }
  /** Native、JSAPI、APP 和 H5 合单下单。 */
  get combineTransaction() {
    return this.#resources.combineTransaction
  }
  /** 按合单商户订单号查单，使用 close 关闭未支付合单。 */
  get combineTransactions() {
    return this.#resources.combineTransactions
  }
  /** 分账、解冻、回退及接收方管理。申请分账账单使用 bills.profitSharing。 */
  get profitSharing() {
    return this.#resources.profitSharing
  }
  /** 旧版商家转账到零钱。仅限存量商户，按原批次和明细单号查询。 */
  get transferBatches() {
    return this.#resources.transferBatches
  }
  /** 商家转账、用户授权及电子回单，仅限普通商户。 */
  get transfers() {
    return this.#resources.transfers
  }
  /** 直连商户使用 API v3 发送委托代扣预扣费通知。 */
  get papay() {
    return this.#resources.papay
  }
  /** 营销图片、代金券、商家券及委托营销。 */
  get marketing() {
    return this.#resources.marketing
  }
  /** 智慧商圈积分、授权与停车服务。 */
  get businessCircle() {
    return this.#resources.businessCircle
  }
  /** 支付即服务，注册、查询、更新和分配服务人员。 */
  get smartGuide() {
    return this.#resources.smartGuide
  }
  /** 消费者投诉、协商历史、回复、通知地址和图片凭证。 */
  get complaints() {
    return this.#resources.complaints
  }
  /** 申请并下载本客户端的账单。 */
  get bills() {
    return this.#resources.bills
  }
  /** 测试签名、验签和敏感字段加解密。 */
  get security() {
    return this.#resources.security
  }
  /** 显式下载平台证书，不修改信任配置。 */
  get certificates() {
    return this.#resources.certificates
  }
  /** 生成调起支付的签名参数，以及商家转账收款和授权的调起参数。 */
  get frontend(): MerchantFrontend {
    return (this.#frontend ??= new MerchantFrontend(this.#merchant))
  }
}

export interface PartnerClientOptions extends ClientOptions {
  /** 特约商户管理、开户意愿确认、平台收付通、消费者投诉、营销运营、品牌、支付分及交通接口的调用身份。默认普通服务商，实际权限以微信支付开通情况为准。 */
  partnerType?: PartnerType
}

/** 服务商 V3 客户端。绑定服务商签名凭据，按产品在请求或子单中指定子商户。 */
export class PartnerClient {
  readonly #resources
  readonly #merchant
  #frontend?: Frontend<PartnerPaymentParams>
  constructor(options: PartnerClientOptions) {
    this.#merchant = new Merchant(options, 'partner', options?.partnerType)
    this.#resources = new PartnerResources(new Executor(options, this.#merchant))
  }
  /** 品牌入驻、名片、门店、产品权限、连锁分账与会员卡。仅普通服务商。 */
  get brand() {
    return this.#resources.brand
  }
  /** 上传进件用的图片、PDF 和视频。 */
  get media() {
    return this.#resources.media
  }
  /** 平台收付通商户管理、支付、分账、补差、退款、账户、提现、账单与资金出境。按接口校验 partnerType。 */
  get ecommerce() {
    return this.#resources.ecommerce
  }
  /** 特约商户进件、结算账户、管控和身份核实。 */
  get subMerchants() {
    return this.#resources.subMerchants
  }
  /** 商户开户意愿确认。仅渠道商、银行、支付机构可调用，凭据须属于签名方。 */
  get openingConfirmations() {
    return this.#resources.openingConfirmations
  }
  /** 查询或关闭旧版商户平台处置通知。新接入请使用合作伙伴订阅。 */
  get legacyViolationCallbacks() {
    return this.#resources.legacyViolationCallbacks
  }
  /** 普通服务商微信电子发票。覆盖商户接入、开票、冲红、插卡和文件。 */
  get invoice() {
    return this.#resources.invoice
  }
  /** 查询开户银行与支行。 */
  get banks() {
    return this.#resources.banks
  }
  /** 代子商户进行 Native、JSAPI、APP 和 H5 下单。 */
  get transaction() {
    return this.#resources.transaction
  }
  /** 按微信支付订单号或商户订单号查单，也可按商户订单号关单。 */
  get transactions() {
    return this.#resources.transactions
  }
  /** 代子商户申请、查询及处理异常退款。 */
  get refunds() {
    return this.#resources.refunds
  }
  /** 医保自费混合下单、双号查询和医保侧退款成功同步。 */
  get medical() {
    return this.#resources.medical
  }
  /** 支付分服务订单，使用实际扣款交易号申请退款。 */
  get payScore() {
    return this.#resources.payScore
  }
  /** 高速手机免密签约、代扣与退款。 */
  get mobilePlus() {
    return this.#resources.mobilePlus
  }
  /** 支付分停车入场、扣费、退款，以及停车缴费服务商与平台的停车提醒。 */
  get parking() {
    return this.#resources.parking
  }
  /** Native、JSAPI、APP 和 H5 合单下单。 */
  get combineTransaction() {
    return this.#resources.combineTransaction
  }
  /** 按合单商户订单号查单，使用 close 关闭未支付合单。 */
  get combineTransactions() {
    return this.#resources.combineTransactions
  }
  /** 分账、解冻、回退及接收方管理。申请分账账单使用 bills.profitSharing。 */
  get profitSharing() {
    return this.#resources.profitSharing
  }
  /** 营销图片、代金券、商家券、委托营销、点金、投放计划与商品券。 */
  get marketing() {
    return this.#resources.marketing
  }
  /** 智慧商圈积分、授权与停车服务。 */
  get businessCircle() {
    return this.#resources.businessCircle
  }
  /** 支付即服务，注册、查询、更新和分配服务人员。 */
  get smartGuide() {
    return this.#resources.smartGuide
  }
  /** 消费者投诉、协商历史、回复、通知地址和图片凭证。 */
  get complaints() {
    return this.#resources.complaints
  }
  /** 申请并下载本客户端的账单。 */
  get bills() {
    return this.#resources.bills
  }
  /** 测试签名、验签和敏感字段加解密。 */
  get security() {
    return this.#resources.security
  }
  /** 显式下载平台证书，不修改信任配置。 */
  get certificates() {
    return this.#resources.certificates
  }
  /** 使用服务商私钥为实际调起支付的应用生成签名参数。 */
  get frontend(): FrontendResource<PartnerPaymentParams> {
    return (this.#frontend ??= new Frontend<PartnerPaymentParams>(this.#merchant))
  }
}
