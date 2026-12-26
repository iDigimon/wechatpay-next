import type {
  PayV2Client,
  V2PapayJsapiParams,
  V2PapayMiniappParams,
  V2Params,
} from 'wechatpay-next/v2'

/**
 * 以下方法在服务器调用。每次申请使用商户号下唯一的 request_serial。
 * 将返回值交给对应客户端，切勿提供 APIv2 密钥或记录签约地址、预签约凭据。
 */
export async function entrustInWechat(client: PayV2Client, params: V2PapayJsapiParams) {
  // 客户端声明 <meta name="referrer" content="no-referrer-when-downgrade">。
  // 用 window.location.href = url 跳转，保留原参数与编码。
  return client.frontend.papay.jsapi({ ...params, return_web: 1 })
}

export async function entrustInMiniapp(client: PayV2Client, params: V2PapayMiniappParams) {
  // 客户端用 wx.navigateToMiniProgram 打开返回的 appId、path 和 extraData。
  // onShow 收到 scene=1038 时检查 referrerInfo.appId 是否匹配。
  // 即使 extraData 报成功或用户返回时没有 extraData，也应在服务端确认签约。
  return client.frontend.papay.miniapp(params)
}

/** 确认用户有签约意愿后再发起预签约，首次调起应立即执行。 */
export async function entrustInApp(
  client: PayV2Client,
  params: V2Params<'papay.preEntrustWeb'>,
  platform: 'ios' | 'android' | 'harmony',
) {
  const result = await client.papay.preEntrustWeb(params)
  if (result.miniprogram_username) {
    // 由客户端按原值设置 WXLaunchMiniProgram 的正式版参数。
    return client.frontend.papay.app(result)
  }
  // 仅有历史 OpenBusinessWebview 权限的旧模板使用。鸿蒙只支持新版。
  if (platform === 'harmony') throw new Error('请先为模板开通 WXLaunchMiniProgram 权限')
  return client.frontend.papay.legacyApp(result, platform)
}

/**
 * 直连 JSAPI 支付中签约。服务端先保存申请和订单，为支付与签约配置不同的回调路由。
 * 交给客户端的只有调起参数。服务端保留完整的已验签订单。
 */
export async function launchContractPayment(
  client: PayV2Client,
  params: Extract<V2Params<'pay.contractOrder'>, { trade_type: 'JSAPI' }>,
) {
  if (params.notify_url === params.contract_notify_url)
    throw new Error('请分别配置支付和签约通知地址')
  const order = await client.pay.contractOrder(params)
  if (order.contract_result_code !== 'SUCCESS') throw new Error('预签约失败，请先核对原申请')
  return client.frontend.contractPayment({ channel: 'jsapi', order })
}

/** notify_url 固定接收支付结果。与本地用户、订单、金额核对后，幂等入账再应答。 */
export function parseContractPayment(client: PayV2Client, rawBody: Uint8Array) {
  return client.notifications.parse({ scenario: 'contract_payment', rawBody })
}

/** contract_notify_url 固定接收协议变更。独立核对签约用户、协议号和序列号后持久化。 */
export function parseContractChange(client: PayV2Client, rawBody: Uint8Array) {
  return client.notifications.parse({ scenario: 'papay_contract', rawBody })
}
