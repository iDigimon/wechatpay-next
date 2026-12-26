import type {
  APIPromise,
  PapayDeductDuration,
  PapayEstimatedAmount,
  PapayNotifyParams,
  PapayResource,
  PartnerClient,
  PayV2Client,
  WeChatPay,
} from 'wechatpay-next'
import { ExamplePapayCycle } from '../../examples/papay-notify.js'

declare const client: WeChatPay
declare const partner: PartnerClient
declare const legacy: PayV2Client
const resource: PapayResource = client.papay
const { notify } = resource.contracts
const estimated_amount: PapayEstimatedAmount = { amount: 99 }
const request: PapayNotifyParams = { contract_id: 'Wx1234', estimated_amount }
const call: APIPromise<void> = notify(request)
const result: void = (await call.withResponse()).data
const duration: PapayDeductDuration = { count: 3, unit: 'DAY' }
notify(
  { ...request, deduct_duration: duration, estimated_amount: { amount: 125, currency: 'CNY' } },
  { timeout: 800 },
)
notify({ ...request, deduct_duration: { count: 2 } })
notify({ ...request, deduct_duration: { count: 1 } })
// @ts-expect-error 权限仅限直连商户
partner.papay.contracts.notify(request)
// @ts-expect-error 预扣费通知走 V3 接口
legacy.papay.notify(request)
// @ts-expect-error 商户身份由客户端注入
notify({ ...request, mchid: '1900000002' })
// @ts-expect-error 应用身份由客户端注入
notify({ ...request, appid: 'wx123' })
// @ts-expect-error 不能把协议 ID 当成 JS 数值
notify({ ...request, contract_id: 1234 })
// @ts-expect-error 缺少预计扣费金额
notify({ contract_id: 'Wx1234' })
// @ts-expect-error 金额单位是分
notify({ ...request, estimated_amount: { amount: '99' } })
// @ts-expect-error 仅支持人民币
notify({ ...request, estimated_amount: { amount: 99, currency: 'USD' } })
// @ts-expect-error 只有省略整个时长对象时才默认 7 天
notify({ ...request, deduct_duration: { count: 7 } })
// @ts-expect-error 时长必须含天数
notify({ ...request, deduct_duration: { unit: 'DAY' } })
// @ts-expect-error 仅支持自然日
notify({ ...request, deduct_duration: { count: 2, unit: 'HOUR' } })
const example = new ExamplePapayCycle(request)
example.notify(client, {
  contract_id: 'Wx1234',
  contract_state: '0',
  mode: 'pre_notify',
  charge: 'ready',
})
void result
