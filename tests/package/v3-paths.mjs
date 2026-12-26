import { readFileSync } from 'node:fs'

// 消费端的预期来自独立测试契约，不读 SDK 的实现或已生成的类型。
const contracts = readFileSync(new URL('../fixtures/contracts.jsonl', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .map((row) => JSON.parse(row))
export const v3Paths = new Set(
  contracts.map(({ role, name }) => (role === 'merchant' ? 'app.' : 'partner.') + name),
)

// 本地调起和凭已验签结果下载文件没有独立的 V3 请求路径。
for (const client of ['app', 'partner']) v3Paths.add(client + '.frontend')
for (const resource of [
  'app.bill',
  'partner.bill',
  'partner.ecommerce.bill',
  'app.marketing.favor.stocks',
  'partner.marketing.favor.stocks',
  'app.fundApp.mchTransfer.elecSign',
  'app.transfer.billReceipt',
]) {
  v3Paths.add(resource + '.download')
  v3Paths.add(resource + '.downloadToFile')
}
v3Paths.add('partner.newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download')

// 每个前缀都是一个可独立导出的资源。有些资源（例如 pay.transactions）自身也可调用。
export const v3Members = new Map()
for (const path of v3Paths) {
  const [client, ...parts] = path.split('.')
  let prefix = client
  for (const part of parts) {
    if (!v3Members.has(prefix)) v3Members.set(prefix, new Set())
    v3Members.get(prefix).add(part)
    prefix += '.' + part
  }
}

// 在临时封装库中逐层导出资源及其方法，再由下游只凭生成的声明核对类型。
export function declarationTests() {
  const wrapper = []
  const downstream = []
  for (const path of new Set([...v3Members.keys(), ...v3Paths])) {
    const [client, ...parts] = path.split('.')
    if (!parts.length) continue
    const name = path.replaceAll('.', '_')
    const type = client === 'app' ? 'WeChatPay' : 'PartnerClient'
    wrapper.push(`export const ${name} = ${path}`)
    downstream.push(`resources.${name} satisfies ${type}['${parts.join("']['")}']`)
  }
  return { wrapper: wrapper.join('\n'), downstream: downstream.join('\n') }
}
