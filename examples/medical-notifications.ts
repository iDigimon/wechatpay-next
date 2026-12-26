import type {
  EventMap,
  NotificationReply,
  NotificationRequest,
  Notifications,
} from 'wechatpay-next/callbacks'

type Route =
  | { scenario: 'medical_payment'; subMchId?: never }
  | { scenario: 'partner_medical_payment'; subMchId: string }
type Payment = EventMap[Route['scenario']]['plaintext']
type User = { openid: string; sub_openid?: never } | { openid?: never; sub_openid: string }

/** 本地保存的混合订单。微信基础支付的交易状态不能覆盖混合订单状态。 */
export type MedicalLedgerOrder = User & {
  appid: string
  sub_appid?: string
  sub_mchid?: string
  mix_trade_no: string
  out_trade_no: string
  serial_no: string
  med_inst_no: string
  mix_pay_type: Payment['mix_pay_type']
  mix_pay_status: 'MIX_PAY_CREATED' | 'MIX_PAY_SUCCESS' | 'MIX_PAY_REFUND' | 'MIX_PAY_FAIL'
  med_ins_test_env: boolean
  total_fee: number | string
  med_ins_gov_fee?: number | string
  med_ins_self_fee?: number | string
  med_ins_other_fee?: number | string
  med_ins_cash_fee?: number | string
  wechat_pay_cash_fee?: number | string
  pay_order_id?: string
}

/** 在同一事务内按商户和订单号加锁，核实并写入通知记录及业务结果。 */
export type MedicalReceipt = {
  id: string
  out_trade_no: string
  decide: (order: MedicalLedgerOrder | undefined) => 'mark_paid' | 'duplicate' | 'query'
}

function transition(data: Payment, order: MedicalLedgerOrder | undefined) {
  if (
    !order ||
    data.appid !== order.appid ||
    data.sub_appid !== order.sub_appid ||
    data.sub_mchid !== order.sub_mchid ||
    data.openid !== order.openid ||
    data.sub_openid !== order.sub_openid ||
    data.out_trade_no !== order.out_trade_no ||
    data.mix_trade_no !== order.mix_trade_no ||
    data.med_inst_no !== order.med_inst_no ||
    data.mix_pay_type !== order.mix_pay_type ||
    (data.med_ins_test_env ?? false) !== order.med_ins_test_env ||
    (data.serial_no !== undefined && data.serial_no !== order.serial_no) ||
    (data.pay_order_id !== undefined && data.pay_order_id !== order.pay_order_id)
  )
    return 'query'
  for (const field of [
    'total_fee',
    'med_ins_gov_fee',
    'med_ins_self_fee',
    'med_ins_other_fee',
    'med_ins_cash_fee',
    'wechat_pay_cash_fee',
  ] as const) {
    if (data[field] !== undefined && String(data[field]) !== String(order[field])) return 'query'
  }
  switch (order.mix_pay_status) {
    case 'MIX_PAY_CREATED':
      return 'mark_paid'
    case 'MIX_PAY_SUCCESS':
    case 'MIX_PAY_REFUND':
      return 'duplicate'
    case 'MIX_PAY_FAIL':
      return 'query'
  }
}

/**
 * receiver 与 route 按可信回调地址配置，接收方必须设置 appId，伙伴另绑定特约商户号。
 * commit 按接收方、特约商户及 out_trade_no 锁定原单，执行 decide，再原子提交。
 * mark_paid 更新订单并写入待处理任务，duplicate 保留已支付或已退款的状态。
 * query 表示冲突或缺少原单，保留原状态并安排补查。通知 ID 去重不能替代订单状态检查。
 * 5 秒内持久化并应答。30 秒内未收到通知时按原单查证。不要记录授权码、位置或通知明文。
 */
export async function receiveMedicalNotice(
  receiver: Notifications,
  route: Route,
  { headers, rawBody }: Pick<NotificationRequest, 'headers' | 'rawBody'>,
  commit: (receipt: MedicalReceipt) => Promise<ReturnType<MedicalReceipt['decide']>>,
): Promise<NotificationReply> {
  try {
    const event =
      route.scenario === 'partner_medical_payment'
        ? await receiver
            .forSubMerchant(route.subMchId)
            .parse({ scenario: route.scenario, headers, rawBody })
        : await receiver.parse({ scenario: route.scenario, headers, rawBody })
    const result = await commit({
      id: event.id,
      out_trade_no: event.plaintext.out_trade_no,
      decide: (order) => transition(event.plaintext, order),
    })
    return result === 'mark_paid' || result === 'duplicate'
      ? receiver.acknowledge()
      : receiver.reject()
  } catch {
    return receiver.reject()
  }
}
