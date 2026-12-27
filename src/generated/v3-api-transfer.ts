// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import { bindClient, type ClientPort, type Client } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  TransferGetParams,
  Transfer,
  TransferCreateParams,
  TransferCreateResponse,
  TransferCancelParams,
  TransferCancelResponse,
  TransferCreateWithAuthorizationParams,
  TransferCreateWithAuthorizationResponse,
  TransferCreateAuthorizedParams,
  AuthorizedTransfer,
  TransferAuthorizationCreateParams,
  TransferAuthorizationCreateResponse,
  TransferAuthorizationGetParams,
  TransferAuthorization,
  TransferAuthorizationCloseParams,
  ClosedTransferAuthorization,
  TransferReceiptParams,
  TransferReceiptApplication,
  TransferReceipt,
} from './models.js'
export type { RequestOptions, BillDownloadOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class OrderAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.query = this.query.bind(this)
    this.create = this.create.bind(this)
    this.cancel = this.cancel.bind(this)
    this.preTransferWithAuthorization = this.preTransferWithAuthorization.bind(this)
    this.transfer = this.transfer.bind(this)
  }
  /** 按商户单号查询转账。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md
   */
  query(
    params: Extract<Types.TransferGetParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transfer>
  /** 按微信转账单号查询转账。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md
   */
  query(
    params: Extract<Types.TransferGetParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.Transfer>
  /** 按商户单号查询转账或按微信转账单号查询转账。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716437.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716457.md
   */
  query(params: Types.TransferGetParams, options?: RequestOptions): APIPromise<Types.Transfer>
  query(params: Types.TransferGetParams, options?: RequestOptions): APIPromise<Types.Transfer> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.get', params, options)
  }
  /** 发起用户确认收款的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716434.md
   */
  create(
    params: Types.TransferCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCreateResponse> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.create', params, options)
  }
  /** 撤销待用户确认的转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716458.md
   */
  cancel(
    params: Types.TransferCancelParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCancelResponse> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.cancel', params, options)
  }
  /** 发起转账并引导用户授权免确认收款。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399293.md
   */
  preTransferWithAuthorization(
    params: Types.TransferCreateWithAuthorizationParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferCreateWithAuthorizationResponse> {
    return this.#executor.request(
      'fundApp.mchTransfer.transferBills.preTransferWithAuthorization',
      params,
      options,
    )
  }
  /** 向已生效的授权账户转账。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399371.md
   */
  transfer(
    params: Types.TransferCreateAuthorizedParams,
    options?: RequestOptions,
  ): APIPromise<Types.AuthorizedTransfer> {
    return this.#executor.request('fundApp.mchTransfer.transferBills.transfer', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class AuthorizationAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.close = this.close.bind(this)
  }
  /** 单独发起免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015901167.md
   */
  create(
    params: Types.TransferAuthorizationCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferAuthorizationCreateResponse> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.create',
      params,
      options,
    )
  }
  /** 按商户侧授权单号查询免确认收款授权。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4014399423.md
   */
  query(
    params: Types.TransferAuthorizationGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferAuthorization> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.get',
      params,
      options,
    )
  }
  /** 解除免确认收款授权。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4015653811.md
   */
  close(
    params: Types.TransferAuthorizationCloseParams,
    options?: RequestOptions,
  ): APIPromise<Types.ClosedTransferAuthorization> {
    return this.#executor.request(
      'fundApp.mchTransfer.userConfirmAuthorization.close',
      params,
      options,
    )
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ReceiptAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.apply = this.apply.bind(this)
    this.query = this.query.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 按商户转账单号申请电子回单。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md
   */
  apply(
    params: Extract<Types.TransferReceiptParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  /** 按微信转账单号申请电子回单。不自动重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md
   */
  apply(
    params: Extract<Types.TransferReceiptParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  /** 按商户转账单号申请电子回单或按微信转账单号申请电子回单。普通商户，不自动重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716452.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716456.md
   */
  apply(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication>
  apply(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceiptApplication> {
    return this.#executor.request('fundApp.mchTransfer.elecSign.apply', params, options)
  }
  /** 按商户转账单号查询电子回单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md
   */
  query(
    params: Extract<Types.TransferReceiptParams, { out_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  /** 按微信转账单号查询电子回单。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md
   */
  query(
    params: Extract<Types.TransferReceiptParams, { transfer_bill_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  /** 按商户转账单号查询电子回单或按微信转账单号查询电子回单。普通商户，可显式开启瞬时故障重试。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716436.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012716455.md
   */
  query(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt>
  query(
    params: Types.TransferReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.TransferReceipt> {
    return this.#executor.request('fundApp.mchTransfer.elecSign.get', params, options)
  }

  /** 在十分钟内下载同一客户端查询到的电子回单并核对摘要。返回文件原文。 */
  download(receipt: Types.TransferReceipt, options?: BillDownloadOptions): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadReceipt(receipt, options)
  }
  /** 在十分钟内下载同一客户端查询到的电子回单并核对摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    receipt: Types.TransferReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadReceiptToFile(receipt, path, options)
  }
}
