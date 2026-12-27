import { constants } from 'node:buffer'
import {
  createDecipheriv,
  createHash,
  getHashes,
  type CipherGCMOptions,
  type DecipherGCM,
} from 'node:crypto'
import { createReadStream } from 'node:fs'
import { link, mkdtemp, open, rm, type FileHandle } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { isDeepStrictEqual } from 'node:util'
import { createGunzip } from 'node:zlib'
import type { Merchant } from '../auth/merchant.js'
import type { TrustStore } from '../auth/platform.js'
import type { Sources } from '../auth/shared.js'
import { APIPromise, type ResponseInfo, type WithResponse } from '../core/api-promise.js'
import { Deadline } from '../core/deadline.js'
import {
  ConfigurationError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPayError,
} from '../core/errors.js'
import type { RequestOptions } from '../core/operation.js'
import { observeRequest, requestOptions, type RequestObserver } from '../core/request-options.js'
import type {
  Bill,
  BillPart,
  LegacyBatchReceipt,
  LegacyDetailReceipt,
  SubMerchantBill,
  TransferReceipt,
  FavorFlow,
} from '../generated/models.js'
import { discard, readChunks } from '../transport/body.js'
import { connectionFailure } from '../transport/failure.js'
import type { Transport } from '../transport/requests.js'
import { billOrigin } from './bill.js'
import { downloadVerification } from './download-response.js'
import { checkInput, hasOnlyDataFields } from './input.js'

export interface BillDownloadOptions extends Pick<RequestOptions, 'timeout' | 'signal'> {
  /** 账单全部分片、回单或营销明细文件的传输字节上限。内存默认 64 MiB，文件默认 64 GiB。 */
  maxDownloadBytes?: number
  /** 校验后的文件总字节上限。内存默认 64 MiB，文件默认 64 GiB。 */
  maxOutputBytes?: number
}

type BatchReceipt = LegacyBatchReceipt | LegacyDetailReceipt
type DownloadInput = Bill | SubMerchantBill | TransferReceipt | BatchReceipt | FavorFlow
type FileMetadata = Required<Pick<TransferReceipt, 'hash_type' | 'hash_value' | 'download_url'>>
type Grant = {
  kind: 'bill' | 'ecommerceBill' | 'receipt' | 'batchReceipt' | 'favorFlow'
  snapshot: FileMetadata | SubMerchantBill | FavorFlow
  expires: number
  gzip: boolean
  cipher: 'aes-256-gcm' | 'sm4-gcm' | undefined
}
type Budget = { download: number; output: number }
type DownloadDefaults = { timeout: number; onRequest?: RequestObserver | undefined }
type DownloadVerification = ReturnType<typeof downloadVerification>

function optionsFor(
  operation: string,
  options: BillDownloadOptions,
  timeout: number,
  toFile: boolean,
) {
  if (!hasOnlyDataFields(options, ['timeout', 'signal', 'maxDownloadBytes', 'maxOutputBytes']))
    throw new RequestValidationError(operation, 'options')
  const limit = toFile ? 64 * 1024 ** 3 : 64 * 1024 ** 2
  const { maxDownloadBytes = limit, maxOutputBytes = limit, ...rest } = options
  if (!Number.isSafeInteger(maxDownloadBytes) || maxDownloadBytes < 1)
    throw new RequestValidationError(operation, 'options.maxDownloadBytes')
  if (
    !Number.isSafeInteger(maxOutputBytes) ||
    maxOutputBytes < 1 ||
    (!toFile && maxOutputBytes > constants.MAX_LENGTH)
  )
    throw new RequestValidationError(operation, 'options.maxOutputBytes')
  return {
    ...requestOptions(operation, rest, { timeout }),
    budget: { download: maxDownloadBytes, output: maxOutputBytes },
  }
}

function decipherFor(
  merchant: Merchant,
  operation: string,
  cipher: NonNullable<Grant['cipher']>,
  part: BillPart,
) {
  const key = merchant.decrypt(operation, part.encrypt_key)
  try {
    // Node 的 GCM 字面量类型只列举 AES，支持 SM4-GCM 的 OpenSSL 走通用重载。
    const options: CipherGCMOptions = { authTagLength: 16 }
    return createDecipheriv(cipher, key, Buffer.from(part.nonce), options) as DecipherGCM
  } finally {
    key.fill(0)
  }
}

// 分片为二进制密文，最后 16 字节为 GCM 标签，网络分块可在任意位置断开。
// 认证、解压和摘要校验全部完成前不交付数据。
async function* fileBytes(
  response: Response,
  d: Deadline,
  budget: Budget,
  decipher: DecipherGCM | undefined,
  signature: DownloadVerification,
  pipelineSignal?: AbortSignal,
) {
  const length = response.headers.get('content-length')
  if (
    !response.body ||
    (length !== null && (!/^\d{1,16}$/.test(length) || Number(length) > budget.download))
  )
    throw new ResponseValidationError(d.operation)
  let bytes = 0
  let tail: Buffer = Buffer.alloc(0)
  for await (const chunk of readChunks(d.operation, response, d, pipelineSignal)) {
    budget.download -= chunk.byteLength
    if (budget.download < 0) throw new ResponseValidationError(d.operation)
    bytes += chunk.byteLength
    signature?.update(chunk)
    if (!decipher) {
      yield Buffer.from(chunk)
      continue
    }
    const block = Buffer.concat([tail, chunk])
    const n = Math.max(0, block.length - 16)
    tail = block.subarray(n)
    if (n) yield decipher.update(block.subarray(0, n))
  }
  // 管道已因下游错误终止，不再用截断或认证错误覆盖原始失败。
  if (pipelineSignal?.aborted) return
  if (!bytes || (length !== null && Number(length) !== bytes))
    throw new ResponseValidationError(d.operation)
  signature?.finish()
  if (decipher) {
    decipher.setAuthTag(tail)
    decipher.final()
  }
}

async function verifyFile(
  response: Response,
  d: Deadline,
  budget: Budget,
  file: FileMetadata,
  gzip: boolean,
  decipher: DecipherGCM | undefined,
  target: FileHandle | Buffer[],
  signature: DownloadVerification,
) {
  const hash = createHash(file.hash_type.toLowerCase())
  let size = 0
  async function write(chunks: AsyncIterable<Buffer>) {
    for await (const chunk of chunks) {
      d.check()
      budget.output -= chunk.length
      if (budget.output < 0) throw new ResponseValidationError(d.operation)
      size += chunk.length
      hash.update(chunk)
      if (Array.isArray(target)) target.push(chunk)
      else
        await target.writeFile(chunk).catch(() => {
          throw new WeChatPayError(d.operation, '下载文件写入失败')
        })
    }
  }
  const source = ({ signal }: { signal?: AbortSignal } = {}) =>
    fileBytes(response, d, budget, decipher, signature, signal)
  if (gzip) await pipeline(source, createGunzip(), write, { signal: d.signal })
  else await write(source())
  if (!size || hash.digest('hex') !== file.hash_value.toLowerCase())
    throw new ResponseValidationError(d.operation)
  return size
}

// 先在目标目录下的私有临时目录中完成校验和拼接，再以硬链接原子创建，绝不覆盖已有目标。
async function publish(dir: string, count: number, destination: string, d: Deadline) {
  const first = join(dir, '0')
  if (count > 1) {
    const out = await open(first, 'a')
    try {
      for (let i = 1; i < count; i++) {
        const file = join(dir, String(i))
        for await (const chunk of createReadStream(file, { signal: d.signal })) {
          d.check()
          await out.writeFile(chunk)
        }
        await rm(file)
      }
    } finally {
      await out.close()
    }
  }
  d.check()
  await link(first, destination)
}

export class BillDownloader {
  readonly #grants = new WeakMap<object, Grant>()
  readonly #operation: string
  readonly #merchant: Merchant
  readonly #trust: TrustStore
  readonly #transport: Transport
  readonly #sources: Sources
  readonly #defaults: DownloadDefaults
  readonly #userAgent: string

  constructor(
    merchant: Merchant,
    trust: TrustStore,
    transport: Transport,
    sources: Sources,
    defaults: DownloadDefaults,
    userAgent: string,
  ) {
    this.#merchant = merchant
    this.#trust = trust
    this.#transport = transport
    this.#sources = sources
    this.#defaults = defaults
    this.#userAgent = userAgent
    this.#operation =
      merchant.identity.role === 'partner' ? 'v3.partner.bills.download' : 'v3.bills.download'
  }

  /** 仅由执行器在验签、模型校验与身份核对成功后登记。 */
  remember(
    data: unknown,
    params: Record<string, unknown>,
    timestamp: number,
    ttl = 300,
    kind: 'bill' | 'ecommerceBill' = 'bill',
  ) {
    const bill = data as Bill | SubMerchantBill
    this.#grants.set(bill, {
      kind,
      snapshot: structuredClone(bill),
      expires: Math.min(this.#sources.now(), timestamp) + ttl,
      gzip: params.tar_type === 'GZIP',
      cipher:
        params.algorithm === 'AEAD_AES_256_GCM'
          ? 'aes-256-gcm'
          : params.algorithm === 'SM4_GCM'
            ? 'sm4-gcm'
            : undefined,
    })
  }

  /** 明细申请成功后登记。只接受校验过的原始对象，不允许直接指定 URL。 */
  rememberFlow(data: unknown, timestamp: number, ttl: number) {
    const flow = data as FavorFlow
    this.#grants.set(flow, {
      kind: 'favorFlow',
      snapshot: structuredClone(flow),
      expires: Math.min(this.#sources.now(), timestamp) + ttl,
      gzip: false,
      cipher: undefined,
    })
  }
  downloadFlow(flow: FavorFlow, options: BillDownloadOptions = {}) {
    return new APIPromise(this.#run('favorFlow', flow, options, null))
  }
  downloadFlowToFile(flow: FavorFlow, path: string, options: BillDownloadOptions = {}) {
    return new APIPromise(this.#run('favorFlow', flow, options, path ?? ''))
  }

  /** 电子回单仅接受同一客户端验签通过的查询结果，申请响应不授予下载权限。 */
  rememberReceipt(data: unknown, timestamp: number, ttl = 600) {
    const receipt = data as TransferReceipt
    if (receipt.state !== 'FINISHED') return
    this.#rememberReceipt(receipt, 'receipt', timestamp, ttl)
  }

  /** 存量批次和明细回单共用下载接口，但与新版转账回单使用独立权限。 */
  rememberBatchReceipt(data: unknown, timestamp: number, ttl = 600) {
    const receipt = data as BatchReceipt
    if (receipt.signature_status !== 'FINISHED') return
    this.#rememberReceipt(receipt, 'batchReceipt', timestamp, ttl)
  }

  #rememberReceipt(
    receipt: TransferReceipt | BatchReceipt,
    kind: 'receipt' | 'batchReceipt',
    timestamp: number,
    ttl: number,
  ) {
    this.#grants.set(receipt, {
      kind,
      snapshot: structuredClone(receipt as FileMetadata),
      expires: Math.min(this.#sources.now(), timestamp) + ttl,
      gzip: false,
      cipher: undefined,
    })
  }

  #checkExpiry(grant: Grant, operation: string) {
    if (!(this.#sources.now() < grant.expires))
      throw new RequestValidationError(
        operation,
        grant.kind === 'favorFlow' ? 'favorFlow.url' : grant.kind + '.download_url',
      )
  }

  download(
    bill: Bill | SubMerchantBill,
    options: BillDownloadOptions = {},
    kind: 'bill' | 'ecommerceBill' = 'bill',
  ) {
    return new APIPromise(this.#run(kind, bill, options, null))
  }
  downloadToFile(
    bill: Bill | SubMerchantBill,
    path: string,
    options: BillDownloadOptions = {},
    kind: 'bill' | 'ecommerceBill' = 'bill',
  ) {
    return new APIPromise(this.#run(kind, bill, options, path ?? ''))
  }
  downloadReceipt(receipt: TransferReceipt, options: BillDownloadOptions = {}) {
    return new APIPromise(this.#run('receipt', receipt, options, null))
  }
  downloadReceiptToFile(receipt: TransferReceipt, path: string, options: BillDownloadOptions = {}) {
    return new APIPromise(this.#run('receipt', receipt, options, path ?? ''))
  }
  downloadBatchReceipt(receipt: BatchReceipt, options: BillDownloadOptions = {}) {
    return new APIPromise(this.#run('batchReceipt', receipt, options, null))
  }
  downloadBatchReceiptToFile(
    receipt: BatchReceipt,
    path: string,
    options: BillDownloadOptions = {},
  ) {
    return new APIPromise(this.#run('batchReceipt', receipt, options, path ?? ''))
  }

  async #run(
    kind: Grant['kind'],
    data: DownloadInput,
    options: BillDownloadOptions,
    path: null,
  ): Promise<WithResponse<Buffer>>
  async #run(
    kind: Grant['kind'],
    data: DownloadInput,
    options: BillDownloadOptions,
    path: string,
  ): Promise<WithResponse<number>>
  async #run(
    kind: Grant['kind'],
    data: DownloadInput,
    options: BillDownloadOptions,
    path: string | null,
  ): Promise<WithResponse<Buffer | number>> {
    const op =
      kind === 'favorFlow'
        ? this.#merchant.identity.role === 'partner'
          ? 'v3.partner.marketing.favor.flows.download'
          : 'v3.marketing.favor.flows.download'
        : kind === 'receipt'
          ? 'v3.transfers.receipts.download'
          : kind === 'batchReceipt'
            ? 'v3.transferBatches.receipts.download'
            : kind === 'ecommerceBill'
              ? 'v3.partner.ecommerce.bills.download'
              : this.#operation
    const grant = this.#grants.get(data)
    try {
      if (!grant || grant.kind !== kind) throw new Error()
      checkInput(data)
      if (!isDeepStrictEqual(data, grant.snapshot)) throw new Error()
    } catch {
      throw new RequestValidationError(op, kind)
    }
    if (path !== null && (typeof path !== 'string' || !path.trim() || path.includes('\0')))
      throw new RequestValidationError(op, 'path')
    const flow = grant.snapshot as FavorFlow
    const files: FileMetadata[] =
      kind === 'favorFlow'
        ? [{ download_url: flow.url, hash_type: 'SHA1', hash_value: flow.hash_value }]
        : grant.cipher
          ? [...((grant.snapshot as SubMerchantBill).download_bill_list ?? [])].sort(
              (a, b) => a.bill_sequence - b.bill_sequence,
            )
          : [grant.snapshot as FileMetadata]
    if (!files.length) throw new RequestValidationError(op, 'bill.download_bill_list')
    if (
      (kind === 'receipt' || kind === 'batchReceipt') &&
      !getHashes().includes(files[0]!.hash_type.toLowerCase())
    )
      throw new ConfigurationError(op, kind + '.hash_type')
    const { timeout, signal, budget } = optionsFor(
      op,
      options,
      this.#defaults.timeout,
      path !== null,
    )
    const stop = new AbortController()
    const d = new Deadline(
      op,
      timeout,
      signal ? AbortSignal.any([signal, stop.signal]) : stop.signal,
    )
    let temp: string | undefined
    try {
      d.check()
      this.#checkExpiry(grant, op)
      const destination = path === null ? undefined : resolve(path)
      if (destination) temp = await mkdtemp(join(dirname(destination), '.wechatpay-'))
      const buffers: Buffer[][] = []
      let next = 0
      let size = 0
      let response: ResponseInfo | undefined
      const worker = async () => {
        for (;;) {
          const i = next++
          const file = files[i]
          if (!file) return
          d.check()
          const target = temp ? await open(join(temp, String(i)), 'wx', 0o600) : (buffers[i] = [])
          try {
            const result = await this.#fetch(grant, file, d, budget, target)
            size += result.size
            if (i === 0) response = result.response
          } finally {
            if (!Array.isArray(target)) await target.close()
          }
        }
      }
      // 链接有时效，限制并发避免同时打开过多连接和文件。
      const workers = Array.from({ length: Math.min(4, files.length) }, worker)
      try {
        await Promise.all(workers)
      } catch (error) {
        stop.abort()
        await Promise.allSettled(workers)
        if (error instanceof WeChatPayError) throw error
        throw new WeChatPayError(op, '下载文件处理失败')
      }
      d.check()
      if (temp && destination) {
        await publish(temp, files.length, destination, d)
        return { data: size, response: response! }
      }
      const data = Buffer.concat(buffers.flat(), size)
      d.check()
      return { data, response: response! }
    } catch (error) {
      if (error instanceof WeChatPayError) throw error
      d.check()
      throw new WeChatPayError(op, '下载文件处理失败')
    } finally {
      d.close()
      if (temp) await rm(temp, { recursive: true, force: true }).catch(() => {})
    }
  }

  async #fetch(
    grant: Grant,
    file: FileMetadata,
    d: Deadline,
    budget: Budget,
    sink: FileHandle | Buffer[],
  ) {
    const op = d.operation
    d.check()
    this.#checkExpiry(grant, op)
    const target = file.download_url.slice(billOrigin.length)
    const headers = {
      Accept: 'application/json',
      'User-Agent': this.#userAgent,
      Authorization: this.#merchant.authorize(op, 'GET', target, undefined, this.#sources),
    }
    d.check()
    const start = performance.now()
    let response: Response | undefined
    try {
      const work = this.#transport.send({ method: 'GET', target, headers, signal: d.signal })
      response = await d.wait(work, discard)
      const rawId = response.headers.get('request-id')
      const id = rawId && /^[\w.-]{1,128}$/.test(rawId) ? rawId : undefined
      if (response.redirected || response.status !== 200)
        throw new HTTPError(op, response.status, id)
      const signature = downloadVerification(
        op,
        response,
        file.download_url,
        this.#trust,
        this.#sources.now,
      )
      const decipher = grant.cipher
        ? decipherFor(this.#merchant, op, grant.cipher, file as BillPart)
        : undefined
      const size = await verifyFile(
        response,
        d,
        budget,
        file,
        grant.gzip,
        decipher,
        sink,
        signature,
      )
      return {
        size,
        response: { status: response.status, headers: new Headers(id ? { 'request-id': id } : {}) },
      }
    } catch (error) {
      if (response) discard(response)
      d.check()
      if (!response) throw connectionFailure(op, error)
      if (error instanceof WeChatPayError) throw error
      throw new ResponseValidationError(op)
    } finally {
      observeRequest(this.#defaults.onRequest, 'v3', op, 1, start, response?.status)
    }
  }
}
