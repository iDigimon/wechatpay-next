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

/** 添加接收方时商户须传全称，个人姓名选填。仅自定义关系须填写关系说明。 */
export type V2SharingReceiver = Input<typeof receiver> &
  ({ type: 'MERCHANT_ID'; name: string } | { type: 'PERSONAL_OPENID' }) &
  (
    | { relation_type: 'CUSTOM'; custom_relation: string }
    | {
        relation_type: Exclude<(typeof receiver.relation_type)[number], 'CUSTOM'>
        custom_relation?: never
      }
  )

function validateAccount(operation: string, path: string, shape: Shape, value: unknown) {
  const item = validateFields(operation, shape, value, path)
  if (item.type === 'MERCHANT_ID' && !validMerchant(item.account))
    throw new RequestValidationError(operation, path + '.account')
  return item
}

export const sharingAccount: JsonField<V2SharingAccount> = {
  maxBytes: 2048,
  validate(operation, field, value) {
    validateAccount(operation, field, account, value)
  },
}

export const sharingReceiver: JsonField<V2SharingReceiver> = {
  maxBytes: 2048,
  validate(operation, field, value) {
    const item = validateAccount(operation, field, receiver, value)
    if (item.type === 'MERCHANT_ID' && !item.name)
      throw new RequestValidationError(operation, field + '.name', 'invalid_combination')
    if ((item.relation_type === 'CUSTOM') !== (item.custom_relation !== undefined))
      throw new RequestValidationError(operation, field + '.custom_relation', 'invalid_combination')
  },
}

export const sharingAllocations: JsonField<readonly V2SharingAllocation[]> = {
  maxBytes: 10240,
  validate(operation, field, value, mchId) {
    if (!Array.isArray(value) || !value.length || value.length > 50)
      throw new RequestValidationError(operation, field)
    const accounts = new Set<string>()
    let total = 0
    for (const [index, entry] of value.entries()) {
      const path = field + '.' + index
      const item = validateAccount(operation, path, allocation, entry)
      if (item.type === 'MERCHANT_ID') {
        if (item.name !== undefined)
          throw new RequestValidationError(operation, path + '.name', 'invalid_combination')
        // 多次分账可按指定金额释放给本商户，单次分账由平台自动解冻剩余金额。
        if (operation === 'v2.secapi.pay.profitSharing' && item.account === mchId)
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
