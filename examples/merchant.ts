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
function prepay(order: Order) {
  const { total, ...fields } = order
  return { ...fields, amount: { total, currency: 'CNY' as const } }
}
/** 先在本地保存商户订单号。Native 下单成功后将链接用于生成二维码。 */
export async function native(pay: WeChatPay, order: Order) {
  const { code_url } = await pay.transactions.native.prepay(prepay(order))
  return code_url
}
/** 使用下单 AppID 下的 OpenID，调起后用通知或查单确认最终状态。 */
export async function miniapp(pay: WeChatPay, order: Order, openid: string) {
  const { prepay_id } = await pay.transactions.jsapi.prepay({ ...prepay(order), payer: { openid } })
  return pay.frontend.payment({ channel: 'miniapp', prepay_id })
}
/** 服务商代子商户下单。三个标识均由服务端按本地订单和登录用户确定。 */
export async function partnerMiniapp(
  pay: PartnerClient,
  order: Order,
  {
    sub_mchid,
    sub_appid,
    sub_openid,
  }: { sub_mchid: string; sub_appid: string; sub_openid: string },
) {
  const { prepay_id } = await pay.transactions.jsapi.prepay({
    ...prepay(order),
    sub_mchid,
    sub_appid,
    payer: { sub_openid },
  })
  return pay.frontend.payment({ channel: 'miniapp', prepay_id, sub_appid })
}
/** 用户撤单时先核实状态，处理查询与关单之间发生支付的情况。 */
export async function closeIfUnpaid(pay: WeChatPay, out_trade_no: string) {
  const get = () => pay.transactions.get({ out_trade_no }, { maxRetries: 1 })
  const order = await get()
  if (order.trade_state !== 'NOTPAY') return order
  try {
    await pay.transactions.close({ out_trade_no })
  } catch (error) {
    if (!(error instanceof APIError && error.code === 'ORDERPAID') && !uncertain(error)) throw error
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
  pay: WeChatPay,
  params: RefundCreateParams,
  wait: (ms: number) => Promise<void> = sleep,
) {
  const { out_refund_no, transaction_id, out_trade_no, amount } = params
  const expected = { ...amount }
  function checked(result: Refund) {
    if (
      result.out_refund_no !== out_refund_no ||
      (transaction_id !== undefined && result.transaction_id !== transaction_id) ||
      (out_trade_no !== undefined && result.out_trade_no !== out_trade_no) ||
      result.amount.total !== expected.total ||
      result.amount.refund !== expected.refund ||
      result.amount.currency !== expected.currency
    )
      throw new ResponseValidationError('refund.verify')
    return result
  }

  try {
    return checked(await pay.refunds.create(params))
  } catch (original) {
    if (!(original instanceof WeChatPayError)) throw original
    const remote = original instanceof APIError || original instanceof HTTPError
    if (!remote && !(original instanceof AbortError) && !uncertain(original)) throw original
    try {
      if (remote && original.status === 429) await wait(60_000)
      return checked(await pay.refunds.get({ out_refund_no }))
    } catch (check) {
      if (!(check instanceof WeChatPayError)) throw check
      throw new RefundPendingError(original, check)
    }
  }
}
