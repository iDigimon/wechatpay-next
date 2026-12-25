import assert from 'node:assert/strict'

// 独立维护端点、调用策略和成功响应的最低要求。必须在写入任一生成文件之前检查。
export function checkV2Contracts(routes, lines) {
  const fixtures = lines('tests/fixtures/v2-contracts.jsonl')
  const expected = new Map(fixtures.map((contract) => [contract.name, contract]))
  assert.equal(expected.size, fixtures.length, 'V2 预期中有重复操作')
  assert.deepEqual(new Set(routes.map(({ name }) => name)), new Set(expected.keys()), 'V2 操作列表')
  for (const route of routes) {
    const contract = expected.get(route.name)
    for (const field of ['path', 'profile', 'cert', 'algorithm', 'response']) {
      assert.equal(route[field], contract[field], route.name + '.' + field)
    }
    for (const item of [route, contract]) {
      assert.equal(
        new Set(item.required).size,
        item.required.length,
        route.name + '.required 有重复字段',
      )
    }
    for (const key of new Set([...contract.required, ...route.required])) {
      assert.equal(
        route.required.includes(key),
        contract.required.includes(key),
        route.name + '.' + key,
      )
    }
  }
}
