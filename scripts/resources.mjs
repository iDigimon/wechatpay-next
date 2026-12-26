import assert from 'node:assert/strict'

export const publicName = (operation) => operation.name.replace(/^partner\./, '')

export const isOrderQuery = (name) =>
  /^(?:pay\.(?:partner\.)?transactions|combineTransactions)(?:\.ecommerce)?$/.test(name)

// 路径参数由 params 提供。标明单号类型的片段用于选路，不拆成多个重载入口。
const selectors = new Set([
  'id',
  'out-trade-no',
  'mix-trade-no',
  'out-refund-no',
  'out-bill-no',
  'transfer-bill-no',
  'out-authorization-no',
  'batch-id',
  'out-batch-no',
  'detail-id',
  'out-detail-no',
  'applyment-id',
  'business-code',
  'sub-mchid',
  'out-request-no',
  'withdraw-id',
  'out-apply-no',
])

export function checkResourcePath(op) {
  const segments = op.path.slice('/v3/'.length).split('/')
  const path = segments
    .filter((part, i) => {
      if (!part || part.startsWith('{')) return false
      if (part === 'merchant' && segments[i + 1] === '{merchant_code}') return false
      if (!selectors.has(part.replaceAll('_', '-'))) return true
      return !segments[i + 1]?.startsWith('{') && !op.selector
    })
    .map((s) => s.replace(/[-_]/g, ''))
    .join('.')
  const name = publicName(op)
  assert.match(name, /^[a-z][a-zA-Z0-9]*(?:\.[a-z][a-zA-Z0-9]*)*$/, op.id)
  // 同一路径的增删改查等操作增加方法名。显式动作路径直接保留末段。
  const actions = {
    GET: ['get', 'list', 'download'],
    POST: ['create', 'update', 'apply', 'send', 'set'],
    PUT: ['update'],
    PATCH: ['update'],
    DELETE: ['delete'],
  }
  assert(
    name.toLowerCase() === path ||
      actions[op.method].some((action) => name.toLowerCase() === path + '.' + action),
    op.id + ' 的调用名与路径不一致：' + name + ' / ' + path,
  )
}

function resourceTrees(operations) {
  const node = () => ({ children: new Map(), routes: [] })
  const trees = { merchant: node(), partner: node() }
  for (const operation of operations) {
    assert.equal(
      operation.name.startsWith('partner.'),
      operation.role === 'partner',
      operation.name,
    )
    let branch = trees[operation.role]
    for (const segment of publicName(operation).split('.')) {
      if (!branch.children.has(segment)) branch.children.set(segment, node())
      branch = branch.children.get(segment)
    }
    branch.routes.push(operation)
  }
  return trees
}

export const partnerLabels = {
  service_provider: '普通服务商',
  platform: '平台商户',
  channel: '渠道商',
  bank: '银行',
  payment_institution: '支付机构',
  clearing: '清算机构',
}
const retryPolicy = (route) => (route.retry ? '可显式开启瞬时故障重试' : '不自动重试')

function renderMethod(method, routes, definitions) {
  const first = routes[0]
  assert(routes.every((route) => route.params === first.params))
  const response = [
    ...new Set(
      routes.map((route) =>
        ['void', 'Buffer'].includes(route.result) ? route.result : 'Types.' + route.result,
      ),
    ),
  ].join('|')
  const requestType = `${JSON.stringify(first.name)}: {params:Types.${first.params}, result:${response}}`
  const members = []
  if (routes.length > 1) {
    for (const route of routes) {
      const selector = route.selector ?? route.path.match(/\{(\w+)\}/)?.[1]
      assert(definitions[first.params].oneOf?.includes(selector), route.id)
      members.push(`/** ${route.title}。${retryPolicy(route)}。
         * @see ${route.url}
         */
        ${method}(params: Extract<Types.${first.params}, {${selector}:${definitions[first.params].fields[selector + '?']?.kind === 'int64Id' ? 'string | number' : 'string'}}>, options?:RequestOptions): APIPromise<Types.${route.result}>`)
    }
  }
  const signature = `${method}(params: Types.${first.params}, options?:RequestOptions)`
  const title = routes.map((route) => route.title).join('或')
  const migration = first.id.startsWith('v3.transferBatches.')
    ? '仅限保有旧版权限的普通商户。新转账请使用 fundApp.mchTransfer.transferBills。'
    : first.id.includes('marketing.payGifts.')
      ? '支付有礼旧入口逐步停止新增。新投放请评估投放计划。'
      : first.id.startsWith('v3.partner.ecommerce.legacyCancellations.')
        ? '注销旧流程将逐步下线。新接入优先使用 ecommerce.account.applyCancelWithdraw。'
        : first.id.startsWith('v3.partner.legacyViolationCallbacks.')
          ? '旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。'
          : ''
  const role =
    first.role === 'merchant'
      ? '普通商户'
      : (first.partnerTypes?.map((t) => partnerLabels[t]).join('、') ?? '服务商')
  members.push(`/** ${title}。${role}，${retryPolicy(first)}。${first.status === 202 ? '\n   * HTTP 202 仅表示请求已受理。等待结果通知或使用 newTaxControlFapiao.fapiaoApplications.get 按原申请单核实。' : ''}${first.verify === 'imageStream' ? '\n   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。' : ''}
   ${migration ? '* @deprecated ' + migration + '\n   ' : ''}* @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   ${routes
     .flatMap((route) => [route.url, ...(route.relatedDocs ?? [])])
     .map((url) => '* @see ' + url)
     .join('\n')}
   */`)
  if (routes.length > 1) members.push(`${signature}: APIPromise<${response}>`)
  members.push(`${signature}{
   return this.#executor.request('${first.name}',params,options)
   }`)
  return { requestType, members }
}

export function renderResources(operations, definitions) {
  const trees = resourceTrees(operations)
  const requestMap = []
  const api = [
    `import type * as Types from './models.js'
import type {APIPromise} from '../core/api-promise.js'
import type {Executor} from '../core/execute.js'
import type { InvoiceDownloadOptions, InvoiceDownloadParams } from '../resources/invoice-download.js'
import type {BillDownloadOptions} from '../resources/bill-download.js'
import type {RequestOptions} from '../core/operation.js'`,
  ]
  function renderClass(tree, name) {
    const bindings = []
    const body = []
    function method(key, routes) {
      const { requestType, members } = renderMethod(key, routes, definitions)
      requestMap.push(requestType)
      // 在构造时绑定方法，解构调用仍保留原始重载及客户端身份。
      bindings.push(`this.${key}=this.${key}.bind(this)`)
      body.push(...members)
    }
    if (tree.routes.length) method('invoke', tree.routes)
    for (const [key, value] of tree.children) {
      if (!value.children.size) {
        method(key, value.routes)
      } else {
        const child = name.replace(/Resources$/, '') + key[0].toUpperCase() + key.slice(1)
        renderClass(value, child)
        if (value.routes.length) {
          // 资源本身可调用时保留全部重载，并只附加契约声明的子路径。
          const keys = [...value.children.keys()]
          api.push(
            `export type ${child}Resource = ${child}['invoke'] & Pick<${child}, ${keys.map((k) => JSON.stringify(k)).join('|')}>`,
          )
          body.push(`#${key}?: ${child}Resource
            /** ${value.routes.map((route) => route.title).join('或')}。 */
            get ${key}(): ${child}Resource {
              if (this.#${key}) return this.#${key}
              const resource = new ${child}(this.#executor)
              return this.#${key} = Object.assign(resource.invoke, {${keys.map((k) => k + ':resource.' + k).join(',')}})
            }`)
          continue
        }
        body.push(`#${key}?: ${child}
   get ${key}(): ${child}Resource {return this.#${key}??=new ${child}(this.#executor)}`)
        // 具名接口继承私有成员的类型身份及全部重载，不导出运行时构造函数。
        api.push(`export interface ${child}Resource extends ${child} {}`)
      }
    }
    if (name === 'PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFiles') {
      bindings.push('this.download=this.download.bind(this)')
      body.push(`/** 仅接受同一客户端最近验签的查询结果。下载时不使用普通 API 请求头，返回已核对 SM3 的文件。 */
      download(files:Types.InvoiceFiles,params:InvoiceDownloadParams,options?:InvoiceDownloadOptions):Promise<Buffer>{
        return this.#executor.invoiceDownloader.download(files,params,options)
      }`)
    }
    // 签名验证后的申请结果决定下载路径；两个入口共享同一资源的账单权限。
    if (['Bill', 'PartnerBill', 'PartnerEcommerceBill'].includes(name)) {
      const scope = name === 'PartnerEcommerceBill' ? ", 'ecommerceBill'" : ''
      const bill = name === 'Bill' ? 'Types.Bill' : 'Types.Bill | Types.SubMerchantBill'
      bindings.push(
        'this.download=this.download.bind(this)',
        'this.downloadToFile=this.downloadToFile.bind(this)',
      )
      body.push(`/** 下载同一客户端申请的账单，按序解密、解压并校验摘要后返回原文。 */
        download(bill:${bill}, options?: BillDownloadOptions): APIPromise<Buffer> {
          return this.#executor.billDownloader.download(bill, options${scope})
        }
        /** 流式下载到本地，全部校验通过后创建目标文件并返回字节数。已有文件不会被覆盖。 */
        downloadToFile(bill:${bill}, path:string, options?: BillDownloadOptions): APIPromise<number> {
          return this.#executor.billDownloader.downloadToFile(bill, path, options${scope})
        }`)
    }
    if (name === 'MarketingFavorStocks' || name === 'PartnerMarketingFavorStocks') {
      bindings.push(
        'this.download=this.download.bind(this)',
        'this.downloadToFile=this.downloadToFile.bind(this)',
      )
      body.push(`/** 在 30 秒内下载本客户端申请的代金券明细，校验文件摘要后返回原文。 */
      download(flow:Types.FavorFlow,options?:BillDownloadOptions):APIPromise<Buffer>{
        return this.#executor.billDownloader.downloadFlow(flow,options)
      }
      /** 流式校验明细后创建文件，返回字节数，拒绝覆盖已有文件。 */
      downloadToFile(flow:Types.FavorFlow,path:string,options?:BillDownloadOptions):APIPromise<number>{
        return this.#executor.billDownloader.downloadFlowToFile(flow,path,options)
      }`)
    }
    if (name === 'TransferBillReceipt') {
      bindings.push(
        'this.download=this.download.bind(this)',
        'this.downloadToFile=this.downloadToFile.bind(this)',
      )
      body.push(`/** 仅接收本客户端验签的已完成批次或明细回单，十分钟内校验原文摘要。 */
      download(receipt:Types.LegacyBatchReceipt|Types.LegacyDetailReceipt,options?:BillDownloadOptions):APIPromise<Buffer>{
        return this.#executor.billDownloader.downloadBatchReceipt(receipt,options)
      }
      /** 下载旧版回单到新文件，校验后返回字节数。 */
      downloadToFile(receipt:Types.LegacyBatchReceipt|Types.LegacyDetailReceipt,path:string,options?:BillDownloadOptions):APIPromise<number>{
        return this.#executor.billDownloader.downloadBatchReceiptToFile(receipt,path,options)
      }`)
    }
    if (name === 'FundAppMchTransferElecSign') {
      bindings.push(
        'this.download=this.download.bind(this)',
        'this.downloadToFile=this.downloadToFile.bind(this)',
      )
      body.push(`/** 在十分钟内下载同一客户端查询到的电子回单，核对摘要后返回文件原文。 */
      download(receipt:Types.TransferReceipt,options?:BillDownloadOptions):APIPromise<Buffer>{
        return this.#executor.billDownloader.downloadReceipt(receipt,options)
      }
      /** 下载电子回单到新文件，校验通过后返回字节数。 */
      downloadToFile(receipt:Types.TransferReceipt,path:string,options?:BillDownloadOptions):APIPromise<number>{
        return this.#executor.billDownloader.downloadReceiptToFile(receipt,path,options)
      }`)
    }
    api.push(`export class ${name}{
      readonly #executor:Executor
      constructor(executor:Executor){this.#executor=executor
        ${bindings.join('\n')}
      }
      ${body.join('\n')}
    }`)
  }
  renderClass(trees.merchant, 'Resources')
  renderClass(trees.partner, 'PartnerResources')
  return { requestMap: requestMap.join('\n'), api: api.join('\n') }
}
