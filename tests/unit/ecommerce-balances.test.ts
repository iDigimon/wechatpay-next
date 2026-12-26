import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  SignatureError,
  type TransportRequest,
} from '../../src/index.js'
import { config, reply, verifyRequest } from '../helpers.js'
import { balanceTotal, readEcommerceBalances } from '../../examples/ecommerce-balances.js'

const sub_mchid = '1900000109'
const date = '2026-12-24'
const today = new Date('2026-12-24T16:00:00Z')
const basic = { account_type: 'BASIC' } as const
const seller = { sub_mchid }
const deposit = { sub_mchid, account_type: 'DEPOSIT' } as const
const balance = { available_amount: 100, pending_amount: 0 }
const subBalance = { ...balance, sub_mchid }

function mock(...responses: unknown[]) {
  const calls: TransportRequest[] = []
  const { appId: _, ...merchant } = config
  const transport = {
    async send(request: TransportRequest) {
      calls.push(request)
      const row = responses.shift()
      return row instanceof Response ? row : reply(row)
    },
  }
  const platform = new PartnerClient({ ...merchant, partnerType: 'platform', transport })
  const provider = new PartnerClient({ ...merchant, transport })
  return {
    calls,
    platform,
    api: platform,
    provider,
  }
}

test('平台和二级商户余额仅限平台商户，GET 不需要应用标识或请求体', async () => {
  const { calls, provider, platform } = mock(balance, balance, subBalance, subBalance)
  for (const request of [
    provider.merchant.fund.balance.get(basic),
    provider.merchant.fund.dayEndBalance(basic),
    provider.ecommerce.fund.balance.get(seller),
    provider.ecommerce.fund.endDayBalance({ ...seller, date }),
  ])
    await assert.rejects(request, PermissionError)
  assert.equal(calls.length, 0)
  assert.deepEqual(await readEcommerceBalances(platform, sub_mchid, date, today), {
    platformNow: balance,
    platformEnd: balance,
    sellerNow: subBalance,
    sellerEnd: subBalance,
  })
  assert.deepEqual(
    calls.map((x) => x.target),
    [
      '/v3/merchant/fund/balance/BASIC',
      '/v3/merchant/fund/dayendbalance/BASIC?date=2026-12-24',
      '/v3/ecommerce/fund/balance/1900000109?account_type=BASIC',
      '/v3/ecommerce/fund/enddaybalance/1900000109?date=2026-12-24&account_type=BASIC',
    ],
  )
  for (const call of calls) {
    assert.equal(call.method, 'GET')
    assert.equal(call.body, undefined)
    verifyRequest(call)
  }
})

test('日终使用真实日历日期，二级商户必填日期且只接受 BASIC 和 DEPOSIT', async () => {
  const { api, calls } = mock(balance, balance, { ...subBalance, account_type: 'FEES' }, subBalance)
  for (const bad of [
    '2026-02-29',
    '2024-02-30',
    '0000-01-01',
    '2026-04-31',
    '2026-2-02',
    '26-12-01',
    '2026-01-01T00:00:00Z',
    null,
  ]) {
    await assert.rejects(
      api.merchant.fund.dayEndBalance({ ...basic, date: bad } as never),
      RequestValidationError,
    )
    await assert.rejects(
      api.ecommerce.fund.endDayBalance({ ...seller, date: bad } as never),
      RequestValidationError,
    )
  }
  for (const bad of [{}, { account_type: 'DEPOSIT' }, { ...basic, sub_mchid }, { ...basic, date }])
    await assert.rejects(api.merchant.fund.balance.get(bad as never), RequestValidationError)
  for (const bad of [
    seller,
    { ...seller, date, account_type: 'FEES' },
    { ...seller, date, account_type: 'OPERATION' },
    { date },
    { sub_mchid: '../x', date },
  ])
    await assert.rejects(api.ecommerce.fund.endDayBalance(bad as never), RequestValidationError)
  for (const bad of [
    {},
    { ...seller, sp_mchid: '123' },
    { ...seller, date },
    { ...seller, account_type: 'UNKNOWN' },
  ])
    await assert.rejects(api.ecommerce.fund.balance.get(bad as never), RequestValidationError)
  assert.equal(calls.length, 0)
  await api.merchant.fund.dayEndBalance({ account_type: 'OPERATION', date: '2024-02-29' })
  await api.merchant.fund.dayEndBalance({ account_type: 'FEES' })
  await api.ecommerce.fund.balance.get({ ...seller, account_type: 'FEES' })
  await api.ecommerce.fund.endDayBalance({ ...deposit, date })
  assert.equal(calls[1]!.target, '/v3/merchant/fund/dayendbalance/FEES')
  assert.equal(calls.length, 4)
})

test('签名正确也要核对余额、二级商户、账户类型和回显日期，保留未知扩展字段', async () => {
  for (const bad of [
    {},
    { available_amount: -1 },
    { available_amount: 0.1 },
    { available_amount: '1' },
    { available_amount: Number.MAX_SAFE_INTEGER + 1 },
    { ...balance, pending_amount: -1 },
    subBalance,
    { ...balance, sub_appid: 'wxOther' },
    { ...balance, sp_mchid: '9' },
    { ...balance, account_type: 'OPERATION' },
    { ...balance, date: 'bad' },
    { ...balance, date: '2026-12-23' },
  ])
    await assert.rejects(
      mock(bad).api.merchant.fund.dayEndBalance({ ...basic, date }),
      ResponseValidationError,
    )
  for (const bad of [
    balance,
    { ...subBalance, sub_mchid: '191' },
    { ...subBalance, account_type: 'UNKNOWN' },
    { ...subBalance, account_type: 'BASIC' },
    { ...subBalance, mchid: sub_mchid },
  ])
    await assert.rejects(mock(bad).api.ecommerce.fund.balance.get(deposit), ResponseValidationError)
  for (const account_type of ['DEPOSIT', 'OPERATION', 'FEES'])
    await assert.rejects(
      mock({ ...subBalance, account_type }).api.ecommerce.fund.endDayBalance({ ...seller, date }),
      ResponseValidationError,
    )
  const extra = { ...subBalance, account_type: 'DEPOSIT', extension: true }
  assert.deepEqual(await mock(extra).api.ecommerce.fund.balance.get(seller), extra)
  const tampered = reply(balance)
  tampered.headers.set('Wechatpay-Signature', 'bad')
  await assert.rejects(mock(tampered).api.merchant.fund.balance.get(basic), SignatureError)
})

test('对账示例按北京时间截取过去 90 个账务日，未返回不可用余额时不推算总额', async () => {
  const { platform, calls } = mock(balance, balance, subBalance, subBalance)
  for (const invalid of ['2026-12-25', '2026-09-25', '2026-12-26', '2026-11-31', 'bad'])
    await assert.rejects(readEcommerceBalances(platform, sub_mchid, invalid, today), RangeError)
  assert.equal(calls.length, 0)
  await readEcommerceBalances(platform, sub_mchid, '2026-09-26', today)
  assert.equal(calls.length, 4)
  assert.equal(balanceTotal({ available_amount: 1 }), undefined)
  assert.equal(balanceTotal(balance), 100n)
  assert.equal(
    balanceTotal({ available_amount: Number.MAX_SAFE_INTEGER, pending_amount: 2 }),
    9007199254740993n,
  )
})
