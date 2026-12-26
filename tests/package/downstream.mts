import type { X402Client } from 'wechatpay-next/x402'
import {
  APIPromise as RootPromise,
  type PartnerClient,
  type TransactionById,
  type WeChatPay,
} from 'wechatpay-next'
import {
  APIPromise,
  type PayV2Client,
  type ResponseInfo,
  type V2PapayContractNotification,
  type V2PapayPaymentNotification,
  type V2Result,
  type WithResponse,
} from 'wechatpay-next/v2'
import * as resources from './resources.mjs'
import * as legacy from './v2-only.mjs'

// 验包时本文件只与两个封装库的生成声明放在一起，不解析它们的源码。
const query: APIPromise<V2Result<'pay.orderQuery'>> = legacy.query('ORDER123')
APIPromise satisfies typeof RootPromise
query satisfies RootPromise<V2Result<'pay.orderQuery'>>
const bill: WithResponse<Buffer> = await legacy.bill('20261201')
const response: ResponseInfo = bill.response
void [query, response]

resources.preorder satisfies X402Client['preorder']
resources.paymentRequired satisfies X402Client['paymentRequired']
resources.v2Frontend satisfies PayV2Client['frontend']
legacy.frontend satisfies PayV2Client['frontend']
legacy.pay satisfies PayV2Client['pay']
legacy.secapi satisfies PayV2Client['secapi']
legacy.risk satisfies PayV2Client['risk']
legacy.mmpaysptrans satisfies PayV2Client['mmpaysptrans']
legacy.mmpaymkttransfers satisfies PayV2Client['mmpaymkttransfers']
legacy.redPacketLaunch satisfies PayV2Client['frontend']['redPacket']
legacy.papay satisfies PayV2Client['papay']
legacy.papayFrontend satisfies PayV2Client['frontend']['papay']
legacy.parseContract(Buffer.alloc(0)) satisfies Promise<V2PapayContractNotification>
legacy.parsePayment(Buffer.alloc(0)) satisfies Promise<V2PapayPaymentNotification>
legacy.shorten('weixin://wxpay/bizpayurl?sr=1') satisfies APIPromise<V2Result<'tools.shortUrl'>>

// 解构出的下单与关单方法、查单重载及专用业务分支都应在声明中保留。
resources.transactions satisfies WeChatPay['pay']['transactions']
resources.transactions({ transaction_id: 'T1' }) satisfies RootPromise<TransactionById>
resources.native satisfies WeChatPay['pay']['transactions']['native']
resources.jsapi satisfies WeChatPay['pay']['transactions']['jsapi']
resources.close({ out_trade_no: 'ORDER123' }) satisfies RootPromise<void>
resources.partnerTransactions satisfies PartnerClient['pay']['partner']['transactions']
resources.partnerTransactions({ sub_mchid: '123', out_trade_no: 'ORDER123' })
resources.ecommerceTransactions({ sub_mchid: '123', transaction_id: 'T1' })
resources.combineTransactions({ combine_out_trade_no: 'C1' })
resources.refunds satisfies WeChatPay['refund']['domestic']['refunds']
resources.profitSharingBill satisfies WeChatPay['profitSharing']['bills']
resources.partnerProfitSharingBill satisfies PartnerClient['profitSharing']['bills']
resources.partnerMerchantConfigs satisfies PartnerClient['profitSharing']['merchantConfigs']
// @ts-expect-error 仅服务商账单有平台收付通分支。
void resources.profitSharingBill.ecommerce
resources.partnerProfitSharingBill
  .ecommerce satisfies PartnerClient['profitSharing']['bills']['ecommerce']
// @ts-expect-error 直连查单没有服务商平台收付通分支。
void resources.transactions.ecommerce
// @ts-expect-error 服务商查单必须指定子商户。
resources.partnerTransactions({ transaction_id: 'T1' })

resources.papay.contracts.notify({
  contract_id: '123',
  estimated_amount: { amount: 75 },
}) satisfies RootPromise<void>
// @ts-expect-error 预扣费通知只对直连商户开放。
resources.papay satisfies PartnerClient['papay']

// 同样的方法签名不足以代替客户端绑定的资源实例。
// @ts-expect-error 缺少实际客户端绑定。
const fake: WeChatPay['frontend'] = {
  payment: resources.frontend.payment,
  transfer: resources.frontend.transfer,
}
void fake
resources.transferFrontend({ channel: 'jsapi', package_info: 'AB+/=' }) satisfies {
  appId: string
  mchId: string
  package: string
}
// @ts-expect-error 直连转账不能通过服务商前端资源发起。
void resources.partnerFrontend.transfer
resources.partnerComplaintImages.download({ media_id: 'test' }) satisfies RootPromise<Buffer>
resources.complaintNotifications.delete({}) satisfies RootPromise<void>
// @ts-expect-error 直连与合作伙伴投诉详情的商户归属不同。
resources.complaints satisfies PartnerClient['merchantService']['complaintsV2']
// @ts-expect-error 服务商查询管控必须指定子商户号。
resources.subLimitations.get({ mchid: '1900000109' })
resources.openingConfirmations
  .get({ applyment_id: '18446744073709551615' })
  .then((x) => x.applyment_state)
resources.ecommerceApplications.get({ applyment_id: '9223372036854775807' })
resources.subjectChanges.get({ merchant_code: '123', out_request_no: 'A1' })
// @ts-expect-error 查询业务编号必须配合商户号
resources.subjectChanges.get({ out_request_no: 'A1' })
// @ts-expect-error 注销单号是文本
resources.cancellations.get({ applyment_id: 123 })
