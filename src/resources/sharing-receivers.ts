import type { FieldDecryptor } from '../auth/merchant.js'
import type { TrustStore } from '../auth/platform.js'
import { validMerchant } from '../auth/shared.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'

function isReceiverOperation(op: Operation) {
  return /^(?:partner\.)?profitSharing\.receivers\.(add|delete)$/.test(op.name)
}

/** 只有添加接收方可传姓名。正文副本在序列化、签名前完成加密。 */
export function protectSharingReceiver(
  op: Operation,
  fields: Record<string, unknown>,
  trust: TrustStore,
  serial: string,
  now: number,
) {
  if (!isReceiverOperation(op)) return
  if (fields.type === 'MERCHANT_ID' && !validMerchant(fields.account))
    throw new RequestValidationError(op.id, 'account')
  if (typeof fields.name === 'string')
    fields.name = trust.encrypt(op.id, serial, now, 'name', fields.name)
}

/** 已完成平台验签和子商户身份检查。对照原申请核对接收方，并在返回时解密姓名。 */
export function acceptSharingReceiver(
  op: Operation,
  data: unknown,
  params: Record<string, unknown>,
  merchant: FieldDecryptor,
) {
  if (!isReceiverOperation(op)) return
  const receiver = data as Record<string, unknown>
  if (
    receiver.type !== params.type ||
    receiver.account !== params.account ||
    (receiver.sub_appid !== undefined && receiver.sub_appid !== params.sub_appid)
  )
    throw new ResponseValidationError(op.id)
  if (op.name.endsWith('.delete')) return
  if (
    receiver.relation_type !== params.relation_type ||
    (params.relation_type === 'CUSTOM' && receiver.custom_relation !== params.custom_relation)
  )
    throw new ResponseValidationError(op.id)
  if (receiver.name !== undefined) {
    if (typeof receiver.name !== 'string') throw new ResponseValidationError(op.id)
    const name = merchant.decryptText(op.id, receiver.name)
    if (!name.trim() || (params.name !== undefined && name !== params.name))
      throw new ResponseValidationError(op.id)
    receiver.name = name
  }
}
