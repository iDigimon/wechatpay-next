import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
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
    ['"refund_id",', '', 'secapi.pay.refund.refund_id'],
    ['"refund_id",', '"refund_id","refund_id",', 'secapi.pay.refund.required'],
    ['"profile":"redPacket"', '"profile":"standard"', 'mmpaymkttransfers.sendRedPack.profile'],
    ['"method":"GET"', '"method":"POST"', 'papay.h5EntrustWeb.method'],
    ['"format":"xml"', '"format":"json"', 'papay.h5EntrustWeb.format'],
    ['"profile":"papayOrder"', '"profile":"standard"', 'pay.contractOrder.profile'],
    ['"singleCode":true', '"singleCode":false', 'pay.profitSharingOrderAmountQuery.singleCode'],
    ['"profile":"merchantOnly"', '"profile":"standard"', 'pay.profitSharingQuery.profile'],
    [
      '/secapi/pay/profitsharing","cert":true',
      '/secapi/pay/profitsharing","cert":false',
      'secapi.pay.profitSharing.cert',
    ],
    [
      '"origin":"https://fraud.mch.weixin.qq.com"',
      '"origin":"https://example.com"',
      'risk.getPublicKey.origin',
    ],
    ['"true_name_md5",', '', 'mmpaysptrans.queryBank.true_name_md5'],
    [
      '/mmpaymkttransfers/sendminiprogramhb","cert":true',
      '/mmpaymkttransfers/sendminiprogramhb","cert":false',
      'mmpaymkttransfers.sendMiniProgramHb.cert',
    ],
    ['"short_url"', '"long_url"', 'tools.shortUrl.short_url'],
    ['"doc":"4011936530",', '', 'pay.unifiedOrder.doc'],
    ['"title":"统一下单"', '"title":" "', 'pay.unifiedOrder.title'],
    ['/pay/unifiedorder', '/pay/unifiedorderr', 'pay.unifiedOrder.path'],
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

test('生成器在检查和写入模式下都拒绝路径漂移，渲染或替换失败保留已有产物', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-outputs-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['spec', 'tests/fixtures', 'src/generated', 'API.md'])
    cpSync(path, join(cwd, path), { recursive: true })
  const file = join(cwd, 'spec/v2.jsonl')
  const spec = readFileSync(file, 'utf8')
  const outputs = [
    'API.md',
    ...readdirSync(join(cwd, 'src/generated')).map((name) => 'src/generated/' + name),
  ]
  for (const path of outputs) writeFileSync(join(cwd, path), 'original ' + path)
  const failure = (expected: string, args: string[] = [], options: string[] = []) => {
    const result = spawnSync(
      process.execPath,
      [...options, resolve('scripts/generate.mjs'), ...args],
      {
        cwd,
        encoding: 'utf8',
      },
    )
    assert.equal(result.status, 1, result.stderr)
    assert(result.stderr.includes(expected), result.stderr)
    for (const path of outputs)
      assert.equal(readFileSync(join(cwd, path), 'utf8'), 'original ' + path)
    assert(!readdirSync(cwd).some((name) => name.startsWith('.wechatpay-gen-')))
  }
  writeFileSync(file, spec.replace('/pay/unifiedorder', '/pay/unifiedorderr'))
  failure('pay.unifiedOrder.path', ['--check'])
  failure('pay.unifiedOrder.path')
  writeFileSync(file, spec.replace('"doc":"4011936530",', ''))
  failure('pay.unifiedOrder.doc')
  writeFileSync(file, spec.replace('"title":"统一下单",', ''))
  failure('pay.unifiedOrder.title')
  writeFileSync(file, spec)
  const samplePath = join(cwd, 'tests/fixtures/v2-sharing.jsonl')
  const samples = readFileSync(samplePath, 'utf8')
  writeFileSync(samplePath, samples.replace('"unsplit_amount"', '"other_amount"'))
  failure('pay.profitSharingOrderAmountQuery.unsplit_amount')
  writeFileSync(samplePath, samples)
  const stale = join(cwd, 'src/generated/stale.ts')
  writeFileSync(stale, '// existing')
  failure('stale.ts')
  assert.equal(readFileSync(stale, 'utf8'), '// existing')
  rmSync(stale)
  // 只在子进程内让最后一个文件的替换失败，覆盖前六个文件的回滚。
  writeFileSync(
    join(cwd, 'fail.mjs'),
    `
    import fs from 'node:fs'
    import { syncBuiltinESMExports } from 'node:module'
    const rename = fs.renameSync
    fs.renameSync = (from, to) => {
      if (to === 'API.md') throw new Error('simulated write failure')
      rename(from, to)
    }
    syncBuiltinESMExports()
  `,
  )
  failure('simulated write failure', [], ['--import', './fail.mjs'])
})

test('回滚遇到错误仍恢复其他文件，保留未恢复的备份并报告原始错误及路径', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-rollback-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['first.ts', 'locked.ts', 'API.md'])
    writeFileSync(join(cwd, path), 'original ' + path)
  const moduleUrl = new URL('../../scripts/generated-files.mjs', import.meta.url)
  const script = `
    import fs from 'node:fs'
    import { syncBuiltinESMExports } from 'node:module'
    import { replaceOutputs } from ${JSON.stringify(moduleUrl.href)}
    const rename = fs.renameSync
    fs.renameSync = (from, to) => {
      if (to === 'API.md') throw new Error('write failed')
      if (to === 'locked.ts' && from.includes('/old-')) throw new Error('restore failed')
      rename(from, to)
    }
    syncBuiltinESMExports()
    replaceOutputs(new Map(['first.ts', 'added.ts', 'locked.ts', 'API.md'].map(p => [p, 'new'])))
  `
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', script], {
    cwd,
    encoding: 'utf8',
  })
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /Error: write failed/)
  assert.match(result.stderr, /Error: restore failed/)
  const [temp] = readdirSync(cwd).filter((name) => name.startsWith('.wechatpay-gen-'))
  assert(temp)
  assert(result.stderr.includes(temp + '/old-2'))
  assert(result.stderr.includes('locked.ts'))
  assert.equal(readFileSync(join(cwd, temp, 'old-2'), 'utf8'), 'original locked.ts')
  assert.equal(readFileSync(join(cwd, 'locked.ts'), 'utf8'), 'new')
  assert.equal(readFileSync(join(cwd, 'first.ts'), 'utf8'), 'original first.ts')
  assert.equal(readFileSync(join(cwd, 'API.md'), 'utf8'), 'original API.md')
  assert(!existsSync(join(cwd, 'added.ts')))
})
