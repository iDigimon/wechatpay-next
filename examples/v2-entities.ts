import {
  Client,
  Credentials,
  Notifications,
  OrderAPI,
  PartnerClient,
  PartnerOrderAPI,
  PartnerPapayOrderAPI,
  SandboxClient,
  SandboxOrderAPI,
  SignKeyAPI,
  type CredentialsOptions,
  type V2Certificate,
} from 'wechatpay-next/v2'

/** 独立的通知处理服务无需初始化出站传输。 */
export function paymentNotifications(credentials: Credentials) {
  return new Notifications({ credentials })
}

// 各商户在服务端加载自己的凭据并复用客户端。证书仅由要求双向 TLS 的请求使用。
export function merchantOrders(input: CredentialsOptions, certificate: V2Certificate) {
  const client = new Client({ credentials: new Credentials(input), certificate })
  return new OrderAPI(client)
}

export function partnerOrders(input: CredentialsOptions) {
  const client = new PartnerClient({ credentials: new Credentials(input) })
  const orders = new PartnerOrderAPI(client)
  const charges = new PartnerPapayOrderAPI(client)
  // 两类查单的签名规则和字段不同。按本地订单记录选择产品与子商户。
  return {
    query(sub_mch_id: string, out_trade_no: string, isPapay: boolean) {
      return (isPapay ? charges : orders).query({ sub_mch_id, out_trade_no }).withResponse()
    },
  }
}

// 仅用于仿真验收。返回结果不能用于生产入账。
export async function sandboxOrders(input: CredentialsOptions) {
  const client = new SandboxClient({ credentials: new Credentials(input) })
  await new SignKeyAPI(client).initialize()
  return new SandboxOrderAPI(client)
}
