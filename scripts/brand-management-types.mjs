// 组合字段同时在品牌资料校验器中检查，保持 JS 与 TypeScript 调用约束一致。
export function refineBrandManagementType(name, result) {
  switch (name) {
    case 'BrandApplicationCreateParams':
      return (
        result +
        ' & ({sub_mchid:string}|{admin_info:BrandApplicationAdmin;subject_info:BrandApplicationSubject})'
      )
    case 'BrandApplicationCertificate':
      return (
        result +
        ` & (
        {license?:never;license_list?:never;authorization_end_time?:never;authorization_begin_time?:never} |
        ({authorization_end_time:string} & ({license:string;license_list?:never}|{license?:never;license_list:string[]}))
      )`
      )
    case 'BrandApplicationTrademark':
      return (
        result +
        ` & (
        {trademark_exists:'TRADEMARK_EXISTS';no_trademark_addition_prove?:never;no_trademark_addition_prove_list?:never} |
        ({trademark_exists:'TRADEMARK_NONE';logo_trademark_registration_certificate?:never} &
          ({no_trademark_addition_prove?:never}|{no_trademark_addition_prove_list?:never}))
      )`
      )
    case 'BrandCardCustomerService':
      return (
        result +
        ` & (
        {customer_service_type:'MINI_PROGRAM';appid:string} |
        {customer_service_type:'WECOM'|'CUSTOMIZE_WEB';customer_service_path:string} |
        {customer_service_type:'CUSTOMIZE_MP';appid:string;customer_service_path:string} |
        {customer_service_type:'SERVICE_PHONE';customer_service_phone:string}
      )`
      )
    case 'BrandCardPublishParams':
    case 'BrandCardPublication':
      return (
        result +
        ` & (
        {publish_type:'IMMEDIATE_PUBLISH';scheduled_publish_time?:never} |
        {publish_type:'SCHEDULED_PUBLISH';scheduled_publish_time:string}
      )`
      )
    case 'BrandCardLinkCreateParams':
    case 'BrandCardLinkUnbindParams':
      return (
        result +
        ` & (
        {payment_scene:'MINI_PROGRAM';appid:string;service_id?:never} |
        {payment_scene:'APP';appid:string;card_link_mchid?:never;service_id?:never} |
        {payment_scene:'PAYMENT_SCORE';service_id:string;appid?:never;card_link_mchid?:never} |
        {payment_scene:'PAYMENT_CODE';card_link_mchid:string;appid?:never;service_id?:never}
      )`
      )
    case 'BrandStoreBasics':
      return result + ' & ({store_reference_id:string}|{branch_name:string})'
    case 'BrandStoreBusiness':
      return result + ' & ({service_phone:string}|{business_hours:string})'
    case 'BrandStoreUpdateParams':
      return (
        result +
        ' & ({store_basics:BrandStoreBasics}|{store_address:BrandStoreAddress}|{store_business:BrandStoreBusiness})'
      )
    default:
      return result
  }
}
