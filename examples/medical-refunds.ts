import type {
  MedicalOrder,
  PartnerMedicalOrder,
  MedicalRefundNotifyParams,
  WeChatPay,
  PartnerClient,
} from 'wechatpay-next'

// 由已验真的医保局冲正成功记录构造。此接口不向医保局或微信发起退款。
type Reversal = MedicalRefundNotifyParams & { pay_order_id: string; cashRefundNo?: string }
function confirmedRefund(order: MedicalOrder | PartnerMedicalOrder, record: Reversal) {
  const { pay_order_id, cashRefundNo, ...notice } = record
  if (
    order.mix_pay_type === 'CASH_ONLY' ||
    order.med_ins_pay_status !== 'MED_INS_PAY_SUCCESS' ||
    order.mix_trade_no !== notice.mix_trade_no ||
    order.pay_order_id !== pay_order_id ||
    order.med_ins_gov_fee !== notice.med_refund_gov_fee ||
    order.med_ins_self_fee !== notice.med_refund_self_fee ||
    order.med_ins_other_fee !== notice.med_refund_other_fee ||
    (order.mix_pay_type === 'CASH_AND_INSURANCE' && notice.out_refund_no !== cashRefundNo)
  )
    throw new Error('请核对医保冲正记录、原单金额与自费退款单号')
  return notice
}

// 已按商户、原单和退款单号建唯一索引。验签通过的 204 表示同步成功。
// 超时记录待核对状态，按 mix_trade_no 查询医保分项状态，不自动重发。
export function notifyMedicalRefund(client: WeChatPay, order: MedicalOrder, record: Reversal) {
  return client.medical.refunds.notify(confirmedRefund(order, record))
}

// 合作伙伴从可信本地账本确定医疗机构，不使用来路未明的子商户号。
export function notifyPartnerMedicalRefund(
  client: PartnerClient,
  order: PartnerMedicalOrder,
  record: Reversal & { sub_mchid: string },
) {
  const { sub_mchid, ...reversal } = record
  if (order.sub_mchid !== sub_mchid) throw new Error('医疗机构与原单不符')
  return client.medical.refunds.notify({ ...confirmedRefund(order, reversal), sub_mchid })
}
