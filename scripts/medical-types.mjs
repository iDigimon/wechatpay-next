// 含医保时，四项预结算金额为零也要传。纯医保不得构造零元自费订单。
export function refineMedicalOrderType(name, result) {
  const create = name.endsWith('CreateParams')
  const insurance = {
    pay_order_id: 'string',
    pay_auth_no: 'string',
    geo_location: 'string',
    med_ins_order_create_time: 'string',
    med_ins_gov_fee: 'number',
    med_ins_self_fee: 'number',
    med_ins_other_fee: 'number',
    med_ins_cash_fee: 'number',
  }
  const modes = ['CASH_ONLY', 'INSURANCE_ONLY', 'CASH_AND_INSURANCE'].map((mode) => {
    const insured = mode !== 'CASH_ONLY'
    const charged = mode !== 'INSURANCE_ONLY'
    const fields = [
      "mix_pay_type:'" + mode + "'",
      ...Object.entries(insurance).map(([k, type]) => k + (insured ? ':' + type : '?:never')),
      charged ? 'wechat_pay_cash_fee:number' : 'wechat_pay_cash_fee?:never',
      charged ? (create ? 'prepay_id:string' : 'prepay_id?:string') : 'prepay_id?:never',
    ]
    if (!create) {
      fields.push(
        insured
          ? "med_ins_pay_status:'MED_INS_PAY_CREATED'|'MED_INS_PAY_SUCCESS'|'MED_INS_PAY_REFUND'|'MED_INS_PAY_FAIL'"
          : "med_ins_pay_status:'NO_MED_INS_PAY'",
      )
      fields.push(
        charged
          ? "self_pay_status:'SELF_PAY_CREATED'|'SELF_PAY_SUCCESS'|'SELF_PAY_REFUND'|'SELF_PAY_FAIL'"
          : "self_pay_status:'NO_SELF_PAY'",
      )
    }
    return '{' + fields.join(';') + '}'
  })
  let type = result + ' & (' + modes.join('|') + ')'
  if (create)
    type +=
      ' & ({pay_for_relatives:true;relative:MedicalIdentity}|{pay_for_relatives?:false;relative?:never})'
  if (!name.startsWith('Partner'))
    type += ' & {sub_mchid?:never;sub_appid?:never;sub_openid?:never}'
  else if (!create)
    type += ' & ({openid:string;sub_openid?:never}|{sub_openid:string;openid?:never})'
  return type
}
