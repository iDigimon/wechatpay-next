import { validateInvoiceIssue } from './invoice-issue.js'
import { validateInvoice } from './invoice.js'
import { validateMedical } from './medical.js'
import { validateTraffic } from './traffic.js'
import { validatePayScore } from './pay-score.js'
import { validateParkingReminder } from './parking-reminder.js'
import { validatePromotion } from './delivery-plan.js'
import { validateProductCoupon } from './product-coupon.js'
import { validateProductUser } from './product-user.js'
import { validateProductStock } from './product-stock.js'
import { validateMemberCardRights } from './member-card-rights.js'
import { validateBrandMember } from './brand-member.js'
import { validatePartnership } from './marketing.js'
import { validateSmartGuide } from './smart-guide.js'
import { validateBusinessCircle } from './business-circle.js'
import { validateFavor } from './favor.js'
import { isIP } from 'node:net'
import { z } from 'zod'
import { validateEcommerceOverseas } from './ecommerce-overseas.js'
import { validateEcommerceWithdrawal } from './ecommerce-withdrawal.js'
import { validateEcommerceBalance } from './ecommerce-balance.js'
import { validAppId, validMerchant } from '../auth/shared.js'
import type { FieldRule } from '../core/operation.js'
import { paymentDateTime, validPathSegment, validPrepayId, validUint64 } from './formats.js'
import { validateLegacyBatch } from './legacy-batch.js'
import { validateTransfer } from './transfer.js'
import { validateBillParams } from './bill.js'
import { rules } from '../generated/rules.js'
import { validRefundSources } from './refund-sources.js'
import { validateEcommerceRefund } from './ecommerce-refund.js'
import { validateEcommerceSharing } from './ecommerce-sharing.js'
import { validateEcommerceSubsidy, validateEcommercePrepay } from './ecommerce-payment.js'
import type { RefundRequestAmount } from '../generated/models.js'
import { ConfigurationError, RequestValidationError } from '../core/errors.js'
import { validateEcommerceApplication } from './ecommerce-application.js'
import { validateEcommerceSubjectChange } from './ecommerce-subject-change.js'
import { validateEcommerceCancellation } from './ecommerce-cancellation.js'
import { validateSubApplication } from './sub-application.js'
import { validateSubSettlement } from './sub-settlement.js'
import { validVerificationId } from './inactive-verification.js'
import { hasOnlyDataFields, checkInput, isRecord, notificationURL } from './input.js'

// V3 请求只允许 1–3 字节的 UTF-8 字符。按 UTF-16 码元检查，同时排除代理对和孤立代理项。
function supportedText(value: string) {
  return !/[\ud800-\udfff]/.test(value)
}

function fieldType(rule: FieldRule, open: boolean): z.ZodType {
  switch (rule.kind) {
    case 'enum':
      return z.custom<string>((x) => typeof x === 'string' && rule.values.includes(x))
    case 'array':
      return z.array(fieldType(rule.item, open)).min(open ? 0 : 1)
    case 'model':
      return schema(rule.name)
    case 'prepayId':
      return z.string().refine(validPrepayId)
    case 'binary':
      return z.custom<Uint8Array>((x) => x instanceof Uint8Array)
    case 'positiveInt32':
      return z.number().int().min(1).max(2147483647)
    case 'mobilePlateColor':
      return z.union([
        z.enum(['BLUE', 'YELLOW', 'BLACK', 'WHITE', 'GREEN', 'LIMEGREEN']),
        z.number().int().min(1).max(6),
      ])
    case 'papayDays':
      return z.number().int().min(1).max(3)
    case 'papayContractId':
    case 'complaintId':
      return z
        .string()
        .min(1)
        .max(rule.kind === 'papayContractId' ? 32 : 64)
        .refine(
          (v) =>
            supportedText(v) &&
            v.trim() === v &&
            v !== '.' &&
            v !== '..' &&
            !/[/\\\p{Cc}]/u.test(v),
        )
    case 'complaintMediaId':
      return z
        .string()
        .max(256)
        .regex(/^[a-zA-Z0-9_+-]+={0,2}$/)
    case 'mediaId':
      return z.string().regex(/^[A-Za-z0-9_-]{1,512}$/)
    case 'integer':
      return z.number().int().safe()
    case 'int32':
      return z.number().int().min(-2147483648).max(2147483647)
    case 'uint64':
      return z.custom<string | number>(validUint64)
    case 'int64Id':
      return z.custom<string | number>((x) =>
        typeof x === 'number'
          ? Number.isSafeInteger(x) && x > 0
          : typeof x === 'string' &&
            /^[1-9]\d{0,18}$/.test(x) &&
            (x.length < 19 || x <= '9223372036854775807'),
      )
    case 'mchId64':
      return z.string().regex(/^[0-9]{1,64}$/)
    case 'bankAliasCode':
    case 'mchId':
      return z.string().refine(validMerchant)
    case 'appId':
      return z.string().refine(validAppId)
    case 'trueOnly':
      return z.literal(true)
    case 'boolean':
      return z.boolean()
    case 'positive':
    case 'uint':
      return z
        .number()
        .int()
        .safe()
        .min(rule.kind === 'positive' ? 1 : 0)
    case 'transferBillNo':
      return z.string().regex(/^[A-Za-z0-9]{1,32}$/)
    case 'orderNo':
      return z.string().regex(/^[A-Za-z0-9_|*-]{6,32}$/)
    case 'tradeNo':
      return z.string().regex(/^[A-Za-z0-9_|*-]{1,32}$/)
    case 'orderNo64':
      return z.string().regex(/^[A-Za-z0-9_*@-]{1,64}$/)
    case 'sharingNo':
    case 'refundNo':
      return z.string().regex(/^[A-Za-z0-9_|*@-]{1,64}$/)
    case 'goodsId':
      return z.string().regex(/^[A-Za-z0-9_-]{1,32}$/)
    case 'ip':
      return z
        .string()
        .max(45)
        .refine((v) => isIP(v) !== 0)
    case 'dateTime':
      return z.string().max(64).refine(paymentDateTime)
    case 'url':
      return z.string().max(rule.limit).refine(supportedText).refine(notificationURL)
    case 'bytes':
      return z
        .string()
        .refine(supportedText)
        .refine((v) => Buffer.byteLength(v) <= rule.limit)
    case 'text':
    case 'string':
      return z
        .string()
        .refine(
          (v) =>
            (open || supportedText(v)) &&
            (rule.kind === 'string' || v.trim().length > 0) &&
            (rule.limit === undefined || Array.from(v).length <= rule.limit),
        )
  }
}
const cache = new Map<string, z.ZodType>()
function schema(name: string): z.ZodType {
  const cached = cache.get(name)
  if (cached) return cached
  const def = rules[name]!
  const shape: Record<string, z.ZodType> = {}
  for (const [k, v] of Object.entries(def.fields)) {
    // 名片可不展示服务，商品券更新中空的商品编码列表表示保留原设置。
    const field = fieldType(
      v,
      def.open ||
        (name === 'ProductCouponUpdateParams' && k === 'available_product_no_list?') ||
        (name === 'BrandCardCreateParams' && k === 'service_list?'),
    )
    if (k.endsWith('?')) shape[k.slice(0, -1)] = field.optional()
    else shape[k] = field
  }
  const object = z.object(shape)
  // 响应只校验已知字段，交付原对象以保留未知字段和原始数值。
  let result: z.ZodType = def.open ? object : object.strict()
  // 互斥约束也适用于嵌套模型，例如服务商下单的 payer。
  const { oneOf, requires } = def
  if (oneOf)
    result = result.refine(
      (v) => isRecord(v) && oneOf.filter((k) => v[k] !== undefined).length === 1,
      { message: 'invalid_combination', path: [oneOf.join('|')] },
    )
  for (const [key, extra] of Object.entries(def.paired ?? {}))
    result = result.refine(
      (v) => isRecord(v) && (v[key] !== undefined) === (v[extra] !== undefined),
      { message: 'invalid_combination', path: [extra] },
    )
  if (requires) {
    const { parent, key, required, equals } = requires
    result = result.refine(
      (v) => {
        if (!isRecord(v)) return false
        const child = v[parent]
        if (v[required] !== undefined) return true
        if (Array.isArray(child))
          return !child.some((item) => isRecord(item) && item[key] === equals)
        return !isRecord(child) || child[key] === undefined
      },
      { message: 'invalid_combination', path: [required] },
    )
  }
  if (def.onlyIfTrue) {
    const { flag, field } = def.onlyIfTrue
    result = result.refine((v) => isRecord(v) && (v[field] === undefined || v[flag] === true), {
      message: 'invalid_combination',
      path: [field],
    })
  }
  const { when } = def
  if (when)
    result = result.refine(
      (v) =>
        isRecord(v) &&
        when.required.every((k) => (v[when.field] === when.equals) === (v[k] !== undefined)),
      { message: 'invalid_combination', path: [when.field] },
    )
  for (const { field, equals, required, optional } of def.requiredIf ?? []) {
    result = result.refine(
      (v) =>
        isRecord(v) &&
        (v[field] === equals
          ? v[required] !== undefined
          : !optional?.some((k) => v[k] !== undefined)),
      { message: 'invalid_combination', path: [required] },
    )
  }
  cache.set(name, result)
  return result
}
export function validOutput(name: string, value: unknown): value is Record<string, unknown> {
  return isRecord(value) && schema(name).safeParse(value).success
}

export function validate(operation: string, model: string, input: unknown) {
  try {
    if (
      model === 'InvoiceFileUploadParams' ||
      model === 'PartnerMediaUploadParams' ||
      model === 'LegacyCancellationUploadParams' ||
      model === 'ComplaintImageUploadParams' ||
      model === 'ProductCouponUploadParams' ||
      model === 'MarketingImageParams'
    ) {
      if (
        !hasOnlyDataFields(
          input,
          model === 'InvoiceFileUploadParams'
            ? ['sub_mchid', 'filename', 'file']
            : ['filename', 'file'],
        )
      )
        throw new RequestValidationError(operation, 'params')
    } else checkInput(input)
    const result = schema(model).safeParse(input)
    if (!result.success) {
      const issue = result.error.issues[0]
      const path = issue?.path.join('.') || 'params'
      throw new RequestValidationError(
        operation,
        path,
        issue?.code === 'unrecognized_keys'
          ? 'unknown_field'
          : issue?.code === 'custom' && issue.message === 'invalid_combination'
            ? 'invalid_combination'
            : 'invalid_value',
      )
    }
    const values = result.data as Record<string, unknown>
    // 开票时写入正文的申请单号还要用于查询、冲红和插卡的路径。
    if (
      typeof values.fapiao_apply_id === 'string' &&
      (!validPathSegment(values.fapiao_apply_id) || /[\s\p{Cc}]/u.test(values.fapiao_apply_id))
    )
      throw new RequestValidationError(operation, 'fapiao_apply_id')
    if (/^InvoiceIssue.*Params$/.test(model)) validateInvoiceIssue(operation, model, values)
    else if (model.startsWith('Invoice')) validateInvoice(operation, model, values)
    if (/^(?:Partner)?Medical/.test(model)) validateMedical(operation, model, values)
    if (/^(?:Partner)?PayScoreOrder/.test(model)) validatePayScore(operation, model, values)
    if (model.startsWith('ParkingReminder')) validateParkingReminder(operation, model, values)
    else if (/^(?:Partner)?(?:Parking|MobilePlus)/.test(model))
      validateTraffic(operation, model, values)
    if (model.endsWith('MemberCardRightsParams')) validateMemberCardRights(operation, values)
    if (model.startsWith('ProductStock')) validateProductStock(operation, model, values)
    if (model.startsWith('ProductUser')) validateProductUser(operation, model, values)
    if (model.startsWith('GoldPlan') || model.startsWith('DeliveryPlan'))
      validatePromotion(operation, model, values)
    if (model.startsWith('ProductCoupon')) validateProductCoupon(operation, model, values)
    if (model.startsWith('BrandMember')) validateBrandMember(operation, model, values)
    if (model.startsWith('MarketingPartnership')) validatePartnership(operation, values)
    if (/^(?:Partner)?Favor/.test(model)) validateFavor(operation, values)
    if (/^(?:Partner)?BusinessCircle/.test(model)) validateBusinessCircle(operation, values)
    if (/^(?:Partner)?SmartGuide/.test(model)) validateSmartGuide(operation, values)
    if (model.startsWith('EcommerceBalance')) validateEcommerceBalance(operation, values)
    if (model.startsWith('EcommerceWithdrawal')) validateEcommerceWithdrawal(operation, values)
    if (model.startsWith('EcommerceOverseas')) validateEcommerceOverseas(operation, values)
    if (model.startsWith('EcommerceRefund')) validateEcommerceRefund(operation, values)
    if (model.startsWith('EcommerceSharing')) validateEcommerceSharing(operation, values)
    if (model.startsWith('EcommerceSubsidy')) validateEcommerceSubsidy(operation, values)
    if (model.startsWith('Ecommerce') && model.endsWith('PrepayParams'))
      validateEcommercePrepay(operation, values)
    if (model.startsWith('EcommerceApplication')) validateEcommerceApplication(operation, values)
    if (model.startsWith('EcommerceSubjectChange'))
      validateEcommerceSubjectChange(operation, values)
    if (model.startsWith('EcommerceCancellation') || model.startsWith('EcommerceSubjectList'))
      validateEcommerceCancellation(operation, values)
    if (model.startsWith('SubApplication')) validateSubApplication(operation, values)
    if (model.startsWith('SubSettlement')) validateSubSettlement(operation, values)
    if (model === 'InactiveVerificationGetParams' && !validVerificationId(values.verification_id))
      throw new RequestValidationError(operation, 'verification_id')
    if (model.startsWith('LegacyBatch')) validateLegacyBatch(operation, model, values)
    if (model.startsWith('Transfer')) validateTransfer(operation, values)
    if ('bill_date' in values) validateBillParams(operation, values)
    if (values.detail && Buffer.byteLength(JSON.stringify(values.detail)) > 6144)
      throw new RequestValidationError(operation, 'detail')
    if (
      operation.startsWith('v3.payScore.refunds.') &&
      (values.out_refund_no as string).includes('*')
    )
      throw new RequestValidationError(operation, 'out_refund_no')
    if (/^(?:Partner)?(?:PayScore)?RefundCreateParams$/.test(model)) {
      const amount = values.amount as RefundRequestAmount
      if (amount.refund > amount.total) throw new RequestValidationError(operation, 'amount.refund')
      if (!validRefundSources(amount))
        throw new RequestValidationError(operation, 'amount.from', 'invalid_combination')
    }
    return values
  } catch (error) {
    if (error instanceof RequestValidationError || error instanceof ConfigurationError) throw error
    throw new RequestValidationError(operation, 'params')
  }
}
