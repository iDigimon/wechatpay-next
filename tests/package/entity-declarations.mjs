import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { entities } from './entities.mjs'

const sessions = {
  v3: {
    Client: [
      'frontend',
      'frontend.payment',
      'frontend.chooseWXPay',
      'frontend.transfer',
      'frontend.medicalPayment',
    ],
    PartnerClient: [
      'frontend',
      'frontend.payment',
      'frontend.chooseWXPay',
      'frontend.medicalPayment',
    ],
  },
  v2: {
    Notifications: ['parse', 'acknowledge', 'reject'],
    Client: [
      'frontend',
      'frontend.payment',
      'frontend.papay',
      'notifications',
      'notifications.parse',
    ],
    PartnerClient: [
      'frontend',
      'frontend.payment',
      'frontend.papay',
      'notifications',
      'notifications.parse',
    ],
  },
}

function sources(path, name) {
  const types = [`import type * as SDK from 'wechatpay-next/${path}'`]
  const wrapper = []
  const downstream = [`import * as api from './${name}.mjs'`]
  for (const [owner, methods] of Object.entries({ ...entities[path], ...sessions[path] })) {
    const local = 'source' + owner
    types.push(`declare const ${local}: SDK.${owner}`)
    for (const method of methods) {
      const key = owner + '_' + method.replaceAll('.', '_')
      wrapper.push(`export const ${key} = ${local}.${method}`)
      downstream.push(`api.${key} satisfies typeof ${local}.${method}`)
    }
  }
  if (path === 'v3') {
    downstream.push(
      "api.Client_frontend_payment({channel:'jsapi',prepay_id:'PREPAY'}) satisfies Promise<SDK.JsapiPayment>",
      "api.PartnerClient_frontend_payment({channel:'jsapi',sub_appid:'wxsub',prepay_id:'PREPAY'}) satisfies Promise<SDK.JsapiPayment>",
      "api.Client_frontend_medicalPayment({} as SDK.MedicalOrder, {channel:'jsapi'}) satisfies Promise<SDK.MedicalPaymentLaunchResult<'jsapi'>>",
      "api.PartnerClient_frontend_medicalPayment({} as SDK.PartnerMedicalOrder, {channel:'miniapp'}) satisfies Promise<SDK.MedicalPaymentLaunchResult<'miniapp'>>",
    )
  }
  if (path === 'v2') {
    downstream.push(
      "const purchase = {out_trade_no:'ORDER123',body:'订单',notify_url:'https://example.test/notify',total_fee:100,spbill_create_ip:'127.0.0.1'}",
      "api.OrderAPI_create({...purchase,trade_type:'NATIVE',product_id:'item'}) satisfies SDK.APIPromise<{code_url:string}>",
      "api.PartnerOrderAPI_create({...purchase,trade_type:'JSAPI',sub_mch_id:'1900000222',sub_appid:'wxSub',sub_openid:'payer'}) satisfies SDK.APIPromise<{sub_mch_id:string,prepay_id:string}>",
    )
  }
  return {
    wrapper: [...types, ...wrapper].join('\n'),
    downstream: [...types, ...downstream].join('\n'),
  }
}

function compiler(dir) {
  const options = {
    module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts'],
    types: ['node'],
    strict: true,
    exactOptionalPropertyTypes: true,
    declaration: true,
    emitDeclarationOnly: true,
    outDir: join(dir, 'decl'),
  }
  const host = ts.createCompilerHost(options)
  host.getCurrentDirectory = () => dir
  // 所有测试使用同一份安装包和编译选项。仅缓存依赖的语法树，避免重复解析。
  const parsed = new Map()
  const { getSourceFile } = host
  host.getSourceFile = (file, ...args) => {
    if (!file.includes('/node_modules/')) return getSourceFile(file, ...args)
    if (!parsed.has(file)) parsed.set(file, getSourceFile(file, ...args))
    return parsed.get(file)
  }
  return { host, options }
}

// 每个入口分别建立封装库及其下游的 TypeScript 程序。合并程序会使根入口或其他
// 产品的导出掩盖单独使用时的不可命名类型，尤其是解构后再导出的方法。
function check({ host, options }, source, declaration) {
  const program = ts.createProgram([source], options, host)
  const diagnostics = []
  for (const file of declaration ? [source, declaration] : [source]) {
    const input = program.getSourceFile(file)
    assert(input, file)
    diagnostics.push(
      ...program.getSyntacticDiagnostics(input),
      ...program.getSemanticDiagnostics(input),
    )
  }
  if (!declaration && !diagnostics.length) {
    const result = program.emit(program.getSourceFile(source))
    diagnostics.push(...result.diagnostics)
    if (!diagnostics.length) assert(!result.emitSkipped, source)
  }
  if (diagnostics.length) assert.fail(ts.formatDiagnostics(diagnostics.slice(0, 8), host))
}

export function verifyEntityDeclarations(dir) {
  const context = compiler(dir)
  for (const path of ['v3', ...Object.keys(entities)]) {
    const name = 'isolated-' + path.replaceAll('/', '-')
    const source = join(dir, name + '.mts')
    const declaration = join(dir, 'decl', name + '.d.mts')
    const consumer = join(dir, 'decl', name + '-consumer.mts')
    const { wrapper, downstream } = sources(path, name)
    writeFileSync(source, wrapper)
    check(context, source)
    assert.doesNotMatch(readFileSync(declaration, 'utf8'), /node_modules|\/dist\/|__#private/)
    writeFileSync(consumer, downstream)
    check(context, consumer, declaration)
  }
}
