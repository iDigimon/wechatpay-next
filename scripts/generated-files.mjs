import assert from 'node:assert/strict'
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'

// 所有输出都已在内存中生成。先写同一文件系统下的临时文件，再逐一替换。
export function replaceOutputs(outputs) {
  const files = Array.from(outputs, ([path, content]) => {
    const previous = lstatSync(path, { throwIfNoEntry: false })
    assert(!previous || previous.isFile(), path + ' 必须是普通文件')
    return { path, content, previous }
  })
  const temp = mkdtempSync('.wechatpay-gen-')
  const rollbackErrors = []
  let replaced = 0
  try {
    for (const [i, { path, content, previous }] of files.entries()) {
      writeFileSync(temp + '/new-' + i, content)
      if (previous) copyFileSync(path, temp + '/old-' + i)
    }
    mkdirSync('src/generated', { recursive: true })
    for (const [i, { path }] of files.entries()) {
      renameSync(temp + '/new-' + i, path)
      replaced++
    }
  } catch (error) {
    while (replaced > 0) {
      const i = --replaced
      const { path, previous } = files[i]
      const backup = temp + '/old-' + i
      try {
        if (previous) renameSync(backup, path)
        else rmSync(path, { force: true })
      } catch (cause) {
        const action = previous ? `从 ${backup} 恢复 ${path}` : `移除新增文件 ${path}`
        rollbackErrors.push(new Error(action + ' 失败', { cause }))
      }
    }
    if (rollbackErrors.length)
      throw new AggregateError(
        [error, ...rollbackErrors],
        '生成失败且回滚不完整，已保留临时目录 ' + temp,
      )
    throw error
  } finally {
    if (!rollbackErrors.length) rmSync(temp, { recursive: true, force: true })
  }
}
