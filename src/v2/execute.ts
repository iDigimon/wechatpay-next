import { systemSources } from '../auth/shared.js'
import { APIPromise, type WithResponse } from '../core/api-promise.js'
import { Deadline } from '../core/deadline.js'
import {
  ConfigurationError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
  SigningError,
  WeChatPayError,
} from '../core/errors.js'
import { observeRequest, requestDefaults, requestOptions } from '../core/request-options.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'
import { discard, readBody } from '../transport/body.js'
import { connectionFailure } from '../transport/failure.js'
import { BankTransferKeys } from './bank-transfers.js'
import type { MiniRedPacketGrants } from './mini-red-packet.js'
import { billLimit } from './bills.js'
import type { V2ClientOptions, V2RequestOptions } from './client.js'
import { entrustQuery } from './papay-fields.js'
import { validateParams, type V2Params } from './params.js'
import { decodeV2, type V2Result } from './response.js'
import { validateNativeUrl } from './short-url.js'
import { sign, workSign, type V2Credentials } from './sign.js'
import { resolveOperation, type MerchantOperation, type EntityOperation } from './operations.js'
import type { Role } from './binding.js'
import { V2Sender, type V2TransportOptions } from './transport.js'
import { encodeXml, xmlLimit, type Fields } from './xml.js'

export function prepare(
  name: V2Operation,
  fields: Fields,
  config: Required<V2Credentials>,
  workSecret?: string,
  operation = 'v2.' + name,
  entity?: EntityOperation,
) {
  const route = v2Routes[name]
  const { profile } = route
  // 直连按次上报可选签名算法。批量及服务商上报沿用各自的固定配置。
  const policy =
    name === 'payitil.report' && !fields.trades && !fields.sub_mch_id
      ? 'select'
      : (entity?.policy?.algorithm ?? route.algorithm)
  const algorithm = policy === 'select' ? config.signType : policy
  if (name === 'tools.shortUrl') validateNativeUrl(fields.long_url!, config)
  if (profile !== 'merchantOnly')
    fields[profile === 'redPacket' || profile === 'workRedPacket' ? 'wxappid' : 'appid'] =
      config.appId
  fields.mch_id = config.mchId
  if (profile === 'papayEntrust' || profile === 'papayContract') {
    fields.version = '1.0'
    if (profile === 'papayEntrust') fields.timestamp = String(systemSources.now())
  } else if (profile !== 'customs') {
    const nonce = systemSources.nonce()
    // 取钥和查款的字段表要求少于 32 位，付款允许 32 位。
    fields.nonce_str =
      name === 'risk.getPublicKey' || name === 'mmpaysptrans.queryBank' ? nonce.slice(0, 31) : nonce
  }
  if (profile === 'papayOrder') {
    fields.contract_appid = config.appId
    fields.contract_mchid = config.mchId
  }
  if (policy !== 'MD5') fields.sign_type = algorithm
  if (profile === 'face') {
    fields.now = String(systemSources.now())
    fields.version = '1'
  }
  try {
    if (profile === 'workRedPacket' || profile === 'workPayment') {
      if (!workSecret) throw new ConfigurationError(operation, 'workSecret')
      fields.workwx_sign = workSign(fields, workSecret, profile === 'workPayment')
    }
    fields.sign = sign(fields, config.apiV2Key, algorithm)
  } catch (error) {
    if (error instanceof ConfigurationError) throw error
    throw new SigningError(operation)
  }
  try {
    if ('method' in route && route.method === 'GET')
      return { body: Buffer.alloc(0), query: entrustQuery(fields), fields, algorithm }
    // 短链只在传输时对 long_url 做 URL 编码，签名和身份核对均基于原串。
    const wire =
      name === 'tools.shortUrl'
        ? { ...fields, long_url: encodeURIComponent(fields.long_url!) }
        : fields
    return { body: encodeXml(wire), fields, algorithm }
  } catch {
    throw new RequestValidationError(operation, 'params')
  }
}

async function sendOnce(
  send: ReturnType<V2Sender['select']>,
  request: ReturnType<typeof prepare>,
  deadline: Deadline,
) {
  try {
    const { url, response } = send(request.body, deadline.signal, request.query)
    return { url, response: await deadline.wait(response, discard) }
  } catch (error) {
    deadline.check()
    throw connectionFailure(deadline.operation, error)
  }
}

function responseHeaders(response: Response, digest: string | null) {
  const headers = new Headers()
  const type = response.headers.get('content-type')
  if (
    type &&
    /^(text\/(xml|plain|csv)|application\/(xml|gzip|octet-stream))(; *charset=utf-8)?$/i.test(type)
  )
    headers.set('content-type', type)
  if (digest !== null) headers.set('digest', digest)
  return headers
}

export class V2Executor {
  readonly #config: Required<V2Credentials>
  readonly #h5Config: Required<V2Credentials>
  readonly #workSecret: string | undefined
  readonly #sender: V2Sender
  readonly #packets: MiniRedPacketGrants
  readonly #bankKeys = new BankTransferKeys()
  readonly #defaults

  constructor(
    options: V2TransportOptions & Pick<V2ClientOptions, 'timeout' | 'onRequest'>,
    config: Required<V2Credentials>,
    packets: MiniRedPacketGrants,
    signing: Pick<V2ClientOptions, 'signType' | 'workSecret'>,
  ) {
    this.#packets = packets
    this.#config = config
    this.#h5Config =
      signing.signType === undefined ? { ...config, signType: 'HMAC-SHA256' } : config
    this.#workSecret = signing.workSecret
    if (
      this.#workSecret !== undefined &&
      (typeof this.#workSecret !== 'string' || !this.#workSecret.trim())
    )
      throw new ConfigurationError('v2', 'workSecret')
    this.#defaults = requestDefaults('v2', options)
    this.#sender = new V2Sender(options)
  }

  request<N extends V2Operation>(name: N, params: V2Params<N>, options: V2RequestOptions = {}) {
    return new APIPromise(this.#run(name, params, options))
  }

  entityRequest(
    role: Role,
    name: MerchantOperation,
    params: unknown,
    options: V2RequestOptions = {},
  ) {
    const { route, entity } = resolveOperation(role, name)
    return new APIPromise(this.#run(route, params, options, entity))
  }

  async #run<N extends V2Operation>(
    name: N,
    params: unknown,
    options: V2RequestOptions,
    entity?: EntityOperation,
  ): Promise<WithResponse<V2Result<N>>> {
    const operation = 'v2.' + (entity?.name ?? name)
    const { timeout, signal } = requestOptions(operation, options, this.#defaults)
    const deadline = new Deadline(operation, timeout, signal)
    try {
      deadline.check()
      const fields =
        name === 'mmpaysptrans.payBank'
          ? this.#bankKeys.prepare(params)
          : validateParams(name, params, this.#config.mchId, operation, entity)
      const send = this.#sender.select(name, entity)
      const request = prepare(
        name,
        fields,
        name === 'papay.h5EntrustWeb' ? this.#h5Config : this.#config,
        this.#workSecret,
        operation,
        entity,
      )
      deadline.check()
      return await this.#attempt(name, request, send, deadline, entity)
    } catch (error) {
      deadline.check()
      if (error instanceof WeChatPayError) throw error
      throw new ResponseValidationError(operation)
    } finally {
      deadline.close()
    }
  }

  async #attempt<N extends V2Operation>(
    name: N,
    request: ReturnType<typeof prepare>,
    send: ReturnType<V2Sender['select']>,
    deadline: Deadline,
    entity?: EntityOperation,
  ): Promise<WithResponse<V2Result<N>>> {
    const { operation } = deadline
    const start = performance.now()
    let status: number | undefined
    try {
      const { response, url } = await sendOnce(send, request, deadline)
      if (!(response instanceof Response)) throw new ResponseValidationError(operation)
      status = response.status
      // H5 的签名原串可含单引号，标准 Request 将其序列化为 %27。只规范化预期地址。
      const actual = response.url
      if (
        response.redirected ||
        status !== 200 ||
        (actual && actual !== url && (request.query === undefined || actual !== new URL(url).href))
      ) {
        discard(response)
        throw new HTTPError(operation, status)
      }
      const limit = v2Routes[name].response === 'bill' ? billLimit : xmlLimit
      const raw = await readBody(operation, response, deadline, limit)
      deadline.check()
      const digest = name === 'pay.downloadFundFlow' ? response.headers.get('digest') : null
      const data = await deadline.wait(
        decodeV2(
          name,
          raw,
          request.fields,
          this.#config.apiV2Key,
          request.algorithm,
          digest,
          operation,
          entity,
        ),
      )
      deadline.check()
      // 只登记通过响应校验的原对象，不能跨客户端复用或替换。
      if (name === 'risk.getPublicKey') this.#bankKeys.remember(data)
      if (name === 'mmpaymkttransfers.sendMiniProgramHb') this.#packets.remember(data)
      return { data, response: { status, headers: responseHeaders(response, digest) } }
    } finally {
      observeRequest(this.#defaults.onRequest, 'v2', operation, 1, start, status)
    }
  }
}
