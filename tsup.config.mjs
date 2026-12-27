import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

const entry = {
  index: 'src/index.ts',
  callbacks: 'src/callbacks/index.ts',
  v2: 'src/v2/index.ts',
  v3: 'src/v3/index.ts',
  x402: 'src/x402/index.ts',
}
// 产品子路径使用显式导出，构建时统一指向扁平产物。
const manifest = createRequire(import.meta.url)('./package.json')
for (const path of Object.keys(manifest.exports)) {
  if (!path.startsWith('./v3/api/')) continue
  const name = path.slice(2).replaceAll('/', '-')
  if (Object.hasOwn(entry, name)) throw new Error('构建入口重名 ' + name)
  entry[name] = 'src/generated/' + name + '.ts'
}
export default defineConfig([
  {
    entry,
    platform: 'node',
    // 由包自身的公开入口读取发布版本，避免把开发依赖和脚本打入运行时代码。
    esbuildOptions(options) {
      options.external = ['wechatpay-next/package.json']
    },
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
        // ESM 声明也引用同一份 .d.cts，避免私有成员产生两套不兼容的类。
        const types = ["export * from './" + name + ".cjs'"]
        if (Object.hasOwn(runtime, 'default')) {
          const alias = names.find((key) => runtime[key] === runtime.default)
          if (!alias) throw new Error(name + ' 的默认导出缺少对应的命名导出')
          lines.push('export default sdk.default')
          types.push('export { ' + alias + " as default } from './" + name + ".cjs'")
        }
        await writeFile('dist/' + name + '.d.ts', types.join('\n') + '\n')
        await writeFile('dist/' + name + '.js', lines.join('\n') + '\n')
      }
    },
  },
  { entry, format: ['cjs'], dts: { only: true } },
])
