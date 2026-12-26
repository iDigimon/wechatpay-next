import type {
  APIPromise,
  PartnerClient,
  WeChatPay,
  PartnerNewTaxControlFapiaoResource,
  PartnerNewTaxControlFapiaoFapiaoMerchantResource,
  PartnerNewTaxControlFapiaoUserTitleResource,
  PartnerNewTaxControlFapiaoFapiaoApplicationsResource,
  PartnerNewTaxControlFapiaoCardTemplateResource,
  PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFilesResource,
  InvoiceInviteUrlParams,
  InvoiceInviteUrl,
  InvoiceInvitedPage,
  InvoiceTemplate,
  InvoiceMerchantStatus,
  InvoiceConfiguration,
  InvoiceTitle,
  InvoiceTitleUrl,
  InvoiceInsertCard,
  InvoiceInsertParams,
  InvoiceFileUpload,
  InvoiceFiles,
  InvoiceApplication,
} from 'wechatpay-next'
import { checkMerchant, readTitle } from '../../examples/invoice-merchants.js'
import { reverseInvoice } from '../../examples/invoice-cards.js'

declare const direct: WeChatPay
declare const partner: PartnerClient
// @ts-expect-error 发票只提供普通服务商入口
direct.newTaxControlFapiao.merchant.checkStatus({ sub_mchid: '1900000109' })
const invoice: PartnerNewTaxControlFapiaoResource = partner.newTaxControlFapiao
const m: PartnerNewTaxControlFapiaoFapiaoMerchantResource = invoice.fapiaoMerchant
const apps: PartnerNewTaxControlFapiaoFapiaoApplicationsResource = invoice.fapiaoApplications
const titles: PartnerNewTaxControlFapiaoUserTitleResource = invoice.userTitle
const templates: PartnerNewTaxControlFapiaoCardTemplateResource = invoice.cardTemplate
const files: PartnerNewTaxControlFapiaoFapiaoApplicationsFapiaoFilesResource = apps.fapiaoFiles
const sub_mchid = '1900000109',
  fapiao_apply_id = 'APPLY-1'
const key = { sub_mchid, fapiao_apply_id }
files.get(key) satisfies APIPromise<InvoiceFiles>
const target = {
  operation_type: 'AUTH_BINDING',
  fapiao_mode: ['TENCENT_DIGITAL_TAX'],
  fapiao_ability_type_list: ['BASE_ABILITY'],
  invite_code: 'CODE-1',
} satisfies InvoiceInviteUrlParams
m.getSpInviteUrl({ ...target, sub_mchid }) satisfies APIPromise<InvoiceInviteUrl>
m.getSpInviteUrl({ ...target, taxpayer_id: 'TAX' }) satisfies APIPromise<InvoiceInviteUrl>
// @ts-expect-error 商户号和税号互斥
m.getSpInviteUrl({ ...target, sub_mchid, taxpayer_id: 'X' })
// @ts-expect-error 数电能力按数组传入
m.getSpInviteUrl({ ...target, fapiao_ability_type_list: 'BASE_ABILITY' })
const page = {
  query_time_start: '2026-12-22T12:00:00Z',
  query_time_end: '2026-12-23T12:00:00Z',
  offset: 0,
  limit: 10,
}
m.listSpInviteMchInfo({
  ...page,
  mch_invite_status: 'MCH_INVITE_FAILED',
}) satisfies APIPromise<InvoiceInvitedPage>
// @ts-expect-error 缺少邀请状态
m.listSpInviteMchInfo(page)
partner.newTaxControlFapiao.merchant.checkStatus({
  sub_mchid,
}) satisfies APIPromise<InvoiceMerchantStatus>
// @ts-expect-error 不接受数字商户号
partner.newTaxControlFapiao.merchant.checkStatus({ sub_mchid: 1 })
partner.newTaxControlFapiao.merchant.developmentConfig({
  sub_mch_code: sub_mchid,
  show_fapiao_cell: false,
}) satisfies APIPromise<InvoiceConfiguration>
// @ts-expect-error 配置有专用商户号字段
partner.newTaxControlFapiao.merchant.developmentConfig({ sub_mchid, show_fapiao_cell: true })
// @ts-expect-error 至少变更一项
partner.newTaxControlFapiao.merchant.developmentConfig({ sub_mch_code: sub_mchid })
const template = { sub_mchid, card_appid: 'wxCard' }
const cell = { words: '更多', description: '点击', miniprogram_path: '/index' }
templates.create({
  ...template,
  card_template_information: { custom_cell: { ...cell, miniprogram_user_name: 'gh_applet' } },
}) satisfies APIPromise<InvoiceTemplate>
// @ts-expect-error 小程序原始 ID 和路径成对
templates.create({ ...template, card_template_information: { custom_cell: cell } })
const link = { ...key, source: 'WEB' as const, appid: 'wxCard', openid: 'user', total_amount: 1 }
titles.titleUrl({
  ...link,
  show_email_cell: true,
  must_input_email: true,
}) satisfies APIPromise<InvoiceTitleUrl>
// @ts-expect-error 强制填写时须开启展示
titles.titleUrl({ ...link, must_input_phone: true })
titles.get({ ...key, scene: 'WITHOUT_WECHATPAY' }) satisfies APIPromise<InvoiceTitle>
// @ts-expect-error 缺场景
titles.get(key)
apps.get({ ...key, fapiao_id: 'F1' }) satisfies APIPromise<InvoiceApplication>
// @ts-expect-error 必须明确子商户
apps.get({ fapiao_apply_id })
apps.reverse({ ...key, reverse_reason: 'ISSUE_ERROR' }) satisfies APIPromise<void>
// @ts-expect-error 部分冲红还要提供原发票号码
apps.reverse({ ...key, reverse_reason: 'ISSUE_ERROR', fapiao_information: [{ fapiao_id: 'F1' }] })
const pdf = { sub_mchid, file: new Uint8Array(), filename: 'a.pdf' }
partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile(
  pdf,
) satisfies APIPromise<InvoiceFileUpload>
// @ts-expect-error meta 由 SDK 计算
partner.newTaxControlFapiao.fapiaoApplications.uploadFapiaoFile({ ...pdf, meta: {} })
const card = {
  fapiao_media_id: 'file-1',
  fapiao_number: '001',
  fapiao_time: '2026-12-24T12:00:00Z',
  total_amount: 100,
  tax_amount: 0,
  amount: 100,
  seller_information: { name: '店名', taxpayer_id: 'TAX' },
  extra_information: { drawer: '开票人' },
} satisfies InvoiceInsertCard
const input = {
  ...key,
  scene: 'WITHOUT_WECHATPAY',
  buyer_information: { type: 'INDIVIDUAL', name: '示例' },
  fapiao_card_information: [card],
} satisfies InvoiceInsertParams
apps.insertCards(input) satisfies APIPromise<void>
apps.insertCards({
  ...input,
  fapiao_card_information: [{ ...card, password: 'P', check_code: 'C', fapiao_code: 'N' }],
})
// @ts-expect-error 非数电票三个字段须齐全
apps.insertCards({ ...input, fapiao_card_information: [{ ...card, password: 'P' }] })
// @ts-expect-error 企业抬头必须有税号
apps.insertCards({ ...input, buyer_information: { type: 'ORGANIZATION', name: '公司' } })
checkMerchant(partner, sub_mchid, 'CODE', page.query_time_start, page.query_time_end)
readTitle(partner, sub_mchid, fapiao_apply_id)
reverseInvoice(partner, { ...key, fapiao_id: 'F1' }, 'ISSUE_ERROR')
// @ts-expect-error 数电冲红示例只传枚举原因
reverseInvoice(partner, { ...key, fapiao_id: 'F1' }, 'ERROR')
