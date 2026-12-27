import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ConfigurationError,
  RequestValidationError,
  ResponseValidationError,
  WeChatPay,
  APIPromise,
  PartnerClient as LegacyPartner,
} from '../../src/index.js'
import { Client, PartnerClient, V3Credentials } from '../../src/v3/index.js'
import { OrderAPI, PartnerOrderAPI } from '../../src/generated/v3-api-pay.js'
import { config, query, reply, routes, unpaid, verifyRequest } from '../helpers.js'

test('服务商新旧查单对服务商和子应用的用户标识都限制为 128 个字符', async () => {
  const row = routes.find((r) => r.id === 'v3.partner.transactions.getByOutTradeNo')!
  let payer: Record<string, string>
  const transport = {
    async send() {
      return reply({ ...row.success, sub_appid: 'wxSub', payer })
    },
  }
  const legacy = new LegacyPartner({ ...config, transport })
  const modern = new PartnerClient({ credentials: new V3Credentials(config), transport })
  for (const lookup of [legacy.pay.partner.transactions, new PartnerOrderAPI(modern).query]) {
    for (const key of ['sp_openid', 'sub_openid']) {
      payer = { [key]: 'A'.repeat(128) }
      assert.deepEqual((await lookup(row.params as never)).payer, payer)
      payer = { [key]: 'A'.repeat(129) }
      await assert.rejects(lookup(row.params as never), ResponseValidationError)
    }
  }
})

test('新旧查单都拒绝歧义 JSON、异常来源与不完整报文，保留合法扩展字段', async () => {
  const raw = JSON.stringify(unpaid)
  const target =
    'https://api.mch.weixin.qq.com/v3/pay/transactions/out-trade-no/' +
    query.out_trade_no +
    '?mchid=' +
    config.mchId
  let response: Response
  const transport = {
    async send() {
      return response
    },
  }
  const session = new Client({ credentials: new V3Credentials(config), transport })
  for (const get of [
    new OrderAPI(session).query,
    new WeChatPay({ ...config, transport }).pay.transactions,
  ]) {
    for (const invalid of [
      reply('{"trade_state":"SUCCESS",' + raw.slice(1)),
      reply('{"extra":[{"id":1,"\\u0069d":2}],' + raw.slice(1)),
      Object.defineProperty(reply(raw), 'url', { value: 'https://example.org/' }),
      Object.defineProperty(reply(raw), 'url', { value: target + '2' }),
    ]) {
      response = invalid
      await assert.rejects(get(query), ResponseValidationError)
    }
    for (const [name, value] of [
      ['content-encoding', 'gzip'],
      ['content-length', String(raw.length + 1)],
    ] as const) {
      response = reply(raw)
      response.headers.set(name, value)
      await assert.rejects(get(query), ResponseValidationError)
    }
    const valid = { ...unpaid, extra: [{ id: '":中文' }, { id: '\\":' }, { '': 0 }] }
    response = Object.defineProperty(reply(valid), 'url', { value: target })
    response.headers.set('content-length', String(Buffer.byteLength(JSON.stringify(valid))))
    assert.deepEqual(await get(query), valid)
  }
})

test('业务类构造时校验会话和角色，拒绝伪造原型及错误客户端', async () => {
  const credentials = new V3Credentials(config)
  let calls = 0
  const transport = {
    async send() {
      calls++
      return reply(unpaid)
    },
  }
  const partner = new PartnerClient({ credentials, transport })
  const client = new Client({ credentials, transport })
  for (const value of [partner, credentials, {}, Object.create(Client.prototype), null]) {
    assert.throws(() => new OrderAPI(value as Client), ConfigurationError)
  }
  assert.throws(() => new PartnerOrderAPI(client as unknown as PartnerClient), ConfigurationError)
  const orders = new OrderAPI(client)
  assert(!('request' in orders))
  for (const params of [{}, { ...query, transaction_id: '123' }]) {
    await assert.rejects(orders.query(params as never), RequestValidationError)
  }
  assert.equal(calls, 0)
})

test('已有客户端逐项迁移，保留解构、身份和操作 ID', async () => {
  const seen: string[] = []
  const legacy = new WeChatPay({
    ...config,
    onRequest: (event) => seen.push(event.operation),
    transport: {
      async send(r) {
        verifyRequest(r)
        return reply(unpaid)
      },
    },
  })
  assert(legacy instanceof Client)
  const orders = new OrderAPI(legacy)
  const { query: read } = orders
  const call = read(query)
  assert(call instanceof APIPromise)
  assert.equal((await call.withResponse()).data, await call)
  assert.deepEqual(await legacy.pay.transactions(query), await call)
  assert.deepEqual(seen, ['v3.transactions.getByOutTradeNo', 'v3.transactions.getByOutTradeNo'])

  const row = routes.find((r) => r.id === 'v3.partner.transactions.getByOutTradeNo')!
  const partner = new LegacyPartner({
    ...config,
    transport: {
      async send(r) {
        assert.equal(r.target, row.target)
        return reply(row.success)
      },
    },
  })
  assert(partner instanceof PartnerClient)
  assert.deepEqual(await new PartnerOrderAPI(partner).query(row.params as never), row.success)
})
