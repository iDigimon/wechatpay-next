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
import { basename, delimiter, join, posix, resolve } from 'node:path'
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
      /^package\/(?:(?:README|CHANGELOG|API)\.md|package\.json|LICENSE|examples\/(?:merchant|notifications)\.ts|dist\/[\w.-]+\.(js|cjs|ts|cts))$/,
    )
  for (const name of ['README.md', 'API.md', 'CHANGELOG.md', 'LICENSE', 'package.json'])
    assert(members.includes('package/' + name), name)
  for (const path of members.filter((path) => path.endsWith('.md'))) {
    const contents = execFileSync('tar', ['-xOzf', file, path], { encoding: 'utf8' })
    for (const [, link] of contents.matchAll(/(?:\]\(|^\[[^\]]+\]:\s+)([^\s)]+)/gm)) {
      if (/^(?:[a-z]+:|#)/i.test(link)) continue
      const target = posix.join(posix.dirname(path), decodeURIComponent(link.split(/[?#]/)[0]))
      assert(members.includes(target), path + ' 引用了未打包的文件 ' + link)
    }
    if (path === 'package/README.md') assert.match(contents, /^npm install wechatpay-next zod@4$/m)
  }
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
  for (const name of ['.', './callbacks', './v2'])
    for (const mode of ['import', 'require']) {
      for (const target of Object.values(manifest.exports[name][mode]))
        assert(members.includes('package/' + target.slice(2)), target)
    }
  const current = createRequire(import.meta.url)('zod/package.json').version
  for (const version of new Set(['3.23.0', '4.0.0', current])) verifyConsumer(file, version)
  // 保留一次无显式 peer 的安装，核实 npm 自动解析。
  verifyConsumer(file)
  console.log(manifest.name, manifest.version, statSync(file).size, 'bytes packed')
  console.log('SHA256', createHash('sha256').update(readFileSync(file)).digest('hex'))
  if (process.env.WECHATPAY_PACK_DIR) {
    mkdirSync(process.env.WECHATPAY_PACK_DIR, { recursive: true })
    copyFileSync(file, join(process.env.WECHATPAY_PACK_DIR, basename(file)))
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}

function verifyConsumer(file, expected) {
  const cwd = join(dir, expected ?? 'default')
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
    ...(expected ? ['zod@' + expected] : []),
  ])
  const require = createRequire(join(cwd, 'package.json'))
  const version = require('zod/package.json').version
  if (expected) assert.equal(version, expected)
  else assert.equal(Number(version.split('.')[0]), 4)
  assert.equal(
    createRequire(require.resolve('wechatpay-next')).resolve('zod'),
    require.resolve('zod'),
  )
  console.log('Testing installed consumer with Zod', version)
  copyFileSync('tests/package/consumer.mjs', join(cwd, 'consumer.mjs'))
  for (const test of ['vectors.json', 'routes.jsonl', 'callback_samples.jsonl'])
    copyFileSync('tests/fixtures/' + test, join(cwd, test))
  // 类型测试会相对引用示例。保持目录关系，示例一律取自已安装的归档。
  mkdirSync(join(cwd, 'tests/types'), { recursive: true })
  mkdirSync(join(cwd, 'examples'))
  for (const example of ['merchant.ts', 'notifications.ts'])
    copyFileSync(
      join(cwd, 'node_modules/wechatpay-next/examples', example),
      join(cwd, 'examples', example),
    )
  const consumers = []
  for (const test of readdirSync('tests/types').filter((name) => name.endsWith('.ts'))) {
    const target = join('tests/types', test.replace(/\.ts$/, '.mts'))
    copyFileSync(join('tests/types', test), join(cwd, target))
    consumers.push(target)
  }
  copyFileSync('tests/package/mixed.mts', join(cwd, 'mixed.mts'))
  copyFileSync('tests/package/entries.mjs', join(cwd, 'entries.mjs'))
  run(process.execPath, ['entries.mjs', pkg.version])
  writeFileSync(
    join(cwd, 'consumer.cts'),
    `import W = require('wechatpay-next')
import C = require('wechatpay-next/callbacks')
import V2 = require('wechatpay-next/v2')
declare const v2Options: V2.V2ClientOptions
const legacy: W.PayV2Client = new V2.PayV2Client(v2Options)
void legacy
declare const options: W.ClientOptions
declare const trust: C.NotificationConfig
const p:Promise<W.Transaction>=new W.WeChatPay(options).transactions.get({out_trade_no:'ORDER01'})
const callback=new C.Notifications(trust)
void callback
void p
`,
  )

  const compiler = [
    resolve('node_modules/typescript/bin/tsc'),
    '--strict',
    '--exactOptionalPropertyTypes',
    '--target',
    'ES2022',
    '--module',
    'NodeNext',
    '--lib',
    'ES2022',
  ]
  // 单独验证封装库的声明生成。下游只读取生成的声明，不能回退到原始 .mts。
  if (!expected) {
    for (const name of ['v2-only', 'resources']) {
      copyFileSync('tests/package/' + name + '.mts', join(cwd, name + '.mts'))
      run(process.execPath, [
        ...compiler,
        '--declaration',
        '--emitDeclarationOnly',
        '--outDir',
        'decl',
        name + '.mts',
      ])
      const declaration = readFileSync(join(cwd, 'decl', name + '.d.mts'), 'utf8')
      assert.doesNotMatch(declaration, /node_modules|\/dist\/|__#private/)
    }
    copyFileSync('tests/package/downstream.mts', join(cwd, 'decl/downstream.mts'))
    consumers.push('decl/downstream.mts')
  }
  run(process.execPath, [
    ...compiler,
    '--noEmit',
    ...consumers,
    'mixed.mts',
    'consumer.cts',
    'node_modules/wechatpay-next/examples/merchant.ts',
    'node_modules/wechatpay-next/examples/notifications.ts',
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
