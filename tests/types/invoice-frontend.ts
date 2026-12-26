import type {
  InvoiceInviteUrl,
  InvoiceTitleUrlParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'
import { invoiceMiniapp, prepareInvoiceTitle } from '../../examples/invoice-merchants.js'

declare const partner: PartnerClient
declare const merchant: WeChatPay
declare const invite: InvoiceInviteUrl
declare const params: InvoiceTitleUrlParams
invoiceMiniapp(invite) satisfies { appId: string; path: string }
prepareInvoiceTitle(partner, params).then((launch) => {
  if (launch.source === 'WEB') {
    launch.attributes satisfies { username: string; path: string }
    // @ts-expect-error 网页开放标签参数不包含支付应用标识
    void launch.attributes.appId
  } else {
    launch.params satisfies { appId: string; path: string }
    // @ts-expect-error 小程序调起不透传二维码链接
    void launch.params.invite_url
  }
})
// @ts-expect-error 需要小程序应用与路径
invoiceMiniapp({ invite_url: 'https://example.com' })
// @ts-expect-error 开票只接受服务商客户端
prepareInvoiceTitle(merchant, params)
// @ts-expect-error 来源只支持 WEB 与 MINIPROGRAM
prepareInvoiceTitle(partner, { ...params, source: 'APP' })
