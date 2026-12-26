// 仅成功通知含这些状态。分项可省略，存在时须与混合支付类型相符。
export function refineMedicalNotificationType(name, result) {
  const user = name.startsWith('Partner')
    ? '({openid:string;sub_openid?:never}|{openid?:never;sub_openid:string})'
    : '{sub_mchid?:never;sub_appid?:never;sub_openid?:never}'
  const cash =
    "{mix_pay_type:'CASH_ONLY';self_pay_status?:'SELF_PAY_SUCCESS';med_ins_pay_status?:'NO_MED_INS_PAY';pay_order_id?:never;pay_auth_no?:never;geo_location?:never;med_ins_order_create_time?:never;med_ins_gov_fee?:never;med_ins_self_fee?:never;med_ins_other_fee?:never;med_ins_cash_fee?:never}"
  const insured =
    "{mix_pay_type:'INSURANCE_ONLY';self_pay_status?:'NO_SELF_PAY';med_ins_pay_status?:'MED_INS_PAY_SUCCESS';prepay_id?:never;wechat_pay_cash_fee?:never}"
  const mixed =
    "{mix_pay_type:'CASH_AND_INSURANCE';self_pay_status?:'SELF_PAY_SUCCESS';med_ins_pay_status?:'MED_INS_PAY_SUCCESS'}"
  return result + ' & ' + user + ' & (' + [cash, insured, mixed].join(' | ') + ')'
}
