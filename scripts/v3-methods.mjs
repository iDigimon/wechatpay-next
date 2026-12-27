import assert from 'node:assert/strict'

export const partnerLabels = {
  service_provider: '普通服务商',
  platform: '平台商户',
  channel: '渠道商',
  bank: '银行',
  payment_institution: '支付机构',
  clearing: '清算机构',
}
const retryPolicy = (route) => (route.retry ? '可显式开启瞬时故障重试' : '不自动重试')

function resultType(routes) {
  return [
    ...new Set(
      routes.map((route) =>
        ['void', 'Buffer'].includes(route.result) ? route.result : 'Types.' + route.result,
      ),
    ),
  ].join('|')
}

// RequestMap、两种公开方法和重载都由同一组操作决定。
export function renderRequestMap(operations) {
  return Array.from(
    Map.groupBy(operations, (op) => op.name),
    ([name, routes]) => {
      const first = routes[0]
      assert(
        routes.every((r) => r.params === first.params && r.role === first.role),
        name,
      )
      return `${JSON.stringify(name)}: {params:Types.${first.params}, result:${resultType(routes)}}`
    },
  ).join('\n')
}

export function renderMethod(method, routes, definitions) {
  const first = routes[0]
  const response = resultType(routes)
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
    ? '仅限保有旧版权限的普通商户。新转账请使用 transfer 的 OrderAPI 或路径 fundApp.mchTransfer.transferBills。'
    : first.id.includes('marketing.payGifts.')
      ? '支付有礼旧入口逐步停止新增。新投放请评估投放计划。'
      : first.id.startsWith('v3.partner.ecommerce.legacyCancellations.')
        ? '注销旧流程将逐步下线。新接入优先使用 pay/ecommerce 的 PartnerCancellationAPI 或路径 ecommerce.account.applyCancelWithdraw。'
        : first.id.startsWith('v3.partner.legacyViolationCallbacks.')
          ? '旧通知地址已无法新建或修改。先核对合作伙伴订阅及未覆盖的旧事件。'
          : ''
  const role =
    first.role === 'merchant'
      ? '普通商户'
      : (first.partnerTypes?.map((t) => partnerLabels[t]).join('、') ?? '服务商')
  members.push(`/** ${title}。${role}，${retryPolicy(first)}。${first.status === 202 ? '\n   * HTTP 202 仅表示请求已受理。等待结果通知，或用 PartnerApplicationAPI.query（路径 newTaxControlFapiao.fapiaoApplications.get）按原申请单核实。' : ''}${first.verify === 'imageStream' ? '\n   * 以原始媒体标识下载图片，返回二进制 Buffer。下载流最多 10 MiB，图片响应可不含签名。' : ''}
   ${migration ? '* @deprecated ' + migration + '\n   ' : ''}* @throws 请求校验失败、验签失败或平台返回业务错误时抛出 WeChatPayError 的子类。
   ${routes
     .flatMap((route) => [route.url, ...(route.relatedDocs ?? [])])
     .map((url) => '* @see ' + url)
     .join('\n')}
   */`)
  if (routes.length > 1) members.push(`${signature}: APIPromise<${response}>`)
  members.push(`${signature}: APIPromise<${response}>{
   return this.#executor.request('${first.name}',params,options)
   }`)
  return members
}

export function bindings(keys) {
  return keys.map((key) => `this.${key}=this.${key}.bind(this)`).join('\n')
}

const fileTypes = {
  bill: ['Bill', '', 'bill', '下载同一客户端申请的账单，按序解密、解压并校验摘要。'],
  ecommerceBill: ['Bill', '', 'bill', '下载同一客户端申请的平台账单，按序解密、解压并校验摘要。'],
  favorFlow: [
    'FavorFlow',
    'Flow',
    'flow',
    '在 30 秒内下载本客户端申请的代金券明细并校验文件摘要。',
  ],
  receipt: [
    'TransferReceipt',
    'Receipt',
    'receipt',
    '在十分钟内下载同一客户端查询到的电子回单并核对摘要。',
  ],
  batchReceipt: [
    'LegacyBatchReceipt',
    'BatchReceipt',
    'receipt',
    '仅接收本客户端验签的已完成批次或明细回单，十分钟内下载并校验原文摘要。',
  ],
}

// 只有持有本次原始响应的客户端能使用下载授权。动态下载不占固定路由。
export function renderDownloads({ source, role }) {
  if (source === 'invoice')
    return `
    /** 仅接受同一客户端最近验签的查询结果。下载时不使用普通 API 请求头，返回已核对 SM3 的文件。 */
    download(files:Types.InvoiceFiles,params:InvoiceDownloadParams,options?:InvoiceDownloadOptions):Promise<Buffer>{
      return this.#executor.invoiceDownloader.download(files,params,options)
    }`
  assert(Object.hasOwn(fileTypes, source), source)
  const [model, suffix, param, description] = fileTypes[source]
  const extra =
    model === 'Bill' && role === 'partner'
      ? ' | Types.SubMerchantBill'
      : source === 'batchReceipt'
        ? ' | Types.LegacyDetailReceipt'
        : ''
  const scope = source === 'ecommerceBill' ? ", 'ecommerceBill'" : ''
  return `
    /** ${description}返回文件原文。 */
    download(${param}:Types.${model}${extra}, options?: BillDownloadOptions): APIPromise<Buffer> {
      return this.#executor.billDownloader.download${suffix}(${param}, options${scope})
    }
    /** ${description}流式校验通过后创建新文件并返回字节数，不覆盖已有文件。 */
    downloadToFile(${param}:Types.${model}${extra}, path:string, options?: BillDownloadOptions): APIPromise<number> {
      return this.#executor.billDownloader.download${suffix}ToFile(${param}, path, options${scope})
    }`
}

export function methodImports(code) {
  return [
    "import type * as Types from './models.js'",
    "import type {RequestOptions} from '../core/operation.js'",
    "import type {APIPromise} from '../core/api-promise.js'",
    code.includes('InvoiceDownloadOptions') &&
      "import type { InvoiceDownloadOptions, InvoiceDownloadParams } from '../resources/invoice-download.js'",
    code.includes('BillDownloadOptions') &&
      "import type {BillDownloadOptions} from '../resources/bill-download.js'",
  ]
    .filter(Boolean)
    .join('\n')
}
