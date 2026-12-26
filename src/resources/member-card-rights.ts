import { RequestValidationError } from '../core/errors.js'
import type { PartnerMemberCardRightsParams } from '../generated/models.js'
import { validMarketingImage } from './marketing.js'

/** 微信会员卡权益接口使用 Code，不接受名片会员的 user_card_code 和品牌 ID。 */
export function validateMemberCardRights(operation: string, params: Record<string, unknown>) {
  const {
    card_id,
    code,
    out_request_no,
    before_bonus_value: before,
    bonus_value: after,
    add_bonus_value: delta,
    member_price_word,
    fapiao_jump_word,
    guide,
  } = params as PartnerMemberCardRightsParams
  for (const [k, v] of Object.entries({ card_id, code })) {
    if (v === '.' || v === '..' || /[\s/\\\p{Cc}]/u.test(v))
      throw new RequestValidationError(operation, k)
  }
  if (!/^[A-Za-z0-9_|*-]+$/.test(out_request_no))
    throw new RequestValidationError(operation, 'out_request_no')
  if (
    [before, after, delta, member_price_word, fapiao_jump_word, guide].every((v) => v === undefined)
  )
    throw new RequestValidationError(operation, 'params', 'invalid_combination')
  if (
    before !== undefined &&
    after !== undefined &&
    delta !== undefined &&
    after - before !== delta
  )
    throw new RequestValidationError(operation, 'add_bonus_value', 'invalid_combination')
  if (guide && !validMarketingImage(guide.head_image_url))
    throw new RequestValidationError(operation, 'guide.head_image_url')
}
