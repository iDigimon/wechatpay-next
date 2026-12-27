import sandbox from '../../spec/v2-sandbox.json' with { type: 'json' }
import { systemSources } from '../auth/shared.js'
import { APIPromise, type WithResponse } from '../core/api-promise.js'
import { Deadline } from '../core/deadline.js'
import {
  ConfigurationError,
  ConnectionError,
  HTTPError,
  RequestValidationError,
  ResponseValidationError,
} from '../core/errors.js'
import { snapshot, type Credentials } from './credentials.js'
import { requestDefaults, requestOptions } from '../core/request-options.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { discard, readBody } from '../transport/body.js'
import type { V2RequestOptions } from './client.js'
import { prepare } from './execute.js'
import { validateParams, type V2Params } from './params.js'
import { decodeV2, V2APIError, type V2Result } from './response.js'
import { credentials, sign, verify, type V2Credentials } from './sign.js'
import { v2Transports, type V2TransportOptions, type V2Transport } from './transport.js'
import { encodeXml, parseXml, xmlLimit } from './xml.js'

// 独立复制许可列表，后续调用不会读到被其他模块修改过的 JSON 缓存。
const routes = structuredClone(sandbox.routes)
const negativeTests = { ...sandbox.negativeTests }

/** 付款码异常用例。只发送给仿真支付及查单，保持两次调用的用例一致。 */
export type V2SandboxNegativeTest = keyof typeof negativeTests
export type V2SandboxOptions = V2Credentials &
  V2TransportOptions & {
    /** 正常验收不填，按官方附录使用 1、2、3 分。 */
    negativeTest?: V2SandboxNegativeTest
  }
type Route = keyof typeof routes
const signKey = 'xdc.apiV2GetSignKey.sign.getSignKey'
type Action = Exclude<Route, typeof signKey>
// 仿真只复用生产接口的报文规则，请求地址始终从独立的仿真路由表取得。
const operations = {
  'xdc.apiV2Sandbox.pay.microPay': 'pay.microPay',
  'xdc.apiV2Sandbox.pay.orderQuery': 'pay.orderQuery',
  'xdc.apiV2Sandbox.secapi.pay.reverse': 'secapi.pay.reverse',
} as const satisfies Record<Action, string>
type Input<A extends Action> = V2Params<(typeof operations)[A]> & {
  sub_mch_id?: never
  sub_appid?: never
}
/** 仅供仿真验收。不得用于履约、退款或生产入账。 */
export interface V2SandboxResult<A extends Action> {
  readonly sandbox: true
  readonly data: V2Result<(typeof operations)[A]>
}

const opening = 'v2.sandbox.' + signKey
const authorization = Symbol()
// 两种入口共享私有执行方法。不会将会话凭据传给可由应用改写的旧资源树。
let openSandbox: (
  config: V2SandboxOptions,
  options: V2RequestOptions,
) => Promise<WithResponse<V2SandboxClient>>
let sandboxRequest: <A extends Action>(
  client: V2SandboxClient,
  route: A,
  params: Input<A>,
  options: V2RequestOptions,
  session: SandboxState,
) => Promise<WithResponse<V2SandboxResult<A>>>

// 仿真请求只走四条独立路径，不能配置目标、透传自定义头或回落到生产地址。
async function exchange(
  route: Route,
  transport: V2Transport,
  body: Buffer,
  deadline: Deadline,
  negativeTest?: V2SandboxNegativeTest,
) {
  const { operation } = deadline
  const target = routes[route].path
  const origin = 'https://api.mch.weixin.qq.com'
  const headers: Record<string, string> = {
    'Content-Type': 'text/xml; charset=utf-8',
    'Accept-Encoding': 'identity',
  }
  if (
    negativeTest &&
    (route === 'xdc.apiV2Sandbox.pay.microPay' || route === 'xdc.apiV2Sandbox.pay.orderQuery')
  )
    headers['Wechatpay-Negative-Test'] = negativeTest
  deadline.check()
  let response: Response
  try {
    response = await deadline.wait(
      transport.send({ origin, target, method: 'POST', headers, body, signal: deadline.signal }),
      discard,
    )
  } catch {
    deadline.check()
    throw new ConnectionError(operation)
  }
  if (!(response instanceof Response)) throw new ResponseValidationError(operation)
  if (
    response.status !== 200 ||
    response.redirected ||
    (response.url && response.url !== origin + target)
  ) {
    discard(response)
    throw new HTTPError(operation, response.status)
  }
  try {
    const bytes = await readBody(operation, response, deadline, xmlLimit)
    deadline.check()
    return bytes
  } catch (error) {
    deadline.check()
    if (error instanceof ResponseValidationError) throw new ResponseValidationError(operation)
    throw new ConnectionError(operation)
  }
}

function sandboxKey(bytes: Buffer, config: Required<V2Credentials>) {
  let fields
  try {
    fields = parseXml(bytes).fields
  } catch {
    throw new ResponseValidationError(opening)
  }
  // 取钥接口未承诺应答签名。若有签名，必须用签约商户的 APIv2 密钥核验。
  if (fields.sign !== undefined || fields.sign_type !== undefined)
    verify(opening, fields, config.apiV2Key, 'MD5')
  if (fields.return_code === 'FAIL')
    throw new V2APIError(opening, 'return_code', 'FAIL', !!fields.sign)
  const key = fields.sandbox_signkey
  if (
    fields.return_code !== 'SUCCESS' ||
    fields.mch_id !== config.mchId ||
    fields.sub_mch_id !== undefined ||
    fields.sub_appid !== undefined ||
    (fields.appid !== undefined && fields.appid !== config.appId) ||
    (fields.result_code !== undefined && fields.result_code !== 'SUCCESS') ||
    !key ||
    !/^[!-~]{1,32}$/.test(key) ||
    key === config.apiV2Key
  )
    throw new ResponseValidationError(opening)
  return key
}

/**
 * 普通商户付款码仿真验收。先调用 getSignKey 取钥，只在内存中保留沙箱密钥。
 * 仿真数据独立，不提供统一下单、通知或生产地址切换。
 * @see https://pay.weixin.qq.com/doc/v2/merchant/4011984810.md
 */
export class V2SandboxClient {
  readonly #config: Required<V2Credentials>
  readonly #transports: ReturnType<typeof v2Transports>
  readonly #negativeTest: V2SandboxNegativeTest | undefined

  static {
    openSandbox = V2SandboxClient.#open
    sandboxRequest = (client, route, params, options, session) =>
      client.#execute(route, params, options, session)
  }

  private constructor(
    token: typeof authorization,
    config: Required<V2Credentials>,
    transports: ReturnType<typeof v2Transports>,
    negativeTest?: V2SandboxNegativeTest,
  ) {
    if (token !== authorization) throw new ConfigurationError(opening, 'apiV2Key')
    this.#config = config
    this.#transports = transports
    this.#negativeTest = negativeTest
  }

  static readonly xdc = {
    apiV2GetSignKey: {
      sign: {
        /** 用 APIv2 密钥签名取钥请求。缺少仿真密钥时拒绝创建实例。 */
        getSignKey(
          config: V2SandboxOptions,
          options: V2RequestOptions = {},
        ): APIPromise<V2SandboxClient> {
          return new APIPromise(V2SandboxClient.#open(config, options))
        },
      },
    },
  }

  static async #open(config: V2SandboxOptions, options: V2RequestOptions) {
    if (
      !hasOnlyDataFields(config, [
        'appId',
        'mchId',
        'apiV2Key',
        'signType',
        'negativeTest',
        'certificate',
        'transport',
        'certificateTransport',
      ])
    )
      throw new ConfigurationError(opening, 'options', 'unknown_field')
    const secret = credentials(config, opening)
    const { negativeTest } = config
    if (
      negativeTest !== undefined &&
      (typeof negativeTest !== 'string' || !Object.hasOwn(negativeTests, negativeTest))
    )
      throw new ConfigurationError(opening, 'negativeTest')
    const transports = v2Transports(config, opening)
    const { timeout, signal } = requestOptions(opening, options, { timeout: 10000 })
    const deadline = new Deadline(opening, timeout, signal)
    try {
      deadline.check()
      const fields = { mch_id: secret.mchId, nonce_str: systemSources.nonce() }
      const body = encodeXml({ ...fields, sign: sign(fields, secret.apiV2Key, 'MD5') })
      const bytes = await exchange(signKey, transports.ordinary, body, deadline)
      const apiV2Key = sandboxKey(bytes, secret)
      const data = new V2SandboxClient(
        authorization,
        { ...secret, apiV2Key },
        transports,
        negativeTest,
      )
      return { data, response: { status: 200, headers: new Headers() } }
    } finally {
      deadline.close()
    }
  }

  readonly xdc = {
    apiV2Sandbox: {
      pay: {
        /** 仿真付款码支付。失败或超时时只按原单号查询。 */
        microPay: this.#method('xdc.apiV2Sandbox.pay.microPay'),
        /** 在同一仿真环境查询原付款码订单。 */
        orderQuery: this.#method('xdc.apiV2Sandbox.pay.orderQuery'),
      },
      secapi: {
        pay: {
          /** 仅在仿真订单状态未明且符合撤销条件时调用，需双向证书。 */
          reverse: this.#method('xdc.apiV2Sandbox.secapi.pay.reverse'),
        },
      },
    },
  }

  #method<A extends Action>(route: A) {
    return (params: Input<A>, options: V2RequestOptions = {}): APIPromise<V2SandboxResult<A>> =>
      new APIPromise(this.#execute(route, params, options))
  }

  async #execute<A extends Action>(
    route: A,
    params: Input<A>,
    options: V2RequestOptions,
    session?: SandboxState,
  ): Promise<WithResponse<V2SandboxResult<A>>> {
    const operation = 'v2.sandbox.' + route
    const { timeout, signal } = requestOptions(operation, options, session ?? { timeout: 10000 })
    const deadline = new Deadline(operation, timeout, signal)
    try {
      deadline.check()
      const name = operations[route]
      // 仿真交易只支持普通支付。新业务类与普通支付查单共用订单号校验，旧资源树保留历史格式。
      const fields = validateParams(
        name,
        params,
        this.#config.mchId,
        operation,
        session ? { role: 'merchant', name } : undefined,
      )
      if (fields.sub_mch_id !== undefined) throw new RequestValidationError(operation, 'sub_mch_id')
      const transport = routes[route].cert ? this.#transports.certified : this.#transports.ordinary
      if (!transport) throw new ConfigurationError(operation, 'certificate')
      const request = prepare(name, fields, this.#config, undefined, operation)
      const raw = await exchange(route, transport, request.body, deadline, this.#negativeTest)
      const result = await decodeV2(
        name,
        raw,
        fields,
        this.#config.apiV2Key,
        request.algorithm,
        null,
        operation,
      )
      deadline.check()
      if (
        'sandbox_signkey' in result ||
        ('trade_type' in result && result.trade_type !== 'MICROPAY')
      )
        throw new ResponseValidationError(operation)
      return {
        data: { sandbox: true, data: result },
        response: { status: 200, headers: new Headers() },
      }
    } finally {
      deadline.close()
    }
  }
}

interface SandboxState {
  options: V2SandboxOptions
  timeout: number
  opening: boolean
  active?: V2SandboxClient
}

const sandboxes = new WeakMap<SandboxClient, SandboxState>()
function stateFor(client: SandboxClient) {
  const state = sandboxes.get(client)
  if (!state) throw new ConfigurationError('v2.sandbox', 'client')
  return state
}

export type SandboxOptions = V2TransportOptions & {
  credentials: Credentials
  negativeTest?: V2SandboxNegativeTest
  timeout?: number
}

/** V2 付款码仿真会话。构造时仅校验配置，由 SignKeyAPI 显式初始化。 */
export class SandboxClient {
  declare private readonly sandbox: void

  constructor(options: SandboxOptions) {
    if (
      !hasOnlyDataFields(options, [
        'credentials',
        'negativeTest',
        'timeout',
        'transport',
        'certificate',
        'certificateTransport',
      ])
    )
      throw new ConfigurationError(opening, 'options', 'unknown_field')
    const { workSecret: _workSecret, ...signing } = snapshot(options.credentials)
    const { negativeTest } = options
    if (
      negativeTest !== undefined &&
      (typeof negativeTest !== 'string' || !Object.hasOwn(negativeTests, negativeTest))
    )
      throw new ConfigurationError(opening, 'negativeTest')
    const { ordinary, certified } = v2Transports(options, opening)
    const { timeout } = requestDefaults('v2', options)
    sandboxes.set(this, {
      options: {
        ...signing,
        transport: ordinary,
        ...(certified ? { certificateTransport: certified } : {}),
        ...(negativeTest ? { negativeTest } : {}),
      },
      timeout,
      opening: false,
    })
  }
}

/** 同一仿真客户端只能成功取钥一次，不向调用方返回密钥。 */
export class SignKeyAPI {
  readonly #state: SandboxState
  constructor(client: SandboxClient) {
    this.#state = stateFor(client)
  }
  readonly initialize = (options: V2RequestOptions = {}): APIPromise<void> =>
    new APIPromise(this.#initialize(options))

  async #initialize(options: V2RequestOptions): Promise<WithResponse<void>> {
    const state = this.#state
    if (state.opening || state.active) throw new ConfigurationError(opening, 'initialized')
    state.opening = true
    try {
      const { timeout, signal } = requestOptions(opening, options, state)
      const { data, response } = await openSandbox(state.options, {
        timeout,
        ...(signal ? { signal } : {}),
      })
      state.active = data
      return { data: undefined, response }
    } finally {
      state.opening = false
    }
  }
}

/** 仿真交易仅使用本客户端已领取的仿真密钥，不会回落到生产接口。 */
export class SandboxOrderAPI {
  readonly #state: SandboxState
  constructor(client: SandboxClient) {
    this.#state = stateFor(client)
  }

  readonly microPay = this.#bind('xdc.apiV2Sandbox.pay.microPay')
  readonly query = this.#bind('xdc.apiV2Sandbox.pay.orderQuery')
  readonly reverse = this.#bind('xdc.apiV2Sandbox.secapi.pay.reverse')

  #bind<A extends Action>(route: A) {
    return (params: Input<A>, options: V2RequestOptions = {}): APIPromise<V2SandboxResult<A>> => {
      const { active } = this.#state
      return new APIPromise(
        active
          ? sandboxRequest(active, route, params, options, this.#state)
          : Promise.reject(new ConfigurationError('v2.sandbox.' + route, 'initialized')),
      )
    }
  }
}
