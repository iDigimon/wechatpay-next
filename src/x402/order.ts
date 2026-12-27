import type { APIPromise } from '../core/api-promise.js'
import { bindOrders, type Client, type X402RequestOptions } from './client.js'
import type { X402PreorderParams } from './preorder.js'
import type { X402DeliveryOptions, X402PreorderResult } from './response.js'

/** x402 订单。绑定开发者客户端后可解构方法传给业务模块。 */
export class OrderAPI {
  /**
   * x402 预下单。先完成普通下单，再用原单支付信息换取一次性凭证。失败不自动重发。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4035576740.md
   */
  readonly preorder: (
    params: X402PreorderParams,
    options?: X402RequestOptions,
  ) => APIPromise<X402PreorderResult>

  /** 将本客户端尚未交付且有效的原始结果转换为带 WeixinPay-Required 的响应。 */
  readonly paymentRequired: (result: X402PreorderResult, options?: X402DeliveryOptions) => Response

  constructor(client: Client) {
    const operations = bindOrders(client)
    this.preorder = operations.preorder
    this.paymentRequired = operations.paymentRequired
  }
}
