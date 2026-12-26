import type { PayV2Client, V2Coupon, V2CouponUrlParams } from 'wechatpay-next/v2'
import { prepareCouponPage, prepareCouponPlugin } from '../../examples/marketing-launches.js'

declare const client: PayV2Client
const payment = { stock_id: '101', out_request_no: 'M1', create_coupon_merchant: '1900000123' }
const merchant = { stock_id: '102', out_request_no: 'M2', coupon_code: 'ABC' }
const page = { ...merchant, open_id: 'oExample' } satisfies V2CouponUrlParams
const coupons = [payment, merchant] as const satisfies readonly V2Coupon[]
client.frontend.couponPlugin({ coupons }) satisfies Promise<{
  send_coupon_merchant: string
  send_coupon_params: V2Coupon[]
  sign: string
}>
client.frontend.couponUrl(page) satisfies Promise<string>
prepareCouponPlugin(client, [
  { ...payment, kind: 'payment' },
  { ...merchant, kind: 'specified' },
])
prepareCouponPage(client, page.open_id, { ...merchant, kind: 'specified' })
// @ts-expect-error H5 仅支持绑定用户的商家券
client.frontend.couponUrl(merchant)
// @ts-expect-error H5 不接受支付券制券商户号
client.frontend.couponUrl({ ...page, create_coupon_merchant: payment.create_coupon_merchant })
// @ts-expect-error 发券方由客户端配置
client.frontend.couponPlugin({ coupons, send_coupon_merchant: '1900000001' })
// @ts-expect-error 发券凭证必须随每张券提交
client.frontend.couponPlugin({ coupons: [{ stock_id: '101' }] })
// @ts-expect-error 支付券必须明确制券商户号
prepareCouponPlugin(client, [{ kind: 'payment', stock_id: '101', out_request_no: 'M1' }])
// @ts-expect-error 指定券码批次需给出券码
prepareCouponPage(client, page.open_id, {
  kind: 'specified',
  stock_id: '102',
  out_request_no: 'M2',
})
// @ts-expect-error 支付券不适用于 H5 商家券页面
prepareCouponPage(client, page.open_id, { ...payment, kind: 'payment' })
