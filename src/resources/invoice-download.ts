import { constants } from 'node:buffer'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import type { MerchantIdentity } from '../auth/merchant.js'
import type { TrustStore } from '../auth/platform.js'
import type { Sources } from '../auth/shared.js'
import { Deadline } from '../core/deadline.js'
import {
  ConfigurationError,
  HTTPError,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPayError,
} from '../core/errors.js'
import type { RequestOptions } from '../core/operation.js'
import { observeRequest, requestOptions, type RequestObserver } from '../core/request-options.js'
import type { InvoiceFiles } from '../generated/models.js'
import { discard, readBody } from '../transport/body.js'
import { connectionFailure } from '../transport/failure.js'
import type { Transport } from '../transport/requests.js'
import { downloadVerification } from './download-response.js'
import { matchesIdentity } from './identity.js'
import { checkInput, hasOnlyDataFields } from './input.js'

const operation = 'v3.partner.invoice.files.download'
const origin = 'https://pay.wechatpay.cn'
const prefix = origin + '/invoicing/fapiao/fapiao-file?token='

/** 取自同一发票的查单结果。服务商、子商户和 token 由 SDK 绑定。 */
export interface InvoiceDownloadParams {
  /** 商户发票单号，唯一标识列表中的一张发票。 */
  fapiao_id: string
  /** 查单返回的 card_information.card_openid。 */
  openid: string
  /** 蓝字发票的 fapiao_number，保留前导零。 */
  invoice_no: string
  /** 蓝字发票的 fapiao_code，数电发票可以省略。 */
  invoice_code?: string
  /** 平台默认返回 PDF。 */
  file_format?: 'PDF' | 'XML' | 'OFD'
}

export interface InvoiceDownloadOptions extends Pick<RequestOptions, 'timeout' | 'signal'> {
  /** 接收文件的字节上限，默认 64 MiB。 */
  maxDownloadBytes?: number
}

type Grant = { snapshot: InvoiceFiles; subMchId: string; expires: number }
type Defaults = { timeout: number; onRequest?: RequestObserver | undefined }

function validText(value: unknown, limit: number): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= limit &&
    value.trim() === value &&
    !/[\ud800-\udfff]/.test(value) &&
    !/\p{Cc}/u.test(value)
  )
}

// 只接受一个 token，拒绝其他查询参数、片段、凭据、端口及可归一化路径。
// 解码仅供检查长度及重复凭据，发送时保留原始编码。
function tokenFor(url: string) {
  if (
    !url.startsWith(prefix) ||
    !/^[!-~]+$/.test(url) ||
    /[#&;\\]/.test(url) ||
    new URL(url).href !== url
  )
    return
  try {
    const token = decodeURIComponent(url.slice(prefix.length))
    return validText(token, 512) ? token : undefined
  } catch {
    return
  }
}

/** 模型校验后核对单号和链接，避免同一批查询中出现重复凭据。 */
export function validInvoiceFiles(data: Record<string, unknown>) {
  const ids = new Set<string>()
  const tokens = new Set<string>()
  for (const { fapiao_id, status, download_url } of (data as InvoiceFiles)
    .fapiao_download_info_list ?? []) {
    if (fapiao_id !== undefined) {
      if (!validText(fapiao_id, 32) || ids.has(fapiao_id)) return false
      ids.add(fapiao_id)
    }
    if (download_url === undefined) continue
    if (!fapiao_id || (status !== 'ISSUED' && status !== 'REVERSED')) return false
    const token = tokenFor(download_url)
    if (!token || tokens.has(token)) return false
    tokens.add(token)
  }
  return true
}

export function matchesInvoiceFiles(
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const list = (data as InvoiceFiles).fapiao_download_info_list ?? []
  return (
    [data, ...list].every(
      (item: Record<string, unknown>) =>
        matchesIdentity(
          'partner',
          item,
          merchant.mchId,
          params.sub_mchid as string,
          merchant.appId,
        ) &&
        (item.fapiao_apply_id === undefined || item.fapiao_apply_id === params.fapiao_apply_id),
    ) &&
    (params.fapiao_id === undefined ||
      ((data.fapiao_id === undefined || data.fapiao_id === params.fapiao_id) &&
        list.every((item) => item.fapiao_id === params.fapiao_id)))
  )
}

function downloadTarget(grant: Grant, mchid: string, params: InvoiceDownloadParams) {
  if (
    !hasOnlyDataFields(params, ['fapiao_id', 'openid', 'invoice_no', 'invoice_code', 'file_format'])
  )
    throw new RequestValidationError(operation, 'params')
  const { fapiao_id, openid, invoice_no, invoice_code, file_format } = params
  if (!validText(fapiao_id, 32)) throw new RequestValidationError(operation, 'fapiao_id')
  if (!validText(openid, 32)) throw new RequestValidationError(operation, 'openid')
  if (!validText(invoice_no, 20)) throw new RequestValidationError(operation, 'invoice_no')
  if (invoice_code !== undefined && !validText(invoice_code, 12))
    throw new RequestValidationError(operation, 'invoice_code')
  if (file_format !== undefined && !['PDF', 'XML', 'OFD'].includes(file_format))
    throw new RequestValidationError(operation, 'file_format')
  const entry = grant.snapshot.fapiao_download_info_list?.find(
    (item) => item.fapiao_id === fapiao_id,
  )
  // 获取链接接口也描述了冲红信息，下载接口只允许 ISSUED。
  if (entry?.status !== 'ISSUED' || !entry.download_url)
    throw new RequestValidationError(operation, 'fapiao_id')
  const query = new URLSearchParams({ mchid, sub_mchid: grant.subMchId, openid })
  if (invoice_code) query.set('invoice_code', invoice_code)
  query.set('invoice_no', invoice_no)
  query.set('fapiao_id', fapiao_id)
  if (file_format) query.set('file_format', file_format)
  return entry.download_url.slice(origin.length) + '&' + query.toString()
}

function sm3() {
  try {
    return createHash('sm3')
  } catch {
    throw new ConfigurationError(operation, 'SM3')
  }
}

export class InvoiceDownloader {
  readonly #grants = new WeakMap<InvoiceFiles, Grant>()
  readonly #merchant: MerchantIdentity
  readonly #trust: TrustStore
  readonly #transport: Transport
  readonly #sources: Sources
  readonly #defaults: Defaults
  readonly #userAgent: string

  constructor(
    merchant: MerchantIdentity,
    trust: TrustStore,
    transport: Transport,
    sources: Sources,
    defaults: Defaults,
    userAgent: string,
  ) {
    this.#merchant = merchant
    this.#trust = trust
    this.#transport = transport
    this.#sources = sources
    this.#defaults = defaults
    this.#userAgent = userAgent
  }

  /** 仅由执行器在查询验签、响应校验和身份核对全部通过后登记。 */
  remember(data: unknown, params: Record<string, unknown>, timestamp: number) {
    const files = data as InvoiceFiles
    this.#grants.set(files, {
      snapshot: structuredClone(files),
      subMchId: params.sub_mchid as string,
      expires: Math.min(this.#sources.now(), timestamp) + 30,
    })
  }

  async download(
    files: InvoiceFiles,
    params: InvoiceDownloadParams,
    options: InvoiceDownloadOptions = {},
  ): Promise<Buffer> {
    if (this.#merchant.role !== 'partner' || this.#merchant.partnerType !== 'service_provider')
      throw new PermissionError(operation)
    const grant = this.#grants.get(files)
    try {
      checkInput(files)
      if (!grant || !isDeepStrictEqual(files, grant.snapshot)) throw new Error()
    } catch {
      throw new RequestValidationError(operation, 'files')
    }
    const target = downloadTarget(grant, this.#merchant.mchId, params)
    if (!hasOnlyDataFields(options, ['timeout', 'signal', 'maxDownloadBytes']))
      throw new RequestValidationError(operation, 'options')
    const { maxDownloadBytes = 64 * 1024 ** 2, ...rest } = options
    if (
      !Number.isSafeInteger(maxDownloadBytes) ||
      maxDownloadBytes < 1 ||
      maxDownloadBytes > constants.MAX_LENGTH
    )
      throw new RequestValidationError(operation, 'options.maxDownloadBytes')
    const { timeout, signal } = requestOptions(operation, rest, { timeout: this.#defaults.timeout })
    const d = new Deadline(operation, timeout, signal)
    try {
      d.check()
      if (!(this.#sources.now() < grant.expires))
        throw new RequestValidationError(operation, 'files')
      return await this.#fetch(target, maxDownloadBytes, d)
    } finally {
      d.close()
    }
  }

  async #fetch(target: string, limit: number, d: Deadline) {
    const hash = sm3()
    const start = performance.now()
    let response: Response | undefined
    try {
      const request = this.#transport.send({
        origin,
        method: 'GET',
        target,
        headers: { Accept: 'application/octet-stream', 'User-Agent': this.#userAgent },
        signal: d.signal,
      })
      response = await d.wait(request, discard)
      // 文件可以不带平台签名，错误 JSON、文件名和响应头均不向调用方透传。
      if (response.redirected || response.status !== 200)
        throw new HTTPError(operation, response.status)
      const signature = downloadVerification(
        operation,
        response,
        origin + target,
        this.#trust,
        this.#sources.now,
      )
      const headers = response.headers
      const digest = headers.get('sm3-digest')
      if (
        !/^application\/octet-stream(?:\s*;[^,]*)?$/i.test(headers.get('content-type') ?? '') ||
        !digest ||
        !/^[a-f0-9]{64}$/i.test(digest)
      )
        throw new ResponseValidationError(operation)
      const bytes = await readBody(operation, response, d, limit)
      signature?.update(bytes)
      signature?.finish()
      if (!bytes.length || hash.update(bytes).digest('hex') !== digest.toLowerCase())
        throw new ResponseValidationError(operation)
      d.check()
      return bytes
    } catch (error) {
      if (response) discard(response)
      d.check()
      if (!response) throw connectionFailure(operation, error)
      if (error instanceof WeChatPayError) throw error
      throw new ResponseValidationError(operation)
    } finally {
      observeRequest(this.#defaults.onRequest, 'v3', operation, 1, start, response?.status)
    }
  }
}
