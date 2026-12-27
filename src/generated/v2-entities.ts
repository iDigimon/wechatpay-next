// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type { APIPromise } from '../core/api-promise.js'
import type { V2RequestOptions } from '../v2/client.js'
import type { Client, PartnerClient } from '../v2/session.js'
import { bindV2, type V2Request } from '../v2/binding.js'
import type {
  MerchantParams,
  PartnerParams,
  MerchantResult,
  PartnerResult,
  ContractOrderMethod,
  UnifiedOrderMethod,
} from '../v2/operations.js'
export const papayRoutes = {
  'papay.orderQuery': 'pay.orderQuery',
  'papay.refund': 'secapi.pay.refund',
  'papay.refundQuery': 'pay.refundQuery',
} as const
export const partnerPolicies = {
  'pay.unifiedOrder': { subMerchant: 'required', subApp: true },
  'pay.orderQuery': { subMerchant: 'required', subApp: true },
  'pay.closeOrder': { subMerchant: 'required', subApp: true },
  'pay.microPay': { subMerchant: 'required', subApp: true },
  'secapi.pay.reverse': { subMerchant: 'required', subApp: true },
  'secapi.pay.refund': { subMerchant: 'required', subApp: true },
  'pay.refundQuery': { subMerchant: 'required', subApp: true },
  'pay.downloadBill': { subMerchant: 'optional', subApp: true },
  'pay.downloadFundFlow': { subMerchant: 'none', subApp: false },
  'tools.authCodeToOpenId': { subMerchant: 'required', subApp: true },
  'payitil.report': { subMerchant: 'required', subApp: true },
  'mmpaymkttransfers.sendRedPack': { subMerchant: 'required', subApp: false },
  'mmpaymkttransfers.getHbInfo': { subMerchant: 'none', subApp: false },
  'face.getWxPayFaceAuthInfo': { subMerchant: 'required', subApp: true },
  'tools.shortUrl': { subMerchant: 'required', subApp: true, algorithm: 'MD5' },
  'secapi.pay.profitSharing': { subMerchant: 'required', subApp: true, brand: true },
  'secapi.pay.multiProfitSharing': { subMerchant: 'required', subApp: true, brand: true },
  'pay.profitSharingQuery': { subMerchant: 'required', subApp: false },
  'pay.profitSharingAddReceiver': { subMerchant: 'choice', subApp: true },
  'pay.profitSharingRemoveReceiver': { subMerchant: 'choice', subApp: true },
  'secapi.pay.profitSharingFinish': { subMerchant: 'required', subApp: false, brand: true },
  'pay.profitSharingOrderAmountQuery': { subMerchant: 'none', subApp: false },
  'secapi.pay.profitSharingReturn': { subMerchant: 'required', subApp: true },
  'pay.profitSharingReturnQuery': { subMerchant: 'required', subApp: false },
  'papay.preEntrustWeb': {
    subMerchant: 'required',
    subApp: true,
    path: '/papay/partner/preentrustweb',
  },
  'papay.h5EntrustWeb': {
    subMerchant: 'required',
    subApp: true,
    path: '/papay/partner/h5entrustweb',
  },
  'pay.papPayApply': { subMerchant: 'required', subApp: true, path: '/pay/partner/pappayapply' },
  'papay.orderQuery': { subMerchant: 'required', subApp: true, algorithm: 'MD5' },
  'papay.refund': { subMerchant: 'required', subApp: true },
  'papay.refundQuery': { subMerchant: 'required', subApp: true },
  'papay.deleteContract': { subMerchant: 'required', subApp: true },
  'papay.queryContract': {
    subMerchant: 'required',
    subApp: true,
    path: '/papay/partner/querycontract',
  },
} as const
/** 微信支付 V2 普通商户。 */
export class OrderAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 统一下单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011936530.md
   */
  readonly create = ((
    params: MerchantParams<'pay.unifiedOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.unifiedOrder'>> =>
    this.#request<'pay.unifiedOrder'>(
      'pay.unifiedOrder',
      params,
      options,
    )) as UnifiedOrderMethod<'merchant'>
  /** 查询订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937320.md
   */
  readonly query = (
    params: MerchantParams<'pay.orderQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.orderQuery'>> =>
    this.#request<'pay.orderQuery'>('pay.orderQuery', params, options)
  /** 关闭订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011935216.md
   */
  readonly close = (
    params: MerchantParams<'pay.closeOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.closeOrder'>> =>
    this.#request<'pay.closeOrder'>('pay.closeOrder', params, options)
  /** 付款码支付。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937125.md
   */
  readonly microPay = (
    params: MerchantParams<'pay.microPay'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.microPay'>> =>
    this.#request<'pay.microPay'>('pay.microPay', params, options)
  /** 撤销付款码订单。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937361.md
   */
  readonly reverse = (
    params: MerchantParams<'secapi.pay.reverse'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.reverse'>> =>
    this.#request<'secapi.pay.reverse'>('secapi.pay.reverse', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerOrderAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 统一下单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011936644.md
   */
  readonly create = ((
    params: PartnerParams<'pay.unifiedOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.unifiedOrder'>> =>
    this.#request<'pay.unifiedOrder'>(
      'pay.unifiedOrder',
      params,
      options,
    )) as UnifiedOrderMethod<'partner'>
  /** 查询订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4012202507.md
   */
  readonly query = (
    params: PartnerParams<'pay.orderQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.orderQuery'>> =>
    this.#request<'pay.orderQuery'>('pay.orderQuery', params, options)
  /** 关闭订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011936646.md
   */
  readonly close = (
    params: PartnerParams<'pay.closeOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.closeOrder'>> =>
    this.#request<'pay.closeOrder'>('pay.closeOrder', params, options)
  /** 付款码支付。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941293.md
   */
  readonly microPay = (
    params: PartnerParams<'pay.microPay'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.microPay'>> =>
    this.#request<'pay.microPay'>('pay.microPay', params, options)
  /** 撤销付款码订单。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4012218602.md
   */
  readonly reverse = (
    params: PartnerParams<'secapi.pay.reverse'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.reverse'>> =>
    this.#request<'secapi.pay.reverse'>('secapi.pay.reverse', params, options)
}
/** 微信支付 V2 普通商户。 */
export class RefundAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 申请退款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937624.md
   */
  readonly create = (
    params: MerchantParams<'secapi.pay.refund'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.refund'>> =>
    this.#request<'secapi.pay.refund'>('secapi.pay.refund', params, options)
  /** 查询退款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011939577.md
   */
  readonly query = (
    params: MerchantParams<'pay.refundQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.refundQuery'>> =>
    this.#request<'pay.refundQuery'>('pay.refundQuery', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerRefundAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 申请退款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941447.md
   */
  readonly create = (
    params: PartnerParams<'secapi.pay.refund'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.refund'>> =>
    this.#request<'secapi.pay.refund'>('secapi.pay.refund', params, options)
  /** 查询退款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941513.md
   */
  readonly query = (
    params: PartnerParams<'pay.refundQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.refundQuery'>> =>
    this.#request<'pay.refundQuery'>('pay.refundQuery', params, options)
}
/** 微信支付 V2 普通商户。 */
export class BillAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 下载交易账单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011939627.md
   */
  readonly downloadTrade = (
    params: MerchantParams<'pay.downloadBill'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.downloadBill'>> =>
    this.#request<'pay.downloadBill'>('pay.downloadBill', params, options)
  /** 下载资金账单。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011935220.md
   */
  readonly downloadFundFlow = (
    params: MerchantParams<'pay.downloadFundFlow'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.downloadFundFlow'>> =>
    this.#request<'pay.downloadFundFlow'>('pay.downloadFundFlow', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerBillAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 下载交易账单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941628.md
   */
  readonly downloadTrade = (
    params: PartnerParams<'pay.downloadBill'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.downloadBill'>> =>
    this.#request<'pay.downloadBill'>('pay.downloadBill', params, options)
  /** 下载资金账单。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4012181559.md
   */
  readonly downloadFundFlow = (
    params: PartnerParams<'pay.downloadFundFlow'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.downloadFundFlow'>> =>
    this.#request<'pay.downloadFundFlow'>('pay.downloadFundFlow', params, options)
}
/** 微信支付 V2 普通商户。 */
export class ToolAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 付款码换取 OpenID。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011940944.md
   */
  readonly authCodeToOpenId = (
    params: MerchantParams<'tools.authCodeToOpenId'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'tools.authCodeToOpenId'>> =>
    this.#request<'tools.authCodeToOpenId'>('tools.authCodeToOpenId', params, options)
  /** 交易保障上报。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011939966.md
   */
  readonly report = (
    params: MerchantParams<'payitil.report'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'payitil.report'>> =>
    this.#request<'payitil.report'>('payitil.report', params, options)
  /** 获取刷脸终端调用凭证。只发送一次。
   */
  readonly faceAuthInfo = (
    params: MerchantParams<'face.getWxPayFaceAuthInfo'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'face.getWxPayFaceAuthInfo'>> =>
    this.#request<'face.getWxPayFaceAuthInfo'>('face.getWxPayFaceAuthInfo', params, options)
  /** 转换 Native 短链接。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937195.md
   */
  readonly shortUrl = (
    params: MerchantParams<'tools.shortUrl'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'tools.shortUrl'>> =>
    this.#request<'tools.shortUrl'>('tools.shortUrl', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerToolAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 付款码换取 OpenID。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941724.md
   */
  readonly authCodeToOpenId = (
    params: PartnerParams<'tools.authCodeToOpenId'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'tools.authCodeToOpenId'>> =>
    this.#request<'tools.authCodeToOpenId'>('tools.authCodeToOpenId', params, options)
  /** 交易保障上报。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011941680.md
   */
  readonly report = (
    params: PartnerParams<'payitil.report'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'payitil.report'>> =>
    this.#request<'payitil.report'>('payitil.report', params, options)
  /** 获取刷脸终端调用凭证。只发送一次。
   */
  readonly faceAuthInfo = (
    params: PartnerParams<'face.getWxPayFaceAuthInfo'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'face.getWxPayFaceAuthInfo'>> =>
    this.#request<'face.getWxPayFaceAuthInfo'>('face.getWxPayFaceAuthInfo', params, options)
  /** 转换 Native 短链接。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011989264.md
   */
  readonly shortUrl = (
    params: PartnerParams<'tools.shortUrl'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'tools.shortUrl'>> =>
    this.#request<'tools.shortUrl'>('tools.shortUrl', params, options)
}
/** 微信支付 V2 普通商户。 */
export class RedPacketAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 发放普通红包。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011974053.md
   */
  readonly send = (
    params: MerchantParams<'mmpaymkttransfers.sendRedPack'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.sendRedPack'>> =>
    this.#request<'mmpaymkttransfers.sendRedPack'>('mmpaymkttransfers.sendRedPack', params, options)
  /** 查询红包记录。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011981612.md
   */
  readonly query = (
    params: MerchantParams<'mmpaymkttransfers.getHbInfo'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.getHbInfo'>> =>
    this.#request<'mmpaymkttransfers.getHbInfo'>('mmpaymkttransfers.getHbInfo', params, options)
  /** 发放小程序红包（存量商户）。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011937425.md
   */
  readonly sendMiniProgram = (
    params: MerchantParams<'mmpaymkttransfers.sendMiniProgramHb'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.sendMiniProgramHb'>> =>
    this.#request<'mmpaymkttransfers.sendMiniProgramHb'>(
      'mmpaymkttransfers.sendMiniProgramHb',
      params,
      options,
    )
}
/** 微信支付 V2 服务商。 */
export class PartnerRedPacketAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 发放普通红包。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011983137.md
   */
  readonly send = (
    params: PartnerParams<'mmpaymkttransfers.sendRedPack'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'mmpaymkttransfers.sendRedPack'>> =>
    this.#request<'mmpaymkttransfers.sendRedPack'>('mmpaymkttransfers.sendRedPack', params, options)
  /** 查询红包记录。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011983160.md
   */
  readonly query = (
    params: PartnerParams<'mmpaymkttransfers.getHbInfo'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'mmpaymkttransfers.getHbInfo'>> =>
    this.#request<'mmpaymkttransfers.getHbInfo'>('mmpaymkttransfers.getHbInfo', params, options)
}
/** 微信支付 V2 普通商户。 */
export class WorkRedPacketAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 发放企业红包。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/90275.md
   */
  readonly send = (
    params: MerchantParams<'mmpaymkttransfers.sendWorkWxRedPack'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.sendWorkWxRedPack'>> =>
    this.#request<'mmpaymkttransfers.sendWorkWxRedPack'>(
      'mmpaymkttransfers.sendWorkWxRedPack',
      params,
      options,
    )
  /** 查询企业红包。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/90276.md
   */
  readonly query = (
    params: MerchantParams<'mmpaymkttransfers.queryWorkWxRedPack'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.queryWorkWxRedPack'>> =>
    this.#request<'mmpaymkttransfers.queryWorkWxRedPack'>(
      'mmpaymkttransfers.queryWorkWxRedPack',
      params,
      options,
    )
}
/** 微信支付 V2 普通商户。 */
export class WorkPaymentAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 向员工付款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/90278.md
   */
  readonly create = (
    params: MerchantParams<'mmpaymkttransfers.promotion.payWwSpTrans2Pocket'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.promotion.payWwSpTrans2Pocket'>> =>
    this.#request<'mmpaymkttransfers.promotion.payWwSpTrans2Pocket'>(
      'mmpaymkttransfers.promotion.payWwSpTrans2Pocket',
      params,
      options,
    )
  /** 查询员工付款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/90279.md
   */
  readonly query = (
    params: MerchantParams<'mmpaymkttransfers.promotion.queryWwSpTrans2Pocket'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaymkttransfers.promotion.queryWwSpTrans2Pocket'>> =>
    this.#request<'mmpaymkttransfers.promotion.queryWwSpTrans2Pocket'>(
      'mmpaymkttransfers.promotion.queryWwSpTrans2Pocket',
      params,
      options,
    )
}
/** 微信支付 V2 普通商户。 */
export class DeclarationAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 提交报关。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011985151.md
   */
  readonly create = (
    params: MerchantParams<'cgiBin.mch.customs.customDeclareOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'cgiBin.mch.customs.customDeclareOrder'>> =>
    this.#request<'cgiBin.mch.customs.customDeclareOrder'>(
      'cgiBin.mch.customs.customDeclareOrder',
      params,
      options,
    )
  /** 查询报关。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011985273.md
   */
  readonly query = (
    params: MerchantParams<'cgiBin.mch.customs.customDeclareQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'cgiBin.mch.customs.customDeclareQuery'>> =>
    this.#request<'cgiBin.mch.customs.customDeclareQuery'>(
      'cgiBin.mch.customs.customDeclareQuery',
      params,
      options,
    )
  /** 重新报关。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011985318.md
   */
  readonly redeclare = (
    params: MerchantParams<'cgiBin.mch.newCustoms.customDeclareRedeclare'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'cgiBin.mch.newCustoms.customDeclareRedeclare'>> =>
    this.#request<'cgiBin.mch.newCustoms.customDeclareRedeclare'>(
      'cgiBin.mch.newCustoms.customDeclareRedeclare',
      params,
      options,
    )
}
/** 微信支付 V2 普通商户。 */
export class ProfitSharingOrderAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 请求单次分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011941670.md
   */
  readonly create = (
    params: MerchantParams<'secapi.pay.profitSharing'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.profitSharing'>> =>
    this.#request<'secapi.pay.profitSharing'>('secapi.pay.profitSharing', params, options)
  /** 请求多次分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011983158.md
   */
  readonly createMultiple = (
    params: MerchantParams<'secapi.pay.multiProfitSharing'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.multiProfitSharing'>> =>
    this.#request<'secapi.pay.multiProfitSharing'>('secapi.pay.multiProfitSharing', params, options)
  /** 查询分账结果。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011983179.md
   */
  readonly query = (
    params: MerchantParams<'pay.profitSharingQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.profitSharingQuery'>> =>
    this.#request<'pay.profitSharingQuery'>('pay.profitSharingQuery', params, options)
  /** 完结分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984076.md
   */
  readonly finish = (
    params: MerchantParams<'secapi.pay.profitSharingFinish'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.profitSharingFinish'>> =>
    this.#request<'secapi.pay.profitSharingFinish'>(
      'secapi.pay.profitSharingFinish',
      params,
      options,
    )
  /** 查询订单待分账金额。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984132.md
   */
  readonly queryAmount = (
    params: MerchantParams<'pay.profitSharingOrderAmountQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.profitSharingOrderAmountQuery'>> =>
    this.#request<'pay.profitSharingOrderAmountQuery'>(
      'pay.profitSharingOrderAmountQuery',
      params,
      options,
    )
}
/** 微信支付 V2 服务商。 */
export class PartnerProfitSharingOrderAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 请求单次分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984565.md
   */
  readonly create = (
    params: PartnerParams<'secapi.pay.profitSharing'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.profitSharing'>> =>
    this.#request<'secapi.pay.profitSharing'>('secapi.pay.profitSharing', params, options)
  /** 请求多次分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984646.md
   */
  readonly createMultiple = (
    params: PartnerParams<'secapi.pay.multiProfitSharing'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.multiProfitSharing'>> =>
    this.#request<'secapi.pay.multiProfitSharing'>('secapi.pay.multiProfitSharing', params, options)
  /** 查询分账结果。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984717.md
   */
  readonly query = (
    params: PartnerParams<'pay.profitSharingQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.profitSharingQuery'>> =>
    this.#request<'pay.profitSharingQuery'>('pay.profitSharingQuery', params, options)
  /** 完结分账。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984879.md
   */
  readonly finish = (
    params: PartnerParams<'secapi.pay.profitSharingFinish'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.profitSharingFinish'>> =>
    this.#request<'secapi.pay.profitSharingFinish'>(
      'secapi.pay.profitSharingFinish',
      params,
      options,
    )
  /** 查询订单待分账金额。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011985079.md
   */
  readonly queryAmount = (
    params: PartnerParams<'pay.profitSharingOrderAmountQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.profitSharingOrderAmountQuery'>> =>
    this.#request<'pay.profitSharingOrderAmountQuery'>(
      'pay.profitSharingOrderAmountQuery',
      params,
      options,
    )
}
/** 微信支付 V2 普通商户。 */
export class ProfitSharingReceiverAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 添加分账接收方。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011983255.md
   */
  readonly add = (
    params: MerchantParams<'pay.profitSharingAddReceiver'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.profitSharingAddReceiver'>> =>
    this.#request<'pay.profitSharingAddReceiver'>('pay.profitSharingAddReceiver', params, options)
  /** 删除分账接收方。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011983295.md
   */
  readonly remove = (
    params: MerchantParams<'pay.profitSharingRemoveReceiver'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.profitSharingRemoveReceiver'>> =>
    this.#request<'pay.profitSharingRemoveReceiver'>(
      'pay.profitSharingRemoveReceiver',
      params,
      options,
    )
}
/** 微信支付 V2 服务商。 */
export class PartnerProfitSharingReceiverAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 添加分账接收方。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984782.md
   */
  readonly add = (
    params: PartnerParams<'pay.profitSharingAddReceiver'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.profitSharingAddReceiver'>> =>
    this.#request<'pay.profitSharingAddReceiver'>('pay.profitSharingAddReceiver', params, options)
  /** 删除分账接收方。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011984847.md
   */
  readonly remove = (
    params: PartnerParams<'pay.profitSharingRemoveReceiver'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.profitSharingRemoveReceiver'>> =>
    this.#request<'pay.profitSharingRemoveReceiver'>(
      'pay.profitSharingRemoveReceiver',
      params,
      options,
    )
}
/** 微信支付 V2 普通商户。 */
export class ProfitSharingReturnOrderAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 分账回退。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984166.md
   */
  readonly create = (
    params: MerchantParams<'secapi.pay.profitSharingReturn'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'secapi.pay.profitSharingReturn'>> =>
    this.#request<'secapi.pay.profitSharingReturn'>(
      'secapi.pay.profitSharingReturn',
      params,
      options,
    )
  /** 查询分账回退结果。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984233.md
   */
  readonly query = (
    params: MerchantParams<'pay.profitSharingReturnQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.profitSharingReturnQuery'>> =>
    this.#request<'pay.profitSharingReturnQuery'>('pay.profitSharingReturnQuery', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerProfitSharingReturnOrderAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 分账回退。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011985177.md
   */
  readonly create = (
    params: PartnerParams<'secapi.pay.profitSharingReturn'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'secapi.pay.profitSharingReturn'>> =>
    this.#request<'secapi.pay.profitSharingReturn'>(
      'secapi.pay.profitSharingReturn',
      params,
      options,
    )
  /** 查询分账回退结果。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011985243.md
   */
  readonly query = (
    params: PartnerParams<'pay.profitSharingReturnQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.profitSharingReturnQuery'>> =>
    this.#request<'pay.profitSharingReturnQuery'>('pay.profitSharingReturnQuery', params, options)
}
/** 微信支付 V2 普通商户。 */
export class PapayContractAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** APP 纯签约预签约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011986804.md
   */
  readonly preEntrustWeb = (
    params: MerchantParams<'papay.preEntrustWeb'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.preEntrustWeb'>> =>
    this.#request<'papay.preEntrustWeb'>('papay.preEntrustWeb', params, options)
  /** H5 纯签约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987295.md
   */
  readonly h5EntrustWeb = (
    params: MerchantParams<'papay.h5EntrustWeb'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.h5EntrustWeb'>> =>
    this.#request<'papay.h5EntrustWeb'>('papay.h5EntrustWeb', params, options)
  /** 申请解约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987432.md
   */
  readonly delete = (
    params: MerchantParams<'papay.deleteContract'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.deleteContract'>> =>
    this.#request<'papay.deleteContract'>('papay.deleteContract', params, options)
  /** 查询签约关系。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987640.md
   */
  readonly query = (
    params: MerchantParams<'papay.queryContract'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.queryContract'>> =>
    this.#request<'papay.queryContract'>('papay.queryContract', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerPapayContractAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** APP 纯签约预签约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988366.md
   */
  readonly preEntrustWeb = (
    params: PartnerParams<'papay.preEntrustWeb'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.preEntrustWeb'>> =>
    this.#request<'papay.preEntrustWeb'>('papay.preEntrustWeb', params, options)
  /** H5 纯签约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988368.md
   */
  readonly h5EntrustWeb = (
    params: PartnerParams<'papay.h5EntrustWeb'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.h5EntrustWeb'>> =>
    this.#request<'papay.h5EntrustWeb'>('papay.h5EntrustWeb', params, options)
  /** 申请解约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988374.md
   */
  readonly delete = (
    params: PartnerParams<'papay.deleteContract'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.deleteContract'>> =>
    this.#request<'papay.deleteContract'>('papay.deleteContract', params, options)
  /** 查询签约关系。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988379.md
   */
  readonly query = (
    params: PartnerParams<'papay.queryContract'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.queryContract'>> =>
    this.#request<'papay.queryContract'>('papay.queryContract', params, options)
}
/** 微信支付 V2 普通商户。 */
export class PapayPaymentAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 支付中签约。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987320.md
   */
  readonly contractOrder = ((
    params: MerchantParams<'pay.contractOrder'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.contractOrder'>> =>
    this.#request<'pay.contractOrder'>('pay.contractOrder', params, options)) as ContractOrderMethod
  /** 申请扣款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987377.md
   */
  readonly apply = (
    params: MerchantParams<'pay.papPayApply'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'pay.papPayApply'>> =>
    this.#request<'pay.papPayApply'>('pay.papPayApply', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerPapayPaymentAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 申请扣款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988372.md
   */
  readonly apply = (
    params: PartnerParams<'pay.papPayApply'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'pay.papPayApply'>> =>
    this.#request<'pay.papPayApply'>('pay.papPayApply', params, options)
}
/** 微信支付 V2 普通商户。 */
export class PapayOrderAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 查询代扣订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987538.md
   */
  readonly query = (
    params: MerchantParams<'papay.orderQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.orderQuery'>> =>
    this.#request<'papay.orderQuery'>('papay.orderQuery', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerPapayOrderAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 查询代扣订单。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988377.md
   */
  readonly query = (
    params: PartnerParams<'papay.orderQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.orderQuery'>> =>
    this.#request<'papay.orderQuery'>('papay.orderQuery', params, options)
}
/** 微信支付 V2 普通商户。 */
export class PapayRefundAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 申请代扣退款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987741.md
   */
  readonly create = (
    params: MerchantParams<'papay.refund'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.refund'>> =>
    this.#request<'papay.refund'>('papay.refund', params, options)
  /** 查询代扣退款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987766.md
   */
  readonly query = (
    params: MerchantParams<'papay.refundQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'papay.refundQuery'>> =>
    this.#request<'papay.refundQuery'>('papay.refundQuery', params, options)
}
/** 微信支付 V2 服务商。 */
export class PartnerPapayRefundAPI {
  readonly #request: V2Request<'partner'>
  constructor(client: PartnerClient) {
    this.#request = bindV2(client, 'partner')
  }
  /** 申请代扣退款。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988381.md
   */
  readonly create = (
    params: PartnerParams<'papay.refund'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.refund'>> =>
    this.#request<'papay.refund'>('papay.refund', params, options)
  /** 查询代扣退款。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/partner/4011988382.md
   */
  readonly query = (
    params: PartnerParams<'papay.refundQuery'>,
    options?: V2RequestOptions,
  ): APIPromise<PartnerResult<'papay.refundQuery'>> =>
    this.#request<'papay.refundQuery'>('papay.refundQuery', params, options)
}
/** 微信支付 V2 普通商户。 */
export class BankAPI {
  readonly #request: V2Request<'merchant'>
  constructor(client: Client) {
    this.#request = bindV2(client, 'merchant')
  }
  /** 获取银行卡付款 RSA 公钥。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011941097.md
   */
  readonly getPublicKey = (
    params: MerchantParams<'risk.getPublicKey'> = {},
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'risk.getPublicKey'>> =>
    this.#request<'risk.getPublicKey'>('risk.getPublicKey', params, options)
  /** 付款到银行卡。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011939840.md
   */
  readonly create = (
    params: MerchantParams<'mmpaysptrans.payBank'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaysptrans.payBank'>> =>
    this.#request<'mmpaysptrans.payBank'>('mmpaysptrans.payBank', params, options)
  /** 查询付款到银行卡结果。需双向 TLS。只发送一次。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011941066.md
   */
  readonly query = (
    params: MerchantParams<'mmpaysptrans.queryBank'>,
    options?: V2RequestOptions,
  ): APIPromise<MerchantResult<'mmpaysptrans.queryBank'>> =>
    this.#request<'mmpaysptrans.queryBank'>('mmpaysptrans.queryBank', params, options)
}
