import assert from 'node:assert/strict'

// 独立核对每个接口和通知所用的模型，以及继承展开后的关键字段与必填性。
export function checkV3Resources(operations, callbacks, definitions, contracts) {
  const routes = new Map()
  const scenarios = new Map()
  const models = new Set()
  for (const { model, resource, routes: ids = [], scenario, fields } of contracts) {
    assert(!models.has(model), model + ' 的响应预期重复')
    models.add(model)
    const definition = definitions[model]
    assert(definition?.open, model + ' 缺少响应模型')
    assert.equal(definition.resource, resource, model + '.$resource')
    for (const field of fields) assert(Object.hasOwn(definition.fields, field), model + '.' + field)
    for (const id of ids) {
      assert(!routes.has(id), id + ' 的响应预期重复')
      routes.set(id, model)
    }
    if (scenario) {
      assert(!scenarios.has(scenario), scenario + ' 的响应预期重复')
      scenarios.set(scenario, model)
    }
  }
  for (const { id, status, result } of operations) {
    assert.equal(result, status === 204 ? 'void' : routes.get(id), id + '.result')
    if (result !== 'void') assert(definitions[result].resource, result + '.$resource')
  }
  for (const { scenario, model } of callbacks) {
    assert.equal(model, scenarios.get(scenario), scenario + '.model')
    assert(definitions[model].resource, model + '.$resource')
  }
}
