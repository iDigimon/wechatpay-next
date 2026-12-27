import { isDeepStrictEqual } from 'node:util'
import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type { MedicalOrder, PartnerMedicalOrder } from '../generated/models.js'
import { checkInput, isRecord } from '../resources/input.js'

type Grant = {
  owner: MerchantIdentity
  snapshot: MedicalOrder | PartnerMedicalOrder
  subAppId: string | undefined
  prepayId: string | undefined
}

// 使用会话的身份快照作归属标识。共用签名凭据的其他客户端不能接管此订单。
const orders = new WeakMap<object, Grant>()

/** 仅在下单响应通过验签、模型和原请求字段核对后调用。 */
export function rememberMedicalOrder(
  owner: MerchantIdentity,
  params: Record<string, unknown>,
  order: unknown,
) {
  const cash = params.mix_pay_type !== 'INSURANCE_ONLY'
  const insured = params.mix_pay_type !== 'CASH_ONLY'
  if (
    !isRecord(order) ||
    order.appid !== owner.appId ||
    typeof order.mix_trade_no !== 'string' ||
    !/^[!-~]{1,32}$/.test(order.mix_trade_no) ||
    order.mix_pay_status !== 'MIX_PAY_CREATED' ||
    order.self_pay_status !== (cash ? 'SELF_PAY_CREATED' : 'NO_SELF_PAY') ||
    order.med_ins_pay_status !== (insured ? 'MED_INS_PAY_CREATED' : 'NO_MED_INS_PAY')
  )
    return

  // 微信可能不回传 prepay_id。下单使用服务商 openid 时，即使提供了 sub_appid 也使用服务商应用。
  orders.set(order, {
    owner,
    snapshot: structuredClone(order) as MedicalOrder | PartnerMedicalOrder,
    subAppId: params.sub_openid ? (params.sub_appid as string) : undefined,
    prepayId: params.prepay_id as string | undefined,
  })
}

export function medicalGrant(owner: MerchantIdentity, order: unknown, operation: string) {
  const grant = orders.get(order as object)
  if (grant?.owner === owner) {
    try {
      checkInput(order)
      if (isDeepStrictEqual(order, grant.snapshot)) return grant
    } catch {
      // 拒绝访问器、循环结构以及校验过程中抛出的异常。
    }
  }
  throw new RequestValidationError(operation, 'order')
}
