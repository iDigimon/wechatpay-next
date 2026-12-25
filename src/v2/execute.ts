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
import { billLimit } from './bills.js'
import type { V2ClientOptions, V2RequestOptions } from './client.js'
import { validateParams, type V2Params } from './params.js'
import { decodeV2, type V2Result } from './response.js'
import { sign, workSign, type V2Credentials } from './sign.js'
import { V2Sender } from './transport.js'
import { encodeXml, xmlLimit, type Fields } from './xml.js'

function prepare(
  name: V2Operation,
  fields: Fields,
  config: Required<V2Credentials>,
  workSecret?: string,
) {
  const route = v2Routes[name]
  const { profile } = route
  const operation = 'v2.' + name
  const algorithm = route.algorithm === 'select' ? config.signType : route.algorithm
  fields[profile === 'redPacket' || profile === 'workRedPacket' ? 'wxappid' : 'appid'] =
    config.appId
  fields.mch_id = config.mchId
  if (profile !== 'customs') fields.nonce_str = systemSources.nonce()
  if (route.algorithm !== 'MD5') fields.sign_type = algorithm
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
    return { body: encodeXml(fields), fields, algorithm }
  } catch {
    throw new RequestValidationError(operation, 'params')
  }
}

async function sendOnce(send: ReturnType<V2Sender['select']>, body: Buffer, deadline: Deadline) {
  try {
    const pending = send(body, deadline.signal).then((response) => {
      if (deadline.signal.aborted) discard(response)
      return response
    })
    return await deadline.wait(pending)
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
  readonly #workSecret: string | undefined
  readonly #sender: V2Sender
  readonly #defaults

  constructor(options: V2ClientOptions, config: Required<V2Credentials>) {
    this.#config = config
    this.#workSecret = options.workSecret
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

  async #run<N extends V2Operation>(
    name: N,
    params: V2Params<N>,
    options: V2RequestOptions,
  ): Promise<WithResponse<V2Result<N>>> {
    const operation = 'v2.' + name
    const { timeout, signal } = requestOptions(operation, options, this.#defaults)
    const deadline = new Deadline(operation, timeout, signal)
    try {
      deadline.check()
      const fields = validateParams(name, params)
      const send = this.#sender.select(name)
      const request = prepare(name, fields, this.#config, this.#workSecret)
      deadline.check()
      return await this.#attempt(name, request, send, deadline)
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
  ): Promise<WithResponse<V2Result<N>>> {
    const { operation } = deadline
    const start = performance.now()
    let status: number | undefined
    try {
      const response = await sendOnce(send, request.body, deadline)
      status = response.status
      if (response.redirected || status !== 200) {
        discard(response)
        throw new HTTPError(operation, status)
      }
      const limit = v2Routes[name].response === 'bill' ? billLimit : xmlLimit
      const raw = await readBody(operation, response, deadline, limit)
      deadline.check()
      const digest = name === 'bills.fundFlow' ? response.headers.get('digest') : null
      const data = await deadline.wait(
        decodeV2(name, raw, request.fields, this.#config.apiV2Key, request.algorithm, digest),
      )
      deadline.check()
      return { data, response: { status, headers: responseHeaders(response, digest) } }
    } finally {
      observeRequest(this.#defaults.onRequest, 'v2', operation, 1, start, status)
    }
  }
}
