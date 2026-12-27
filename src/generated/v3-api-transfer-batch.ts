// 根据 spec 自动生成。请运行 pnpm api:generate 更新。
import type * as Types from './models.js'
import type { RequestOptions } from '../core/operation.js'
import type { APIPromise } from '../core/api-promise.js'
import type { BillDownloadOptions } from '../resources/bill-download.js'
import { bindClient, type ClientPort, type Client } from '../v3/client.js'
export { APIPromise } from '../core/api-promise.js'
export type {
  LegacyBatchCreateParams,
  LegacyBatchCreated,
  LegacyBatchGetParams,
  LegacyBatchQuery,
  LegacyBatchDetailParams,
  LegacyBatchDetail,
  LegacyBatchReceiptParams,
  LegacyBatchReceipt,
  LegacyBatchDetailReceiptParams,
  LegacyDetailReceipt,
} from './models.js'
export type { RequestOptions, BillDownloadOptions }
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class BatchAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.create = this.create.bind(this)
    this.query = this.query.bind(this)
    this.queryDetail = this.queryDetail.bind(this)
  }
  /** 发起存量商家批次转账。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458841.md
   */
  create(
    params: Types.LegacyBatchCreateParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchCreated> {
    return this.#executor.request('transfer.batches.create', params, options)
  }
  /** 按微信批次单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md
   */
  query(
    params: Extract<Types.LegacyBatchGetParams, { batch_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  /** 按商家批次单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md
   */
  query(
    params: Extract<Types.LegacyBatchGetParams, { out_batch_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  /** 按微信批次单号查询或按商家批次单号查询。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458868.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458877.md
   */
  query(
    params: Types.LegacyBatchGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery>
  query(
    params: Types.LegacyBatchGetParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchQuery> {
    return this.#executor.request('transfer.batches.get', params, options)
  }
  /** 按微信批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   */
  queryDetail(
    params: Extract<Types.LegacyBatchDetailParams, { batch_id: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按商家批次和明细单号查询。可显式开启瞬时故障重试。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  queryDetail(
    params: Extract<Types.LegacyBatchDetailParams, { out_batch_no: string }>,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  /** 按微信批次和明细单号查询或按商家批次和明细单号查询。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458886.md
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458902.md
   */
  queryDetail(
    params: Types.LegacyBatchDetailParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail>
  queryDetail(
    params: Types.LegacyBatchDetailParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchDetail> {
    return this.#executor.request('transfer.batches.details.get', params, options)
  }
}
/** 绑定已有的普通商户客户端，复用其身份、传输和授权。 */
export class ReceiptAPI {
  readonly #executor: ClientPort
  constructor(client: Client) {
    this.#executor = bindClient(client, 'merchant')
    this.apply = this.apply.bind(this)
    this.query = this.query.bind(this)
    this.applyDetail = this.applyDetail.bind(this)
    this.queryDetail = this.queryDetail.bind(this)
    this.download = this.download.bind(this)
    this.downloadToFile = this.downloadToFile.bind(this)
  }
  /** 申请批次电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458946.md
   */
  apply(
    params: Types.LegacyBatchReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchReceipt> {
    return this.#executor.request('transfer.billReceipt.apply', params, options)
  }
  /** 查询批次电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458950.md
   */
  query(
    params: Types.LegacyBatchReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyBatchReceipt> {
    return this.#executor.request('transfer.billReceipt.get', params, options)
  }
  /** 申请转账明细电子回单。普通商户，不自动重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458967.md
   */
  applyDetail(
    params: Types.LegacyBatchDetailReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyDetailReceipt> {
    return this.#executor.request('transferDetail.electronicReceipts.apply', params, options)
  }
  /** 查询转账明细电子回单。普通商户，可显式开启瞬时故障重试。
   * @deprecated 仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。
   * @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   * @see https://pay.weixin.qq.com/doc/v3/merchant/4012458972.md
   */
  queryDetail(
    params: Types.LegacyBatchDetailReceiptParams,
    options?: RequestOptions,
  ): APIPromise<Types.LegacyDetailReceipt> {
    return this.#executor.request('transferDetail.electronicReceipts.get', params, options)
  }

  /** 仅接收本客户端验签的已完成批次或明细回单，十分钟内下载并校验原文摘要。返回文件原文。 */
  download(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    options?: BillDownloadOptions,
  ): APIPromise<Buffer> {
    return this.#executor.billDownloader.downloadBatchReceipt(receipt, options)
  }
  /** 仅接收本客户端验签的已完成批次或明细回单，十分钟内下载并校验原文摘要。流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
  downloadToFile(
    receipt: Types.LegacyBatchReceipt | Types.LegacyDetailReceipt,
    path: string,
    options?: BillDownloadOptions,
  ): APIPromise<number> {
    return this.#executor.billDownloader.downloadBatchReceiptToFile(receipt, path, options)
  }
}
