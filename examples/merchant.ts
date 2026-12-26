import { readFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import WeChatPay, {
  AbortError,
  APIError,
  type PartnerClient,
  WeChatPayError,
  type Refund,
  ConnectionError,
  HTTPError,
  SignatureError,
  TimeoutError,
  ResponseValidationError,
  matchesRefundAmount,
  type RefundCreateParams,
  type ClientOptions,
} from 'wechatpay-next'

/** 仅应用启动代码读取本地 PEM，SDK 不自动探测路径或环境。 */
export function createMerchant(
  options: Pick<ClientOptions, 'appId' | 'mchId' | 'merchantSerialNo'>,
  keyFile: string,
  publicKeyFile: string,
  platformId: string,
) {
  return new WeChatPay({
    ...options,
    merchantPrivateKey: readFileSync(keyFile),
    platformKeys: [{ kind: 'publicKey', id: platformId, publicKey: readFileSync(publicKeyFile) }],
  })
}

export interface Order {
  out_trade_no: string
  description: string
  total: number
  notify_url: string
}
function orderParams(order: Order) {
  const { total, ...fields } = order
  return { ...fields, amount: { total, currency: 'CNY' as const } }
}
/** 先在本地保存商户订单号。Native 下单成功后将链接用于生成二维码。 */
export async function native(client: WeChatPay, order: Order) {
  const { code_url } = await client.pay.transactions.native(orderParams(order))
  return code_url
}
/** 使用下单 AppID 下的 OpenID，调起后用通知或查单确认最终状态。 */
export async function miniapp(client: WeChatPay, order: Order, openid: string) {
  const { prepay_id } = await client.pay.transactions.jsapi({
    ...orderParams(order),
    payer: { openid },
  })
  return client.frontend.payment({ channel: 'miniapp', prepay_id })
}
/** 服务商代子商户下单。三个标识均由服务端按本地订单和登录用户确定。 */
export async function partnerMiniapp(
  client: PartnerClient,
  order: Order,
  {
    sub_mchid,
    sub_appid,
    sub_openid,
  }: { sub_mchid: string; sub_appid: string; sub_openid: string },
) {
  const { prepay_id } = await client.pay.partner.transactions.jsapi({
    ...orderParams(order),
    sub_mchid,
    sub_appid,
    payer: { sub_openid },
  })
  return client.frontend.payment({ channel: 'miniapp', prepay_id, sub_appid })
}
/** 用户撤单时先核实状态，处理查询与关单之间发生支付的情况。 */
export async function closeIfUnpaid(client: WeChatPay, out_trade_no: string) {
  const get = () => client.pay.transactions({ out_trade_no }, { maxRetries: 1 })
  const order = await get()
  if (order.trade_state !== 'NOTPAY') return order
  try {
    await client.pay.transactions.close({ out_trade_no })
  } catch (error) {
    const conflict =
      (error instanceof APIError && ['ORDERPAID', 'TRADE_ERROR'].includes(error.code)) ||
      (error instanceof HTTPError && [400, 403].includes(error.status))
    if (!conflict && !uncertain(error)) throw error
    // 交易错误本身不能证明已支付。补查失败或状态仍未确定时保留关单错误。
    const latest = await get().catch(() => {
      throw error
    })
    if (!['SUCCESS', 'CLOSED', 'REFUND'].includes(latest.trade_state)) throw error
    return latest
  }
  return get()
}
function uncertain(error: unknown) {
  return (
    error instanceof TimeoutError ||
    error instanceof ConnectionError ||
    (error instanceof HTTPError && error.status >= 500) ||
    (error instanceof APIError && error.status >= 500) ||
    error instanceof SignatureError ||
    error instanceof ResponseValidationError
  )
}
/** 保留两次脱敏错误，业务应继续保留退款额度并安排后续核实。 */
export class RefundPendingError extends Error {
  constructor(
    readonly original: WeChatPayError,
    readonly check: WeChatPayError,
  ) {
    super('退款结果待核实，请按原退款单号继续查询')
    this.name = 'RefundPendingError'
  }
}

/** 先在事务内核对余额并保存申请。生产环境可由持久化任务执行延迟查询。 */
export async function refund(
  client: WeChatPay,
  params: RefundCreateParams,
  wait: (ms: number) => Promise<void> = sleep,
) {
  const { out_refund_no, transaction_id, out_trade_no, amount } = params
  const expected = { ...amount }
  if (Array.isArray(expected.from)) expected.from = expected.from.map((source) => ({ ...source }))
  function checked(result: Refund) {
    if (
      result.out_refund_no !== out_refund_no ||
      (transaction_id !== undefined && result.transaction_id !== transaction_id) ||
      (out_trade_no !== undefined && result.out_trade_no !== out_trade_no) ||
      !matchesRefundAmount(expected, result.amount)
    )
      throw new ResponseValidationError('refund.verify')
    return result
  }

  try {
    return checked(await client.refund.domestic.refunds.create(params))
  } catch (original) {
    if (!(original instanceof WeChatPayError)) throw original
    const remote = original instanceof APIError || original instanceof HTTPError
    if (!remote && !(original instanceof AbortError) && !uncertain(original)) throw original
    try {
      if (remote && original.status === 429) await wait(60_000)
      const latest = await client.refund.domestic.refunds.get({ out_refund_no })
      // 原响应可能与申请的出资分配冲突。补查缺少明细时无法消除这个疑点。
      if (original instanceof ResponseValidationError && expected.from && !latest.amount.from)
        throw new ResponseValidationError('refund.verify')
      return checked(latest)
    } catch (check) {
      if (!(check instanceof WeChatPayError)) throw check
      throw new RefundPendingError(original, check)
    }
  }
}
