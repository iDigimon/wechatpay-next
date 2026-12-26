import type {
  APIPromise,
  WeChatPay,
  PartnerClient,
  FavorFlow,
  MarketingImage,
  MarketingPartnershipBuildParams,
  MarketingPartnershipPage,
  MarketingPartner,
} from 'wechatpay-next'

declare const app: WeChatPay
declare const partner: PartnerClient
declare const file: Uint8Array
const { partnerships } = app.marketing
const { media } = app.marketing.favor
const { stocks: flows } = partner.marketing.favor
media.imageUpload({ filename: 'poster.png', file }) satisfies APIPromise<MarketingImage>
const authorized_data = { business_type: 'FAVOR_STOCK', stock_id: '908' } as const
const request = {
  partner: { type: 'APPID', appid: 'wx123' },
  authorized_data,
  idempotency_key: 'A01',
} satisfies MarketingPartnershipBuildParams
partnerships.build(request).then((r) => r.state satisfies 'ESTABLISHED' | 'TERMINATED')
partner.marketing.partnerships.list({
  authorized_data,
  partner: { type: 'MERCHANT', merchant_id: '1001' },
}) satisfies APIPromise<MarketingPartnershipPage>
flows.useFlow({ stock_id: '908' }) satisfies APIPromise<FavorFlow>
flows.refundFlow({ stock_id: '908' }).then((flow) => {
  flows.download(flow) satisfies APIPromise<Buffer>
  flows.downloadToFile(flow, 'flow.csv') satisfies APIPromise<number>
  // @ts-expect-error 营销明细凭证不能用于账单
  app.bill.download(flow)
})
// @ts-expect-error 不允许任意下载地址
flows.download('https://example.com')
// @ts-expect-error 建立关系必须提供业务请求标识
partnerships.build({ partner: request.partner, authorized_data })
// @ts-expect-error 不得同时标识为小程序与商户
const bad: MarketingPartner = { type: 'APPID', appid: 'wx123', merchant_id: '1001' }
void bad
// @ts-expect-error 必须按批次查询
partnerships.list({ offset: 0 })
// @ts-expect-error 不能以进件素材或图片地址代替文件
media.imageUpload({ filename: 'a.png', file: 'https://example.com/a.png' })
// @ts-expect-error 批次范围不可由调用方注入 mchid
flows.refundFlow({ stock_id: '908', mchid: '123' })
