import { validMerchant } from '../auth/shared.js'
import { RequestValidationError } from '../core/errors.js'
import { type Input, type JsonField, type Shape, validateFields } from './fields.js'

const account = { type: ['MERCHANT_ID', 'PERSONAL_OPENID'], account: 64 } as const
const allocation = { ...account, amount: 'amount', description: 80, 'name?': 64 } as const
const receiver = {
  ...account,
  'name?': 1024,
  relation_type: [
    'SERVICE_PROVIDER',
    'STORE',
    'STAFF',
    'STORE_OWNER',
    'PARTNER',
    'HEADQUARTER',
    'BRAND',
    'DISTRIBUTOR',
    'USER',
    'SUPPLIER',
    'CUSTOM',
  ],
  'custom_relation?': 10,
} as const

/** 删除接收方时只指定类型和账号。 */
export type V2SharingAccount = Input<typeof account>

/** 单次或多次分账的接收方。amount 为正整数分，仅个人可传姓名校验实名。 */
export type V2SharingAllocation = Input<typeof allocation> &
  ({ type: 'MERCHANT_ID'; name?: never } | { type: 'PERSONAL_OPENID' })

type ReceiverRelation =
  | { relation_type: 'CUSTOM'; custom_relation: string }
  | {
      relation_type: Exclude<(typeof receiver.relation_type)[number], 'CUSTOM'>
      custom_relation?: never
    }

/** 添加接收方时商户须传全称，个人姓名选填。仅自定义关系须填写关系说明。 */
export type V2SharingReceiver = Input<typeof receiver> &
  ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' }) &
  ReceiverRelation

function validateAccount(operation: string, path: string, shape: Shape, value: unknown) {
  const item = validateFields(operation, shape, value, path)
  if (item.type === 'MERCHANT_ID' && !validMerchant(item.account))
    throw new RequestValidationError(operation, path + '.account')
  return item
}

const brandRelations = [
  'SUPPLIER',
  'DISTRIBUTOR',
  'SERVICE_PROVIDER',
  'PLATFORM',
  'STAFF',
  'OTHERS',
] as const
const subAccountTypes = [...account.type, 'PERSONAL_SUB_OPENID'] as const
type SubAccount = { type: 'PERSONAL_SUB_OPENID'; account: string }
type SubReceiver = SubAccount & { name?: string } & ReceiverRelation
type SubAllocation = Omit<Extract<V2SharingAllocation, { type: 'PERSONAL_OPENID' }>, 'type'> &
  SubAccount
type BrandReceiver = V2SharingAccount & {
  relation_type: (typeof brandRelations)[number]
  custom_relation?: never
} & ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID'; name?: string })
export type PartnerSharingInput<N> = N extends 'pay.profitSharingAddReceiver'
  ? | { brand_mch_id: string; receiver: BrandReceiver }
    | { sub_mch_id: string; receiver: V2SharingReceiver }
    | { sub_mch_id: string; sub_appid: string; receiver: SubReceiver }
  : N extends 'pay.profitSharingRemoveReceiver'
    ? | { receiver: V2SharingAccount }
      | { sub_mch_id: string; sub_appid: string; receiver: SubAccount }
    : | { receivers: readonly V2SharingAllocation[] }
      | { sub_appid: string; receivers: readonly (V2SharingAllocation | SubAllocation)[] }

function accountRule(shape: Shape): JsonField<V2SharingAccount> {
  return {
    maxBytes: 2048,
    validate(operation, field, value) {
      validateAccount(operation, field, shape, value)
    },
  }
}
function receiverRule(shape: Shape): JsonField<V2SharingReceiver> {
  return {
    maxBytes: 2048,
    validate(operation, field, value) {
      const item = validateAccount(operation, field, shape, value)
      if (item.type === 'MERCHANT_ID' && !item.name)
        throw new RequestValidationError(operation, field + '.name', 'invalid_combination')
      if ((item.relation_type === 'CUSTOM') !== (item.custom_relation !== undefined))
        throw new RequestValidationError(
          operation,
          field + '.custom_relation',
          'invalid_combination',
        )
    },
  }
}
function allocationRule(
  shape: Shape,
  subMerchant?: unknown,
): JsonField<readonly V2SharingAllocation[]> {
  return {
    maxBytes: 10240,
    validate(operation, field, value, mchId) {
      if (!Array.isArray(value) || !value.length || value.length > 50)
        throw new RequestValidationError(operation, field)
      const accounts = new Set<string>()
      let total = 0
      for (const [index, entry] of value.entries()) {
        const path = field + '.' + index
        const item = validateAccount(operation, path, shape, entry)
        if (item.type === 'MERCHANT_ID') {
          if (item.name !== undefined)
            throw new RequestValidationError(operation, path + '.name', 'invalid_combination')
          // 多次分账可按指定金额释放给本商户，单次分账由平台自动解冻剩余金额。
          if (
            operation === 'v2.secapi.pay.profitSharing' &&
            item.account === (subMerchant ?? mchId)
          )
            throw new RequestValidationError(operation, path + '.account', 'invalid_combination')
        }
        const key = item.type + ':' + item.account
        if (accounts.has(key))
          throw new RequestValidationError(operation, path + '.account', 'invalid_combination')
        accounts.add(key)
        total += Number(item.amount)
        if (!Number.isSafeInteger(total))
          throw new RequestValidationError(operation, path + '.amount')
      }
    },
  }
}
export const sharingAccount = accountRule(account)
export const sharingReceiver = receiverRule(receiver)
export const sharingAllocations = allocationRule(allocation)

/** 子应用的 OpenID 和品牌关系只在明确使用相应身份时接受。 */
export function partnerSharingShape(name: string, shape: Shape, data: Record<string, unknown>) {
  const type = data.sub_appid ? subAccountTypes : account.type
  if (shape.receivers) {
    shape.receivers = allocationRule({ ...allocation, type }, data.sub_mch_id)
  } else if (name === 'pay.profitSharingAddReceiver') {
    shape.receiver = receiverRule({
      ...receiver,
      type,
      relation_type: data.brand_mch_id ? brandRelations : receiver.relation_type,
    })
  } else {
    shape.receiver = accountRule({ ...account, type })
  }
}
