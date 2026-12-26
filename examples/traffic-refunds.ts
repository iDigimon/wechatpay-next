import {
  ConnectionError,
  TimeoutError,
  matchesRefundAmount,
  type PartnerClient,
  type WeChatPay,
  type PartnerPayScoreOrderDetail,
  type RefundCreateParams,
  type PartnerRefundCreateParams,
} from 'wechatpay-next'
import { scoreTransaction } from './pay-score-orders.js'

// 先核对本地服务订单、所属特约商户和实际收款明细。一个 out_refund_no 始终绑定同一笔退款。
export async function refundScore(
  partner: PartnerClient,
  order: PartnerPayScoreOrderDetail,
  original: { sub_mchid: string; out_order_no: string; service_id: string; total: number },
  refund: number,
  out_refund_no: string,
) {
  const { total, sub_mchid } = original
  const transaction_id = scoreTransaction(order, total)
  if (
    !transaction_id ||
    order.sub_mchid !== sub_mchid ||
    order.service_id !== original.service_id ||
    order.out_order_no !== original.out_order_no
  )
    throw new Error('请核对支付分原单及扣款明细')
  const amount = { refund, total, currency: 'CNY' as const }
  let accepted
  try {
    accepted = await partner.refund.domestic.refunds.payScore.create({
      transaction_id,
      sub_mchid,
      out_refund_no,
      amount,
    })
  } catch (error) {
    if (!(error instanceof ConnectionError || error instanceof TimeoutError)) throw error
  }
  const result = await partner.refund.domestic.refunds.payScore.get({ sub_mchid, out_refund_no })
  if (
    (accepted && accepted.refund_id !== result.refund_id) ||
    result.transaction_id !== transaction_id ||
    !matchesRefundAmount(amount, result.amount)
  )
    throw new Error('退款与原单不一致，请保留原单号核实')
  // PROCESSING 时继续按此退款单号查证，或处理 partner_traffic_refund 通知。
  return result
}

// 高速与停车可使用支付订单号。调用前须确认已扣款以及本次申请未超过可退金额。
export function refundHighway(client: WeChatPay, input: RefundCreateParams) {
  return client.refund.domestic.refunds.mobilePlus.create(input)
}
export function refundParking(client: PartnerClient, input: PartnerRefundCreateParams) {
  return client.refund.domestic.refunds.parking.create(input)
}
