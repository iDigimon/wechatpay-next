import {
  medicalIdDigest,
  type MedicalOrderCreateParams,
  type MedicalOrder,
  type PartnerMedicalOrder,
  type APIPromise,
  type WeChatPay,
  type PartnerClient,
} from 'wechatpay-next'
import { payMedicalCash } from '../../examples/medical-one-code.js'
import type { PayV2Client } from 'wechatpay-next/v2'

declare const direct: WeChatPay
declare const partner: PartnerClient
const payer = {
  name: '示例用户',
  card_type: 'ID_CARD',
  id_digest: medicalIdDigest('ID_CARD', '44030019000101123x'),
} as const
const base = {
  order_type: 'REG_PAY',
  serial_no: 'H1',
  out_trade_no: 'ORDER123',
  med_inst_name: '示例医院',
  med_inst_no: 'MED',
  city_id: '530100',
  total_fee: 100,
  callback_url: 'https://hospital.example/payment',
  payer,
} as const
const hospital = { sub_appid: 'wxHospital', sub_mchid: '1900000111' }
const insurance = {
  pay_order_id: 'I',
  pay_auth_no: 'A',
  geo_location: '120,30',
  med_ins_order_create_time: '2026-12-22T00:00:00Z',
  med_ins_gov_fee: 80,
  med_ins_self_fee: 0,
  med_ins_other_fee: 0,
  med_ins_cash_fee: 20,
}
const cash = { wechat_pay_cash_fee: 20, prepay_id: 'wxPrepay' }
const mixed = { ...base, ...insurance, ...cash, mix_pay_type: 'CASH_AND_INSURANCE' } as const
const self = {
  ...base,
  mix_pay_type: 'CASH_ONLY',
  wechat_pay_cash_fee: 100,
  prepay_id: 'prepay',
  openid: 'payer',
} as const satisfies MedicalOrderCreateParams
const insured = {
  ...base,
  ...insurance,
  mix_pay_type: 'INSURANCE_ONLY',
  med_ins_gov_fee: 100,
  med_ins_cash_fee: 0,
} as const
const { create, get } = direct.medical.orders
create(self) satisfies APIPromise<MedicalOrder>
create({ ...insured, openid: 'payer', pay_for_relatives: true, relative: payer })
create({ ...mixed, openid: 'payer' })
partner.medical.orders.create({
  ...mixed,
  ...hospital,
  sub_openid: 'user',
}) satisfies APIPromise<PartnerMedicalOrder>
partner.medical.orders.create({ ...insured, ...hospital, openid: 'user' })
partner.medical.orders.create({ ...self, ...hospital, pay_for_relatives: true, relative: payer })
const name = { mix_trade_no: 'M' }
get(name) satisfies APIPromise<MedicalOrder>
get({ out_trade_no: 'T' })
partner.medical.orders.get({ ...name, sub_mchid: '1900000111' })
partner.medical.orders.get({ out_trade_no: 'T', sub_mchid: '1900000111' }).then((r) => {
  r.sub_appid satisfies string
  if (r.mix_pay_type === 'CASH_ONLY') r.med_ins_pay_status satisfies 'NO_MED_INS_PAY'
  else r.med_ins_self_fee satisfies number
  if (r.mix_pay_type === 'INSURANCE_ONLY') r.self_pay_status satisfies 'NO_SELF_PAY'
  else r.wechat_pay_cash_fee satisfies number
})
const notice = {
  ...name,
  out_refund_no: 'R1',
  refund_time: '2026-12-22T01:00:00Z',
  med_refund_total_fee: 80,
  med_refund_self_fee: 0,
  med_refund_gov_fee: 80,
  med_refund_other_fee: 0,
}
direct.medical.refunds.notify(notice) satisfies APIPromise<void>
partner.medical.refunds.notify({ ...notice, sub_mchid: '1900000111' })
// @ts-expect-error 混合查单不能同时传两个订单号
get({ ...name, out_trade_no: 'T' })
// @ts-expect-error 必须传入查询标识
get({})
// @ts-expect-error 伙伴查单必须指定医疗机构
partner.medical.orders.get(name)
// @ts-expect-error 直连不传特约商户
get({ ...name, sub_mchid: '1900000111' })
// @ts-expect-error 代亲属时必须提供亲属身份
create({ ...self, pay_for_relatives: true })
// @ts-expect-error 本人支付不能附亲属信息
create({ ...self, relative: payer })
// @ts-expect-error 纯自费禁止医保授权字段
create({ ...self, pay_auth_no: 'A' })
// @ts-expect-error 纯医保不传自费金额
create({ ...insured, openid: 'user', wechat_pay_cash_fee: 0 })
// @ts-expect-error 混合支付缺少预支付标识
create({
  ...base,
  ...insurance,
  openid: 'user',
  mix_pay_type: 'CASH_AND_INSURANCE',
  wechat_pay_cash_fee: 20,
})
// @ts-expect-error 预结算金额为零时仍须提供完整明细
create({ ...base, ...cash, openid: 'user', mix_pay_type: 'CASH_AND_INSURANCE' })
// @ts-expect-error 直连不能使用伙伴参数
create({ ...self, ...hospital })
// @ts-expect-error 未注入签名方应用
create({ ...self, appid: 'override' })
// @ts-expect-error 伙伴不能同时指定两个用户
partner.medical.orders.create({ ...self, ...hospital, sub_openid: 'other' })
// @ts-expect-error 伙伴下单须选择一个用户
partner.medical.orders.create({ ...insured, ...hospital })
// @ts-expect-error 伙伴必须指定医疗机构应用
partner.medical.orders.create({ ...self, sub_mchid: '1900000111' })
// @ts-expect-error 不传未识别的证件类型
medicalIdDigest('UNKNOWN_USER_CARD_TYPE', 'ID')
// @ts-expect-error 同步医保退款不能用商户订单号代替混合单号
direct.medical.refunds.notify({ ...notice, mix_trade_no: undefined, out_trade_no: 'T' })
// @ts-expect-error 医保退款通知须标明医疗机构
partner.medical.refunds.notify(notice)
// @ts-expect-error 私自添加自费退款参数
direct.medical.refunds.notify({ ...notice, refund_fee: 50 })
declare const v2: PayV2Client
const order = {
  out_trade_no: 'ORDER1',
  insuranceSettled: true,
  spbill_create_ip: '127.0.0.1',
  cash: 20,
}
payMedicalCash(v2, order, {
  out_trade_no: 'ORDER1',
  amount: 20,
  channel: 'wechat_direct',
  auth_code: '120000000000000000',
})
payMedicalCash(v2, order, {
  out_trade_no: 'ORDER1',
  amount: 20,
  channel: 'wechat_direct',
  // @ts-expect-error 医保电子凭证不能代替换得的付款码
  ectoken: 'not-a-payment-code',
})
