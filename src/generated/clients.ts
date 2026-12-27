// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import { Client, PartnerClient, bindClient } from '../v3/client.js'
import { Resources, PartnerResources } from './api.js'
export abstract class MerchantResourcesClient extends Client {
  readonly #resources = new Resources(bindClient(this, 'merchant'))
  /** Native、JSAPI、APP 和 H5 下单、查单与关单。 */
  get pay() {
    return this.#resources.pay
  }
  /** 境内退款，含异常退款处理和支付分、高速、停车专用退款。 */
  get refund() {
    return this.#resources.refund
  }
  /** 合单下单、查单和关单。 */
  get combineTransactions() {
    return this.#resources.combineTransactions
  }
  /** 申请交易与资金账单，下载已验签的账单。 */
  get bill() {
    return this.#resources.bill
  }
  /** 测试签名、验签和敏感字段加解密。 */
  get security() {
    return this.#resources.security
  }
  /** 显式下载平台证书，不修改信任配置。 */
  get certificates() {
    return this.#resources.certificates
  }
  /** 分账、解冻、接收方、回退与分账账单。 */
  get profitSharing() {
    return this.#resources.profitSharing
  }
  /** 商家转账、用户授权和电子回单。 */
  get fundApp() {
    return this.#resources.fundApp
  }
  /** 消费者投诉、协商历史、回复、通知地址和图片。 */
  get merchantService() {
    return this.#resources.merchantService
  }
  /** 直连商户使用 API v3 发送委托代扣预扣费通知。 */
  get papay() {
    return this.#resources.papay
  }
  /** 代金券、商家券、委托营销、会员卡与存量支付有礼。 */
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
  /** 支付分服务订单。 */
  get payScore() {
    return this.#resources.payScore
  }
  /** 高速手机免密签约和扣费。 */
  get mobilePlus() {
    return this.#resources.mobilePlus
  }
  /** 停车入场、服务查询和停车费扣款。 */
  get vehicle() {
    return this.#resources.vehicle
  }
  /** 医保自费混合下单、查询和退款结果同步。 */
  get medIns() {
    return this.#resources.medIns
  }
  /** 旧版商家转账到零钱和批次回单，仅限存量商户。 */
  get transfer() {
    return this.#resources.transfer
  }
  /** 旧版商家转账到零钱的明细回单。 */
  get transferDetail() {
    return this.#resources.transferDetail
  }
}
export abstract class PartnerResourcesClient extends PartnerClient {
  readonly #resources = new PartnerResources(bindClient(this, 'partner'))
  /** 代子商户下单、查单和关单。平台收付通使用 pay.partner.transactions.ecommerce。 */
  get pay() {
    return this.#resources.pay
  }
  /** 境内退款，含异常退款处理和支付分、高速、停车专用退款。 */
  get refund() {
    return this.#resources.refund
  }
  /** 合单下单、查单和关单。 */
  get combineTransactions() {
    return this.#resources.combineTransactions
  }
  /** 申请交易与资金账单，下载已验签的账单。 */
  get bill() {
    return this.#resources.bill
  }
  /** 测试签名、验签和敏感字段加解密。 */
  get security() {
    return this.#resources.security
  }
  /** 显式下载平台证书，不修改信任配置。 */
  get certificates() {
    return this.#resources.certificates
  }
  /** 分账、解冻、接收方、回退与分账账单。 */
  get profitSharing() {
    return this.#resources.profitSharing
  }
  /** 进件资料上传、平台余额与提现。 */
  get merchant() {
    return this.#resources.merchant
  }
  /** 长期不动商户身份核实。 */
  get compliance() {
    return this.#resources.compliance
  }
  /** 查询开户银行与支行。 */
  get capital() {
    return this.#resources.capital
  }
  /** 特约商户进件与进度查询。 */
  get applyment4sub() {
    return this.#resources.applyment4sub
  }
  /** 特约商户结算账户管理。 */
  get apply4sub() {
    return this.#resources.apply4sub
  }
  /** 查询商户管控状态。 */
  get mchOperationManage() {
    return this.#resources.mchOperationManage
  }
  /** 消费者投诉、协商历史、回复、通知地址和图片。 */
  get merchantService() {
    return this.#resources.merchantService
  }
  /** 平台收付通进件、注销、分账、退款、资金与账单。 */
  get ecommerce() {
    return this.#resources.ecommerce
  }
  /** 二级商户主体变更。 */
  get mchAlterApply() {
    return this.#resources.mchAlterApply
  }
  /** 平台日终余额提现。 */
  get platSolution() {
    return this.#resources.platSolution
  }
  /** 资金出境与账单下载。 */
  get fundsToOversea() {
    return this.#resources.fundsToOversea
  }
  /** 代金券、商家券、委托营销、会员卡、支付有礼、商品券与投放计划。 */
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
  /** 品牌进件、名片、门店、会员和分账。 */
  get brand() {
    return this.#resources.brand
  }
  /** 查询品牌产品权限。 */
  get brandBasic() {
    return this.#resources.brandBasic
  }
  /** 点金计划商户配置。 */
  get goldPlan() {
    return this.#resources.goldPlan
  }
  /** 支付分服务订单。 */
  get payScore() {
    return this.#resources.payScore
  }
  /** 高速手机免密签约和扣费。 */
  get mobilePlus() {
    return this.#resources.mobilePlus
  }
  /** 停车入场、服务查询和停车费扣款。 */
  get vehicle() {
    return this.#resources.vehicle
  }
  /** 停车提醒申请、事件和停车费查询。 */
  get parking() {
    return this.#resources.parking
  }
  /** 医保自费混合下单、查询和退款结果同步。 */
  get medIns() {
    return this.#resources.medIns
  }
  /** 微信电子发票商户接入、开票、冲红、插卡和文件。 */
  get newTaxControlFapiao() {
    return this.#resources.newTaxControlFapiao
  }
  /** 查询或关闭旧版处置通知地址。 */
  get merchantRiskManage() {
    return this.#resources.merchantRiskManage
  }
  /** 旧版注销提现流程。 */
  get mchOperate() {
    return this.#resources.mchOperate
  }
  /** 商户开户意愿确认。 */
  get apply4subject() {
    return this.#resources.apply4subject
  }
}
