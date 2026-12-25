import { createDecipheriv } from 'node:crypto'
import { decodeBase64 } from '../auth/shared.js'
import { parseJSON } from '../core/json.js'
import { CallbackError } from '../core/errors.js'
import { events, type EventMap } from '../generated/events.js'
import { matchesIdentity, validResource } from '../resources/response.js'
import { isRecord } from '../resources/input.js'

export interface EncryptedResource<T extends string = string> {
  algorithm: 'AEAD_AES_256_GCM'
  original_type: T
  nonce: string
  ciphertext: string
  associated_data?: string
  [key: string]: unknown
}
export interface Notification<E extends string, O extends string, P> {
  /** 微信通知 ID，用于重复投递去重。 */
  id: string
  event_type: E
  resource_type: 'encrypt-resource'
  create_time: string
  summary: string
  resource: EncryptedResource<O>
  /** 通过签名、解密和场景检查后的业务数据，仍需与本地订单核对。 */
  plaintext: P
  [key: string]: unknown
}
function json(bytes: Uint8Array) {
  return parseJSON(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}
function decrypt(key: Buffer, resource: EncryptedResource) {
  try {
    const encrypted = decodeBase64(resource.ciphertext)
    if (encrypted.length <= 16) throw new Error()
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(resource.nonce), {
      authTagLength: 16,
    })
    decipher.setAuthTag(encrypted.subarray(-16))
    decipher.setAAD(Buffer.from(resource.associated_data ?? ''))
    const plain = Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()])
    return json(plain)
  } catch {
    throw new CallbackError('DECRYPTION')
  }
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

export function unwrap<S extends keyof EventMap>(
  scenario: S,
  raw: Buffer,
  mchId: string,
  key: Buffer,
  subMchId?: string,
): EventMap[S] {
  let parsed: ReturnType<typeof json>
  try {
    parsed = json(raw)
  } catch {
    throw new CallbackError('ENVELOPE')
  }
  const envelope = parsed.value
  if (
    !isRecord(envelope) ||
    !text(envelope.id) ||
    !text(envelope.create_time) ||
    typeof envelope.summary !== 'string' ||
    envelope.resource_type !== 'encrypt-resource'
  )
    throw new CallbackError('ENVELOPE')
  const rule = events.find((x) => x.scenario === scenario && x.event === envelope.event_type)
  const resource = envelope.resource
  if (
    !rule ||
    !isRecord(resource) ||
    resource.original_type !== rule.original ||
    resource.algorithm !== 'AEAD_AES_256_GCM' ||
    !text(resource.nonce) ||
    Buffer.byteLength(resource.nonce) !== 12 ||
    !text(resource.ciphertext) ||
    resource.ciphertext.length > 1048576 ||
    (resource.associated_data !== undefined &&
      (typeof resource.associated_data !== 'string' || resource.associated_data.length > 16))
  )
    throw new CallbackError('ENVELOPE')
  const plaintext = decrypt(key, resource as EncryptedResource)
  const data = plaintext.value
  if (
    !validResource(rule.model, data) ||
    !matchesIdentity(rule.role, data, mchId, subMchId) ||
    data[rule.state] !== rule.value
  )
    throw new CallbackError('RESOURCE')
  parsed.restoreExtensions()
  plaintext.restoreExtensions()
  return { ...envelope, plaintext: data } as EventMap[S]
}
