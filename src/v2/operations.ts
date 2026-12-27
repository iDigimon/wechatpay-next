import type { APIPromise } from '../core/api-promise.js'
import type { V2RequestOptions } from './client.js'
import { PermissionError, RequestValidationError } from '../core/errors.js'
import { papayRoutes, partnerPolicies } from '../generated/v2-entities.js'
import { v2Routes, type V2Operation } from '../generated/v2.js'
import type { Role } from './binding.js'
import type { Shape } from './fields.js'
import type { V2Params } from './params.js'
import type { V2Result } from './response.js'
import { partnerSharingShape, type PartnerSharingInput } from './sharing-input.js'
import type { Fields } from './xml.js'

type Variants = typeof papayRoutes
type Policies = typeof partnerPolicies
export type MerchantOperation = V2Operation | keyof Variants
export type PartnerOperation = keyof Policies
type Base<N extends MerchantOperation> = N extends keyof Variants ? Variants[N] : N & V2Operation

// 仅新业务类的非单品优惠请求支持直接传分组数组。保留旧 V2Params 的对象或文本类型。
type DetailGroups = readonly {
  goods_detail: readonly Record<string, unknown>[]
  [key: string]: unknown
}[]
type WithGroups<P> = P extends { version?: never; detail?: infer Detail }
  ? Omit<P, 'detail'> & { detail?: Detail | DetailGroups }
  : P

// 代扣复用普通支付的 URL，但查单不接受单品版本，查退款不接受双标识。
type ProductParams<N extends MerchantOperation> = N extends 'pay.unifiedOrder' | 'pay.microPay'
  ? WithGroups<V2Params<N>>
  : V2Params<Base<N>> &
      (N extends 'papay.orderQuery'
        ? { version?: never }
        : N extends 'papay.refundQuery'
          ? { transaction_id?: never } | { refund_id?: never }
          : unknown)
type Direct = { sub_mch_id?: never; sub_appid?: never; sub_openid?: never; brand_mch_id?: never }
export type MerchantParams<N extends MerchantOperation> = ProductParams<N> & Direct

type SubMerchant<N extends PartnerOperation> = Policies[N]['subMerchant'] extends 'required'
  ? { sub_mch_id: string }
  : Policies[N]['subMerchant'] extends 'optional'
    ? { sub_mch_id?: string }
    : Policies[N]['subMerchant'] extends 'choice'
      ? | { sub_mch_id: string; brand_mch_id?: never }
        | { brand_mch_id: string; sub_mch_id?: never; sub_appid?: never }
      : { sub_mch_id?: never }
type SubApp<N extends PartnerOperation> = Policies[N]['subApp'] extends true
  ? | { sub_appid?: never; sub_openid?: never }
    | ({ sub_appid: string; sub_mch_id: string } & (N extends 'pay.unifiedOrder'
        ? unknown
        : { sub_openid?: never }))
  : { sub_appid?: never; sub_openid?: never }
type Brand<N extends PartnerOperation> = Policies[N] extends { brand: true }
  ? { brand_mch_id?: string }
  : Policies[N]['subMerchant'] extends 'choice'
    ? unknown
    : { brand_mch_id?: never }
type Report = V2Params<'payitil.report'>
type PartnerBody<N extends PartnerOperation> = N extends 'payitil.report'
  ? | Extract<Report, { sub_mch_id: string; trades?: never }>
    | (Omit<Extract<Report, { trades: unknown }>, 'user_ip'> & { user_ip?: string })
  : N extends 'pay.papPayApply'
    ? ProductParams<N> & { spbill_create_ip: string; receipt?: 'Y' }
    : N extends 'mmpaymkttransfers.sendRedPack'
      ? ProductParams<N> & { msgappid: string }
      : N extends
            | 'secapi.pay.profitSharing'
            | 'secapi.pay.multiProfitSharing'
            | 'pay.profitSharingAddReceiver'
            | 'pay.profitSharingRemoveReceiver'
        ? Omit<ProductParams<N>, 'receiver' | 'receivers'> & PartnerSharingInput<N>
        : ProductParams<N>
export type PartnerParams<N extends PartnerOperation> = PartnerBody<N> &
  SubMerchant<N> &
  SubApp<N> &
  Brand<N>
export type MerchantResult<N extends MerchantOperation> = V2Result<Base<N>> &
  (N extends 'papay.refund' | 'papay.refundQuery' ? { cash_fee: string } : unknown)
export type PartnerResult<N extends PartnerOperation> = MerchantResult<N> &
  (Policies[N]['subMerchant'] extends 'required'
    ? (typeof v2Routes)[Base<N>]['response'] extends 'signed'
      ? { sub_mch_id: string }
      : unknown
    : unknown)

type Policy = {
  subMerchant: 'none' | 'required' | 'optional' | 'choice'
  subApp: boolean
  brand?: boolean
  path?: string
  algorithm?: 'MD5'
}
export interface EntityOperation {
  role: Role
  name: MerchantOperation
  policy?: Policy
}

export function resolveOperation(role: Role, name: MerchantOperation) {
  const route = Object.hasOwn(papayRoutes, name)
    ? papayRoutes[name as keyof Variants]
    : (name as V2Operation)
  if (
    !Object.hasOwn(v2Routes, route) ||
    (role === 'partner' && !Object.hasOwn(partnerPolicies, name))
  )
    throw new PermissionError('v2.' + name)
  const entity: EntityOperation =
    role === 'partner'
      ? { role, name, policy: partnerPolicies[name as PartnerOperation] }
      : { role, name }
  return { route, entity }
}

/** 在字段校验前应用角色约束，避免向普通商户注入子商户号。 */
export function entityShape(
  entity: EntityOperation,
  base: Shape,
  data: Record<string, unknown>,
): Shape {
  const { name, policy } = entity
  const shape = { ...base }
  for (const key of ['sub_mch_id', 'sub_appid', 'sub_openid']) {
    delete shape[key]
    delete shape[key + '?']
  }
  if (name === 'papay.orderQuery') delete shape['version?']
  if (['pay.orderQuery', 'secapi.pay.refund', 'pay.refundQuery'].includes(name))
    shape['out_trade_no?'] = 'purchaseOrder'
  if (name === 'pay.closeOrder') shape.out_trade_no = 'purchaseOrder'
  if (!policy) return shape
  if (policy.subMerchant === 'required') shape.sub_mch_id = 'merchant'
  if (policy.subMerchant === 'optional' || policy.subMerchant === 'choice')
    shape['sub_mch_id?'] = 'merchant'
  if (policy.subApp) shape['sub_appid?'] = 'app'
  if (policy.subMerchant === 'choice' || policy.brand) shape['brand_mch_id?'] = 'merchant'
  if (name === 'pay.unifiedOrder') shape['sub_openid?'] = 128
  if (name === 'mmpaymkttransfers.sendRedPack') shape.msgappid = 'app'
  if (name === 'pay.papPayApply') {
    delete shape['spbill_create_ip?']
    shape.spbill_create_ip = 'ip'
    shape['receipt?'] = ['Y']
  }
  if (name === 'payitil.report' && Object.hasOwn(data, 'trades')) {
    delete shape.user_ip
    shape['user_ip?'] = 'reportIp'
  }
  if (shape.receiver || shape.receivers) partnerSharingShape(name, shape, data)
  return shape
}

export function checkEntity(entity: EntityOperation, fields: Fields, operation: string) {
  if (entity.policy?.subMerchant === 'choice' && !!fields.sub_mch_id === !!fields.brand_mch_id)
    throw new RequestValidationError(operation, 'sub_mch_id|brand_mch_id', 'invalid_combination')
  if (entity.name === 'papay.refundQuery' && fields.transaction_id && fields.refund_id)
    throw new RequestValidationError(operation, 'transaction_id|refund_id', 'invalid_combination')
}

type UnifiedOrderParams<R extends Role> = R extends 'merchant'
  ? MerchantParams<'pay.unifiedOrder'>
  : PartnerParams<'pay.unifiedOrder'>
type UnifiedOrderResult<R extends Role> = R extends 'merchant'
  ? MerchantResult<'pay.unifiedOrder'>
  : PartnerResult<'pay.unifiedOrder'>

/** 独立转导统一下单方法时，保留商户角色和交易类型对应的参数与返回字段。 */
export interface UnifiedOrderMethod<R extends Role> {
  <T extends UnifiedOrderParams<R>['trade_type']>(
    params: UnifiedOrderParams<R> & { trade_type: T },
    options?: V2RequestOptions,
  ): APIPromise<Extract<UnifiedOrderResult<R>, { trade_type: T }>>
}

/** 支付中签约的渠道决定调起字段，保留独立的预支付标识类型。 */
export interface ContractOrderMethod {
  <T extends MerchantParams<'pay.contractOrder'>['trade_type']>(
    params: MerchantParams<'pay.contractOrder'> & { trade_type: T },
    options?: V2RequestOptions,
  ): APIPromise<Extract<MerchantResult<'pay.contractOrder'>, { trade_type: T }>>
}
