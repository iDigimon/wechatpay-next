import type { OpeningApplicationCreateParams, PartnerClient } from 'wechatpay-next'
import {
  cancelOpeningConfirmation,
  checkOpeningConfirmation,
  startOpeningConfirmation,
  type SavedOpening,
} from '../../examples/opening-confirmations.js'

declare const partner: PartnerClient
declare const params: OpeningApplicationCreateParams
declare const saved: SavedOpening

const submission = await startOpeningConfirmation(
  partner,
  saved.sub_mchid,
  params,
  async (binding, request) => {
    // @ts-expect-error 已锁定的业务编号不能覆盖
    binding.business_code = 'replaced'
    return request.business_code === binding.business_code
  },
)
if (submission.state === 'submitted') {
  submission.saved.applyment_id satisfies string | number
}
const progress = await checkOpeningConfirmation(partner, saved)
if (progress.state === 'scan') {
  progress.qrcode_data satisfies string
} else {
  // @ts-expect-error 冻结、超期、缺码等场景均不返回码给原联系人
  progress.qrcode_data satisfies string
}
;(await cancelOpeningConfirmation(partner, saved, async () => true)) satisfies boolean
// @ts-expect-error 缺少门店归属和原提交时间
checkOpeningConfirmation(partner, { business_code: params.business_code })
// @ts-expect-error 提交必须有去重和授权检查
startOpeningConfirmation(partner, saved.sub_mchid, params)
// @ts-expect-error 查询授权不等于有权限撤销
cancelOpeningConfirmation(partner, saved)
