import assert from 'node:assert/strict'

// 独立核对每个接口和通知所用的模型，以及继承展开后的关键字段与必填性。
export function checkV3Resources(operations, callbacks, definitions, contracts) {
  const routes = new Map()
  const scenarios = new Map()
  const models = new Set()
  for (const { model, resource, routes: ids = [], scenario, original, fields } of contracts) {
    assert(!models.has(model), model + ' 的响应预期重复')
    models.add(model)
    if (model === 'Buffer') {
      assert(resource === 'imageStream' && !scenario && fields.length === 0)
      for (const id of ids) {
        assert(
          !routes.has(id) && operations.some((op) => op.id === id && op.verify === resource),
          id,
        )
        routes.set(id, model)
      }
      continue
    }
    const definition = definitions[model]
    assert(definition?.open, model + ' 缺少响应模型')
    assert.equal(definition.resource, resource, model + '.$resource')
    for (const field of fields) assert(Object.hasOwn(definition.fields, field), model + '.' + field)
    for (const id of ids) {
      assert(!routes.has(id), id + ' 的响应预期重复')
      routes.set(id, model)
    }
    if (scenario) {
      // 品牌会员的同一模板回调地址承载多种明文，以 original_type 进一步区分。
      const key = original ? scenario + '.' + original : scenario
      assert(!scenarios.has(key), key + ' 的响应预期重复')
      scenarios.set(key, model)
    }
  }
  for (const { id, status, result } of operations) {
    assert.equal(result, status === 204 || status === 202 ? 'void' : routes.get(id), id + '.result')
    if (result !== 'void' && result !== 'Buffer')
      assert(definitions[result].resource, result + '.$resource')
  }
  const matched = new Set()
  for (const { scenario, original, model } of callbacks) {
    const key = scenarios.has(scenario) ? scenario : scenario + '.' + original
    assert.equal(model, scenarios.get(key), key + '.model')
    matched.add(key)
    assert(definitions[model].resource, model + '.$resource')
  }
  assert.deepEqual(matched, new Set(scenarios.keys()), '存在未覆盖的通知预期')
}
