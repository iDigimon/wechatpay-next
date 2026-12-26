// 老接口按收款主体限制银行卡类型。个人收款须提供证明材料，不填写收款商户号。
export function refineLegacyCancellationType(name, result) {
  if (name === 'LegacyCancellationCreateParams') {
    const platform = 'LegacyCancellationForm & {application_type:"SP_CANCEL_ACCOUNT_APPLICATION"}'
    const sub = 'LegacyCancellationForm & {application_type:"SUB_CANCEL_ACCOUNT_APPLICATION"}'
    return (
      result +
      ' & {application_info:[' +
      platform +
      ',' +
      sub +
      '] | [' +
      sub +
      ',' +
      platform +
      ']}'
    )
  }
  if (name === 'LegacyCancellationBank')
    return result + ' & ({bank_name?:never}|{bank_branch_id?:never})'
  if (name === 'LegacyCancellationWithdrawalCreateParams')
    return (
      result +
      ' & ({payee_type:"SERVICE_PROVIDER_MERCHANT";payee_mchid:string;payee_info:{account_type:"ACCOUNT_TYPE_CORPORATE"}}' +
      '|{payee_type:"CONTRIBUTION_MERCHANT"|"OTHER_MERCHANT";payee_mchid:string}' +
      '|{payee_type:"INDIVIDUAL";payee_mchid?:never;payee_info:{account_type:"ACCOUNT_TYPE_PERSONAL"};proof_media_list:{proof_payee_media:LegacyCancellationProof[]}})'
    )
  return result
}
