import type {
  APIPromise,
  WeChatPay,
  PartnerClient,
  ProfitSharingReturn,
  ProfitSharingOrder,
  PartnerProfitSharingReturn,
  PartnerProfitSharingOrder,
  ProfitSharingReturnCreateParams,
  PartnerProfitSharingReturnCreateParams,
} from 'wechatpay-next'
import { ExampleSharingReturns } from '../../examples/sharing-returns.js'

declare const direct: WeChatPay
declare const partner: PartnerClient
declare const order: ProfitSharingOrder
declare const childOrder: PartnerProfitSharingOrder
const request = {
  out_return_no: 'return-1',
  return_mchid: '1900000123',
  amount: 25,
  description: '顾客退款',
}
const sub_mchid = '1900000109'
const query = { out_order_no: 'split-1', out_return_no: request.out_return_no }
const merchantOrder = { ...request, out_order_no: query.out_order_no }
const wechatOrder = { ...request, order_id: '200001' }
const merchant: ProfitSharingReturnCreateParams = merchantOrder
const child: PartnerProfitSharingReturnCreateParams = { ...wechatOrder, sub_mchid }
const { create, get } = direct.profitSharing.returnOrders
const a: APIPromise<ProfitSharingReturn> = create(merchant)
const b: APIPromise<ProfitSharingReturn> = create(wechatOrder)
const c: APIPromise<ProfitSharingReturn> = get(query, { maxRetries: 1 })
const d: APIPromise<PartnerProfitSharingReturn> = partner.profitSharing.returnOrders.create(child)
const e: APIPromise<PartnerProfitSharingReturn> = partner.profitSharing.returnOrders.create({
  ...merchantOrder,
  sub_mchid,
})
const f: APIPromise<PartnerProfitSharingReturn> = partner.profitSharing.returnOrders.get({
  ...query,
  sub_mchid,
})
const directLedger = new ExampleSharingReturns({ client: direct, order })
const partnerLedger = new ExampleSharingReturns({ client: partner, order: childOrder, sub_mchid })
const sub: string = (await f).sub_mchid
const amount: number = (await a).amount
void [
  a,
  b,
  c,
  d,
  e,
  f,
  sub,
  amount,
  directLedger.submitOrCheck(request),
  partnerLedger.submitOrCheck(request),
]
// @ts-expect-error 回退申请必须定位原分账单
create(request)
const mixed = { ...wechatOrder, ...merchantOrder }
// @ts-expect-error 原微信分账单号与商户分账单号互斥，传变量时仍须校验
create(mixed)
// @ts-expect-error 必须给出原分账接收方的商户号
create({ ...query, amount: 25, description: '顾客退款' })
// @ts-expect-error 金额只能传整数分
create({ ...merchantOrder, amount: '25' })
// @ts-expect-error 直连申请不可指定子商户
create({ ...merchantOrder, sub_mchid })
// @ts-expect-error 直连查询不可指定子商户
get({ ...query, sub_mchid })
// @ts-expect-error 服务商申请须指定原出资特约商户号
partner.profitSharing.returnOrders.create(merchantOrder)
// @ts-expect-error 服务商查询须指定原出资特约商户号
partner.profitSharing.returnOrders.get(query)
// @ts-expect-error 商户回退单号必填
get({ out_order_no: query.out_order_no })
// @ts-expect-error 查询必须使用商户分账单号
get({ order_id: wechatOrder.order_id, out_return_no: request.out_return_no })
// @ts-expect-error 示例按已授权的子商户核对订单
new ExampleSharingReturns({ client: partner, order: childOrder })
