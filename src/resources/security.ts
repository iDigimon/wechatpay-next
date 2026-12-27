import { createDecipheriv, X509Certificate } from 'node:crypto'
import {
  decryptText,
  type FieldDecryptor,
  type MerchantIdentity,
  type MerchantConfig,
} from '../auth/merchant.js'
import { openingApplicationSecrets } from './opening-application.js'
import { invoiceIssueSecrets } from './invoice-issue.js'
import { acceptInvoice } from './invoice.js'
import { brandMemberSecrets, acceptBrandMember } from './brand-member.js'
import { brandManagementSecrets } from './brand-management.js'
import { acceptSmartGuide } from './smart-guide.js'
import { acceptComplaintQuery } from './complaint-query.js'
import { ecommerceApplicationSecrets, acceptEcommerceApplication } from './ecommerce-application.js'
import { ecommerceSubjectChangeSecrets } from './ecommerce-subject-change.js'
import { ecommerceCancellationSecrets } from './ecommerce-cancellation.js'
import { ecommerceRefundSecrets } from './ecommerce-refund.js'
import {
  prepareEcommerceSharing,
  ecommerceSharingSecrets,
  ecommerceSharingReceiverSecrets,
} from './ecommerce-sharing.js'
import { isRecord } from './input.js'
import { protectSubApplication } from './sub-application.js'
import { protectSubSettlement } from './sub-settlement.js'
import { prepareSharing } from './sharing.js'
import { protectSharingReceiver, acceptSharingReceiver } from './sharing-receivers.js'
import { TrustStore } from '../auth/platform.js'
import { decodeBase64 } from '../auth/shared.js'
import {
  ConfigurationError,
  RequestValidationError,
  ResponseValidationError,
} from '../core/errors.js'
import type { Operation } from '../core/operation.js'
import type {
  PlatformCertificates,
  SecurityEcho,
  SecurityNotificationData,
} from '../generated/models.js'

// 按各接口标注的完整路径选择明文字段。保留调用方输入和用于回包核对的原始值。
const medicalSecrets = new Set([
  'payer.name',
  'payer.id_digest',
  'relative.name',
  'relative.id_digest',
])
const issueSecrets = new Set(invoiceIssueSecrets)
const sensitivePaths = new Map<string, ReadonlySet<string>>([
  ['OpeningApplicationCreateParams', new Set(openingApplicationSecrets)],
  ['InvoiceIssueGeneralParams', issueSecrets],
  ['LegacyBatchCreateParams', new Set(['transfer_detail_list[].user_name'])],
  ['InvoiceIssueRealEstateLeasingParams', issueSecrets],
  ['InvoiceIssueRefinedOilParams', issueSecrets],
  ['InvoiceIssuePassengerTransportParams', issueSecrets],
  ['InvoiceInsertParams', new Set(['buyer_information.phone', 'buyer_information.email'])],
  ['MedicalOrderCreateParams', medicalSecrets],
  ['PartnerMedicalOrderCreateParams', medicalSecrets],
  // 品牌分账常见问题 4015981574 明确要求接收方全称加密。
  ['BrandSharingReceiverAddParams', new Set(['name'])],
  ['BrandMemberUserCardImportParams', new Set(brandMemberSecrets)],
  ['BrandMemberUserCardUpdateParams', new Set(brandMemberSecrets)],
  ['BrandMemberUserCardConfirmParams', new Set(brandMemberSecrets)],
  ['BrandApplicationCreateParams', new Set(brandManagementSecrets)],
  ['EcommerceRefundAbnormalParams', new Set(ecommerceRefundSecrets)],
  ['EcommerceSharingCreateParams', new Set(ecommerceSharingSecrets)],
  ['EcommerceSharingReceiverAddParams', new Set(ecommerceSharingReceiverSecrets)],
  ['EcommerceApplicationCreateParams', new Set(ecommerceApplicationSecrets)],
  ['EcommerceCancellationCreateParams', new Set(ecommerceCancellationSecrets)],
  ['LegacyCancellationWithdrawalCreateParams', new Set(ecommerceCancellationSecrets)],
  ['EcommerceSubjectChangeCreateParams', new Set(ecommerceSubjectChangeSecrets)],
])

function protectPaths(
  fields: Record<string, unknown>,
  paths: ReadonlySet<string>,
  encrypt: (field: string, value: string) => string,
) {
  function copy(value: unknown, path: string, field: string): unknown {
    if (typeof value === 'string' && paths.has(path)) return encrypt(field, value)
    if (Array.isArray(value)) return value.map((v, i) => copy(v, path + '[]', field + '.' + i))
    if (!isRecord(value)) return value
    const child: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value))
      child[key] = copy(item, path + '.' + key, field + '.' + key)
    return child
  }
  for (const [key, value] of Object.entries(fields)) fields[key] = copy(value, key, key)
}

/** 对校验后独立的正文副本加密，调用参数和用于响应核对的明文均保持原样。 */
export function protectFields(
  op: Operation,
  rest: Record<string, unknown>,
  merchant: MerchantIdentity,
  trust: TrustStore,
  serial: string,
  now: number,
) {
  if (
    op.params === 'BrandSharingCreateParams' ||
    op.params === 'ProfitSharingCreateParams' ||
    op.params === 'PartnerProfitSharingCreateParams'
  )
    return prepareSharing(op.id, rest, merchant, trust, serial, now)
  if (op.params.startsWith('EcommerceSharing')) prepareEcommerceSharing(op.id, rest, merchant)
  const paths = sensitivePaths.get(op.params)
  if (paths)
    return protectPaths(rest, paths, (field, value) =>
      trust.encrypt(op.id, serial, now, field, value),
    )
  if (op.params === 'SubApplicationCreateParams')
    return protectSubApplication(op.id, rest, trust, serial, now)
  protectSubSettlement(op, rest, trust, serial, now)
  protectSharingReceiver(op, rest, trust, serial, now)
  function encrypt(field: string) {
    const value = rest[field]
    if (typeof value !== 'string') throw new RequestValidationError(op.id, field)
    rest[field] = trust.encrypt(op.id, serial, now, field, value)
  }
  if (/^(?:Partner)?SmartGuide(?:Create|Update)Params$/.test(op.params)) {
    for (const field of ['name', 'mobile']) if (rest[field] !== undefined) encrypt(field)
  }
  if (op.id.startsWith('v3.transfers.') && rest.user_name !== undefined) encrypt('user_name')
  if (op.params === 'SecurityEchoParams' && rest.encrypted_echo_message !== undefined) {
    encrypt('encrypted_echo_message')
  }
  if (
    (op.params === 'AbnormalRefundParams' || op.params === 'PartnerAbnormalRefundParams') &&
    rest.type === 'USER_BANK_CARD'
  ) {
    if (typeof rest.bank_account !== 'string' || !/^[0-9]+$/.test(rest.bank_account))
      throw new RequestValidationError(op.id, 'bank_account')
    encrypt('bank_account')
    encrypt('real_name')
  }
}

// 只缓存已验签的证书字段，避免调用方在解密前替换证书或改写平台给出的弃用时间。
const verified = new WeakMap<PlatformCertificates, PlatformCertificates['data']>()

/** 仅由 V3 响应解码器在验签、结构及身份检查通过后调用。 */
export function acceptSecurity(
  op: Operation,
  data: unknown,
  params: Record<string, unknown>,
  merchant: FieldDecryptor,
) {
  if (op.result === 'BrandMemberUserCard' || op.result === 'BrandMemberUserCardPage')
    acceptBrandMember(op.id, data, params, merchant)
  if (op.result === 'InvoiceTitle' || op.result === 'InvoiceApplication')
    acceptInvoice(op, data, merchant)
  if (op.result === 'SmartGuidePage') acceptSmartGuide(op.id, data, params, merchant)
  if (op.result === 'EcommerceApplication') acceptEcommerceApplication(data, merchant, op.id)
  if (op.params === 'ComplaintListParams' || op.params === 'ComplaintGetParams')
    acceptComplaintQuery(op, data, merchant)
  acceptSharingReceiver(op, data, params, merchant)
  if (
    op.result === 'Transfer' ||
    op.result === 'AuthorizedTransfer' ||
    op.result === 'LegacyBatchDetail'
  ) {
    const transfer = data as { user_name?: string }
    if (transfer.user_name !== undefined) {
      const name = merchant.decryptText(op.id, transfer.user_name)
      if (!name.trim() || (params.user_name !== undefined && name !== params.user_name))
        throw new ResponseValidationError(op.id)
      transfer.user_name = name
    }
  }
  if (op.result === 'SecurityEcho') {
    const echo = data as SecurityEcho
    if (echo.echo_message !== params.echo_message) throw new ResponseValidationError(op.id)
    if (echo.encrypted_echo_message !== undefined)
      echo.encrypted_echo_message = merchant.decryptText(op.id, echo.encrypted_echo_message)
    if (echo.encrypted_echo_message !== params.encrypted_echo_message)
      throw new ResponseValidationError(op.id)
  }
  if (op.result === 'PlatformCertificates') {
    const list = data as PlatformCertificates
    verified.set(
      list,
      list.data.map((item) => ({ ...item, encrypt_certificate: { ...item.encrypt_certificate } })),
    )
  }
}

/** 从 Notifications.parse 已验签、解密的 security 或 partner_security 明文中读取内层测试字段。 */
export function decryptSecurityEcho(
  data: SecurityNotificationData,
  merchantPrivateKey: MerchantConfig['merchantPrivateKey'],
): string | undefined {
  if (data.encrypt_echo_message === undefined) return undefined
  const operation = 'decryptSecurityEcho'
  return decryptText(operation, data.encrypt_echo_message, merchantPrivateKey)
}

/** 仅接受 certificates.list 返回的原始对象。核对密文、序列号与证书有效期，不修改客户端的信任列表。 */
export function decryptPlatformCertificates(
  response: PlatformCertificates,
  apiV3Key: string | Uint8Array,
): X509Certificate[] {
  const operation = 'decryptPlatformCertificates'
  const entries = verified.get(response)
  if (!entries) throw new ResponseValidationError(operation)
  if (
    (typeof apiV3Key !== 'string' && !(apiV3Key instanceof Uint8Array)) ||
    Buffer.byteLength(apiV3Key) !== 32
  )
    throw new ConfigurationError(operation, 'apiV3Key', 'invalid_key')
  const key = Buffer.from(apiV3Key)
  try {
    const now = Date.now()
    const certificates = entries.map(
      ({ serial_no, effective_time, expire_time, encrypt_certificate }) => {
        const { nonce, ciphertext, associated_data } = encrypt_certificate
        const bytes = decodeBase64(ciphertext)
        const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(nonce), {
          authTagLength: 16,
        })
        decipher.setAuthTag(bytes.subarray(-16))
        decipher.setAAD(Buffer.from(associated_data ?? ''))
        const pem = Buffer.concat([decipher.update(bytes.subarray(0, -16)), decipher.final()])
        const certificate = new X509Certificate(pem)
        // 轮换期间，平台给出的弃用时间可能比 X.509 原有的到期时间更早。
        if (
          certificate.serialNumber !== serial_no ||
          (effective_time && Date.parse(effective_time) > now) ||
          (expire_time && Date.parse(expire_time) <= now)
        )
          throw new Error()
        return certificate
      },
    )
    // 与构造客户端时相同的 RSA 强度和 X.509 有效期要求，绝不自动加入现有信任列表。
    new TrustStore(
      { platformKeys: certificates.map((certificate) => ({ kind: 'certificate', certificate })) },
      Math.floor(now / 1000),
    )
    return certificates
  } catch {
    throw new ResponseValidationError(operation)
  } finally {
    key.fill(0)
  }
}
