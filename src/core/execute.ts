import { setTimeout as sleep } from 'node:timers/promises'
import pkg from 'wechatpay-next/package.json' with { type: 'json' }
import { Merchant, type MerchantConfig } from '../auth/merchant.js'
import { systemSources, type Sources } from '../auth/shared.js'
import { TrustStore, type TrustConfig } from '../auth/platform.js'
import { operations, type RequestMap } from '../generated/routes.js'
import { validateComplaintQuery } from '../resources/complaint-query.js'
import { validateComplaintAction } from '../resources/complaint-actions.js'
import { encodeMedia } from '../resources/partner-media.js'
import { validateBrandSharing } from '../resources/brand-sharing.js'
import { validateBrandManagement } from '../resources/brand-management.js'
import { validateLegacyCancellation } from '../resources/legacy-cancellation.js'
import { validateOpeningApplication } from '../resources/opening-application.js'
import { openingLookupFields } from '../resources/opening-confirmation.js'
import { validatePayGift } from '../resources/pay-gift.js'
import { validateBusiFavor } from '../resources/busi-favor.js'
import { prepareCombine } from '../resources/combine.js'
import { protectFields } from '../resources/security.js'
import { InvoiceDownloader } from '../resources/invoice-download.js'
import { BillDownloader } from '../resources/bill-download.js'
import { validate } from '../resources/validate.js'
import { RequestsTransport, type Transport } from '../transport/requests.js'
import { connectionFailure } from '../transport/failure.js'
import { decode, discard } from '../transport/decode.js'
import { APIPromise, type WithResponse } from './api-promise.js'
import { Deadline } from './deadline.js'
import type { RequestOptions } from './operation.js'
import {
  ConfigurationError,
  ConnectionError,
  HTTPError,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPayError,
} from './errors.js'
import {
  requestDefaults,
  requestOptions,
  observeRequest,
  type RequestObserver,
} from './request-options.js'

const userAgent = `${pkg.name}/${pkg.version}`

export interface ClientOptions extends MerchantConfig, TrustConfig, Omit<RequestOptions, 'signal'> {
  /** 同时配置多把公钥或证书时显式指定出站材料。 */
  activePlatformId?: string
  /** 仅注入可信的传输实现。 */
  transport?: Transport
  /** 每次 HTTP 尝试完成时收到一次不含请求和正文的事件。 */
  onRequest?: RequestObserver
}
const clientFields = {
  appId: true,
  mchId: true,
  merchantPrivateKey: true,
  merchantSerialNo: true,
  platformKeys: true,
  activePlatformId: true,
  timeout: true,
  maxRetries: true,
  transport: true,
  onRequest: true,
} satisfies Record<keyof ClientOptions, true>

function prepare(name: keyof RequestMap, input: unknown, merchant: Merchant, deadline: Deadline) {
  const routes = operations.filter((o) => o.name === name)
  const first = routes[0]
  if (
    !first ||
    routes.some(
      (op) =>
        op.role !== merchant.role ||
        (op.partnerTypes && !op.partnerTypes.includes(merchant.partnerType)),
    )
  )
    throw new PermissionError(name)
  if (routes.length === 1) deadline.operation = first.id
  deadline.check()
  const params = validate(deadline.operation, first.params, input)
  const query = new URLSearchParams()
  const routeParams =
    first.params === 'OpeningApplicationCancelParams' ||
    first.params === 'OpeningApplicationGetParams'
      ? openingLookupFields(first.id, params, query)
      : params
  const op = routes.find(
    (r) =>
      (!r.selector || params[r.selector] !== undefined) &&
      Array.from(r.path.matchAll(/\{(\w+)\}/g)).every(
        (m) => routeParams[m[1]!] !== undefined || r.inject['path.' + m[1]] !== undefined,
      ),
  )
  if (!op) throw new RequestValidationError(name, 'path')
  deadline.operation = op.id
  if (['ComplaintListParams', 'ComplaintGetParams', 'ComplaintHistoryParams'].includes(op.params))
    validateComplaintQuery(op.id, params, merchant)
  if (
    [
      'ComplaintCompleteParams',
      'ComplaintRespondParams',
      'ComplaintUpdateRefundProgressParams',
      'ComplaintRespondImmediateParams',
    ].includes(op.params)
  )
    validateComplaintAction(op.id, params, merchant)
  prepareCombine(op.id, params, merchant)
  // 这些接口的二级商户或特约商户与签名主体不同。
  if (
    params.sub_mchid === merchant.mchId &&
    /^v3\.partner\.(?:ecommerce\.(?:balances|withdrawals|bills|overseas)|businessCircle|smartGuide|marketing\.goldPlan|invoice|medical|openingConfirmations|payScore|mobilePlus|parking)\./.test(
      op.id,
    )
  )
    throw new RequestValidationError(op.id, 'sub_mchid', 'invalid_combination')
  if (op.params === 'InvoiceConfigureParams' && params.sub_mch_code === merchant.mchId)
    throw new RequestValidationError(op.id, 'sub_mch_code', 'invalid_combination')
  if (
    op.params.startsWith('Favor') &&
    Object.values(op.inject).includes('mchId') &&
    merchant.mchId.length > 20
  )
    throw new ConfigurationError(op.id, 'mchId')
  if (op.params.startsWith('BrandSharing')) validateBrandSharing(op.id, params, merchant)
  if (/^Brand(?:Application|Card|Store|Authority)/.test(op.params))
    validateBrandManagement(op.id, params, merchant)
  if (op.params.startsWith('LegacyCancellation'))
    validateLegacyCancellation(op.id, params, merchant.mchId)
  if (op.params.startsWith('PayGift')) validatePayGift(op.id, params, merchant)
  if (op.params.includes('BusiFavor')) validateBusiFavor(op.id, params, merchant)
  if (op.params === 'OpeningApplicationCreateParams')
    validateOpeningApplication(op.id, params, merchant)
  const rest = { ...routeParams }
  if (op.idempotencyKey) delete rest.idempotency_key
  const path = op.path.replace(/\{(\w+)\}/g, (_, key: string) => {
    // 服务商维度的投放通知配置只使用签名商户号，不接受调用方覆盖路径。
    const source = op.inject['path.' + key]
    const value = source ? merchant[source] : rest[key]
    delete rest[key]
    if (key === 'applyment_id' && typeof value === 'number') return String(value)
    if (typeof value !== 'string' || !value || value === '.' || value === '..')
      throw new RequestValidationError(op.id, 'path')
    return encodeURIComponent(value)
  })
  for (const [dest, from] of Object.entries(op.inject)) {
    const value = merchant[from]
    if (!value) throw new ConfigurationError(op.id, from, 'missing_app_id')
    const [location, key] = dest.split('.')
    if (location === 'path') continue
    if (location === 'query') query.set(key!, value)
    else rest[key!] = value
  }
  for (const key of op.queryFields ?? []) {
    const value = rest[key]
    if (typeof value !== 'string' || query.has(key)) throw new RequestValidationError(op.id, key)
    query.set(key, value)
    delete rest[key]
  }
  // GET 的业务参数在路径替换后进入查询串，与配置注入的字段一起签名。
  if (op.method === 'GET') {
    for (const [key, value] of Object.entries(rest)) {
      if (value === undefined) continue
      // 邀请接口使用重复的同名参数，多项能力各编码一次。
      if (op.params === 'InvoiceInviteUrlParams' && Array.isArray(value)) {
        for (const item of value) query.append(key, item)
        continue
      }
      // 委托营销的两个对象按原始 JSON 各编码为一个查询参数。
      if (
        op.params === 'MarketingPartnershipListParams' &&
        (key === 'partner' || key === 'authorized_data')
      ) {
        query.set(key, JSON.stringify(value))
        continue
      }
      if (
        (typeof value !== 'string' && typeof value !== 'boolean' && !Number.isSafeInteger(value)) ||
        query.has(key)
      )
        throw new RequestValidationError(op.id, key)
      query.set(key, String(value))
    }
  }
  if (op.emptyBody && Object.keys(rest).length) throw new RequestValidationError(op.id, 'body')
  return { op, params, path, query, fields: op.method === 'GET' || op.emptyBody ? undefined : rest }
}

export class Executor {
  readonly invoiceDownloader: InvoiceDownloader
  readonly billDownloader: BillDownloader
  readonly #merchant: Merchant
  readonly #defaults
  readonly #trust: TrustStore
  readonly #transport: Transport
  readonly #active: string
  readonly #sources: Sources
  constructor(config: ClientOptions, merchant: Merchant, sources: Sources = systemSources) {
    if (
      Object.keys(config).some(
        (key) =>
          !(merchant.role === 'partner' && key === 'partnerType') &&
          !Object.hasOwn(clientFields, key),
      )
    )
      throw new ConfigurationError('client', 'options', 'unknown_field')
    this.#merchant = merchant
    this.#sources = sources
    this.#trust = new TrustStore(config, sources.now())
    this.#active = this.#trust.active(config.activePlatformId, sources.now())
    const { maxRetries = 0 } = config
    if (!Number.isSafeInteger(maxRetries) || maxRetries < 0)
      throw new ConfigurationError('client', 'options.maxRetries')
    this.#defaults = { ...requestDefaults('client', config), maxRetries }
    this.#transport = config.transport === undefined ? new RequestsTransport() : config.transport
    if (typeof this.#transport?.send !== 'function')
      throw new ConfigurationError('client', 'transport', 'invalid_transport')
    this.invoiceDownloader = new InvoiceDownloader(
      merchant,
      this.#transport,
      sources,
      this.#defaults,
      userAgent,
    )
    this.billDownloader = new BillDownloader(
      merchant,
      this.#transport,
      sources,
      this.#defaults,
      userAgent,
    )
  }

  request<N extends keyof RequestMap>(
    name: N,
    input: RequestMap[N]['params'],
    options: RequestOptions = {},
  ): APIPromise<RequestMap[N]['result']> {
    return new APIPromise(this.#run(name, input, options))
  }

  async #run<N extends keyof RequestMap>(
    name: N,
    input: RequestMap[N]['params'],
    options: RequestOptions,
  ) {
    const { timeout, signal, maxRetries } = requestOptions(name, options, this.#defaults)
    const deadline = new Deadline(name, timeout, signal)
    try {
      const request = prepare(name, input, this.#merchant, deadline)
      for (let attempt = 1; ; attempt++) {
        try {
          const result = await this.#attempt(request, deadline, attempt)
          // decode 已按同一份契约验证具体路由的输出。
          return result as WithResponse<RequestMap[N]['result']>
        } catch (error) {
          deadline.check()
          const transient =
            (error instanceof ConnectionError && error.retryable) ||
            (error instanceof HTTPError && [502, 503, 504].includes(error.status))
          if (
            !transient ||
            request.op.method !== 'GET' ||
            !request.op.retry ||
            attempt > maxRetries
          )
            throw error
        }
        await sleep(Math.random() * Math.min(5000, 200 * 2 ** (attempt - 1)), undefined, {
          signal: deadline.signal,
        }).catch(() => deadline.check())
      }
    } finally {
      deadline.close()
    }
  }

  async #attempt(request: ReturnType<typeof prepare>, deadline: Deadline, attempt: number) {
    const { op, path, fields, params } = request
    deadline.check()
    const now = this.#sources.now()
    const serial = this.#trust.active(this.#active, now)
    // 每次尝试都重新加密原始证件号或手机号，仅将密文编码进 URL，按实际路径签名。
    let query = request.query
    const protectedKey =
      op.params === 'InvoiceInviteUrlParams'
        ? 'operate_user'
        : op.params === 'EcommerceSubjectListParams'
          ? 'cert_number'
          : op.params.endsWith('SmartGuideListParams')
            ? 'mobile'
            : undefined
    if (protectedKey && query.has(protectedKey)) {
      query = new URLSearchParams(request.query)
      query.set(
        protectedKey,
        this.#trust.encrypt(op.id, serial, now, protectedKey, query.get(protectedKey)!),
      )
    }
    const target = path + (query.size ? '?' + query.toString() : '')
    // 加密和请求头使用同一平台材料。保留原始参数以便验签后核对响应。
    const upload = op.upload && fields ? encodeMedia(op.id, op.upload, fields) : undefined
    if (fields && !upload) protectFields(op, fields, this.#merchant, this.#trust, serial, now)
    const body = upload?.body ?? (fields ? Buffer.from(JSON.stringify(fields)) : undefined)
    const headers: Record<string, string> = {
      Accept: op.verify === 'imageStream' ? '*/*' : 'application/json',
      'User-Agent': userAgent,
      'Wechatpay-Serial': serial,
      Authorization: this.#merchant.authorize(
        op.id,
        op.method,
        target,
        upload?.meta ?? body,
        this.#sources,
      ),
    }
    if (op.idempotencyKey) headers['Idempotency-Key'] = params.idempotency_key as string
    if (body) headers['Content-Type'] = upload?.contentType ?? 'application/json'
    deadline.check()
    const start = performance.now()
    let status: number | undefined
    try {
      const work = this.#transport.send({
        method: op.method,
        target,
        headers,
        signal: deadline.signal,
        ...(body ? { body } : {}),
      })
      const response = await deadline.wait(
        work.then((res) => {
          if (deadline.signal.aborted) discard(res)
          return res
        }),
      )
      status = response.status
      const result = await decode(
        op,
        response,
        deadline,
        this.#trust,
        this.#sources.now,
        this.#merchant,
        params,
      )
      deadline.check()
      if (op.result === 'InvoiceFiles')
        this.invoiceDownloader.remember(
          result.data,
          params,
          Number(response.headers.get('wechatpay-timestamp')),
        )
      if (
        op.result === 'Bill' ||
        op.result === 'SubMerchantBill' ||
        op.result === 'ProfitSharingBill'
      )
        this.billDownloader.remember(
          result.data,
          params,
          Number(response.headers.get('wechatpay-timestamp')),
          op.downloadTTL,
          op.id.startsWith('v3.partner.ecommerce.bills.') ? 'ecommerceBill' : 'bill',
        )
      if (op.result === 'FavorFlow') {
        const timestamp = response.headers.get('wechatpay-timestamp')
        this.billDownloader.rememberFlow(
          result.data,
          timestamp === null ? now : Number(timestamp),
          op.downloadTTL!,
        )
      }
      if (op.result === 'LegacyBatchReceipt' || op.result === 'LegacyDetailReceipt')
        this.billDownloader.rememberBatchReceipt(
          result.data,
          Number(response.headers.get('wechatpay-timestamp')),
          op.downloadTTL!,
        )
      if (op.result === 'TransferReceipt')
        this.billDownloader.rememberReceipt(
          result.data,
          Number(response.headers.get('wechatpay-timestamp')),
          op.downloadTTL,
        )
      return result
    } catch (cause) {
      deadline.check()
      if (cause instanceof ConnectionError) throw connectionFailure(op.id, cause)
      if (cause instanceof WeChatPayError) throw cause
      if (status === undefined) throw connectionFailure(op.id, cause)
      throw new ResponseValidationError(op.id)
    } finally {
      observeRequest(this.#defaults.onRequest, 'v3', op.id, attempt, start, status)
    }
  }
}
