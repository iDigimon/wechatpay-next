// 仅护照可省略背面。经办人、受益人和法人使用同一组证件类型。
function documentCopies(type, back) {
  return `({${type}:'IDENTIFICATION_TYPE_OVERSEA_PASSPORT'}|{${back}:string})`
}

export function refineOpeningApplicationType(name, result) {
  if (name === 'OpeningContact')
    return (
      result +
      ` & ({contact_type:'LEGAL'}|${documentCopies('contact_id_doc_type', 'contact_id_doc_copy_back')})`
    )
  if (name === 'OpeningBeneficiary')
    return result + ' & ' + documentCopies('ubo_id_doc_type', 'ubo_id_doc_copy_back')
  if (name === 'OpeningIdentification')
    return (
      result +
      ` & (
      {id_holder_type:'SUPER';authorize_letter_copy:string;identification_type?:never;identification_name?:never;identification_number?:never;identification_valid_date?:never;identification_front_copy?:never;identification_back_copy?:never;identification_address?:never;owner?:never}
      | ({id_holder_type?:'LEGAL';authorize_letter_copy?:never;identification_type:OpeningBeneficiary['ubo_id_doc_type'];identification_name:string;identification_number:string;identification_front_copy:string}
         & ${documentCopies('identification_type', 'identification_back_copy')})
    )`
    )
  if (name === 'OpeningSubject')
    return (
      result +
      ` & (
      {subject_type:'SUBJECT_TYPE_ENTERPRISE' | 'SUBJECT_TYPE_INDIVIDUAL'; business_licence_info:OpeningLicence;certificate_info?:never;company_prove_copy?:never;assist_prove_info?:never}
      | {subject_type:'SUBJECT_TYPE_MICRO';assist_prove_info:OpeningMicro;business_licence_info?:never;certificate_info?:never;company_prove_copy?:never}
      | ({business_licence_info?:never;assist_prove_info?:never} & (
        {subject_type:'SUBJECT_TYPE_INSTITUTIONS_CLONED';certificate_info:{cert_type:'CERTIFICATE_TYPE_2388'};company_prove_copy:string}
        | {subject_type:'SUBJECT_TYPE_GOVERNMENT';certificate_info:{cert_type:'CERTIFICATE_TYPE_2389'};company_prove_copy:string}
        | {subject_type:'SUBJECT_TYPE_OTHERS';certificate_info:{cert_type:Exclude<OpeningCertificate['cert_type'],'CERTIFICATE_TYPE_2388'>};company_prove_copy?:never}
      ))
    ) & ({is_finance_institution:true;finance_institution_info:OpeningFinance}|{is_finance_institution?:false;finance_institution_info?:never})`
    )
  if (name === 'OpeningApplicationCreateParams')
    return (
      result +
      ` & (
      {subject_info:{subject_type:'SUBJECT_TYPE_ENTERPRISE'};identification_info:{identification_address:string}}
      | ({ubo_info_list?:never;identification_info:{owner?:never;identification_address?:never}} & (
        {subject_info:{subject_type:'SUBJECT_TYPE_GOVERNMENT'};identification_info:{identification_type?:'IDENTIFICATION_TYPE_IDCARD'}}
        | {subject_info:{subject_type:'SUBJECT_TYPE_INSTITUTIONS_CLONED'}}
        | {subject_info:{subject_type:'SUBJECT_TYPE_MICRO'};contact_info:{contact_type:'LEGAL'};identification_info:{identification_type:'IDENTIFICATION_TYPE_IDCARD'}}
        | {subject_info:{subject_type:'SUBJECT_TYPE_INDIVIDUAL'|'SUBJECT_TYPE_OTHERS'};identification_info:{id_holder_type?:'LEGAL'}}
      ))
    )`
    )
  return result
}
