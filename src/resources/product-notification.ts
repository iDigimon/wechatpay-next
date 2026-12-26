import type { PartnerProductCouponNotificationData } from '../generated/models.js'
import { matchesIdentity } from './identity.js'
import { isRecord } from './input.js'
import { validMarketingImage } from './marketing.js'
import { validProductCode } from './product-frontend.js'

const planFields = ['plan_id', 'plan_state', 'audit_state', 'change_reason', 'modify_time']
const imageFields = [
  'task_id',
  'task_state',
  'image_generation_type',
  'combine_image_result',
  'cut_out_result',
]
const couponFields = [
  'coupon_code',
  'product_coupon_id',
  'stock_id',
  'stock_bundle_id',
  'user_coupon_bundle_id',
  'appid',
  'openid',
  'unionid',
  'receive_time',
  'send_request_no',
  'send_channel',
  'valid_begin_time',
  'valid_end_time',
  'phone_number',
  'country_code',
  'attach',
  'channel_custom_info',
]

function validKey(value: string) {
  return value !== '.' && value !== '..' && !/[\s/\\\p{Cc}\p{Cs}]/u.test(value)
}

function validCoupon(coupon: PartnerProductCouponNotificationData) {
  const { stock_bundle_id, user_coupon_bundle_id, phone_number, country_code, send_channel } =
    coupon
  // 多次优惠每次仅通知一张券。券组两个标识同时存在，仍须按该张券的批次和券码核对。
  if ((stock_bundle_id !== undefined) !== (user_coupon_bundle_id !== undefined)) return false
  if (coupon.attach && send_channel !== 'API' && send_channel !== 'RECEIVE_COMPONENT') return false
  const end = Date.parse(coupon.valid_end_time)
  return (
    // 通知表写 32 位，兼容预上传和主动发券允许的 40 位券码。
    validProductCode(coupon.coupon_code) &&
    [
      coupon.product_coupon_id,
      coupon.stock_id,
      stock_bundle_id,
      user_coupon_bundle_id,
      coupon.openid,
      coupon.unionid,
    ].every((key) => key === undefined || validKey(key)) &&
    Date.parse(coupon.receive_time) <= end &&
    Date.parse(coupon.valid_begin_time) <= end &&
    (phone_number === undefined || /^\d+$/.test(phone_number)) &&
    (country_code === undefined || /^\d+$/.test(country_code))
  )
}

function validImage(data: Record<string, unknown>) {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(data.task_id as string)) return false
  const { combine_image_result: combined, cut_out_result: cut } = data
  if (data.task_state !== 'SUCCESS') return combined === undefined && cut === undefined
  // 图片回调的示例同时展示两种结果。按字段表，只接收与原任务类型相符的成功结果。
  const [selected, other] =
    data.image_generation_type === 'COMBINE_IMAGE' ? [combined, cut] : [cut, combined]
  return other === undefined && isRecord(selected) && validMarketingImage(selected.image_url)
}

/** 投放计划和商品券均缺少商户号。拒绝已知事件字段混用，保留未识别的扩展字段。 */
export function validProductNotification(model: string, data: Record<string, unknown>) {
  const has = (field: string) => data[field] !== undefined
  if (model === 'PartnerDeliveryPlanNotificationData')
    return (
      !has('brand_id') &&
      !couponFields.some(has) &&
      !imageFields.some(has) &&
      validKey(data.plan_id as string)
    )
  if (planFields.some(has) || !validKey(data.brand_id as string)) return false
  if (model === 'PartnerProductImageNotificationData')
    return !couponFields.some(has) && validImage(data)
  return !imageFields.some(has) && validCoupon(data as PartnerProductCouponNotificationData)
}

/** 通知应用来自批次的 notify_appid。其他归属由服务端按可信入口、原计划或品牌授权表核实。 */
export function matchesProductNotification(
  data: Record<string, unknown>,
  mchId: string,
  appId?: string,
) {
  return data.mchid === undefined && matchesIdentity('merchant', data, mchId, undefined, appId)
}
