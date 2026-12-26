import {
  payScoreConfirmLaunch,
  type PayScoreConfirmLaunchParams,
  type PayScoreConfirmLaunchResult,
  type PayScoreOrderCreated,
  type PartnerPayScoreOrderCreated,
  type PayV2Client,
} from 'wechatpay-next'

type Channel = PayScoreConfirmLaunchParams['channel']

// 服务端先确认订单归属当前用户，保留 out_order_no。服务商文档标明 package 有效期一小时。
// 使用发送创单请求前记录的时间进行保守检查，避免按取得缓存的时间重新计算。
export function prepareScoreConfirmation<C extends Channel>(
  order: PayScoreOrderCreated | PartnerPayScoreOrderCreated,
  requestedAtMs: number,
  channel: C,
) {
  const age = Date.now() - requestedAtMs
  if (
    order.state !== 'CREATED' ||
    !order.package ||
    !Number.isFinite(age) ||
    age < 0 ||
    age >= 3600000
  )
    throw new Error('请先核对原支付分订单和确认凭据')
  return payScoreConfirmLaunch({ channel, package: order.package })
}

// 与确认页不同，详情页在服务端使用创单商户或服务商自己的 APIv2 密钥签名。
// Android、iOS、鸿蒙都选择 app，将 businessType、query 和正式版 extInfo 交给 OpenSDK。
// 旧的小程序跳转选择 miniapp_legacy，将 appId、path 和 extraData 交给 wx.navigateToMiniProgram。
export function prepareScoreDetail<C extends Channel>(
  client: PayV2Client,
  channel: C,
  service_id: string,
  out_order_no: string,
) {
  return client.frontend.scoreDetail({ channel, service_id, out_order_no })
}

// 以下为前端调用示意，仅传服务端已生成的参数。用户侧滑返回时可能缺失 query_id，
// 在页面恢复时也应请求服务端按原 out_order_no 查单，不能仅根据客户端返回值交付。
export function openMiniappScore(
  wx: {
    openBusinessView: (
      params: PayScoreConfirmLaunchResult<'miniapp'> & { complete: () => void },
    ) => void
  },
  params: PayScoreConfirmLaunchResult<'miniapp'>,
  checkOriginal: () => void,
) {
  wx.openBusinessView({ ...params, complete: checkOriginal })
}

// 公众号页面先完成 JS-SDK 配置与 openBusinessView 可用性检查。
export function openJsapiScore(
  wx: {
    invoke: (
      method: 'openBusinessView',
      params: PayScoreConfirmLaunchResult<'jsapi'>,
      callback: () => void,
    ) => void
  },
  params: PayScoreConfirmLaunchResult<'jsapi'>,
  checkOriginal: () => void,
) {
  wx.invoke('openBusinessView', params, checkOriginal)
}
