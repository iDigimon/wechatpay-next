import assert from 'node:assert/strict'
import { test } from 'node:test'
import { caller } from '../v3-entries.js'
import { PermissionError } from '../../src/index.js'
import { partnerTypes } from '../../src/core/operation.js'
import { contracts, expectedResponse, routes, successfulResponse } from '../helpers.js'

const partner = contracts.filter((op) => op.role === 'partner')

// 老接口中查单、关单及三种账单允许平台使用普通入口。下单、合单、退款与分账等另有平台专用入口。
// 不从生成代码反推历史接口的准入资格，避免放宽生产规则时同时放宽测试预期。
test('逐项确认早期 31 条伙伴接口的适用身份，其余伙伴接口也必须明确声明资格', () => {
  const shared = new Set([
    'transactions.getByOutTradeNo',
    'transactions.getByTransactionId',
    'transactions.close',
    'bills.trade',
    'bills.fundFlow',
    'bills.subMerchantFundFlow',
  ])
  let count = 0
  for (const { id, partnerTypes: allowed } of partner) {
    assert(allowed?.length, id)
    assert.equal(new Set(allowed).size, allowed.length, id)
    assert(
      allowed.every((role) => partnerTypes.includes(role)),
      id,
    )
    const name = id.replace(/^v3\.partner\./, '')
    if (
      !/^(transactions?|combineTransactions?|refunds|bills|profitSharing|security|certificates)\./.test(
        name,
      )
    )
      continue
    count++
    const expected =
      name === 'security.echo'
        ? partnerTypes
        : shared.has(name)
          ? ['service_provider', 'platform']
          : ['service_provider']
    assert.deepEqual(new Set(allowed), new Set(expected), id)
  }
  assert.equal(count, 31)
})

for (const entry of ['资源树', '业务类'] as const)
  for (const partnerType of partnerTypes) {
    test(entry + ' 合作伙伴 ' + partnerType + ' 逐操作验证权限与选路，拒绝时零发送', async () => {
      for (const op of partner) {
        const { id } = op
        const label = id + ' ' + partnerType
        // 按操作 ID 区分同路径的专用产品入口，优先使用当前身份的入参及响应样例。
        const variants = routes.filter((row) => row.id === id)
        const row =
          variants.find((r) => (r.partnerType ?? 'service_provider') === partnerType) ??
          variants.find((r) => r.variant === 'default') ??
          variants[0]
        assert(row, label)
        let sent = 0
        const observed: string[] = []
        const invoke = caller(entry, 'partner', {
          partnerType,
          onRequest(event) {
            observed.push(event.operation)
          },
          transport: {
            async send(request) {
              sent++
              assert.equal(request.method, op.method, label)
              return successfulResponse(row, op.status)
            },
          },
        })
        const call = invoke(id, row.params)
        if (op.partnerTypes?.includes(partnerType)) {
          assert.deepEqual(await call, expectedResponse(row), label)
          assert.equal(sent, 1, label)
          assert.deepEqual(observed, [id], label)
        } else {
          await assert.rejects(call, PermissionError, label)
          assert.equal(sent, 0, label)
          assert.deepEqual(observed, [], label)
        }
      }
    })
  }
