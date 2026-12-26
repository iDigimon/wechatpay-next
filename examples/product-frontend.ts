import {
  productCouponReceiveLaunch,
  productCouponUseLaunch,
  type PartnerClient,
  type ProductCouponReceiveLaunch,
  type ProductCouponUseLaunch,
  type ProductUserPreSendParams,
  type ProductUserBundlePreSendParams,
} from 'wechatpay-next'

type PreSend = ProductUserPreSendParams | ProductUserBundlePreSendParams

// 服务端核对会员优惠活动和授权，确认库存、用户限额及 SENDING 状态。按品牌、发券单号保存原请求。
// 每次预发都会产生新 token，仅五分钟有效。过期后核实原请求，使用原参数申请，勿缓存或记入日志。
// 实际发券按用户、批次及发券单号去重，领取成功须核对服务端通知。
export async function prepareProductReceive(
  client: PartnerClient,
  input: PreSend,
  reserve: (request: PreSend) => Promise<boolean>,
) {
  const request = structuredClone(input)
  if (!(await reserve(structuredClone(request)))) throw new Error('请先核实原发券单')
  const { users, userBundles } = client.marketing.productCoupons
  const token =
    'stock_bundle_id' in request
      ? await userBundles.preSendCouponBundle(request)
      : await users.preSendCoupon(request)
  return productCouponReceiveLaunch(token)
}

// 由可信服务端校验来源。摇优惠的跳转可能带 action、couponCode 和 stockId，卡包普通跳转可能不带。
// 先按本地已验签通知或查券记录核对品牌、批次、券码。两个 OpenID 须属于同一应用。
export function prepareProductUse(
  query: { action?: string; couponCode?: string; stockId?: string },
  saved: { coupon_code: string; stock_id: string; openid: string },
  currentOpenId?: string,
) {
  const { action, couponCode, stockId } = query
  if (action !== 'wxpayCouponUse') return
  if (saved.coupon_code !== couponCode || saved.stock_id !== stockId)
    throw new Error('请核对原发券记录')
  const authState = !currentOpenId
    ? 'unauthenticated'
    : currentOpenId === saved.openid
      ? 'verified'
      : 'invalidCredentials'
  return productCouponUseLaunch({ couponCode, stockId, authState })
}

// 以下代码只放入小程序。用户关闭组件也可能触发 success，实际领券和核销结果须通过服务端确认。
type Selection = { action?: string; productPath?: string; source?: string; errMsg?: string }
type Launch = ProductCouponReceiveLaunch | ProductCouponUseLaunch
type Next = 'login' | 'switchAccount' | 'choose' | 'showProduct' | 'refresh'
export function openProductComponent(
  wx: {
    openBusinessView?: (
      args: Launch & { success: (info: { extraData?: Selection }) => void; fail: () => void },
    ) => void
  },
  params: Launch,
  supported: boolean, // 已确认微信版本至少 8.0.30 且小程序基础库至少 2.28.1。
  approvedPaths: ReadonlySet<string>,
  handle: (step: Next, path?: string) => void,
) {
  if (!supported || !wx.openBusinessView) throw new Error('请升级微信后再试')
  wx.openBusinessView({
    ...params,
    success({ extraData }) {
      const { action, productPath, source } = extraData ?? {}
      if ('token' in params.extraData) {
        if (
          source !== 'receiveProductCouponComponent' ||
          (action !== 'selectProductInReceiving' && action !== 'useCouponInReceiving')
        )
          return handle('refresh')
      } else {
        if (action === 'auth') return handle('login')
        if (action === 'switchAccount') return handle('switchAccount')
        if (action === 'selectGlobalCoupon') return handle('choose')
        if (action !== 'selectProduct') return handle('refresh')
      }
      if (productPath && approvedPaths.has(productPath)) return handle('showProduct', productPath)
      handle('refresh')
    },
    fail() {
      handle('refresh')
    },
  })
}
