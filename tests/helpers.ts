import { readFileSync } from 'node:fs'
import { sign, verify } from 'node:crypto'
import assert from 'node:assert/strict'
import type {
  APIPromise,
  ClientOptions,
  PartnerClient,
  PartnerType,
  RequestOptions,
  TransportRequest,
  WeChatPay,
} from '../src/index.js'
import type { Resources, PartnerResources } from '../src/generated/api.js'
import type { Scenario } from '../src/callbacks/index.js'
import v from './fixtures/vectors.json' with { type: 'json' }
export { v }

export const config = {
  mchId: v.mchId,
  appId: v.appId,
  merchantSerialNo: v.merchantSerialNo,
  merchantPrivateKey: v.merchantPrivateKey,
  platformKeys: [{ kind: 'publicKey', id: v.platformId, publicKey: v.platformPublicKey }],
} as const satisfies ClientOptions
export const notificationConfig = {
  appId: v.appId,
  mchId: v.mchId,
  platformKeys: config.platformKeys,
  apiV3Key: v.apiV3Key,
}
export const fixed = { now: () => Number(v.timestamp), nonce: () => v.nonce }
export function lines<T>(name: string): T[] {
  return readFileSync(new URL('./fixtures/' + name + '.jsonl', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x))
}
export const contracts = lines<{
  id: string
  name: string
  role: 'merchant' | 'partner'
  method: string
  status: number
  verify: string
  retry: boolean
  partnerTypes?: PartnerType[]
}>('contracts')
export const routes = lines<{
  id: string
  params: Record<string, unknown>
  variant: string
  partnerType?: PartnerType
  idempotencyKey?: string
  encryptedFields?: string[]
  encryptedQuery?: string[]
  multipart?: string
  binary?: string
  target: string
  body: Record<string, unknown> | null
  success: Record<string, unknown> | null
  failure: { body: { code: string; message: string }; status: number }
}>('routes')
for (const row of routes)
  if (row.multipart)
    row.params.file = Uint8Array.from(Buffer.from(row.params.file as string, 'base64'))
export function expectedResponse(row: (typeof routes)[number]) {
  return row.binary
    ? Buffer.from(row.success!.base64 as string, 'base64')
    : (row.success ?? undefined)
}
export function successfulResponse(row: (typeof routes)[number], status: number) {
  if (row.binary)
    return new Response(Uint8Array.from(Buffer.from(row.success!.base64 as string, 'base64')), {
      headers: { 'Content-Type': row.binary, 'Request-ID': 'req-1' },
    })
  return reply(row.success, status)
}
export const samples = lines<{
  event: string
  scenario: Scenario
  headers: Record<string, string>
  raw: string
  invalidRaw: string
  plaintext: Record<string, unknown>
}>('callback_samples')
export const refundLookup = routes.find((r) => r.id === 'v3.refunds.get')!
export const unpaid = routes[0]!.success!
export const paid = routes[1]!.success!
export const query = { out_trade_no: 'T2026122501' }
const byId = new Map(contracts.map((op) => [op.id, op]))

// 依照独立契约调用公开入口，避免为每种单号和角色再维护一份手写分派表。
export function run(
  client: WeChatPay | PartnerClient | Resources | PartnerResources,
  id: string,
  input: Record<string, unknown>,
  options?: RequestOptions,
): APIPromise<unknown> {
  const contract = byId.get(id)
  assert(contract, id)
  const call = contract.name
    .split('.')
    .reduce<object>((node, key) => Reflect.get(node, key), client)
  assert.equal(typeof call, 'function', contract.name)
  return (call as (params: typeof input, opts?: RequestOptions) => APIPromise<unknown>)(
    input,
    options,
  )
}
export function headersFor(
  raw: string,
  now = Math.floor(Date.now() / 1000),
  serial = v.platformId,
) {
  const nonce = 'mock-nonce'
  const signature = sign(
    'sha256',
    Buffer.from(now + '\n' + nonce + '\n' + raw + '\n'),
    v.platformPrivateKey,
  ).toString('base64')
  return {
    'Wechatpay-Timestamp': String(now),
    'Wechatpay-Serial': serial,
    'Wechatpay-Nonce': nonce,
    'Wechatpay-Signature': signature,
    'Request-ID': 'req-1',
    'Content-Type': 'application/json',
    'Set-Cookie': 'not-for-users',
  }
}
export function reply(value: unknown, status = 200, now?: number, serial?: string) {
  const raw = value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value)
  return new Response(status === 204 ? null : raw, {
    status,
    headers: headersFor(raw, now, serial),
  })
}

export function verifyRequest(req: TransportRequest, mchId = v.mchId) {
  const auth = req.headers.Authorization!
  assert.match(auth, /^WECHATPAY2-SHA256-RSA2048 /)
  const pairs = Object.fromEntries(
    Array.from(auth.matchAll(/(\w+)="([^"]+)"/g), (m) => [m[1]!, m[2]!]),
  )
  assert.equal(pairs.mchid, mchId)
  assert.equal(pairs.serial_no, v.merchantSerialNo)
  assert.match(pairs.timestamp!, /^\d+$/)
  assert.match(pairs.nonce_str!, /^[0-9a-f]{32}$/)
  const message = [
    req.method,
    req.target,
    pairs.timestamp,
    pairs.nonce_str,
    req.body?.toString() ?? '',
    '',
  ].join('\n')
  assert(
    verify(
      'sha256',
      Buffer.from(message),
      v.merchantPublicKey,
      Buffer.from(pairs.signature!, 'base64'),
    ),
    '请求签名与预期的请求正文或路径不匹配',
  )
  return pairs
}
