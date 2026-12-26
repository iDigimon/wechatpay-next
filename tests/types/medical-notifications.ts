import type {
  EventMap,
  MedicalNoticeCashAdd,
  MedicalNoticeCashReduce,
  MedicalPaymentNotificationData,
  PartnerMedicalPaymentNotificationData,
  Notifications,
  NotificationReply,
} from 'wechatpay-next/callbacks'
import { receiveMedicalNotice } from '../../examples/medical-notifications.js'

declare const receiver: Notifications
const input = { headers: {}, rawBody: new Uint8Array() }
const direct = await receiver.parse({ ...input, scenario: 'medical_payment' })
direct satisfies EventMap['medical_payment']
direct.event_type satisfies 'MEDICAL_INSURANCE.SUCCESS'
direct.resource.original_type satisfies '' | undefined
// @ts-expect-error 医保回调无需携带摘要
direct.summary satisfies string
const payment: MedicalPaymentNotificationData = direct.plaintext
payment.openid satisfies string
payment.mix_pay_status satisfies 'MIX_PAY_SUCCESS'
payment.total_fee satisfies string | number
payment.cash_add_detail satisfies MedicalNoticeCashAdd | undefined
payment.cash_reduce_detail satisfies MedicalNoticeCashReduce | undefined
// @ts-expect-error 医保通知的现金补充明细是单个对象
payment.cash_add_detail satisfies MedicalNoticeCashAdd[] | undefined
if (payment.mix_pay_type === 'INSURANCE_ONLY') {
  payment.self_pay_status satisfies 'NO_SELF_PAY' | undefined
  payment.prepay_id satisfies undefined
  // @ts-expect-error 纯医保不含微信自费金额
  payment.wechat_pay_cash_fee satisfies number
}
if (payment.mix_pay_type === 'CASH_ONLY') {
  payment.med_ins_pay_status satisfies 'NO_MED_INS_PAY' | undefined
  payment.pay_auth_no satisfies undefined
  // @ts-expect-error 纯自费不应包含医保金额
  payment.med_ins_self_fee satisfies number
}
if (payment.mix_pay_type === 'CASH_AND_INSURANCE') {
  payment.med_ins_pay_status satisfies 'MED_INS_PAY_SUCCESS' | undefined
  payment.self_pay_status satisfies 'SELF_PAY_SUCCESS' | undefined
}
const sub = receiver.forSubMerchant('1900012305')
const event = await sub.parse({ ...input, scenario: 'partner_medical_payment' })
const partner: PartnerMedicalPaymentNotificationData = event.plaintext
partner.sub_mchid satisfies string
partner.sub_appid satisfies string
if (partner.openid !== undefined) partner.sub_openid satisfies undefined
else partner.sub_openid satisfies string
const duplicated = { ...partner, openid: 'both', sub_openid: 'both' }
// @ts-expect-error 收款用户二选一
duplicated satisfies PartnerMedicalPaymentNotificationData
// @ts-expect-error 直连不接受服务商明文
duplicated satisfies MedicalPaymentNotificationData
// @ts-expect-error 直连不允许绑定特约商户
await sub.parse({ ...input, scenario: 'medical_payment' })
// @ts-expect-error 直连不可设置子商户号
await receiver.parse({ ...input, scenario: 'medical_payment', subMchId: '1' })
;(await receiveMedicalNotice(receiver, { scenario: 'medical_payment' }, input, async (job) =>
  job.decide(undefined),
)) satisfies NotificationReply
await receiveMedicalNotice(
  receiver,
  // @ts-expect-error 示例中的服务商入口必须绑定特约商户
  { scenario: 'partner_medical_payment' },
  input,
  async () => 'query',
)
