import {
  payScoreConfirmLaunch,
  type PayScoreConfirmLaunchParams,
  type PayScoreConfirmLaunchResult,
  type PartnerPayScoreOrderCreated,
  type PayScoreOrderCreated,
  type PayV2Client,
} from 'wechatpay-next'
declare const merchant: PayScoreOrderCreated
declare const partner: PartnerPayScoreOrderCreated
declare const v2: PayV2Client

const params = {
  channel: 'miniapp',
  package: merchant.package,
} as const satisfies PayScoreConfirmLaunchParams
const mini = payScoreConfirmLaunch(params)
mini.businessType satisfies 'wxpayScoreUse'
mini.extraData.package satisfies string
const legacy = payScoreConfirmLaunch({ ...params, channel: 'miniapp_legacy' })
legacy.path satisfies 'pages/use/use'
legacy.appId satisfies 'wxd8f3793ea3b935b8'
if (partner.package) {
  const app = payScoreConfirmLaunch({ channel: 'app', package: partner.package })
  app satisfies PayScoreConfirmLaunchResult<'app'>
  app.query satisfies string
  app.extInfo satisfies '{"miniProgramType":0}'
}
const js = payScoreConfirmLaunch({ ...params, channel: 'jsapi' })
js.queryString satisfies string
// @ts-expect-error 服务商创单凭证可能缺失
payScoreConfirmLaunch({ channel: 'app', package: partner.package })
// @ts-expect-error 公众号调起没有原生 query
void js.query
// @ts-expect-error 确认凭据必填
payScoreConfirmLaunch({ channel: 'miniapp' })
payScoreConfirmLaunch({
  channel: 'app',
  // @ts-expect-error 详情页字段不能替代确认凭据
  service_id: merchant.service_id,
  out_order_no: merchant.out_order_no,
})
// @ts-expect-error 不支持直接传操作系统名
payScoreConfirmLaunch({ ...params, channel: 'ios' })

const detail = { service_id: merchant.service_id, out_order_no: merchant.out_order_no }
v2.frontend.scoreDetail({ ...detail, channel: 'app' }).then((result) => {
  result.query satisfies string
  result.extInfo satisfies '{"miniProgramType":0}'
})
v2.frontend
  .scoreDetail({ ...detail, channel: 'jsapi' })
  .then((result) => result.queryString satisfies string)
v2.frontend
  .scoreDetail({ ...detail, channel: 'miniapp' })
  .then((result) => result.businessType satisfies 'wxpayScoreDetail')
v2.frontend
  .scoreDetail({ ...detail, channel: 'miniapp_legacy' })
  .then((result) => result.path satisfies string)
// @ts-expect-error 详情签名商户号来自 V2 配置
v2.frontend.scoreDetail({ ...detail, channel: 'app', mch_id: '1' })
// @ts-expect-error 调起详情必须传原商户服务订单号
v2.frontend.scoreDetail({ channel: 'jsapi', service_id: merchant.service_id })

// @ts-expect-error APP 只允许正式版，禁止替换跳转版本
v2.frontend.scoreDetail({ ...detail, channel: 'app', extInfo: '{"miniProgramType":1}' })
