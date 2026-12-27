import type {
  APIPromise,
  Transaction,
  TransactionById,
  PartnerTransaction,
  PartnerTransactionById,
  TransactionGetParams,
  WeChatPay,
  PartnerClient as LegacyPartner,
  PayScoreRefund,
  Refund,
  Bill,
} from 'wechatpay-next'
import { Client, PartnerClient, V3Credentials } from 'wechatpay-next/v3'
import { OrderAPI, RefundAPI, PartnerOrderAPI, BillAPI } from 'wechatpay-next/v3/api/pay'
import { PartnerOrderAPI as PlatformOrderAPI } from 'wechatpay-next/v3/api/pay/ecommerce'
import { RefundAPI as ScoreRefundAPI } from 'wechatpay-next/v3/api/pay/score'
import { PartnerFileAPI } from 'wechatpay-next/v3/api/invoice'
import type { Client as X402Client } from 'wechatpay-next/x402'
import type { PayV2Client } from 'wechatpay-next/v2'

declare const credentials: V3Credentials
declare const existing: WeChatPay
declare const existingPartner: LegacyPartner
declare const v2: PayV2Client
declare const developer: X402Client
declare const either: TransactionGetParams

const client = new Client({ credentials })
const partner = new PartnerClient({ credentials, partnerType: 'service_provider' })
const { query, close } = new OrderAPI(client)
const byMerchant: APIPromise<Transaction> = query({ out_trade_no: 'T1' })
const byWechat: APIPromise<TransactionById> = query({ transaction_id: '123' })
const dynamic: APIPromise<Transaction | TransactionById> = query(either)
const closed: APIPromise<void> = close({ out_trade_no: 'T1' })
const legacy: APIPromise<TransactionById> = new OrderAPI(existing).query({ transaction_id: '123' })
const queryPartner = new PartnerOrderAPI(partner).query
const bySub: APIPromise<PartnerTransaction> = queryPartner({ sub_mchid: '123', out_trade_no: 'T1' })
const subLegacy: APIPromise<PartnerTransactionById> = new PartnerOrderAPI(existingPartner).query({
  sub_mchid: '123',
  transaction_id: '123',
})
const platform = new PlatformOrderAPI(new PartnerClient({ credentials, partnerType: 'platform' }))
const ordinary: APIPromise<Refund> = new RefundAPI(client).query({ out_refund_no: 'R1' })
const score: APIPromise<PayScoreRefund> = new ScoreRefundAPI(client).query({ out_refund_no: 'R1' })
const bill: APIPromise<Bill> = new BillAPI(client).applyTrade({ bill_date: '2026-12-01' })
void [
  byMerchant,
  byWechat,
  dynamic,
  closed,
  legacy,
  bySub,
  subLegacy,
  platform,
  ordinary,
  score,
  bill,
]

// @ts-expect-error 两个订单号互斥
query({ transaction_id: '123', out_trade_no: 'T1' })
// @ts-expect-error 必须有一个订单号
query({})
// @ts-expect-error 商户订单号查单的 transaction_id 可以缺省
const required: APIPromise<TransactionById> = byMerchant
void required
// @ts-expect-error 服务商必须指定子商户
queryPartner({ out_trade_no: 'T1' })
// @ts-expect-error 服务商和普通商户身份分开
new OrderAPI(partner)
// @ts-expect-error 发票接口仅支持合作伙伴
new PartnerFileAPI(existing)
// @ts-expect-error 普通商户无法绑定平台订单
new PlatformOrderAPI(client)
// @ts-expect-error 不允许跨协议绑定
new OrderAPI(v2)
// @ts-expect-error x402 签名身份不能绑定 V3
new OrderAPI(developer)
new ScoreRefundAPI(client).create({
  // @ts-expect-error 支付分退款需要微信扣款单号
  out_trade_no: 'T1',
  out_refund_no: 'R1',
  amount: { total: 1, refund: 1, currency: 'CNY' },
})
// @ts-expect-error 会话不公开业务树
client.pay.transactions({})
// @ts-expect-error 会话不接受任意 URL 请求
client.request('/v3/example')
