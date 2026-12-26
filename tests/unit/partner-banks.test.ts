import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APIError,
  PartnerClient,
  PermissionError,
  RequestValidationError,
  ResponseValidationError,
  type TransportRequest,
} from '../../src/index.js'
import { refreshBanks, refreshBranches } from '../../examples/partner-banks.js'
import { config, reply, verifyRequest } from '../helpers.js'

const identity = {
  bank_alias: '测试银行',
  bank_alias_code: '00123456',
  account_bank: '其他银行',
  account_bank_code: 1099,
}
const bank = { ...identity, need_bank_branch: true }
const branch = { bank_branch_name: '测试银行东城支行', bank_branch_id: '000001' }
const page = { total_count: 1, count: 1, offset: 0, links: {}, data: [bank] }
const city = { city_code: 10, bank_alias_code: identity.bank_alias_code }
const branchPage = { ...page, ...identity, data: [branch] }
const base = '/v3/capital/capitallhh/banks/'

test('银行列表仅限普通服务商，分页、城市及银行别名编码错误时不发送请求', async () => {
  let sends = 0
  const transport = {
    async send() {
      sends++
      return reply({})
    },
  }
  for (const partnerType of ['channel', 'bank', 'payment_institution', 'platform'] as const) {
    const { banks } = new PartnerClient({ ...config, partnerType, transport }).capital.capitalLhh
    await assert.rejects(banks.personalBanking({ limit: 1 }), PermissionError)
    await assert.rejects(banks.corporateBanking({ limit: 1 }), PermissionError)
    await assert.rejects(banks.branches({ ...city, limit: 1 }), PermissionError)
  }
  const { banks } = new PartnerClient({ ...config, transport }).capital.capitalLhh
  for (const bad of [
    {},
    { limit: 0 },
    { limit: -1 },
    { limit: '1' },
    { limit: 0.5 },
    { limit: 1, offset: -1 },
    { limit: 1, offset: Number.MAX_SAFE_INTEGER + 1 },
    { limit: 1, offset: '0' },
    { limit: 1, sub_mchid: '1' },
  ]) {
    await assert.rejects(banks.personalBanking(bad as never), RequestValidationError)
    await assert.rejects(banks.corporateBanking(bad as never), RequestValidationError)
    await assert.rejects(banks.branches({ ...city, ...bad } as never), RequestValidationError)
  }
  for (const bank_alias_code of ['', 'a1', '1/2', 123, '1'.repeat(33), undefined])
    await assert.rejects(
      banks.branches({ ...city, limit: 1, bank_alias_code } as never),
      RequestValidationError,
    )
  for (const city_code of [0, 0.1, '10', undefined])
    await assert.rejects(
      banks.branches({ ...city, limit: 1, city_code } as never),
      RequestValidationError,
    )
  assert.equal(sends, 0)
})

test('拒收分页错位、条数矛盾、无效银行与其他城市或别名的支行，兼容无数据的空页', async () => {
  let value: unknown
  const { banks } = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return value instanceof Response ? value : reply(value)
      },
    },
  }).capital.capitalLhh
  const limit = 1
  for (const patch of [
    { offset: 1 },
    { total_count: 0 },
    { count: 0 },
    { count: 2, total_count: 2, data: [bank, bank] },
    { data: undefined },
    { links: undefined },
    { links: { next: 'x'.repeat(2049) } },
    { data: [{ ...bank, need_bank_branch: 1 }] },
    { data: [{ ...bank, bank_alias_code: 'A' }] },
    { data: [{ ...bank, account_bank_code: '1099' }] },
  ]) {
    value = { ...page, ...patch }
    await assert.rejects(banks.personalBanking({ limit }), ResponseValidationError)
    await assert.rejects(banks.corporateBanking({ limit }), ResponseValidationError)
  }
  value = { ...page, offset: 1 }
  await assert.rejects(banks.personalBanking({ limit, offset: 1 }), ResponseValidationError)
  for (const patch of [
    { offset: 1 },
    { city_code: 11 },
    { bank_alias_code: '123456' },
    { count: 0 },
    { data: [bank] },
    { data: [{ ...branch, bank_branch_id: '1'.repeat(65) }] },
  ]) {
    value = { ...branchPage, ...patch }
    await assert.rejects(banks.branches({ ...city, limit }), ResponseValidationError)
  }
  value = { count: 0, total_count: 0, offset: 0, links: { next: '', prev: '' } }
  assert.deepEqual(await banks.corporateBanking({ limit }), value)
  value = reply({ code: 'NOT_FOUND', message: '查询结果为空' }, 404)
  await assert.rejects(
    banks.branches({ ...city, limit }),
    (e) => e instanceof APIError && e.code === 'NOT_FOUND',
  )
})

test('示例按实际条数翻页并保留城市编码和别名前导零，忽略返回的分页链接，逐页独立签名', async () => {
  const links = { next: 'https://example.invalid/redirect' }
  const secondBank = { ...bank, bank_alias_code: '002', need_bank_branch: false }
  const secondBranch = { ...branch, bank_branch_id: '000002' }
  const snapshots = [
    { ...page, total_count: 2, links },
    { ...page, total_count: 2, offset: 1, data: [secondBank] },
    page,
    { ...branchPage, total_count: 2, links },
    { ...branchPage, total_count: 2, offset: 1, data: [secondBranch] },
  ]
  const requests: TransportRequest[] = []
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send(req) {
        requests.push(req)
        return reply(snapshots.shift())
      },
    },
  })
  assert.deepEqual(await refreshBanks(partner, 'ACCOUNT_TYPE_PRIVATE'), [bank, secondBank])
  assert.deepEqual(await refreshBanks(partner, 'ACCOUNT_TYPE_BUSINESS'), [bank])
  assert.deepEqual(await refreshBranches(partner, secondBank, 10), [])
  assert.deepEqual(await refreshBranches(partner, bank, 10), [branch, secondBranch])
  assert.deepEqual(
    requests.map(({ target }) => target),
    [
      base + 'personal-banking?offset=0&limit=100',
      base + 'personal-banking?offset=1&limit=100',
      base + 'corporate-banking?offset=0&limit=100',
      base + '00123456/branches?city_code=10&offset=0&limit=100',
      base + '00123456/branches?city_code=10&offset=1&limit=100',
    ],
  )
  for (const req of requests) {
    verifyRequest(req)
    assert.equal(req.method, 'GET')
    assert.equal(req.body, undefined)
  }
})

test('银行快照变化、空页没有进展或支行所属银行变化时中止刷新', async () => {
  const pages = [
    { ...page, total_count: 2 },
    { ...page, total_count: 3, offset: 1 },
    { ...page, count: 0, data: [] },
    { ...branchPage, account_bank_code: 1098 },
  ]
  const partner = new PartnerClient({
    ...config,
    transport: {
      async send() {
        return reply(pages.shift())
      },
    },
  })
  await assert.rejects(refreshBanks(partner, 'ACCOUNT_TYPE_BUSINESS'), /变化/)
  await assert.rejects(refreshBanks(partner, 'ACCOUNT_TYPE_PRIVATE'), /中断/)
  await assert.rejects(refreshBranches(partner, bank, 10), /银行/)
  assert.equal(pages.length, 0)
})
