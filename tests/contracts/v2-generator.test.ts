import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

test('V2 删除退款单号、重复必填字段或改变注入策略时，生成前指出具体操作', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-v2-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['spec', 'tests/fixtures']) cpSync(path, join(cwd, path), { recursive: true })
  const file = join(cwd, 'spec/v2.jsonl')
  const original = readFileSync(file, 'utf8')
  for (const [before, after, expected] of [
    ['"refund_id",', '', 'refunds.create.refund_id'],
    ['"refund_id",', '"refund_id","refund_id",', 'refunds.create.required'],
    ['"profile":"redPacket"', '"profile":"standard"', 'redPackets.send.profile'],
  ] as const) {
    const modified = original.replace(before, after)
    assert.notEqual(modified, original)
    writeFileSync(file, modified)
    const result = spawnSync(process.execPath, [resolve('scripts/generate.mjs')], {
      cwd,
      encoding: 'utf8',
    })
    assert.equal(result.status, 1)
    assert(result.stderr.includes(expected), result.stderr)
    assert.equal(existsSync(join(cwd, 'src/generated')), false)
    assert.equal(existsSync(join(cwd, 'API.md')), false)
  }
})
