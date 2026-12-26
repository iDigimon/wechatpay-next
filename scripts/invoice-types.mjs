// 联合类型与 invoice.ts 的条件校验保持一致。
export function refineInvoiceType(name, result) {
  switch (name) {
    case 'InvoiceInviteUrlParams':
      return result + ' & ({sub_mchid?:never}|{taxpayer_id?:never})'
    case 'InvoiceCustomCell':
      return (
        result +
        ' & ({miniprogram_user_name:string;miniprogram_path:string}|{miniprogram_user_name?:never;miniprogram_path?:never})'
      )
    case 'InvoiceConfigureParams':
      return (
        result +
        ' & ({callback_url:string}|{show_fapiao_cell:boolean}|{support_vat_fapiao:boolean})'
      )
    case 'InvoiceTitleUrlParams':
      return (
        result +
        ['phone', 'email']
          .map((k) => ` & ({must_input_${k}?:false}|{show_${k}_cell:true})`)
          .join('')
      )
    case 'InvoiceInsertCard':
    case 'InvoiceDocument':
      return (
        result +
        ' & ({fapiao_code:string;check_code:string;password:string}|{fapiao_code?:never;check_code?:never;password?:never})'
      )
    case 'InvoiceTitle':
    case 'InvoiceBuyer':
      return result + " & ({type:'INDIVIDUAL'}|{type:'ORGANIZATION';taxpayer_id:string})"
    case 'InvoiceCard':
      return result + " & ({card_status:'INSERT_ACCEPTED'}|{card_id:string;card_code:string})"
    case 'InvoiceInvitedMerchant':
      return (
        result +
        " & ({mch_invite_status:'MCH_INVITE_SUCC';sub_mchid:string}|{mch_invite_status:'MCH_INVITE_FAILED';invite_failed_code:string;invite_failed_reason:string})"
      )
    default:
      return result
  }
}
