import type {
  APIPromise,
  BusinessCircleNotifyPointsParams,
  BusinessCircleAuthorization,
  BusinessCirclePointsStatus,
  PartnerBusinessCircleNotifyPointsParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'
import { reportMemberPoints } from '../../examples/business-circle.js'

declare const direct: WeChatPay
declare const service: PartnerClient
const circle = direct.businessCircle
const partner = service.businessCircle
const sub_mchid = '1900000109'
const member = { appid: 'wxBrand', openid: 'U001' }
const values = {
  transaction_id: 'TX001',
  earn_points: true,
  increased_points: 1,
  points_update_time: '2025-10-01T00:00:00Z',
} as const
const payment = { ...member, ...values } satisfies BusinessCircleNotifyPointsParams
const unified = {
  ...values,
  point_type: 'UNIFIED_MCH_POINTS',
  shop_name: '门店',
  sub_mchid,
} satisfies PartnerBusinessCircleNotifyPointsParams
circle.notifyPoints(payment) satisfies APIPromise<void>
partner.notifyPoints(unified) satisfies APIPromise<void>
reportMemberPoints(partner.notifyPoints, unified, async () => true)
reportMemberPoints(circle.notifyPoints, payment, async () => true)
circle.getAuthorization(member) satisfies APIPromise<BusinessCircleAuthorization>
partner.getPointsStatus({
  ...member,
  brandid: 123,
  sub_mchid,
}) satisfies APIPromise<BusinessCirclePointsStatus>
partner.syncParking({
  ...member,
  brandid: 123,
  sub_mchid,
  plate_number: '粤B12345',
  state: 'OUT',
  time: '2025-10-01T12:00:00Z',
}) satisfies APIPromise<void>
circle.notifyPoints({
  ...payment,
  earn_points: false,
  increased_points: 0,
  no_points_remarks: '活动商品不积分',
})
// @ts-expect-error 微信支付积分需要授权时的应用和会员
circle.notifyPoints(values)
// @ts-expect-error 统收积分必须标明门店
circle.notifyPoints({ ...values, point_type: 'UNIFIED_MCH_POINTS' })
// @ts-expect-error 统收积分填写 appid 后须同时提交 openid
circle.notifyPoints({ ...unified, appid: 'wxBrand' })
// @ts-expect-error 未获得积分必须填写原因
circle.notifyPoints({ ...payment, earn_points: false, increased_points: 0 })
// @ts-expect-error 未获积分不应新增积分
circle.notifyPoints({ ...payment, earn_points: false, no_points_remarks: '会员状态异常' })
// @ts-expect-error 普通服务商必须传入商圈商户号
partner.notifyPoints(payment)
// @ts-expect-error 不允许混用直连和服务商的查询条件
circle.getAuthorization({ ...member, sub_mchid })
// @ts-expect-error 查询商圈会员待积分状态需要品牌 ID
partner.getPointsStatus({ ...member, sub_mchid })
circle.syncParking({
  ...member,
  brandid: 123,
  plate_number: '粤B12345',
  // @ts-expect-error 车牌状态必须是 IN 或 OUT
  state: 'UNKNOWN',
  time: '2025-10-01T12:00:00Z',
})
