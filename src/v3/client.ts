import { Merchant } from '../auth/merchant.js'
import { ConfigurationError } from '../core/errors.js'
import {
  Executor,
  type ClientOptions as LegacyClientOptions,
  type SessionOptions,
} from '../core/execute.js'
import type { Operation, PartnerType } from '../core/operation.js'
import { Frontend, type PartnerPaymentParams, type PaymentParams } from '../frontend/index.js'
import { MerchantFrontend as MerchantFrontendImpl } from '../frontend/transfer.js'
import { hasOnlyDataFields } from '../resources/input.js'
import { credentialFields, readCredentials, V3Credentials } from './credentials.js'

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 声明生成需具名接口保留私有成员的身份。
export interface FrontendResource<
  P extends PartnerPaymentParams = PaymentParams,
> extends Frontend<P> {}

/** 直连客户端的调起能力。仅导出类型，使用客户端的 frontend 获取实例。 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 避免声明打包将内部类作为可导入的构造函数公开。
export interface MerchantFrontend extends MerchantFrontendImpl {}

export interface ClientOptions extends SessionOptions {
  /** 签名商户的凭据，不包含网络配置或子商户号。 */
  credentials: V3Credentials
}

export interface PartnerClientOptions extends ClientOptions {
  /** 合作伙伴类别，默认普通服务商。每次请求按操作校验权限。 */
  partnerType?: PartnerType
}

const sessionFields = {
  timeout: true,
  maxRetries: true,
  transport: true,
  onRequest: true,
} satisfies Record<keyof SessionOptions, true>

type Role = Operation['role']
const clientFields = ['credentials', ...Object.keys(sessionFields)]
const legacyFields = { ...credentialFields, ...sessionFields }
const legacyPartners = new WeakSet<PartnerClientOptions>()

// 逐项取值，保留旧配置中由原型或不可枚举属性提供的传输与默认选项。
function sessionOptions({
  timeout,
  maxRetries,
  transport,
  onRequest,
}: SessionOptions): SessionOptions {
  return {
    ...(timeout === undefined ? {} : { timeout }),
    ...(maxRetries === undefined ? {} : { maxRetries }),
    ...(transport === undefined ? {} : { transport }),
    ...(onRequest === undefined ? {} : { onRequest }),
  }
}

/** 将根入口的扁平配置拆分为凭据与会话配置，不允许混用两种构造方式。 */
export function legacyOptions(
  options: LegacyClientOptions & { partnerType?: PartnerType },
  role: Role,
): PartnerClientOptions {
  if (!options || typeof options !== 'object') throw new ConfigurationError('merchant', 'mchId')
  if (
    'credentials' in options ||
    Object.keys(options).some(
      (key) => !Object.hasOwn(legacyFields, key) && !(role === 'partner' && key === 'partnerType'),
    )
  )
    throw new ConfigurationError('client', 'options', 'unknown_field')
  const { mchId, appId, merchantPrivateKey, merchantSerialNo, platformKeys, activePlatformId } =
    options
  const credentials = new V3Credentials({
    mchId,
    merchantSerialNo,
    merchantPrivateKey,
    platformKeys,
    ...(appId === undefined ? {} : { appId }),
    ...(activePlatformId === undefined ? {} : { activePlatformId }),
  })
  const partnerType = role === 'partner' ? options.partnerType : undefined
  const session = {
    ...sessionOptions(options),
    credentials,
    ...(partnerType === undefined ? {} : { partnerType }),
  }
  if (role === 'partner') legacyPartners.add(session)
  return session
}

type Downloads<T> = Pick<T, Extract<keyof T, `download${string}`>>

/** 业务 API 仅能发起契约请求和使用已登记的下载授权。 */
export interface ClientPort {
  readonly request: Executor['request']
  readonly billDownloader: Downloads<Executor['billDownloader']>
  readonly invoiceDownloader: Downloads<Executor['invoiceDownloader']>
}

const sessions = new WeakMap<Client | PartnerClient, { role: Role; port: ClientPort }>()

function configure(client: Client | PartnerClient, options: PartnerClientOptions, role: Role) {
  const allowed = role === 'partner' ? [...clientFields, 'partnerType'] : clientFields
  if (!hasOnlyDataFields(options, allowed))
    throw new ConfigurationError('client', 'options', 'unknown_field')
  const { signer, trust, activePlatformId } = readCredentials(options.credentials)
  const merchant = new Merchant(signer, role, role === 'partner' ? options.partnerType : undefined)
  const executor = new Executor({ ...sessionOptions(options), trust, activePlatformId }, merchant)
  const bills = executor.billDownloader
  const invoices = executor.invoiceDownloader
  const port: ClientPort = {
    request: executor.request.bind(executor),
    billDownloader: {
      download: bills.download.bind(bills),
      downloadToFile: bills.downloadToFile.bind(bills),
      downloadFlow: bills.downloadFlow.bind(bills),
      downloadFlowToFile: bills.downloadFlowToFile.bind(bills),
      downloadReceipt: bills.downloadReceipt.bind(bills),
      downloadReceiptToFile: bills.downloadReceiptToFile.bind(bills),
      downloadBatchReceipt: bills.downloadBatchReceipt.bind(bills),
      downloadBatchReceiptToFile: bills.downloadBatchReceiptToFile.bind(bills),
    },
    invoiceDownloader: { download: invoices.download.bind(invoices) },
  }
  sessions.set(client, { role, port })
  return merchant
}

/** 构造业务实体时检查真实会话与角色，兼容从本模块客户端继承的旧入口。 */
export function bindClient(client: Client, role: 'merchant'): ClientPort
export function bindClient(client: PartnerClient, role: 'partner'): ClientPort
export function bindClient(client: Client | PartnerClient, role: Role): ClientPort {
  const session = sessions.get(client)
  if (!session || session.role !== role) throw new ConfigurationError('v3', 'client')
  return session.port
}

/** 绑定普通商户身份，供直连 V3 业务 API 复用。 */
export class Client {
  readonly #merchant: Merchant
  #frontend?: MerchantFrontend
  constructor(options: ClientOptions) {
    this.#merchant = configure(this, options, 'merchant')
  }
  /** 本地生成支付、商家转账收款和授权的调起参数。 */
  get frontend(): MerchantFrontend {
    return (this.#frontend ??= new MerchantFrontendImpl(this.#merchant))
  }
}

/** 绑定合作伙伴身份。子商户号按操作传入。 */
export class PartnerClient {
  readonly #merchant: Merchant
  #frontend?: Frontend<PartnerPaymentParams>
  constructor(options: PartnerClientOptions) {
    this.#merchant = configure(this, options, 'partner')
    // 1.x 的间联医保示例先调 payment，再用 medicalPaymentLaunch 拼装混合订单。
    if (
      legacyPartners.has(options) &&
      ['bank', 'payment_institution'].includes(this.#merchant.identity.partnerType)
    )
      this.#frontend = new Frontend<PartnerPaymentParams>(this.#merchant, undefined, true)
  }
  /** 本地生成合作伙伴支付调起参数。 */
  get frontend(): FrontendResource<PartnerPaymentParams> {
    return (this.#frontend ??= new Frontend<PartnerPaymentParams>(this.#merchant))
  }
}
