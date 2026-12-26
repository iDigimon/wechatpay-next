import {
  APIError,
  ConnectionError,
  TimeoutError,
  medicalIdDigest,
  type MedicalOrderCreateParams,
  type MedicalOrder,
  type PartnerMedicalOrderCreateParams,
  type PartnerMedicalOrder,
  type WeChatPay,
  type PartnerClient,
} from 'wechatpay-next'

// 证件信息来自经授权的实名资料。只在后端生成摘要，严禁打印证件号、摘要或授权码。
export function payerIdentity(name: string, cardNumber: string) {
  return { name, card_type: 'ID_CARD' as const, id_digest: medicalIdDigest('ID_CARD', cardNumber) }
}

// 在本地锁定签名方、医院、患者、授权和费用快照后再提交。补查返回 404 时保留异常，
// 由持有该锁的任务核实两侧状态，确认原单不存在后才能决定是否原参重试。
function shouldQuery(error: unknown) {
  return (
    error instanceof TimeoutError ||
    error instanceof ConnectionError ||
    (error instanceof APIError &&
      (error.code === 'ALREADY_EXISTS' || error.code === 'SYSTEM_ERROR'))
  )
}

function checkOrder(
  order: MedicalOrder | PartnerMedicalOrder,
  input: MedicalOrderCreateParams | PartnerMedicalOrderCreateParams,
) {
  if (
    order.out_trade_no !== input.out_trade_no ||
    order.serial_no !== input.serial_no ||
    order.med_inst_no !== input.med_inst_no ||
    order.total_fee !== input.total_fee ||
    order.mix_pay_type !== input.mix_pay_type ||
    order.openid !== input.openid ||
    order.sub_mchid !== input.sub_mchid ||
    order.sub_appid !== input.sub_appid ||
    order.sub_openid !== input.sub_openid ||
    order.pay_order_id !== input.pay_order_id ||
    order.med_ins_gov_fee !== input.med_ins_gov_fee ||
    order.med_ins_self_fee !== input.med_ins_self_fee ||
    order.med_ins_other_fee !== input.med_ins_other_fee ||
    order.med_ins_cash_fee !== input.med_ins_cash_fee ||
    order.wechat_pay_cash_fee !== input.wechat_pay_cash_fee ||
    Boolean(order.pay_for_relatives) !== Boolean(input.pay_for_relatives) ||
    Boolean(order.med_ins_test_env) !== Boolean(input.med_ins_test_env)
  )
    throw new Error('医保混合单与原订单不符，请人工核实')
}

// 有自费部分时先取得同一 out_trade_no、实际自费金额对应的 prepay_id。
// 纯医保沿用医院订单号，不创建基础支付单。异步补查已有 mix_trade_no 时优先用它。
export async function createMedicalOrder(client: WeChatPay, input: MedicalOrderCreateParams) {
  let order: MedicalOrder
  try {
    order = await client.medical.orders.create(input)
  } catch (error) {
    if (!shouldQuery(error)) throw error
    order = await client.medical.orders.get({ out_trade_no: input.out_trade_no })
  }
  checkOrder(order, input)
  return order
}

// 服务商、银行和支付机构均用自己的签名凭据，保留本笔医疗机构号。
export async function createPartnerMedicalOrder(
  client: PartnerClient,
  input: PartnerMedicalOrderCreateParams,
) {
  let order: PartnerMedicalOrder
  try {
    order = await client.medical.orders.create(input)
  } catch (error) {
    if (!shouldQuery(error)) throw error
    order = await client.medical.orders.get({
      out_trade_no: input.out_trade_no,
      sub_mchid: input.sub_mchid,
    })
  }
  checkOrder(order, input)
  return order
}

// 用户返回、回调延迟或两侧状态冲突时调用。按原单标识持久化去重，避免重复结算。
export function medicalAction(order: MedicalOrder | PartnerMedicalOrder) {
  if (order.mix_pay_status === 'MIX_PAY_FAIL' && order.self_pay_status === 'SELF_PAY_SUCCESS')
    return 'review_cash_refund'
  if (
    order.mix_pay_status === 'MIX_PAY_REFUND' ||
    order.self_pay_status === 'SELF_PAY_REFUND' ||
    order.med_ins_pay_status === 'MED_INS_PAY_REFUND'
  )
    return 'reconcile_refund'
  if (order.mix_pay_status === 'MIX_PAY_SUCCESS') return 'settle_once'
  return order.mix_pay_status === 'MIX_PAY_FAIL' ? 'review_failure' : 'query_later'
}
