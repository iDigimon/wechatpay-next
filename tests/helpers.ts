import { readFileSync } from 'node:fs'
import { sign, verify } from 'node:crypto'
import assert from 'node:assert/strict'
import type {
  ClientOptions,
  PartnerClient,
  RequestOptions,
  TransportRequest,
  WeChatPay,
} from '../src/index.js'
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
  role: 'merchant' | 'partner'
  method: string
  status: number
  retry: boolean
}>('contracts')
export const routes = lines<{
  id: string
  params: Record<string, unknown>
  variant: string
  target: string
  body: Record<string, unknown> | null
  success: Record<string, unknown> | null
  failure: { body: { code: string; message: string }; status: number }
}>('routes')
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
export function run(
  client: Pick<WeChatPay | PartnerClient, 'transactions' | 'refunds'>,
  id: string,
  input: Record<string, unknown>,
  options?: RequestOptions,
) {
  switch (id.replace(/^v3\.partner\./, 'v3.')) {
    case 'v3.transactions.getByOutTradeNo':
    case 'v3.transactions.getByTransactionId':
      return client.transactions.get(input as never, options)
    case 'v3.transactions.close':
      return client.transactions.close(input as never, options)
    case 'v3.transactions.native.prepay':
      return client.transactions.native.prepay(input as never, options)
    case 'v3.transactions.jsapi.prepay':
      return client.transactions.jsapi.prepay(input as never, options)
    case 'v3.refunds.create':
      return client.refunds.create(input as never, options)
    case 'v3.refunds.get':
      return client.refunds.get(input as never, options)
    default:
      throw new Error('未知操作')
  }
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
  )
  return pairs
}
