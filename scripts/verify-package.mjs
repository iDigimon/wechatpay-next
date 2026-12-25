import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  statSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, delimiter, join, resolve } from 'node:path'
import { strict as assert } from 'node:assert'
import { verifyEditor } from '../tests/package/editor.mjs'

const dir = mkdtempSync(join(tmpdir(), 'wechatpay-pack-'))
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
try {
  execFileSync('pnpm', ['pack', '--pack-destination', dir], { stdio: 'inherit' })
  const file = join(
    dir,
    readdirSync(dir).find((x) => x.endsWith('.tgz')),
  )
  const members = execFileSync('tar', ['-tzf', file], { encoding: 'utf8' }).trim().split('\n')
  for (const path of members)
    assert.match(
      path,
      /^package\/(?:(?:README|CHANGELOG|API)\.md|package\.json|LICENSE|dist\/[\w.-]+\.(js|cjs|ts|cts))$/,
    )
  for (const name of ['README.md', 'API.md', 'CHANGELOG.md', 'LICENSE', 'package.json'])
    assert(members.includes('package/' + name), name)
  const archive = execFileSync('tar', ['-xOzf', file], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  })
  const fixture = JSON.parse(readFileSync('tests/fixtures/vectors.json', 'utf8'))
  for (const marker of [
    process.cwd(),
    'BEGIN PRIVATE KEY',
    'BEGIN RSA PRIVATE KEY',
    fixture.apiV3Key,
    fixture.getSignature,
  ])
    assert(!archive.includes(marker), '压缩包包含本地路径或测试凭据')
  const manifest = JSON.parse(
    execFileSync('tar', ['-xOzf', file, 'package/package.json'], { encoding: 'utf8' }),
  )
  for (const key of ['name', 'version', 'engines', 'dependencies', 'peerDependencies', 'exports'])
    assert.deepEqual(manifest[key], pkg[key])
  assert.equal(manifest.engines.node, '>=22.0.0')
  for (const name of ['.', './callbacks'])
    for (const mode of ['import', 'require']) {
      for (const target of Object.values(manifest.exports[name][mode]))
        assert(members.includes('package/' + target.slice(2)), target)
    }
  verifyConsumer(file, 3, 'zod@3.23.0')
  // 同时验证默认安装时 npm 能自动补齐 Zod 4。
  verifyConsumer(file, 4)
  console.log(manifest.name, manifest.version, statSync(file).size, 'bytes packed')
  console.log('SHA256', createHash('sha256').update(readFileSync(file)).digest('hex'))
  if (process.env.WECHATPAY_PACK_DIR) {
    mkdirSync(process.env.WECHATPAY_PACK_DIR, { recursive: true })
    copyFileSync(file, join(process.env.WECHATPAY_PACK_DIR, basename(file)))
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}

function verifyConsumer(file, major, ...dependencies) {
  const cwd = join(dir, 'zod-' + major)
  mkdirSync(cwd)
  const run = (cmd, args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' })
  writeFileSync(join(cwd, 'package.json'), '{"private":true,"type":"module"}')
  run('npm', [
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--prefer-offline',
    file,
    '@types/node@22',
    ...dependencies,
  ])
  const require = createRequire(join(cwd, 'package.json'))
  const version = require('zod/package.json').version
  assert.equal(Number(version.split('.')[0]), major)
  assert.equal(
    createRequire(require.resolve('wechatpay-next')).resolve('zod'),
    require.resolve('zod'),
  )
  console.log('Testing installed consumer with Zod', version)
  copyFileSync('tests/package/consumer.mjs', join(cwd, 'consumer.mjs'))
  for (const test of ['vectors.json', 'routes.jsonl', 'callback_samples.jsonl'])
    copyFileSync('tests/fixtures/' + test, join(cwd, test))
  copyFileSync('tests/types/usage.ts', join(cwd, 'consumer.mts'))
  writeFileSync(
    join(cwd, 'consumer.cts'),
    `import W = require('wechatpay-next')
import C = require('wechatpay-next/callbacks')
declare const options: W.ClientOptions
declare const trust: C.NotificationConfig
const p:Promise<W.Transaction>=new W.WeChatPay(options).transactions.get({out_trade_no:'ORDER01'})
const callback=new C.Notifications(trust)
void callback
void p
`,
  )

  run(process.execPath, [
    resolve('node_modules/typescript/bin/tsc'),
    '--strict',
    '--exactOptionalPropertyTypes',
    '--noEmit',
    '--target',
    'ES2022',
    '--module',
    'NodeNext',
    '--lib',
    'ES2022',
    'consumer.mts',
    'consumer.cts',
  ])
  verifyEditor(cwd, 'mts')
  verifyEditor(cwd, 'cts')
  for (const node of new Set([
    process.execPath,
    ...(process.env.WECHATPAY_TEST_NODES ?? '').split(delimiter).filter(Boolean),
  ])) {
    run(node, ['--import', resolve('tests/guard.mjs'), 'consumer.mjs'])
  }
}
