import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

const entry = { index: 'src/index.ts', callbacks: 'src/callbacks/index.ts' }
export default defineConfig([
  {
    entry,
    platform: 'node',
    target: 'node22',
    format: ['cjs'],
    splitting: true,
    clean: true,
    // 两种模块格式共享运行时，保证错误类和 APIPromise 的 instanceof 一致。
    async onSuccess() {
      const require = createRequire(import.meta.url)
      for (const name of Object.keys(entry)) {
        const runtime = require('./dist/' + name + '.cjs')
        const names = Object.keys(runtime).filter((key) => key !== 'default')
        const lines = [
          "import sdk from './" + name + ".cjs'",
          'export const { ' + names.join(', ') + ' } = sdk',
        ]
        if (Object.hasOwn(runtime, 'default')) lines.push('export default sdk.default')
        await writeFile('dist/' + name + '.js', lines.join('\n') + '\n')
      }
    },
  },
  { entry, format: ['esm', 'cjs'], dts: { only: true } },
])
