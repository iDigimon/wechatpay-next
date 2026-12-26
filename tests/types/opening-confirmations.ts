import type {
  APIPromise,
  PartnerClient,
  PartnerApply4subjectApplymentResource,
  WeChatPay,
  OpeningApplication,
  OpeningApplicationCancelParams,
  OpeningApplicationGetParams,
  OpeningConfirmationState,
  OpeningConfirmationStateParams,
} from 'wechatpay-next'

declare const merchant: WeChatPay
declare const partner: PartnerClient
const { get, cancel } = partner.apply4subject
  .applyment satisfies PartnerApply4subjectApplymentResource
const { state: getState } = partner.apply4subject.applyment.merchants
const byCode = { business_code: 'OPEN_A' } satisfies OpeningApplicationGetParams
const byId = { applyment_id: '18446744073709551615' } satisfies OpeningApplicationCancelParams
const state = { sub_mchid: '1900000002' } satisfies OpeningConfirmationStateParams
getState(state) satisfies APIPromise<OpeningConfirmationState>
for (const key of [byCode, byId, { applyment_id: 123 }, { ...byId, ...byCode }]) {
  get(key) satisfies APIPromise<OpeningApplication>
  cancel(key) satisfies APIPromise<void>
}
// @ts-expect-error 普通商户不提供此入口
merchant.apply4subject.applyment.get(byCode)
// @ts-expect-error 申请单审核结果不等同于门店授权
get(byCode) satisfies APIPromise<OpeningConfirmationState>
// @ts-expect-error 至少一个申请标识
get({})
// @ts-expect-error 撤销也须绑定原单
cancel({})
// @ts-expect-error 渠道号仅用于从业机构提交
get({ ...byCode, channel_id: '123' })
// @ts-expect-error 申请单号不应传 bigint
cancel({ applyment_id: 123n })
// @ts-expect-error 不能用业务申请编号查询门店授权
getState(byCode)
// @ts-expect-error 商户号是字符串
getState({ sub_mchid: 123 })
// @ts-expect-error 上传由单独的产品权限控制
partner.apply4subject.applyment.upload({})
