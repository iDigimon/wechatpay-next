import type { PayV2Client, V2ItemDetail, V2StoreInfo, V2Params } from 'wechatpay-next/v2'

type Purchase = Pick<
  V2Params<'transactions.prepay'>,
  'out_trade_no' | 'body' | 'total_fee' | 'spbill_create_ip' | 'notify_url'
>

/** 直连 JSAPI 与小程序复用 JSAPI 统一下单，单品营销按实际开通情况启用。 */
export async function launchV2Payment<C extends 'jsapi' | 'miniapp'>(
  client: PayV2Client,
  order: Purchase,
  openid: string,
  channel: C,
  store: V2StoreInfo,
  detail: V2ItemDetail,
) {
  const { prepay_id } = await client.transactions.prepay({
    ...order,
    trade_type: 'JSAPI',
    openid,
    version: '1.0',
    detail,
    scene_info: { store_info: store },
  })
  // 调起参数只交给原用户，由客户端分别调用 WeixinJSBridge 或 wx.requestPayment。
  return client.frontend.payment({ channel, prepay_id })
}

/** Native 返回值原样转为二维码。使用缓存时按原下单时间约束两小时有效期。 */
export async function nativeV2(client: PayV2Client, order: Purchase, product_id: string) {
  const { code_url } = await client.transactions.prepay({
    ...order,
    trade_type: 'NATIVE',
    product_id,
  })
  return code_url
}

/** APP 使用原会话标识和同一客户端，返回微信 OpenSDK 参数。 */
export async function appV2(client: PayV2Client, order: Purchase) {
  const { prepay_id } = await client.transactions.prepay({ ...order, trade_type: 'APP' })
  return client.frontend.payment({ channel: 'app', prepay_id })
}

/**
 * H5 支付需在授权域名内跳转，保留原始 Referer。支付链接有效期为五分钟。
 * 回跳可能发生在确认支付前，用户点击确认后再按原单号查证，回跳本身不触发履约。
 * @see https://pay.weixin.qq.com/doc/v2/merchant/4011936869.md
 */
export async function h5V2(client: PayV2Client, order: Purchase) {
  const { mweb_url } = await client.transactions.prepay({
    ...order,
    trade_type: 'MWEB',
    scene_info: { h5_info: { type: 'Wap', wap_url: 'https://shop.example', wap_name: '示例店铺' } },
  })
  // 只追加固定回跳页，编码一次。不能拆分、重排或截断响应中的支付参数。
  const returnPage = 'https://shop.example/payment/result'
  return (
    mweb_url +
    (mweb_url.includes('?') ? '&' : '?') +
    'redirect_url=' +
    encodeURIComponent(returnPage)
  )
}
