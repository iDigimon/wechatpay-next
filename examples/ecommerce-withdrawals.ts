import {
  APIError,
  ConnectionError,
  HTTPError,
  ResponseValidationError,
  SignatureError,
  TimeoutError,
  type PartnerClient,
  type EcommerceWithdrawalCreateParams,
  type EcommerceWithdrawalSubMerchantCreateParams,
  type EcommerceWithdrawalDayEndCreateParams,
} from 'wechatpay-next'

/** 由订单库按已授权的平台和出款主体读取，金额均为分。 */
export type WithdrawalOrder =
  | { kind: 'platform'; request: EcommerceWithdrawalCreateParams }
  | { kind: 'subMerchant'; request: EcommerceWithdrawalSubMerchantCreateParams }
  | { kind: 'dayEnd'; request: EcommerceWithdrawalDayEndCreateParams }

/**
 * 90 日内补查。提交结果未知时保留原单号，已拿到微信单号时同时核对两个单号。
 * 按日终余额预约只支持商户单号查询，实际金额由微信支付按余额和留存额计算。
 */
export async function checkWithdrawal(
  platform: PartnerClient,
  order: WithdrawalOrder,
  withdraw_id?: string,
) {
  const api = platform.merchant.fund.withdraw
  const { out_request_no } = order.request
  const key = withdraw_id === undefined ? { out_request_no } : { withdraw_id }
  if (order.kind === 'dayEnd') {
    const row = await platform.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.get({
      sub_mchid: order.request.sub_mchid,
      out_request_no,
    })
    if (withdraw_id !== undefined && withdraw_id !== row.withdraw_id)
      throw new ResponseValidationError('partner.ecommerce.withdrawals.dayEnd.get')
    return row
  }
  const row =
    order.kind === 'platform'
      ? await api.get(key)
      : await platform.ecommerce.fund.withdraw.get({ ...key, sub_mchid: order.request.sub_mchid })
  if (
    row.out_request_no !== out_request_no ||
    row.amount !== order.request.amount ||
    (order.request.account_type !== undefined && order.request.account_type !== row.account_type)
  )
    throw new ResponseValidationError('partner.ecommerce.withdrawals.get')
  return row
}

/**
 * reserve 在事务中校验平台、二级商户和账户权限，按业务唯一键锁单，持久化完整原单。
 * 平台按商户单号、二级商户按商户号和单号防重 6 天。业务库须长期保留记录。
 * 日终申请建议北京时间 10 点后、23 点 55 分前提交。
 */
export async function submitWithdrawal(
  platform: PartnerClient,
  input: WithdrawalOrder,
  reserve: (order: WithdrawalOrder) => Promise<boolean>,
) {
  const order = structuredClone(input)
  if (!(await reserve(structuredClone(order)))) throw new Error('已有预约，先按原单号查询')
  const api = platform.merchant.fund.withdraw
  let id: string
  try {
    if (order.kind === 'dayEnd')
      return await platform.platSolution.ecommerce.withdraw.dayEndBalanceWithdraw.create(
        order.request,
      )
    const receipt =
      order.kind === 'platform'
        ? await api.create(order.request)
        : await platform.ecommerce.fund.withdraw.create(order.request)
    id = receipt.withdraw_id
  } catch (error) {
    if (
      error instanceof TimeoutError ||
      error instanceof ConnectionError ||
      error instanceof SignatureError ||
      error instanceof ResponseValidationError ||
      ((error instanceof APIError || error instanceof HTTPError) &&
        (error.status === 429 || error.status >= 500))
    )
      return checkWithdrawal(platform, order)
    throw error
  }
  // 补查也失败时保留未决记录，后台继续核实，不能换号重提。
  // INIT、CREATED 或 SYSTEM_ERROR 经核实可按全部原参数重入，CREATE_SUCCESS、PROCESSING 只查单。
  // SUCCESS、FINISHED 后仍可能退票。结合通知、异常文件和银行流水核对 REFUND、ABNORMAL。
  return checkWithdrawal(platform, order, id)
}
