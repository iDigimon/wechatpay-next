// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import { bindClient, type ClientPort, type Client } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type { PapayNotifyParams } from './models.js'
export type { RequestOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ContractAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.notify = this.notify.bind(this)
  }
  /** 向用户发送委托代扣预扣费通知，需单独开通权限。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v2/merchant/4011987402.md
   */
  notify(params: Types.PapayNotifyParams, options?: RequestOptions): APIPromise<void> {
    return this.#executor.request('papay.contracts.notify', params, options)
  }
}
