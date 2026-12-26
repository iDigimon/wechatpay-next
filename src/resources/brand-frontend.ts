import { RequestValidationError } from '../core/errors.js'
import type { BrandMemberPreAuthToken } from '../generated/models.js'
import { paymentDateTime, validPathSegment } from './formats.js'
import { checkInput, hasOnlyDataFields } from './input.js'

export interface BrandMemberAttachParams {
  /** 原始下单附加数据，可为空。已有 cell、card_id 和 user_card_code 会造成歧义。 */
  attach?: string
  /** 裸动态值，模板编号与各变量以下划线连接，例如 1_400。 */
  cell: string
  /** 已生效的会员卡模板。使用非 0 模板下单可能在支付后自动开卡。 */
  card_id: string
  /** 商家分配的卡 Code。系统分配的模板不需要传入。 */
  user_card_code?: string
}

export type BrandMemberLaunch = {
  businessType: 'wxpayCardMember'
  /** 含短期授权凭证，勿写日志或缓存。 */
  queryString: string
}

export function validBrandCell(value: string) {
  return value.length <= 128 && /^\d{1,5}(?:_[^_&[\]\s\p{Cc}\p{Cs}]+)*$/u.test(value)
}

export function validMemberCode(value: unknown): value is string {
  return typeof value === 'string' && /^[!-~]{1,32}$/.test(value) && validPathSegment(value)
}

function validId(value: unknown) {
  return validMemberCode(value) && !/[&[\]]/.test(value)
}

/**
 * 保留现有 attach，并按微信支付约定拼接名片会员动态。请在获得授权后使用。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4015534755.md
 */
export function brandMemberAttach(params: BrandMemberAttachParams): string {
  const op = 'brandMemberAttach'
  if (!hasOnlyDataFields(params, ['attach', 'cell', 'card_id', 'user_card_code']))
    throw new RequestValidationError(op, 'params')
  const { attach = '', cell, card_id, user_card_code } = params
  if (
    typeof attach !== 'string' ||
    /[\p{Cc}\p{Cs}]|(?:^|&)(?:cell|card_id|user_card_code)=/u.test(attach)
  )
    throw new RequestValidationError(op, 'attach')
  if (typeof cell !== 'string' || !validBrandCell(cell))
    throw new RequestValidationError(op, 'cell')
  if (!validId(card_id)) throw new RequestValidationError(op, 'card_id')
  if (user_card_code !== undefined && !validId(user_card_code))
    throw new RequestValidationError(op, 'user_card_code')
  let value =
    attach +
    (!attach || attach.endsWith('&') ? '' : '&') +
    'cell=[' +
    cell +
    ']&card_id=[' +
    card_id +
    ']'
  if (user_card_code !== undefined) value += '&user_card_code=[' + user_card_code + ']'
  if (value.length > 128) throw new RequestValidationError(op, 'attach')
  return value
}

/**
 * 将预授权结果组装为小程序或公众号 H5 的 openBusinessView 参数。
 * 只在授权用户当前会话使用，实际入会结果以通知和查卡为准。
 * @see https://pay.weixin.qq.com/doc/v3/partner/4015273633.md
 * @see https://pay.weixin.qq.com/doc/v3/partner/4015331476.md
 */
export function brandMemberLaunch(authorization: BrandMemberPreAuthToken): BrandMemberLaunch {
  const op = 'brandMemberLaunch'
  try {
    checkInput(authorization)
    const { token, expire_time } = authorization
    if (typeof token !== 'string' || !/^[!-~]{1,32}$/.test(token))
      throw new RequestValidationError(op, 'token')
    if (
      typeof expire_time !== 'string' ||
      !paymentDateTime(expire_time) ||
      Date.parse(expire_time) <= Date.now()
    )
      throw new RequestValidationError(op, 'expire_time')
    return {
      businessType: 'wxpayCardMember',
      queryString: 'token=' + encodeURIComponent(token) + '&scene=CARD_MEMBER',
    }
  } catch (error) {
    if (error instanceof RequestValidationError) throw error
    throw new RequestValidationError(op, 'authorization')
  }
}
