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
