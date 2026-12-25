import { execFileSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const name = 'wechatpay-next'

// 发布作业不安装依赖。按 SemVer 2.0 比较，忽略构建信息，数字标识不转浮点数。
function parse(version) {
  const match =
    typeof version === 'string' &&
    /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(
      version,
    )
  if (!match) throw new Error('无效的 SemVer 版本')
  const parts = [...match.slice(1, 4), ...(match[4]?.split('.') ?? [])]
  return parts.map((part) => {
    if (/^0\d+$/.test(part)) throw new Error('SemVer 数字标识不能有前导零')
    return /^\d+$/.test(part) ? BigInt(part) : part
  })
}

export function compareVersions(left, right) {
  const a = parse(left)
  const b = parse(right)
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue
    if (typeof a[i] !== typeof b[i]) return typeof a[i] === 'bigint' ? -1 : 1
    return a[i] < b[i] ? -1 : 1
  }
  // 核心版本相同时，正式版优先于预发布版。预发布标识的共同前缀相同时，较长者优先。
  return a.length === 3 || b.length === 3 ? b.length - a.length : a.length - b.length
}

async function metadata() {
  const res = await fetch('https://registry.npmjs.org/' + name, {
    headers: { Accept: 'application/vnd.npm.install-v1+json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error('读取 npm 元数据失败，HTTP ' + res.status)
  return res.json()
}

function currentVersion(pkg, tag) {
  const tags = pkg?.['dist-tags']
  const versions = pkg?.versions
  if (
    pkg?.name !== name ||
    !tags ||
    typeof tags !== 'object' ||
    Array.isArray(tags) ||
    !versions ||
    typeof versions !== 'object' ||
    Array.isArray(versions)
  )
    throw new Error('npm 返回的包信息无效')
  // 只有已有包和 latest 均有效、且确实没有 next 键时，才允许首次发布 next。
  for (const key of new Set(['latest', tag])) {
    if (key === 'next' && !Object.hasOwn(tags, key)) continue
    const value = tags[key]
    parse(value)
    if (versions[value]?.version !== value) throw new Error('npm 渠道版本不在已发布列表中')
  }
  return tags[tag]
}

export async function checkRelease(
  { stage, tag, version, manifest },
  read = metadata,
  wait = sleep,
) {
  if (!['before', 'after'].includes(stage) || !['latest', 'next'].includes(tag))
    throw new Error('无效的发布阶段或渠道')
  if (manifest.name !== name || manifest.version !== version)
    throw new Error('归档中的包名或版本与本次发布不符')
  if (parse(version).length > 3 && tag === 'latest') throw new Error('预发布版本不能发布到 latest')

  if (stage === 'before') {
    const pkg = await read()
    const current = currentVersion(pkg, tag)
    if (current !== undefined && compareVersions(version, current) <= 0)
      throw new Error(`${tag} 已是 ${current}，拒绝发布 ${version}，补发旧版本请使用独立维护标签`)
    if (Object.hasOwn(pkg.versions, version)) throw new Error('该版本已在 npm 发布')
    return
  }

  for (let attempt = 1; ; attempt++) {
    try {
      const current = currentVersion(await read(), tag)
      if (current !== version) throw new Error(`${tag} 当前指向 ${current}，预期为 ${version}`)
      return
    } catch (error) {
      if (attempt === 4) throw error
      await wait(10_000)
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 4) throw new Error('应提供发布阶段和唯一的归档文件')
  const [, , stage, file] = process.argv
  const manifest = JSON.parse(
    execFileSync('tar', ['-xOzf', file, 'package/package.json'], { encoding: 'utf8' }),
  )
  await checkRelease({
    stage,
    tag: process.env.DIST_TAG,
    version: process.env.GITHUB_REF_NAME?.replace(/^v/, ''),
    manifest,
  })
}
