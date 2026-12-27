import type { WeChatPay } from 'wechatpay-next'
import { Client, PartnerClient, V3Credentials, type V3CredentialsOptions } from 'wechatpay-next/v3'
import { BillAPI, OrderAPI, PartnerOrderAPI, RefundAPI } from 'wechatpay-next/v3/api/pay'
import { PartnerOrderAPI as PlatformOrderAPI } from 'wechatpay-next/v3/api/pay/ecommerce'
import { RefundAPI as ScoreRefundAPI } from 'wechatpay-next/v3/api/pay/score'
import {
  OrderAPI as MedicalOrderAPI,
  type MedicalOrderCreateParams,
} from 'wechatpay-next/v3/api/medical'

/** 在应用启动时绑定身份。密钥由应用加载，轮换时创建新凭据和客户端。 */
export function createMerchant(config: V3CredentialsOptions) {
  const credentials = new V3Credentials(config)
  const client = new Client({ credentials, timeout: 5_000 })
  return {
    orders: new OrderAPI(client),
    refunds: new RefundAPI(client),
    scoreRefunds: new ScoreRefundAPI(client),
    bills: new BillAPI(client),
    frontend: client.frontend,
  }
}

/** 已有 WeChatPay 实例可逐项迁移，原客户端验证的账单仍由同一会话下载。 */
export function bindExisting(client: WeChatPay) {
  return { orders: new OrderAPI(client), bills: new BillAPI(client) }
}

/** 保留原单号。服务端核对商户、订单、币种、金额和状态后再幂等入账。 */
export async function queryOrder(orders: Pick<OrderAPI, 'query'>, orderNo: string) {
  const call = orders.query({ out_trade_no: orderNo })
  const { data, response } = await call.withResponse()
  return { order: data, requestId: response.headers.get('request-id') }
}

/** 子商户号按笔传递，不写入共享凭据。 */
export function serviceProvider(credentials: V3Credentials) {
  const client = new PartnerClient({ credentials, partnerType: 'service_provider' })
  const orders = new PartnerOrderAPI(client)
  return (subMerchant: string, orderNo: string) =>
    orders.query({ sub_mchid: subMerchant, out_trade_no: orderNo })
}

/** 平台商户使用自己的签名身份和平台专用模型。 */
export function platformOrders(credentials: V3Credentials) {
  return new PlatformOrderAPI(new PartnerClient({ credentials, partnerType: 'platform' }))
}

/** 将原始下单结果传给同一客户端。返回的调起参数交给小程序，整单结果另行核对。 */
export async function launchMedicalPayment(client: Client, params: MedicalOrderCreateParams) {
  const order = await new MedicalOrderAPI(client).create(params)
  return client.frontend.medicalPayment(order, { channel: 'miniapp' })
}
