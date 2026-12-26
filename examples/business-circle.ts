import type {
  BusinessCircleGetPointsStatusParams,
  BusinessCircleNotifyPointsParams,
  PartnerBusinessCircleNotifyPointsParams,
  PartnerBusinessCircleSyncParkingParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

/** 直连商户在商圈小程序中判断是否引导顾客提交积分申请。
 * 待积分查询需要商圈会员 3.0 及快速积分插件 2.4.0 或更高版本。
 * 这里假定用于授权的小程序也已绑定为该品牌下单 AppID。
 */
export async function checkMemberPoints(
  client: WeChatPay,
  member: BusinessCircleGetPointsStatusParams,
) {
  const { userAuthorizations: getAuthorization } = client.businessCircle
  const { commitStatus: getPointsStatus } = client.businessCircle.users.points
  const { appid, openid } = member
  const { authorize_state } = await getAuthorization({ appid, openid })
  if (authorize_state !== 'AUTHORIZED') return authorize_state
  return (await getPointsStatus(member)).points_commit_status ?? 'UNKNOWN'
}

/** 积分值来自本地已记账结果。微信支付积分关联已验签的场内支付通知，统收积分关联本地支付单。
 * reserve 在事务中核对商圈、交易、会员和回传时效，以商圈商户号和微信订单号唯一占用并存储原文。
 * 支付通知应在收到当天反馈积分结果。已同步交易还需处理 30 天内的退款通知。
 * 超时保留未决记录，禁止自动重复加分或回传。会员待积分状态无法确认某笔交易的回传结果。
 */
export async function reportMemberPoints<
  T extends BusinessCircleNotifyPointsParams | PartnerBusinessCircleNotifyPointsParams,
>(
  notifyPoints: (points: T) => PromiseLike<void>,
  input: NoInfer<T>,
  reserve: (points: NoInfer<T>) => Promise<boolean>,
) {
  const points = structuredClone(input)
  if (!(await reserve(structuredClone(points)))) return 'alreadyReserved'
  await notifyPoints(points)
  return 'reported'
}

/** 普通服务商按已授权的品牌主商户号上传进出场记录。不要输出车牌、会员标识或请求体。 */
export async function syncMemberParking(
  client: PartnerClient,
  parking: PartnerBusinessCircleSyncParkingParams,
) {
  const { sub_mchid, appid, openid } = parking
  const auth = await client.businessCircle.userAuthorizations({ sub_mchid, appid, openid })
  if (auth.authorize_state !== 'AUTHORIZED') return false
  await client.businessCircle.parkings(parking)
  return true
}
