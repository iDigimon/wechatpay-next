import assert from 'node:assert/strict'
import WeChatPay, {
  type APIPromise,
  type PartnerClientOptions,
  PartnerClient as LegacyPartnerClient,
} from '../src/index.js'
import { Client, PartnerClient, V3Credentials } from '../src/v3/index.js'
import { config, run } from './helpers.js'
import expected from './fixtures/v3-entities.json' with { type: 'json' }

type Settings = Pick<PartnerClientOptions, 'partnerType' | 'transport' | 'onRequest' | 'maxRetries'>
type Call = (id: string, params: Record<string, unknown>) => APIPromise<unknown>
const credentials = new V3Credentials(config)
const products = new Map<string, Record<string, new (client: Client | PartnerClient) => object>>()
// 预期的实体和方法独立于实现生成，用同一套报文验证两种公开调用路径。
for (const target of Object.values(expected)) {
  const [product] = target.split('.')
  assert(product)
  if (!products.has(product))
    products.set(
      product,
      await import('../src/generated/v3-api-' + product.replaceAll('/', '-') + '.js'),
    )
}
const byId: Record<string, string> = expected

export function caller(
  entry: '资源树' | '业务类',
  role: 'merchant' | 'partner',
  settings: Settings,
): Call {
  if (entry === '资源树') {
    const Legacy = role === 'merchant' ? WeChatPay : LegacyPartnerClient
    const client = new Legacy({ ...config, ...settings })
    return (id, params) => run(client, id, params)
  }
  const Owner = role === 'merchant' ? Client : PartnerClient
  const client = new Owner({ credentials, ...settings })
  return (id, params) => {
    const [product, entity, method] = byId[id]!.split('.')
    assert(product && entity && method, id)
    const Entity = products.get(product)?.[entity]
    assert(Entity, id)
    // 刻意解构调用，保留实例身份。
    const call = Reflect.get(new Entity(client), method)
    assert.equal(typeof call, 'function', id)
    return call(params)
  }
}
