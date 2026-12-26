import assert from 'node:assert/strict'
import catalog from '../fixtures/official-catalog.json' with { type: 'json' }
import { test } from 'node:test'
import { payWithGoldPlan } from '../../examples/gold-plan.js'
import { invoiceMiniapp, prepareInvoiceTitle } from '../../examples/invoice-merchants.js'
import * as sdk from '../../src/index.js'
import { config, contracts, lines, routes } from '../helpers.js'
import { config as v2Config } from '../v2-helpers.js'

// 一个编号只占一行。fields 是客户端各分支交付字段或每个文件的原始凭据字段并集。
// via 是签发下载凭据的固定操作 ID 后缀。supplement 包含关联申请、签名专题和目录外存量页。
type Page = {
  role: 'merchant' | 'partner'
  kind: 'launch' | 'download'
  id: string
  entry: string
  variant: string
  fields: string[]
  via?: string
  supplement?: true
}
const pages = lines<Page>('v3-launch-pages')
const clients = {
  merchant: new sdk.WeChatPay(config),
  partner: new sdk.PartnerClient(config),
  platform: new sdk.PartnerClient({ ...config, partnerType: 'platform' }),
}
const v2 = new sdk.PayV2Client(v2Config)
const examples = { payWithGoldPlan, invoiceMiniapp, prepareInvoiceTitle }

function resolveEntry(page: Page) {
  const parts = page.entry.split('.')
  const base =
    parts.length === 1
      ? sdk
      : parts[0] === 'v2' || parts[0] === 'examples'
        ? { v2, examples }
        : parts.includes('ecommerce') && page.role === 'partner'
          ? clients.platform
          : clients[page.role]
  const result = parts.reduce<unknown>((target, key) => Reflect.get(target as object, key), base)
  assert(typeof result === 'function', page.id + ' ' + page.entry)
  return result
}

test('逐页核对 V3 调起与动态下载清单，补充页不重复计入原计划', () => {
  const urls = (['merchant', 'partner'] as const).flatMap((role) =>
    (['launch', 'download'] as const).flatMap((kind) =>
      catalog[role][kind].map((id) => [role, id, kind].join('/')),
    ),
  )
  assert.equal(pages.length, 198)
  assert.equal(new Set(pages.map((row) => row.id)).size, pages.length)
  const original = pages.filter((p) => !p.supplement)
  assert.equal(original.length, 119)
  assert.deepEqual(original.map((p) => [p.role, p.id, p.kind].join('/')).sort(), urls.sort())
  for (const page of pages) {
    assert.match(page.id, /^4\d{9}$/)
    assert(page.variant && page.fields.length)
    assert.equal(page.kind === 'download', !!page.via, page.id)
    resolveEntry(page)
  }
})

function route(page: Page, operation: string) {
  const id = (page.role === 'merchant' ? 'v3.' : 'v3.partner.') + operation
  const found = routes.find((r) => r.id === id && r.variant === 'default')
  assert(found?.success, page.id + ' ' + id)
  return found.success
}

// 下载凭据由稳定的操作 ID 标识，同一下载方法可能服务于多个资源路径。
const downloadEntries = new Map([
  ['bills', 'bill.download'],
  ['ecommerce.bills', 'ecommerce.bill.download'],
  ['invoice.files', 'newTaxControlFapiao.fapiaoApplications.fapiaoFiles.download'],
  ['transfers.receipts', 'fundApp.mchTransfer.elecSign.download'],
  ['transferBatches.receipts', 'transfer.billReceipt.download'],
  ['marketing.favor.flows', 'marketing.favor.stocks.download'],
])

test('动态下载必须经匹配的申请或查询，不能直接使用复制的凭据', async () => {
  const seen = new Set<string>()
  for (const page of pages.filter((p) => p.via)) {
    const via = page.via!
    assert.equal(page.entry, downloadEntries.get(via.slice(0, via.lastIndexOf('.'))), page.id)
    const key = page.role + '.' + via
    const source = route(page, via)
    // 受理样例尚未签章，完成后的同类凭据见查询样例。
    const ready = via.startsWith('transferBatches.receipts.apply')
      ? route(page, via.replace('.apply', '.get'))
      : source
    const list = ready.download_bill_list ?? ready.fapiao_download_info_list
    const item = Array.isArray(list) ? list[0] : ready
    for (const field of page.fields) assert(Object.hasOwn(item, field), key + ' ' + field)
    if (!seen.has(key)) {
      await assert.rejects(resolveEntry(page)(source), sdk.RequestValidationError)
      seen.add(key)
    }
  }
})

type Vector = {
  url?: string
  purpose?: string
  role?: string
  method?: string
  platform?: string
  channel?: string
  document?: string
  action?: string
  mode?: string
  expected: object | string
}
const samples = [
  'pay-score-frontend',
  'traffic-frontend',
  'medical-frontend',
  'brand-frontend',
  'product-frontend',
  'marketing-launches',
  'transfer-launches',
  'choose-wx-pay',
].flatMap((name) => lines<Vector>(name).map((row) => ({ ...row, name })))
const union = (rows: object[]) => [...new Set(rows.flatMap((x) => Object.keys(x)))].sort()

test('调起和展示按渠道核对交付字段，H5 与 Native 复用预支付结果', async () => {
  for (const page of pages.filter((p) => p.kind === 'launch')) {
    const { entry, role, id, variant, fields } = page
    const url = 'https://pay.weixin.qq.com/doc/v3/' + role + '/' + id + '.md'
    const expected = fields.toSorted()
    const check = (actual: object[]) => assert.deepEqual(union(actual), expected, url)
    if (entry.endsWith('.h5') || entry.endsWith('.native')) {
      const op = contracts.find((item) => item.role === role && item.name === entry)
      assert(op, entry)
      check([route(page, op.id.replace(/^v3\.(?:partner\.)?/, ''))])
    } else if (entry === 'frontend.payment') {
      const frontend: sdk.FrontendResource = clients[role].frontend
      const prepay_id = 'wx_test_prepay'
      if (variant.endsWith(' app')) {
        const platforms = ['android', 'ios', 'harmony'] as const
        check(
          await Promise.all(
            platforms.map((platform) => frontend.payment({ channel: 'app', platform, prepay_id })),
          ),
        )
      } else
        check([
          await frontend.payment({
            channel: variant.endsWith(' jsapi') ? 'jsapi' : 'miniapp',
            prepay_id,
          }),
        ])
    } else if (entry === 'examples.invoiceMiniapp') {
      check([invoiceMiniapp(route(page, 'invoice.merchants.getInviteUrl') as sdk.InvoiceInviteUrl)])
    } else if (entry === 'examples.prepareInvoiceTitle') {
      const raw = route(page, 'invoice.titles.getUrl') as sdk.InvoiceTitleUrl
      check([invoiceMiniapp(raw), { username: raw.miniprogram_user_name }])
    } else if (entry === 'examples.payWithGoldPlan') {
      const params = await clients.merchant.frontend.payment({
        channel: 'miniapp',
        prepay_id: 'wx_test_prepay',
      })
      payWithGoldPlan(
        ({ payCompletedPageOptions }) =>
          assert.deepEqual(
            Object.keys(payCompletedPageOptions).map((k) => 'payCompletedPageOptions.' + k),
            fields,
          ),
        params,
      )
    } else if (entry === 'brandMemberAttach') {
      const row = sdk.brandMemberAttach({
        cell: '15_1200_1',
        card_id: 'B01',
        user_card_code: 'MB+19',
      })
      assert.deepEqual([...new URLSearchParams(row).keys()].sort(), expected)
    } else {
      const matched = samples.filter((r) => {
        if (entry === 'frontend.chooseWXPay') return r.name === 'choose-wx-pay' && r.role === role
        if (entry === 'frontend.transfer')
          return (
            r.name === 'transfer-launches' &&
            variant === r.purpose + ' ' + (r.platform === 'jsapi' ? 'jsapi+miniapp' : r.platform)
          )
        if (entry === 'brandMemberLaunch')
          return r.name === 'brand-frontend' && r.channel === variant
        if (entry.startsWith('productCoupon'))
          return (
            r.mode === variant &&
            r.action === (entry === 'productCouponUseLaunch' ? 'use' : 'receive')
          )
        if (entry.startsWith('v2.frontend.coupon'))
          return (
            r.name === 'marketing-launches' &&
            r.channel === (entry.endsWith('Url') ? 'h5' : 'miniapp')
          )
        return (
          r.url === url &&
          (!r.method || r.method === entry) &&
          (!r.purpose || r.purpose === (entry === 'payScoreConfirmLaunch' ? 'confirm' : 'detail'))
        )
      })
      // 两个身份可选字段相同，独立样例分别覆盖必填集和可选集。
      if (entry.startsWith('v2.frontend.coupon'))
        assert(matched.some((r) => r.role === role && r.document === id))
      check(
        matched.map(({ expected }) =>
          typeof expected === 'string'
            ? Object.fromEntries(new URL(expected).searchParams)
            : expected,
        ),
      )
    }
  }
})
