// 同一个通知地址可能接收多个事件。根据已签名事件和明文状态同步收窄条件字段。
export function refineTrafficNotificationType(name, result) {
  const partner = name.startsWith('Partner')
  const shape = name.replace(/^Partner/, '')
  switch (shape) {
    case 'TrafficMobileContractNotificationData':
      return (
        result +
        ' & ({mchid:string;mch_id?:never}|{mchid?:never;mch_id:string})' +
        (partner
          ? ' & ({sub_appid:string;sub_openid:string}|{sub_appid?:never;sub_openid?:never})'
          : " & {sub_mchid?:'';sub_appid?:'';sub_openid?:''}")
      )
    case 'TrafficMobilePaymentNotificationData':
      return (
        result +
        " & ({trade_state:'SUCCESS';transaction_id:string;success_time:string;bank_type:string;amount:{payer_total:number}}|{trade_state:'PAY_FAIL';transaction_id?:never;success_time?:never})" +
        (partner
          ? ' & ({sub_appid:string;payer:{sub_openid:string}}|{sub_appid?:never;payer:{sub_openid?:never}})'
          : '')
      )
    case 'TrafficPayScoreNotificationData':
      return (
        result +
        (partner
          ? " & ({sub_appid:string;sub_openid:string;openid?:never}|{sub_appid?:never;sub_openid?:never;openid:string}) & ({state:'DOING';collection?:never}|{state:'DONE';state_description?:never})"
          : " & ({state:'DOING';state_description:'USER_CONFIRM';collection?:never;notify_url?:never}|{state:'DONE';state_description?:never;notify_url:string})") +
        " & ({state:'DOING'}|{state:'DONE';collection:TrafficNoticeScoreCollection}|{state:'DONE';total_amount:0;collection?:never})"
      )
    case 'TrafficNoticeScoreCollectionDetail':
      return (
        result +
        " & ({paid_type:'NEWTON';transaction_id:string}|{paid_type:'MCH';transaction_id?:never}|{paid_type?:never})"
      )
    case 'TrafficParkingEntryNotificationData':
      return (
        result +
        " & ({parking_state:'BLOCKED';blocked_state_description:'PAUSE'|'OVERDUE'|'REMOVE'}|{parking_state:'NORMAL';blocked_state_description?:never})"
      )
    case 'TrafficParkingPaymentNotificationData':
      return (
        result +
        " & ({trade_state:'PAY_FAIL';user_repaid?:never;success_time?:never}|{trade_state:'SUCCESS';bank_type:'BPA'}|{trade_state:'SUCCESS';user_repaid?:never})"
      )
    case 'TrafficRefundNotificationData':
      return (
        result +
        " & ({refund_status:'SUCCESS';success_time:string}|{refund_status:'CLOSED'|'ABNORMAL';success_time?:never})"
      )
    default:
      return result
  }
}
