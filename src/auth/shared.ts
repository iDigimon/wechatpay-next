import { randomBytes } from 'node:crypto'

export interface Sources {
  now: () => number
  nonce: () => string
}
export const systemSources: Sources = {
  now: () => Math.floor(Date.now() / 1000),
  nonce: () => randomBytes(16).toString('hex'),
}

export function validMerchant(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9]{1,32}$/.test(value)
}

export function validAppId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,32}$/.test(value)
}

export function decodeBase64(text: string) {
  const bytes = Buffer.from(text, 'base64')
  if (!text || bytes.toString('base64') !== text) throw new Error('无效编码')
  return bytes
}
