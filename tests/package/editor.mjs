import assert from 'node:assert/strict'
import { join } from 'node:path'
import ts from 'typescript'

/**
 * 用有效的消费端代码检查已安装包的类型提示。
 * @param {string} dir
 * @param {'mts' | 'cts'} extension
 */
export function verifyEditor(dir, extension) {
  const file = join(dir, 'editor.' + extension)
  const imports =
    extension === 'mts'
      ? "import * as SDK from 'wechatpay-next'\nimport * as C from 'wechatpay-next/callbacks'"
      : "import SDK = require('wechatpay-next')\nimport C = require('wechatpay-next/callbacks')"
  const code = `${imports}
declare const config: SDK.ClientOptions
declare const trust: C.NotificationConfig
declare const source: SDK.RefundSource
declare const promotion: SDK.Promotion
declare const selector: SDK.TransactionGetParams
declare const close: SDK.TransactionCloseParams
void [source.amount, promotion.amount, selector.out_trade_no, close.out_trade_no]
const app=new SDK.WeChatPay(config)
const call=app.transactions.get({ out_trade_no: 'X' }, { timeout: 500 })
call.withResponse().then(({data})=>data.trade_state)
const notify=new C.Notifications(trust)
notify.parse({scenario:'payment',rawBody:Buffer.alloc(0),headers:{}}).then(e=>e.plaintext.amount.total)
const partner=new SDK.PartnerClient(config)
partner.transactions.get({ sub_mchid: '123', transaction_id: 'TX' }).then(order=>order.sp_mchid)
notify.parse({scenario:'partner_payment',rawBody:Buffer.alloc(0),headers:{}}).then(ev=>ev.plaintext.sub_mchid)
declare const v2config: SDK.V2ClientOptions
const v2=new SDK.PayV2Client(v2config)
v2.transactions.get({ out_trade_no: 'TEST1234' }).then(result=>result.trade_state)
`
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    types: ['node'],
    strict: true,
    skipLibCheck: true,
  }
  const service = ts.createLanguageService({
    ...ts.sys,
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    getCompilationSettings: () => options,
    getCurrentDirectory: () => dir,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    getScriptFileNames: () => [file],
    getScriptVersion: (path) => (path === file ? String(code.length) : '1'),
    getScriptSnapshot(path) {
      const source = path === file ? code : ts.sys.readFile(path)
      if (source !== undefined) return ts.ScriptSnapshot.fromString(source)
    },
  })
  /** @param {string} prefix */
  function position(prefix) {
    const index = code.indexOf(prefix)
    assert.notEqual(index, -1, prefix)
    return index + prefix.length
  }
  /**
   * @param {string} prefix
   * @param {string[]} expected
   * @param {string[]} [excluded]
   */
  function completions(prefix, expected, excluded = []) {
    const list = service.getCompletionsAtPosition(file, position(prefix), {})?.entries ?? []
    const names = new Set(list.map((item) => item.name))
    for (const item of expected) assert(names.has(item), prefix + ' missing ' + item)
    for (const item of excluded) assert(!names.has(item), prefix + ' unexpected ' + item)
  }
  /**
   * @param {string} prefix
   * @param {RegExp} pattern
   */
  function hover(prefix, pattern) {
    const info = service.getQuickInfoAtPosition(file, position(prefix))
    assert.match(ts.displayPartsToString(info?.documentation), pattern, prefix)
  }
  try {
    assert.deepEqual(
      service.getSemanticDiagnostics(file).map((d) => d.messageText),
      [],
    )
    completions('app.', ['transactions', 'refunds', 'frontend'], ['request'])
    completions('app.transactions.', ['get', 'close', 'native', 'jsapi'])
    completions('transactions.get({ ', ['out_trade_no', 'transaction_id'], ['mchid'])
    completions("'X' }, { ", ['timeout', 'maxRetries', 'signal'])
    completions('call.', ['withResponse', 'then'])
    completions('=>data.', ['trade_state', 'amount', 'out_trade_no'])
    completions('e.plaintext.', ['transaction_id', 'amount', 'payer'])
    completions('partner.transactions.get({ ', ['sub_mchid'], ['sp_mchid', 'mchid'])
    completions("sub_mchid: '123', ", ['out_trade_no', 'transaction_id'], ['sp_mchid', 'mchid'])
    completions('order=>order.', ['sp_mchid', 'sub_mchid', 'sp_appid', 'sub_appid'], ['mchid'])
    completions('ev.plaintext.', ['sp_mchid', 'sub_mchid', 'payer'])
    completions('v2.', ['transactions', 'refunds', 'bills', 'notifications', 'work'])
    completions('v2.transactions.', ['get', 'close', 'prepay', 'micropay', 'reverse'])
    completions(
      'v2.transactions.get({ ',
      ['out_trade_no', 'transaction_id', 'sub_mch_id'],
      ['sign', 'mch_id'],
    )
    completions('result=>result.', ['out_trade_no', 'trade_state', 'sign'])
    hover('app.transactions.', /查单/)
    hover("'X' }, { ", /毫秒/)
    hover('call.', /复用/)
    hover('notify.', /验证/)
    hover('source.', /出资金额.*分/)
    hover('promotion.', /优惠券面额.*分/)
    hover('selector.', /二选一/)
    hover('close.', /^商户订单号。$/)
  } finally {
    service.dispose()
  }
}
