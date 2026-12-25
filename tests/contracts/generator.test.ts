import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

test('契约检查拒绝缺失操作、错误路由、重试策略、缺失变体和过期代码', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-contract-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['src/generated', 'spec', 'tests/fixtures', 'API.md']) {
    cpSync(path, join(cwd, path), { recursive: true })
  }
  function check() {
    return spawnSync(process.execPath, [resolve('scripts/generate.mjs'), '--check'], {
      cwd,
      encoding: 'utf8',
    })
  }
  const base = check()
  assert.equal(base.status, 0, base.stderr)
  const spec = 'spec/B1.jsonl'
  const cases: [string, (s: string) => string][] = [
    [spec, (s) => s.slice(s.indexOf('\n') + 1)],
    [spec, (s) => s.replace('/out-trade-no/', '/id/')],
    [spec, (s) => s.replace('"retry":true,', '')],
    [spec, (s) => s.replace('"result":"TransactionById"', '"result":"Transaction"')],
    [
      'spec/callback_contracts.jsonl',
      (s) => s.replace('"model":"PaidTransaction"', '"model":"Transaction"'),
    ],
    ['spec/v2.jsonl', (s) => s.replace('/pay/unifiedorder', '/pay/orderquery')],
    ['spec/v2.jsonl', (s) => s.replace('"cert":true', '"cert":false')],
    [
      'tests/fixtures/routes.jsonl',
      (s) =>
        s
          .split('\n')
          .filter((line) => !line.includes('"variant":"miniapp"'))
          .join('\n'),
    ],
    ['tests/fixtures/frontend.jsonl', (s) => s.split('\n')[0]!],
    ['tests/fixtures/callback_samples.jsonl', (s) => s.slice(s.indexOf('\n') + 1)],
    ['src/generated/api.ts', (s) => s + '// drift\n'],
  ]
  for (const [file, mutate] of cases) {
    const path = join(cwd, file)
    const original = readFileSync(path, 'utf8')
    const next = mutate(original)
    assert.notEqual(next, original)
    writeFileSync(path, next)
    const result = check()
    assert.equal(result.status, 1, file)
    assert.match(result.stderr, /AssertionError/, file)
    writeFileSync(path, original)
  }
})

test('非法规则、响应类别和关键字段缺失在生成前报出具体位置，不写入半成品', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-models-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['spec', 'tests/fixtures']) cpSync(path, join(cwd, path), { recursive: true })
  const file = join(cwd, 'spec/models.json')
  const original = readFileSync(file, 'utf8')
  for (const [model, key, value] of [
    ['NativePrepayParams', 'attach?', 'string:typo'],
    ['NativePrepayParams', 'attach?', 'string:0'],
    ['NativePrepayParams', 'attach?', 'string:1:2'],
    ['NativePrepayParams', 'attach?', 'string:9007199254740992'],
    ['NativePrepayParams', '$resource', 'prepay'],
    ['OrderAmount', 'total', 'positive:42'],
    ['OrderAmount', 'currency?', []],
    ['OrderAmount', 'currency?', ['CNY', 'CNY']],
    ['OrderAmount', 'currency?', ['CNY', 1]],
    ['OrderDetail', 'goods_detail?', 'Unknown[]'],
    ['OrderDetail', 'goods_detail?', 'OrderDetail[]'],
    ['TransactionGetParams', '$oneOf', ['invalid', 'transaction_id']],
    ['Transaction', '$resource', undefined],
    ['PartnerTransaction', '$resource', 'transaction'],
    ['Refund', '$resource', 'unknown'],
    ['JsapiPrepayResponse', 'prepay_id', undefined],
    ['TransactionById', 'transaction_id', undefined],
    ['PartnerTransaction', 'sub_mchid', undefined],
    ['PartnerPaidTransaction', 'amount', undefined],
    ['Refund', 'refund_id', undefined],
    ['RefundAmount', 'settlement_refund', undefined],
    ['PartnerRefundNotificationData', 'sub_mchid', undefined],
    [
      'PartnerJsapiPrepayParams',
      '$requires',
      { parent: 'payer', key: 'missing', required: 'sub_appid' },
    ],
  ] as const) {
    const spec = JSON.parse(original)
    const shape = spec.input[model] ?? spec.output[model]
    shape[key] = value
    writeFileSync(file, JSON.stringify(spec))
    const output = spawnSync(process.execPath, [resolve('scripts/generate.mjs')], {
      cwd,
      encoding: 'utf8',
    })
    assert.equal(output.status, 1, JSON.stringify(value))
    assert(output.stderr.includes(model + '.' + key.replace(/\?$/, '')), output.stderr)
    assert.throws(() => readFileSync(join(cwd, 'src/generated/models.ts')), { code: 'ENOENT' })
  }
})
