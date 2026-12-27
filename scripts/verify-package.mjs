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
import { verifyEntityDeclarations } from '../tests/package/entity-declarations.mjs'
import { entities, products } from '../tests/package/entities.mjs'
import { declarationTests } from '../tests/package/v3-paths.mjs'

const examples = [
  'merchant.ts',
  'notifications.ts',
  'channels.ts',
  'bills.ts',
  'security.ts',
  'combine.ts',
  'profit-sharing.ts',
  'sharing-receivers.ts',
  'sharing-returns.ts',
  'sharing-notifications.ts',
  'transfers.ts',
  'transfer-authorization.ts',
  'transfer-receipts.ts',
  'transfer-notifications.ts',
  'ecommerce-applications.ts',
  'ecommerce-cancellations.ts',
  'ecommerce-subject-changes.ts',
  'ecommerce-payments.ts',
  'ecommerce-sharing.ts',
  'ecommerce-subsidies.ts',
  'ecommerce-refunds.ts',
  'ecommerce-notifications.ts',
  'ecommerce-balances.ts',
  'ecommerce-withdrawals.ts',
  'ecommerce-withdrawal-notification.ts',
  'ecommerce-bills.ts',
  'ecommerce-overseas.ts',
  'favor.ts',
  'marketing.ts',
  'busi-favor.ts',
  'business-circle.ts',
  'smart-guide.ts',
  'marketing-notifications.ts',
  'marketing-launches.ts',
  'invoice-merchants.ts',
  'invoice-issue.ts',
  'invoice-cards.ts',
  'invoice-download.ts',
  'invoice-notifications.ts',
  'medical-orders.ts',
  'medical-frontend.ts',
  'medical-refunds.ts',
  'medical-notifications.ts',
  'medical-one-code.ts',
  'pay-score-orders.ts',
  'pay-score-frontend.ts',
  'mobile-plus.ts',
  'parking.ts',
  'traffic-frontend.ts',
  'traffic-refunds.ts',
  'parking-reminders.ts',
  'parking-fee.ts',
  'traffic-notifications.ts',
  'gold-plan.ts',
  'delivery-plans.ts',
  'product-coupons.ts',
  'product-images.ts',
  'product-stocks.ts',
  'product-stock-bundles.ts',
  'product-users.ts',
  'product-frontend.ts',
  'product-notifications.ts',
  'brand-applications.ts',
  'brand-cards.ts',
  'brand-stores.ts',
  'brand-sharing.ts',
  'brand-members.ts',
  'brand-notifications.ts',
  'brand-frontend.ts',
  'brand-assets.ts',
  'member-card-rights.ts',
  'sub-applications.ts',
  'sub-settlement.ts',
  'merchant-subscription.ts',
  'partner-media.ts',
  'inactive-verifications.ts',
  'partner-banks.ts',
  'complaint-query.ts',
  'complaint-notifications.ts',
  'complaint-images.ts',
  'complaint-actions.ts',
  'v2-profit-sharing.ts',
  'v2-short-url.ts',
  'papay-notify.ts',
  'opening-confirmations.ts',
  'pay-gift.ts',
  'legacy-cancellation.ts',
  'legacy-violation.ts',
  'legacy-violation-address.ts',
  'v2-mini-red-packet.ts',
  'v2-bank-transfers.ts',
  'v2-papay.ts',
  'v2-papay-frontend.ts',
  'v2-papay-notifications.ts',
  'legacy-batches.ts',
  'v2-launch.ts',
  'v2-sandbox.ts',
  'x402.ts',
  'v3-entities.ts',
  'v2-entities.ts',
  'x402-entities.ts',
]
const dir = mkdtempSync(join(tmpdir(), 'wechatpay-pack-'))
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
try {
  execFileSync('pnpm', ['pack', '--pack-destination', dir], { stdio: 'inherit' })
  const file = join(
    dir,
    readdirSync(dir).find((x) => x.endsWith('.tgz')),
  )
  const members = execFileSync('tar', ['-tzf', file], { encoding: 'utf8' }).trim().split('\n')
  for (const path of members) {
    if (examples.some((example) => path === 'package/examples/' + example)) continue
    assert.match(
      path,
      /^package\/(?:(?:README|CHANGELOG|API)\.md|package\.json|LICENSE|dist\/[\w.-]+\.(js|cjs|ts|cts))$/,
    )
  }
  for (const name of ['README.md', 'API.md', 'CHANGELOG.md', 'LICENSE', 'package.json'])
    assert(members.includes('package/' + name), name)
  for (const path of members.filter((path) => path.endsWith('.md'))) {
    const contents = execFileSync('tar', ['-xOzf', file, path], { encoding: 'utf8' })
    for (const [, link] of contents.matchAll(/(?:\]\(|^\[[^\]]+\]:\s+)([^\s)]+)/gm)) {
      if (/^(?:[a-z]+:|#)/i.test(link)) continue
      const target = posix.join(posix.dirname(path), decodeURIComponent(link.split(/[?#]/)[0]))
      assert(members.includes(target), path + ' 引用了未打包的文件 ' + link)
    }
    if (path === 'package/README.md') {
      assert(
        contents.includes('npm install wechatpay-next@' + pkg.version + ' zod@4'),
        '安装命令与打包版本不符',
      )
      assert.doesNotMatch(contents, /^npm install wechatpay-next\s/m)
    }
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
    JSON.parse(readFileSync('tests/fixtures/x402.json', 'utf8')).authorization,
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
  const entries = ['.', './callbacks', './v2', './x402', './v3', ...products.map((p) => './' + p)]
  assert.deepEqual(new Set(Object.keys(manifest.exports)), new Set([...entries, './package.json']))
  const { paths } = JSON.parse(readFileSync('tsconfig.json', 'utf8')).compilerOptions
  for (const name of entries) {
    const publicName = manifest.name + name.slice(1)
    const base = name === '.' ? 'index' : name.slice(2).replaceAll('/', '-')
    const source = name.startsWith('./v3/api/')
      ? './src/generated/' + base + '.ts'
      : './src' + name.slice(1) + '/index.ts'
    assert.deepEqual(paths[publicName], [source], publicName)
    assert(statSync(source).isFile(), publicName + ' 缺少源码')
    assert.deepEqual(manifest.exports[name], {
      import: { types: './dist/' + base + '.d.ts', default: './dist/' + base + '.js' },
      require: { types: './dist/' + base + '.d.cts', default: './dist/' + base + '.cjs' },
    })
    for (const mode of ['import', 'require']) {
      for (const target of Object.values(manifest.exports[name][mode]))
        assert(members.includes('package/' + target.slice(2)), target)
    }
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
  for (const test of [
    'vectors.json',
    'x402.json',
    'routes.jsonl',
    'callback_samples.jsonl',
    'v2-contracts.jsonl',
    'v2-sharing.jsonl',
    'v2-mini-red-packet.jsonl',
    'v2-mini-red-packet-launches.jsonl',
    'v2-bank-transfers.jsonl',
    'v2-papay.jsonl',
    'v2-papay-notifications.jsonl',
    'v2-papay-launches.jsonl',
    'marketing-launches.jsonl',
    'medical-frontend.jsonl',
    'pay-score-frontend.jsonl',
    'traffic-frontend.jsonl',
    'product-frontend.jsonl',
    'brand-frontend.jsonl',
    'contracts.jsonl',
  ])
    copyFileSync('tests/fixtures/' + test, join(cwd, test))
  // 类型测试会相对引用示例。保持目录关系，示例一律取自已安装的归档。
  mkdirSync(join(cwd, 'tests/types'), { recursive: true })
  mkdirSync(join(cwd, 'examples'))
  for (const example of examples)
    copyFileSync(
      join(cwd, 'node_modules/wechatpay-next/examples', example),
      join(cwd, 'examples', example),
    )
  const consumers = []
  // 从实际安装的包中提取首次查单示例，仅补充由应用提供的配置变量。
  const readme = readFileSync(join(cwd, 'node_modules/wechatpay-next/README.md'), 'utf8')
  const first = /## 第一次调用 API v3\n[\s\S]*?```ts\n([\s\S]*?)\n```/.exec(readme)
  assert(first, '缺少 README 首次查单示例')
  writeFileSync(
    join(cwd, 'readme.mts'),
    'declare const mchId: string, appId: string, merchantSerialNo: string, orderNo: string, ' +
      'platformKeyId: string, platformPemPath: string, merchantKeyPath: string\n' +
      first[1],
  )
  consumers.push('readme.mts')
  for (const test of readdirSync('tests/types').filter((name) => name.endsWith('.ts'))) {
    const target = join('tests/types', test.replace(/\.ts$/, '.mts'))
    copyFileSync(join('tests/types', test), join(cwd, target))
    consumers.push(target)
  }
  copyFileSync('tests/package/mixed.mts', join(cwd, 'mixed.mts'))
  copyFileSync('tests/package/entries.mjs', join(cwd, 'entries.mjs'))
  writeFileSync(join(cwd, 'entities.json'), JSON.stringify(entities))
  run(process.execPath, ['--import', resolve('tests/guard.mjs'), 'entries.mjs', pkg.version])
  writeFileSync(
    join(cwd, 'consumer.cts'),
    `import W = require('wechatpay-next')
import C = require('wechatpay-next/callbacks')
import V2 = require('wechatpay-next/v2')
import X = require('wechatpay-next/x402')
declare const dev: X.X402ClientOptions
declare const params: X.X402PreorderParams
const preorder: W.APIPromise<X.X402PreorderResult> = new X.X402Client(dev).preorder(params)
void preorder
declare const v2Options: V2.V2ClientOptions
const legacy: W.PayV2Client = new V2.PayV2Client(v2Options)
void legacy
declare const options: W.ClientOptions
declare const trust: C.NotificationConfig
const p:Promise<W.Transaction>=new W.WeChatPay(options).pay.transactions({out_trade_no:'ORDER01'})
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
    const { wrapper, downstream } = declarationTests()
    verifyEntityDeclarations(cwd)
    for (const name of ['v2-only', 'resources']) {
      const source = readFileSync('tests/package/' + name + '.mts', 'utf8')
      writeFileSync(join(cwd, name + '.mts'), name === 'resources' ? source + wrapper : source)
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
    writeFileSync(
      join(cwd, 'decl/downstream.mts'),
      readFileSync('tests/package/downstream.mts', 'utf8') + downstream,
    )
    consumers.push('decl/downstream.mts')
  }
  run(process.execPath, [
    ...compiler,
    '--noEmit',
    ...consumers,
    'mixed.mts',
    'consumer.cts',
    ...examples.map((name) => 'node_modules/wechatpay-next/examples/' + name),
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
