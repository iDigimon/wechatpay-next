import type {
  WeChatPay,
  PartnerClient,
  APIPromise,
  Transfer,
  TransferCreateParams,
  TransferGetParams,
  TransferCreateResponse,
  TransferCancelResponse,
  TransferLaunch,
  TransferAppLaunch,
} from 'wechatpay-next'
declare const client: WeChatPay
declare const partner: PartnerClient
declare const selector: TransferGetParams
const { get, create, cancel } = client.fundApp.mchTransfer.transferBills
const out_bill_no = 'Pay2026122601'
const transfer_bill_no = 'WX2026122601'
const payload: TransferCreateParams = {
  out_bill_no,
  openid: 'user',
  transfer_amount: 125,
  transfer_scene_id: '1000',
  transfer_remark: '活动奖励',
  transfer_scene_report_infos: [
    { info_type: '活动名称', info_content: '会员有礼' },
    { info_type: '奖励说明', info_content: '首次注册' },
  ],
  user_recv_style: { type: 'RED_PACKET' },
}
const a: APIPromise<Transfer> = get({ out_bill_no })
const b: Transfer = await get({ transfer_bill_no })
const c: Transfer = await get(selector)
const created: TransferCreateResponse = await create(payload)
const stopped: TransferCancelResponse = await cancel({ out_bill_no })
const { transfer } = client.frontend
const web: TransferLaunch = transfer({ channel: 'jsapi', package_info: 'abc' })
const mini: TransferLaunch = transfer({ channel: 'miniapp', package_info: 'xyz' })
const app: TransferAppLaunch = transfer({
  channel: 'app',
  platform: 'android',
  package_info: 'abc',
})
const business: 'requestMerchantTransfer' = app.businessType
void [a, b, c, created, stopped, web, mini, business]
// @ts-expect-error 商家转账仅直连
partner.fundApp.mchTransfer.transferBills.create(payload)
// @ts-expect-error 服务商没有转账调起
partner.frontend.transfer({ channel: 'miniapp', package_info: 'abc' })
// @ts-expect-error 查单必须指定一种单号
get({})
// @ts-expect-error 微信单号与商户单号互斥
get({ out_bill_no, transfer_bill_no })
// @ts-expect-error 撤销仅支持商户单号
cancel({ transfer_bill_no })
// @ts-expect-error 由配置注入
create({ ...payload, appid: 'wxOther' })
// @ts-expect-error 普通转账必须按场景报备
create({ ...payload, transfer_scene_report_infos: undefined })
// @ts-expect-error 不能混用授权单号
create({ ...payload, authorization_id: 'auth' })
// @ts-expect-error 传入支持的收款样式
create({ ...payload, user_recv_style: { type: 'CARD' } })
// @ts-expect-error app 调起须声明平台
transfer({ channel: 'app', package_info: 'pkg' })
// @ts-expect-error 小程序不传原生平台
transfer({ channel: 'miniapp', platform: 'ios', package_info: 'pkg' })
// @ts-expect-error 调起只能使用已绑定的商户号
transfer({ channel: 'jsapi', package_info: 'pkg', mchId: '999' })
