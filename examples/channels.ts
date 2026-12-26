import type {
  AppPlatform,
  AppPrepayParams,
  ChooseWXPayPayment,
  H5PrepayParams,
  PartnerAppPrepayParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

/** 先保存本地订单。APP 下单超时时保留原单号，使用 transactions.get 确认结果。 */
export async function app<A extends AppPlatform>(
  pay: WeChatPay,
  order: AppPrepayParams,
  platform: A,
) {
  const { prepay_id } = await pay.transactions.app.prepay(order)
  return pay.frontend.payment({ channel: 'app', prepay_id, platform })
}

/** 下单和调起必须使用同一应用，子商户身份从已授权的本地订单读取。 */
export async function partnerApp<A extends AppPlatform>(
  pay: PartnerClient,
  order: PartnerAppPrepayParams,
  platform: A,
) {
  const { sub_appid, sub_mchid } = order
  const { prepay_id } = await pay.transactions.app.prepay(order)
  const identity = sub_appid === undefined ? {} : { sub_appid, sub_mchid }
  return pay.frontend.payment({ channel: 'app', prepay_id, platform, ...identity })
}

/** 替换为已配置的商户域名。回跳地址由服务端指定，避免开放重定向。 */
export async function h5(pay: WeChatPay, order: H5PrepayParams) {
  const { h5_url } = await pay.transactions.h5.prepay(order)
  const returnPage = 'https://merchant.example/orders/result'
  return h5_url + '&redirect_url=' + encodeURIComponent(returnPage)
}

/** 回跳只触发查单。使用当前用户的本地订单，核对交易归属和金额后再幂等入账。 */
export function checkAfterRedirect(pay: WeChatPay, out_trade_no: string) {
  return pay.transactions.get({ out_trade_no })
}

/**
 * 仅用于微信内公众号网页。服务端按原单的 AppID 及 prepay_id 调用 frontend.chooseWXPay。
 * page 是同一公众号为当前页面单独生成的 JS-SDK 权限签名。不要下发 ticket 或私钥。
 * 前端支付完成、失败或取消后，只通知后端补查原单，不能据前端回调发货。
 */
export function chooseWXPayAfterReady(
  wx: {
    config(config: {
      appId: string
      timestamp: number
      nonceStr: string
      signature: string
      jsApiList: string[]
    }): void
    ready(callback: () => void): void
    chooseWXPay(params: ChooseWXPayPayment & { complete: () => void }): void
  },
  page: { appId: string; timestamp: number; nonceStr: string; signature: string },
  payment: ChooseWXPayPayment,
  checkOriginal: () => void,
) {
  wx.config({ ...page, jsApiList: ['chooseWXPay'] })
  wx.ready(() => wx.chooseWXPay({ ...payment, complete: checkOriginal }))
}
