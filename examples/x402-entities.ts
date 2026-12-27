import {
  Client,
  Credentials,
  OrderAPI,
  type X402Credentials,
  type X402PreorderParams,
} from 'wechatpay-next/x402'

/** 在服务启动时绑定 SkillHub 开发者身份。不要混用普通商户密钥。 */
export function createOrders(config: X402Credentials) {
  const credentials = new Credentials(config)
  const client = new Client({ credentials, timeout: 5_000 })
  return new OrderAPI(client)
}

/**
 * 商户后台已核对授权、登记唯一提交意图并完成普通下单。
 * 仅使用原单的已验签支付信息。超时后先查原单，禁止自动重发。
 */
export async function deliverPayment(
  orders: Pick<OrderAPI, 'preorder' | 'paymentRequired'>,
  params: X402PreorderParams,
): Promise<Response> {
  const result = await orders.preorder(params)
  // 将一次性响应直接返回当前用户。不要记录、缓存或据此确认支付成功。
  return orders.paymentRequired(result)
}
