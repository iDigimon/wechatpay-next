import assert from 'node:assert/strict'
import { spawnSync, execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const script = 'scripts/check-release.mjs'
const { checkRelease, compareVersions } = await import(
  new URL('../../' + script, import.meta.url).href
)
const name = 'wechatpay-next'

test('安装说明和变更记录与 SDK 版本一致，并保留旧版文档入口', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }
  const readme = readFileSync('README.md', 'utf8')
  const changelog = readFileSync('CHANGELOG.md', 'utf8')
  assert(readme.includes('本文示例适用于 SDK ' + version))
  assert.match(readme, /v1\.0\.0\/README\.md/)
  assert.match(readme, /^pnpm pack --pack-destination package-output$/m)
  assert(readme.includes('wechatpay-next-' + version + '.tgz zod@4'))
  assert(readme.includes('npm install wechatpay-next@' + version + ' zod@4'))
  assert.doesNotMatch(readme, /^npm install wechatpay-next\s/m)
  assert.match(changelog, /^## 1\.0\.0$/m)
  assert.equal(/^## ([^（\s]+)/m.exec(changelog)?.[1], version)
  assert.match(changelog, /^### 从 1\.0\.0 升级$/m)
})

function published(latest: string, next?: string) {
  const tags = next === undefined ? { latest } : { latest, next }
  return {
    name,
    'dist-tags': tags,
    versions: Object.fromEntries(Object.values(tags).map((version) => [version, { version }])),
  }
}
function release(version: string, tag = 'latest', stage = 'before') {
  return { stage, tag, version, manifest: { name, version } }
}

test('发布顺序遵循 SemVer，数字、预发布标识、正式版本与构建信息分别处理', () => {
  const ordered = [
    '0.9.0',
    '0.10.0',
    '0.10.1',
    '1.0.0-9',
    '1.0.0-10',
    '1.0.0-alpha',
    '1.0.0-alpha.1',
    '1.0.0-alpha.beta',
    '1.0.0-beta',
    '1.0.0-beta.2',
    '1.0.0-beta.11',
    '1.0.0-rc.1',
    '1.0.0-rc.9007199254740992',
    '1.0.0-rc.9007199254740993',
    '1.0.0',
  ]
  for (const [i, a] of ordered.entries()) {
    for (const [j, b] of ordered.entries()) {
      assert.equal(Math.sign(compareVersions(a, b)), Math.sign(i - j), a + ' / ' + b)
    }
  }
  assert.equal(compareVersions('1.0.0+build.2', '1.0.0+build.3'), 0)
  for (const invalid of [
    'v1.0.0',
    '1.0',
    '1.01.0',
    '1.0.0-',
    '1.0.0-rc.02',
    '1.0.0-a..b',
    '1.0.0+',
    '',
    null,
  ]) {
    assert.throws(() => compareVersions('1.0.0', invalid), /SemVer/)
  }
})

test('同渠道只允许升级，next 可首次发布，已发布的相同版本不能换渠道重发', async () => {
  const registry = async () => published('1.0.0', '2.0.0-rc.2')
  await checkRelease(release('1.0.1'), registry)
  await checkRelease(release('2.0.0-rc.10', 'next'), registry)
  await checkRelease(release('2.0.0', 'next'), registry)
  await checkRelease(release('1.1.0-beta.1', 'next'), async () => published('1.0.0'))
  for (const item of [
    release('1.0.0'),
    release('0.9.0'),
    release('2.0.0-rc.2', 'next'),
    release('2.0.0-rc.1', 'next'),
  ]) {
    await assert.rejects(checkRelease(item, registry), /独立维护标签/)
  }
  await assert.rejects(checkRelease(release('2.0.0-rc.1'), registry), /预发布/)
  await assert.rejects(
    checkRelease(release('2.0.0'), async () => published('1.0.0', '2.0.0')),
    /已在 npm 发布/,
  )
})

test('发布检查失败时停止，缺少渠道数据或网络失败不能当作首次发布', async () => {
  const registry = published('1.0.0')
  for (const pkg of [
    null,
    {},
    { ...registry, name: 'wrong' },
    { ...registry, versions: {} },
    { ...registry, 'dist-tags': {} },
    { ...registry, 'dist-tags': { latest: 'invalid' } },
    { ...registry, 'dist-tags': { latest: '1.0.0', next: null } },
    { ...registry, 'dist-tags': { latest: '1.0.0', next: '2.0.0-rc.1' } },
  ]) {
    await assert.rejects(checkRelease(release('2.0.0-rc.2', 'next'), async () => pkg))
  }
  let reads = 0
  const unavailable = async () => {
    reads++
    throw new Error('offline')
  }
  for (const invalid of [
    release('1.0.0', 'other'),
    release('1.0.0', 'latest', 'during'),
    { ...release('1.0.0'), version: '2.0.0' },
    { ...release('1.0.0'), manifest: { name: 'wrong', version: '1.0.0' } },
  ])
    await assert.rejects(checkRelease(invalid, unavailable), /无效|不符/)
  assert.equal(reads, 0)
  await assert.rejects(checkRelease(release('2.0.0', 'next'), unavailable), /offline/)
  assert.equal(reads, 1)
})

test('发布后等待 npm 更新目标渠道，持续返回旧版本最终失败', async () => {
  const delays: number[] = []
  const wait = async (ms: number) => delays.push(ms)
  const target = release('1.1.0-rc.2', 'next', 'after')
  const polls = [
    published('1.0.0'),
    published('1.0.0', '1.1.0-rc.1'),
    published('1.0.0', target.version),
  ]
  await checkRelease(target, async () => polls.shift(), wait)
  assert.deepEqual(delays, [10_000, 10_000])
  delays.length = 0
  await assert.rejects(
    checkRelease(
      release('1.1.0', 'latest', 'after'),
      async () => published('1.0.0', '1.1.0'),
      wait,
    ),
    /latest/,
  )
  assert.deepEqual(delays, [10_000, 10_000, 10_000])
})

test('实际发布检查入口读取归档，离线模拟 npm 元数据和失败响应', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'wechatpay-release-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, 'package'))
  writeFileSync(join(cwd, 'package/package.json'), JSON.stringify({ name, version: '1.1.0' }))
  const file = join(cwd, 'test.tgz')
  execFileSync('tar', ['-czf', file, 'package/package.json'], { cwd })
  function run(status: number, tag = 'v1.1.0') {
    const stub =
      'globalThis.fetch = async () => Response.json(' +
      JSON.stringify(published('1.0.0')) +
      ',{status:' +
      status +
      '})'
    return spawnSync(
      process.execPath,
      ['--import', 'data:text/javascript,' + encodeURIComponent(stub), script, 'before', file],
      {
        encoding: 'utf8',
        env: { ...process.env, DIST_TAG: 'latest', GITHUB_REF_NAME: tag },
      },
    )
  }
  const valid = run(200)
  assert.equal(valid.status, 0, valid.stderr)
  assert.match(run(404).stderr, /HTTP 404/)
  assert.match(run(200, 'v1.2.0').stderr, /归档中的包名或版本/)
})

test('主分支和标签均触发验证，按渠道加锁后先检查再发布、确认渠道，最后按确切版本验包', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
  assert(ci.includes("  push:\n    branches: [main]\n    tags: ['**']"))
  const workflow = readFileSync('.github/workflows/release.yml', 'utf8')
  const [body, verify] = workflow.split('\n  verify-published:')
  const publish = body!.split('\n  publish:')[1]!
  const channel = '${{ needs.package.outputs.dist_tag }}'
  assert(publish.includes('group: npm-wechatpay-next-' + channel))
  assert(publish.includes('DIST_TAG: ' + channel))
  assert(publish.includes('\n      queue: max\n      cancel-in-progress: false'))
  const steps = publish.split('\n').filter((line) => line.includes('run: '))
  assert.equal(steps.length, 3)
  assert(steps[0]!.includes('node scripts/check-release.mjs before ./package-output/*.tgz'))
  assert(
    steps[1]!.includes(
      'npm publish ./package-output/*.tgz --access public --tag "$DIST_TAG" --ignore-scripts',
    ),
  )
  assert(steps[2]!.includes('node scripts/check-release.mjs after ./package-output/*.tgz'))
  assert(verify!.includes('needs: publish'))
  assert(verify!.includes('"wechatpay-next@$version"'))
  assert(verify!.includes('node entries.mjs "$version"'))
})
