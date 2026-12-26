import type {
  APIPromise,
  SmartGuidePage,
  SmartGuideCreated,
  SmartGuideUpdateParams,
  PartnerSmartGuideListParams,
  PartnerClient,
  WeChatPay,
} from 'wechatpay-next'

declare const merchant: WeChatPay
declare const provider: PartnerClient
const direct = merchant.smartGuide.guides
const partner = provider.smartGuide.guides
const guide_id = 'staff-01'
const sub_mchid = '1900000109'
const mobile = '13800000001'
const store_id = 128
const account = {
  name: '示例员工',
  mobile,
  store_id,
  userid: 'staff-01',
  corpid: 'wxExample',
  qr_code: 'https://work.weixin.qq.com/qr',
  avatar: 'https://wx.qlogo.cn/example',
}
const update = { guide_id, mobile } satisfies SmartGuideUpdateParams
const query = { sub_mchid, store_id, mobile, limit: 10 } satisfies PartnerSmartGuideListParams
direct.list({ store_id }) satisfies APIPromise<SmartGuidePage>
direct.list({ store_id, work_id: 'P01' })
partner.list(query).then((page) => page.data?.[0]?.mobile satisfies string | undefined)
direct.create(account) satisfies APIPromise<SmartGuideCreated>
partner.create({ ...account, sub_mchid })
direct.update(update) satisfies APIPromise<void>
partner.update({ ...update, sub_mchid, avatar: account.avatar })
partner.assign({ sub_mchid, guide_id, out_trade_no: 'W1234' }) satisfies APIPromise<void>
// @ts-expect-error 只能以一种条件筛选单人
direct.list({ store_id, work_id: 'P01', userid: 'staff-01' })
// @ts-expect-error 服务商须传入特约商户号
partner.list({ store_id })
// @ts-expect-error 直连不能以特约商户身份查询
direct.list({ store_id, sub_mchid })
// @ts-expect-error 注册必须提供个人二维码
direct.create({
  name: '示例',
  mobile,
  store_id,
  userid: 'staff-01',
  corpid: 'wxExample',
  avatar: account.avatar,
})
// @ts-expect-error 更新不能只有路径参数
direct.update({ guide_id })
// @ts-expect-error 更新不能只有路径参数和特约商户号
partner.update({ guide_id, sub_mchid })
// @ts-expect-error 更新不能变更员工 ID
direct.update({ ...update, userid: 'staff-02' })
// @ts-expect-error 分配使用商户订单号
partner.assign({ sub_mchid, guide_id, transaction_id: 'TX1' })
