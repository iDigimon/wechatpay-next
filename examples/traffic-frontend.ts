import { randomBytes } from 'node:crypto'
import {
  isParkingRepaymentDue,
  parkingRepaymentLaunch,
  parkingServiceLaunch,
  type MobilePlusSignLaunch,
  type ParkingServiceLaunch,
  type PartnerParkingOrder,
  type PartnerParkingServiceFindParams,
} from 'wechatpay-next'

// 小程序端只接收服务端已校验的跳转参数，勿把访问凭据、OpenID、车牌或完整路径写入日志。
// 配合 mobile-plus.ts 和 parking.ts 使用。签约和服务开通都必须在返回后重新查证。
type MiniLaunch = MobilePlusSignLaunch | Extract<ParkingServiceLaunch, { extraData: unknown }>
export function startTraffic(
  wx: { navigateToMiniProgram?: (params: MiniLaunch) => void },
  launch: MiniLaunch,
) {
  if (!wx.navigateToMiniProgram) throw new Error('请升级微信后再试')
  wx.navigateToMiniProgram(launch)
}

export async function onTrafficReturn(
  event: { scene: number; referrerInfo?: { appId?: string } },
  launch: MiniLaunch,
  refresh: () => Promise<void>,
) {
  if (event.scene === 1038 && event.referrerInfo?.appId === launch.appId) await refresh()
}

// 服务端核对来源应用绑定与实际车牌，确认 OUT_SERVICE 后选对应平台。
// H5 设置 wx-open-launch-weapp 的 username、path。App 设置微信 SDK 的 userName、path。
// 两种方式均需在用户返回后重新查询服务状态。
export function prepareParkingPage(
  platform: 'app' | 'h5',
  mchid: string,
  params: PartnerParkingServiceFindParams,
) {
  return parkingServiceLaunch({ ...params, role: 'partner', platform, mchid })
}

// 已完成服务器验签、原单金额与用户归属核对，且已接入微信垫资后才能调用。
// 小程序使用 navigator 的 app-id、path 和 extra-data。App 使用 WXLaunchMiniProgram。
// 用户返回后重新查单。微信客户端返回成功仅说明跳转完成。
export function prepareParkingRepayment(order: PartnerParkingOrder, platform: 'miniapp' | 'app') {
  if (!isParkingRepaymentDue(order)) return
  const identity = {
    role: 'partner',
    mchid: order.sp_mchid,
    sub_mchid: order.sub_mchid,
    openid: order.payer.openid,
    nonce_str: randomBytes(16).toString('hex'),
  } as const
  return platform === 'miniapp'
    ? parkingRepaymentLaunch({ ...identity, platform })
    : parkingRepaymentLaunch({ ...identity, platform, appid: order.appid })
}
