import type { MerchantIdentity } from '../auth/merchant.js'
import { RequestValidationError } from '../core/errors.js'
import type { ComplaintMessage, ComplaintMessageAction } from '../generated/models.js'
import { matchesIdentity } from './identity.js'

// 用户点击的商户链接可包含查询参数，回调地址的校验规则不适用于此处。
function checkLink(operation: string, field: string, link: string) {
  if (!/^https:\/\/[^/?#\s]+/i.test(link) || /[\p{Cc}\\\s]/u.test(link) || !URL.canParse(link))
    throw new RequestValidationError(operation, field)
  const url = new URL(link)
  if (url.username || url.password) throw new RequestValidationError(operation, field)
}

/** 类型与内容互斥由生成模型约束，逐个核对各类控件的跳转地址。 */
function validateMessageLinks(operation: string, message: ComplaintMessage) {
  function control(path: string, action: ComplaintMessageAction) {
    if (action.action_type === 'ACTION_TYPE_JUMP_URL')
      checkLink(operation, path + '.action.jump_url', action.jump_url)
  }
  for (const [index, block] of message.blocks.entries()) {
    const path = 'message.blocks.' + index
    switch (block.type) {
      case 'BUTTON':
        control(path + '.button', block.button.action)
        break
      case 'LINK':
        control(path + '.link', block.link.action)
        break
      case 'FAQ_LIST':
        block.faq_list.faqs.forEach((item, i) => control(path + '.faq_list.faqs.' + i, item.action))
        break
      case 'BUTTON_GROUP':
        block.button_group.buttons.forEach((item, i) =>
          control(path + '.button_group.buttons.' + i, item.action),
        )
        break
    }
  }
}

export function validateComplaintAction(
  operation: string,
  values: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  // 退款审批只按投诉单号定位，请求体没有被诉商户号。
  const owner = values.complainted_mchid
  if (owner !== undefined && (owner === merchant.mchId) !== (merchant.role === 'merchant'))
    throw new RequestValidationError(operation, 'complainted_mchid', 'invalid_combination')
  for (const field of ['response_images', 'reject_media_list']) {
    const images = values[field]
    if (Array.isArray(images) && images.length > 4)
      throw new RequestValidationError(operation, field)
  }
  if ((values.jump_url === undefined) !== (values.jump_url_text === undefined))
    throw new RequestValidationError(operation, 'jump_url|jump_url_text', 'invalid_combination')
  if (typeof values.jump_url === 'string') checkLink(operation, 'jump_url', values.jump_url)
  if (values.message) validateMessageLinks(operation, values.message as ComplaintMessage)
}

/** 即时服务回复只要求返回 log_id。若额外回显商户、投诉单或幂等标识，也必须与请求一致。 */
export function matchesComplaintAction(
  value: Record<string, unknown>,
  params: Record<string, unknown>,
  merchant: MerchantIdentity,
) {
  const sub = merchant.role === 'partner' ? (params.complainted_mchid as string) : undefined
  return (
    matchesIdentity(merchant.role, value, merchant.mchId, sub, merchant.appId) &&
    ['complaint_id', 'complainted_mchid', 'idempotent_id'].every(
      (field) => value[field] === undefined || value[field] === params[field],
    )
  )
}
