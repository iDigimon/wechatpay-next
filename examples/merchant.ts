import { readFileSync } from 'node:fs'
import WeChatPay, {
  APIError,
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
/** 先在事务内核对可退款余额并保存退款单。写入结果不明时查原单，不自动补发。 */
export async function refund(pay: WeChatPay, params: RefundCreateParams) {
  const { out_refund_no } = params
  try {
    return await pay.refunds.create(params)
  } catch (error) {
    if (!uncertain(error)) throw error
    return pay.refunds.get({ out_refund_no })
  }
}
