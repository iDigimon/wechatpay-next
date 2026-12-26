import { createDecipheriv } from 'node:crypto'
import { decodeBase64 } from '../auth/shared.js'
import { parseJSON } from '../core/json.js'
import { CallbackError } from '../core/errors.js'
import { events, type EventMap } from '../generated/events.js'
import { matchesInvoiceNotification } from '../resources/invoice-notification.js'
import {
  matchesMedicalNotification,
  medicalFeeKeys,
  validMedicalTime as validNotificationTime,
} from '../resources/medical-notification.js'
import { matchesTrafficNotification } from '../resources/traffic-notification.js'
import { matchesProductNotification } from '../resources/product-notification.js'
import { matchesBrandNotification } from '../resources/brand-notification.js'
import { matchesMarketingNotification } from '../resources/marketing-notification.js'
import { matchesTransferNotification } from '../resources/transfer-notification.js'
import { matchesSharingNotification } from '../resources/sharing-notification.js'
import { matchesEcommerceWithdrawalNotification } from '../resources/ecommerce-withdrawal-notification.js'
import { matchesCombine } from '../resources/combine.js'
import { matchesLegacyViolation } from '../resources/legacy-violation.js'
import { matchesMerchantSubscription } from '../resources/merchant-subscription.js'
import { matchesComplaintNotification } from '../resources/complaint-notifications.js'
import { paymentDateTime } from '../resources/formats.js'
import { matchesIdentity, validResource } from '../resources/response.js'
import { isRecord } from '../resources/input.js'

interface EncryptedFields {
  algorithm: 'AEAD_AES_256_GCM'
  nonce: string
  ciphertext: string
  associated_data?: string
  [key: string]: unknown
}
export interface EncryptedResource<T extends string = string> extends EncryptedFields {
  original_type: T
}
interface NotificationFields<
  E extends string,
  O extends string,
  P,
  RequiredOriginal extends boolean = true,
  ResourceType extends string = 'encrypt-resource',
> {
  /** 微信通知 ID，用于重复投递去重。 */
  id: string
  event_type: E
  resource_type: ResourceType
  create_time: string
  resource: RequiredOriginal extends true
    ? EncryptedResource<O>
    : EncryptedFields & { original_type?: O }
  /** 通过签名、解密和场景检查后的业务数据，仍需与本地订单核对。 */
  plaintext: P
  [key: string]: unknown
}
export interface Notification<
  E extends string,
  O extends string,
  P,
  RequiredOriginal extends boolean = true,
> extends NotificationFields<E, O, P, RequiredOriginal> {
  summary: string
}
/** 医保混合收款成功的通知字段表与示例均省略摘要及资源原始类型。 */
export interface MedicalNotification<P> extends NotificationFields<
  'MEDICAL_INSURANCE.SUCCESS',
  '',
  P,
  false
> {
  summary?: string
}
/** 发票回调字段表写作 encryptresource，正文示例采用 encrypt-resource，均省略摘要和原始类型。 */
export interface InvoiceNotification<E extends string, P> extends NotificationFields<
  E,
  '',
  P,
  false,
  'encrypt-resource' | 'encryptresource'
> {
  summary?: string
}
export type InvoiceEvent = EventMap[Extract<keyof EventMap, `partner_invoice_${string}`>]
type AcceptedEvents = EventMap & { partner_invoice: InvoiceEvent }
function json(bytes: Uint8Array, integerKey?: string | ReadonlySet<string>) {
  return parseJSON(new TextDecoder('utf-8', { fatal: true }).decode(bytes), integerKey)
}
function decrypt(key: Buffer, resource: EncryptedFields, medical: boolean) {
  try {
    const encrypted = decodeBase64(resource.ciphertext)
    if (encrypted.length <= 16) throw new Error()
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(resource.nonce), {
      authTagLength: 16,
    })
    decipher.setAuthTag(encrypted.subarray(-16))
    decipher.setAAD(Buffer.from(resource.associated_data ?? ''))
    const plain = Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()])
    return json(
      plain,
      medical
        ? medicalFeeKeys
        : resource.original_type === 'point_coupon'
          ? 'deduct_points'
          : undefined,
    )
  } catch {
    throw new CallbackError('DECRYPTION')
  }
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

// 交通退款共用入口按各产品上限兼容到 32 字节，普通交易退款保留原限制。
function validNonce(
  { original, scenario }: (typeof events)[number],
  nonce: unknown,
  extended: boolean,
) {
  if (!text(nonce)) return false
  const size = Buffer.byteLength(nonce)
  if (original === 'discount_card' || scenario.endsWith('traffic_refund'))
    return size >= 12 && size <= 32
  return extended || original === 'mch_payment' || original === 'complaint' || original === 'coupon'
    ? size >= 12 && size <= 16
    : size === 12
}

function trafficRule(rule: (typeof events)[number]) {
  return /^(?:partner_)?(?:mobile_plus_contract|mobile_plus_payment|pay_score_order|parking_entry|parking_payment|traffic_refund)$/.test(
    rule.scenario,
  )
}

function matchesRecipient(
  rule: (typeof events)[number],
  data: Record<string, unknown>,
  mchId: string,
  subMchId?: string,
  appId?: string,
) {
  if (rule.scenario.startsWith('partner_invoice_'))
    return matchesInvoiceNotification(data, mchId, subMchId)
  if (rule.original === 'coupon' || rule.original === 'discount_card')
    return matchesMarketingNotification(rule.original, data, mchId, subMchId, appId)
  if (trafficRule(rule))
    return matchesTrafficNotification(rule.scenario, rule.event, data, mchId, subMchId, appId)
  switch (rule.scenario) {
    case 'medical_payment':
    case 'partner_medical_payment':
      return matchesMedicalNotification(data, mchId, subMchId, appId)
    case 'partner_parking_fee':
      // 仅可信查费入口选择商户密钥，明文中没有商户身份。
      return (
        data.mchid === undefined &&
        data.mch_id === undefined &&
        data.appid === undefined &&
        data.sub_openid === undefined &&
        matchesIdentity('merchant', data, mchId, subMchId, appId)
      )
    case 'partner_delivery_plan':
    case 'partner_product_coupon':
      return matchesProductNotification(data, mchId, appId)
    case 'partner_brand_member':
      return matchesBrandNotification(data, mchId, appId)
    case 'partner_brand_profitsharing':
      // 服务商号属于发起方。接收方仅按 receiver.account 核对，不能混入支付或合单身份。
      return (
        [
          'mchid',
          'appid',
          'sp_appid',
          'sub_appid',
          'combine_mchid',
          'combine_appid',
          'combine_out_trade_no',
          'sub_orders',
        ].every((k) => data[k] === undefined) &&
        (data.success_time as string).length <= 32 &&
        matchesSharingNotification(data, mchId, subMchId)
      )
    case 'partner_ecommerce_withdrawal':
      return matchesEcommerceWithdrawalNotification(data, mchId, subMchId)
    case 'payment':
    case 'partner_payment':
    case 'partner_ecommerce_payment':
      return matchesIdentity(rule.role, data, mchId, subMchId, appId)
    case 'combine':
    case 'partner_combine':
    case 'partner_ecommerce_combine':
      return matchesCombine(data, mchId, subMchId, appId)
    case 'refund':
    case 'partner_refund':
    case 'partner_ecommerce_refund':
      return (
        matchesIdentity(rule.role, data, mchId, subMchId, appId) &&
        (data.refund_status === 'SUCCESS') === (data.success_time !== undefined)
      )
    case 'complaint':
    case 'partner_complaint':
      return matchesComplaintNotification(rule.role, rule.event, data, mchId, appId)
    case 'partner_legacy_violation':
      return matchesLegacyViolation(data, mchId, subMchId, appId)
    case 'partner_merchant_notify':
      return matchesMerchantSubscription(data, mchId, subMchId, appId)
    case 'transfer_batch':
      // 完成表未列 mchid，示例有。关闭表必填。两者均不可混入单笔新版的 mch_id。
      return data.mch_id === undefined && matchesIdentity(rule.role, data, mchId, subMchId, appId)
    case 'transfer':
    case 'transfer_authorization':
      return matchesTransferNotification(rule.scenario, data, mchId, appId)
    case 'profitsharing':
    case 'partner_ecommerce_profitsharing':
    case 'partner_profitsharing':
      return matchesSharingNotification(data, mchId, subMchId)
    default:
      return matchesIdentity(rule.role, data, mchId, subMchId)
  }
}

export function unwrap<S extends keyof AcceptedEvents>(
  scenario: S,
  raw: Buffer,
  mchId: string,
  key: Buffer,
  subMchId?: string,
  appId?: string,
): AcceptedEvents[S] {
  let parsed: ReturnType<typeof json>
  try {
    parsed = json(raw)
  } catch {
    throw new CallbackError('ENVELOPE')
  }
  const envelope = parsed.value
  const medical = scenario === 'medical_payment' || scenario === 'partner_medical_payment'
  const invoice = scenario === 'partner_invoice' || scenario.startsWith('partner_invoice_')
  // 医保与发票各自都有 RFC3339 字段说明和 14 位紧凑时间示例。
  const legacyViolation = scenario === 'partner_legacy_violation'
  const compactEnvelope = medical || invoice
  if (
    !isRecord(envelope) ||
    !text(envelope.id) ||
    !text(envelope.create_time) ||
    (typeof envelope.summary !== 'string' &&
      !(compactEnvelope && envelope.summary === undefined)) ||
    (envelope.resource_type !== 'encrypt-resource' &&
      !(invoice && envelope.resource_type === 'encryptresource'))
  )
    throw new CallbackError('ENVELOPE')
  if (
    compactEnvelope &&
    (envelope.id.length > (invoice ? 32 : 64) || !validNotificationTime(envelope.create_time))
  )
    throw new CallbackError('ENVELOPE')
  // 处置记录的时间示例是紧凑格式，但摘要必须提供，不能套用发票的可选摘要。
  if (
    legacyViolation &&
    (envelope.id.length > 32 ||
      envelope.create_time.length > 32 ||
      !validNotificationTime(envelope.create_time) ||
      !text(envelope.summary) ||
      Array.from(envelope.summary).length > 64)
  )
    throw new CallbackError('ENVELOPE')
  // 共用地址只在签名验证后分发，且只能命中发票的五种服务商事件。
  const rule = events.find(
    (x) =>
      x.event === envelope.event_type &&
      (scenario === 'partner_invoice'
        ? x.scenario.startsWith('partner_invoice_')
        : x.scenario === scenario),
  )
  const extended =
    scenario.startsWith('partner_ecommerce_') ||
    scenario.startsWith('partner_brand_') ||
    scenario === 'partner_delivery_plan' ||
    scenario === 'partner_parking_fee' ||
    (rule !== undefined && trafficRule(rule)) ||
    scenario === 'partner_product_coupon'
  // 直连停车退款允许 64 字符摘要，其余退款通知的上限是 16。
  const summaryLimit = rule?.original === 'refund' && scenario !== 'traffic_refund' ? 16 : 64
  if (
    !compactEnvelope &&
    !legacyViolation &&
    (envelope.id.length > 36 ||
      envelope.create_time.length > 32 ||
      !paymentDateTime(envelope.create_time) ||
      Array.from(envelope.summary ?? '').length > summaryLimit)
  )
    throw new CallbackError('ENVELOPE')
  const resource = envelope.resource
  if (
    !rule ||
    !isRecord(resource) ||
    (scenario === 'partner_parking_fee' && envelope.summary !== '停车缴费查询交易信息') ||
    (rule.original === 'highway_mobile_plus' && resource.associated_data !== rule.original) ||
    (resource.original_type !== rule.original &&
      (!('optionalOriginal' in rule) || resource.original_type !== undefined) &&
      (!('originalAlias' in rule) || resource.original_type !== rule.originalAlias)) ||
    resource.algorithm !== 'AEAD_AES_256_GCM' ||
    !validNonce(rule, resource.nonce, extended || compactEnvelope || legacyViolation) ||
    !text(resource.ciphertext) ||
    resource.ciphertext.length > 1048576 ||
    (resource.associated_data !== undefined &&
      (typeof resource.associated_data !== 'string' ||
        // 商品券和高速签解约开发指引各有一个超过 16 字符的固定附加数据。
        (resource.associated_data.length > 16 &&
          rule.original !== 'highway_mobile_plus' &&
          !(
            scenario === 'partner_product_coupon' &&
            resource.associated_data === 'product_coupon_sp'
          )) ||
        ((rule.original === 'point_coupon' || rule.original === 'sync_user_point') &&
          resource.associated_data !== rule.original)))
  )
    throw new CallbackError('ENVELOPE')
  const plaintext = decrypt(key, resource as EncryptedFields, medical)
  const data = plaintext.value
  if (
    !validResource(rule.model, data) ||
    !matchesRecipient(rule, data, mchId, subMchId, appId) ||
    ('state' in rule && data[rule.state] !== rule.value)
  )
    throw new CallbackError('RESOURCE')
  parsed.restoreExtensions()
  plaintext.restoreExtensions()
  return { ...envelope, plaintext: data } as AcceptedEvents[S]
}
