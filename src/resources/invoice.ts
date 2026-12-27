import type { FieldDecryptor, MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError, ResponseValidationError } from '../core/errors.js'
import type { Operation } from '../core/operation.js'
import type {
  InvoiceApplication,
  InvoiceBuyer,
  InvoiceDocument,
  InvoiceInformation,
  InvoiceInsertCard,
  InvoiceInsertParams,
  InvoiceInvitedPage,
  InvoiceMerchantStatus,
  InvoiceTemplateCreateParams,
  InvoiceTitle,
} from '../generated/models.js'
import { matchesIdentity } from './identity.js'

// 素材和跳转链接可以有查询串，回调地址仍使用更严格的规则。
function validLink(value: string) {
  if (!/^https:\/\/[^/?#\s]+/i.test(value) || /[\\\s]/.test(value)) return false
  try {
    const url = new URL(value)
    return !url.username && !url.password
  } catch {
    return false
  }
}

function unique(values: unknown[]) {
  return new Set(values).size === values.length
}

// 非数电票的发票代码、校验码和密码必须同时提供。
function completeDocument(item: InvoiceInsertCard | InvoiceDocument) {
  const count = [item.fapiao_code, item.check_code, item.password].filter(
    (x) => x !== undefined,
  ).length
  return count === 0 || count === 3
}

function balanced(invoice: InvoiceInsertCard | InvoiceInformation) {
  if (invoice.amount + invoice.tax_amount !== invoice.total_amount) return false
  if (!invoice.items) return true
  // 单行值已限制为安全整数。折扣前的累计值可能超出安全范围。
  let amount = 0n,
    tax = 0n
  for (const [i, item] of invoice.items.entries()) {
    const previous = invoice.items[i - 1]
    if (BigInt(item.amount) + BigInt(item.tax_amount) !== BigInt(item.total_amount)) return false
    if (
      item.discount
        ? item.total_amount >= 0 ||
          !previous ||
          previous.discount ||
          -item.total_amount > previous.total_amount
        : item.total_amount <= 0
    )
      return false
    amount += BigInt(item.amount)
    tax += BigInt(item.tax_amount)
  }
  return amount === BigInt(invoice.amount) && tax === BigInt(invoice.tax_amount)
}

export function validateInvoice(operation: string, model: string, values: Record<string, unknown>) {
  function invalid(key: string): never {
    throw new RequestValidationError(operation, key, 'invalid_combination')
  }
  switch (model) {
    case 'InvoiceInviteUrlParams':
      if (values.sub_mchid !== undefined && values.taxpayer_id !== undefined) invalid('taxpayer_id')
      for (const name of ['fapiao_mode', 'fapiao_ability_type_list'])
        if (!unique(values[name] as string[])) invalid(name)
      break
    case 'InvoiceInvitedListParams': {
      const span =
        Date.parse(values.query_time_end as string) - Date.parse(values.query_time_start as string)
      if (span <= 0 || span > 7 * 86400000) invalid('query_time_end')
      break
    }
    case 'InvoiceConfigureParams':
      if (
        [values.callback_url, values.show_fapiao_cell, values.support_vat_fapiao].every(
          (v) => v === undefined,
        )
      )
        invalid('params')
      break
    case 'InvoiceTemplateCreateParams': {
      const { custom_cell: cell, logo_url } = (values as InvoiceTemplateCreateParams)
        .card_template_information
      if (logo_url && !validLink(logo_url)) invalid('card_template_information.logo_url')
      if (cell?.jump_url && !validLink(cell.jump_url))
        invalid('card_template_information.custom_cell.jump_url')
      if (!!cell?.miniprogram_user_name !== !!cell?.miniprogram_path)
        invalid('card_template_information.custom_cell')
      break
    }
    case 'InvoiceTitleUrlParams':
      for (const key of ['phone', 'email'])
        if (values['must_input_' + key] && !values['show_' + key + '_cell'])
          invalid('must_input_' + key)
      break
    case 'InvoiceReverseParams': {
      const list = values.fapiao_information as { fapiao_id: string }[] | undefined
      if (list && !unique(list.map((x) => x.fapiao_id))) invalid('fapiao_information')
      break
    }
    case 'InvoiceInsertParams': {
      const {
        fapiao_card_information: cards,
        buyer_information: buyer,
        scene,
      } = values as InvoiceInsertParams
      if (
        scene === 'WITHOUT_WECHATPAY' &&
        (buyer.amount !== undefined || buyer.out_trade_no !== undefined)
      )
        invalid('buyer_information')
      if (
        cards.length > 5 ||
        !unique(cards.map((x) => x.fapiao_media_id)) ||
        !unique(cards.map((x) => JSON.stringify([x.fapiao_code, x.fapiao_number])))
      )
        invalid('fapiao_card_information')
      for (const [i, card] of cards.entries())
        if (!completeDocument(card) || !balanced(card)) invalid('fapiao_card_information.' + i)
      break
    }
  }
}

function validBuyer(buyer: InvoiceBuyer | InvoiceTitle) {
  return buyer.type !== 'ORGANIZATION' || buyer.taxpayer_id !== undefined
}
function validInfo(entry: InvoiceInformation) {
  const { status, blue_fapiao: blue, red_fapiao: red, card_information: card } = entry
  if (!validBuyer(entry.buyer_information) || !balanced(entry)) return false
  if (blue && !completeDocument(blue)) return false
  if (!blue && !['ISSUE_ACCEPTED', 'ISSUE_FAILED'].includes(status)) return false
  if ((status === 'REVERSED') !== !!red || (red && !completeDocument(red))) return false
  if (status === 'ISSUE_FAILED' && (!entry.fapiao_error_code || !entry.fapiao_error_message))
    return false
  return !card || card.card_status === 'INSERT_ACCEPTED' || !!(card.card_id && card.card_code)
}

export function validInvoice(model: string, data: Record<string, unknown>) {
  switch (model) {
    case 'InvoiceInviteUrl':
      return validLink(data.invite_url as string)
    case 'InvoiceTitle':
      return validBuyer(data as InvoiceTitle)
    case 'InvoiceInvitedPage': {
      const page = data as InvoiceInvitedPage
      const list = page.mch_invite_result_list ?? []
      return (
        list.length <= page.limit &&
        (!list.length || page.offset + list.length <= page.total_count) &&
        list.every((x) =>
          x.mch_invite_status === 'MCH_INVITE_SUCC'
            ? !!x.sub_mchid
            : !!x.invite_failed_code && !!x.invite_failed_reason,
        )
      )
    }
    case 'InvoiceMerchantStatus': {
      const mode = (data as InvoiceMerchantStatus).digital_tax_mode
      return (
        mode?.status !== 'ENABLED' ||
        !!(
          mode.billing_person_info?.length &&
          mode.billing_person_info.every((person) => person.id && person.name)
        )
      )
    }
    case 'InvoiceApplication': {
      const list = (data as InvoiceApplication).fapiao_information ?? []
      return (
        list.length === data.total_count &&
        unique(list.map((x) => x.fapiao_id)) &&
        list.every(validInfo)
      )
    }
    default:
      return true
  }
}

export function matchesInvoice(
  model: string,
  data: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const sub = (params.sub_mchid ?? params.sub_mch_code) as string | undefined
  function belongs(item: Record<string, unknown>) {
    return (
      matchesIdentity('partner', item, merchant.mchId, sub, merchant.appId) &&
      (item.sub_mch_code === undefined || item.sub_mch_code === sub) &&
      (item.fapiao_apply_id === undefined || item.fapiao_apply_id === params.fapiao_apply_id) &&
      (params.fapiao_id === undefined ||
        item.fapiao_id === undefined ||
        item.fapiao_id === params.fapiao_id)
    )
  }
  if (!belongs(data)) return false
  switch (model) {
    case 'InvoiceInvitedPage':
      return (
        data.limit === params.limit &&
        data.offset === params.offset &&
        ((data as InvoiceInvitedPage).mch_invite_result_list ?? []).every(
          (x) =>
            belongs(x) &&
            x.sub_mchid !== merchant.mchId &&
            x.mch_invite_status === params.mch_invite_status &&
            (params.invite_code === undefined || x.invite_code === params.invite_code),
        )
      )
    case 'InvoiceApplication':
      return ((data as InvoiceApplication).fapiao_information ?? []).every(belongs)
    case 'InvoiceTemplate':
      return data.card_appid === params.card_appid
    case 'InvoiceConfiguration':
      return ['callback_url', 'show_fapiao_cell', 'support_vat_fapiao'].every(
        (k) => params[k] === undefined || data[k] === params[k],
      )
    case 'InvoiceTitleUrl':
      return params.source !== 'WEB' || !!data.miniprogram_user_name
    default:
      return true
  }
}

/** 验签、校验结构和单号后，解密抬头与每张发票中的用户联系方式。 */
export function acceptInvoice(op: Operation, data: unknown, merchant: FieldDecryptor) {
  const buyers =
    op.result === 'InvoiceTitle'
      ? [data as InvoiceTitle]
      : ((data as InvoiceApplication).fapiao_information?.map((x) => x.buyer_information) ?? [])
  for (const buyer of buyers)
    for (const key of ['phone', 'email'] as const) {
      const cipher = buyer[key]
      if (cipher === undefined) continue
      const value = merchant.decryptText(op.id, cipher)
      if (!value.trim() || /[\p{Cc}]/u.test(value)) throw new ResponseValidationError(op.id)
      buyer[key] = value
    }
}
