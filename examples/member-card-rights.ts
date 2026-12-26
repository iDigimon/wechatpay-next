import type { PartnerClient, WeChatPay, MemberCardRightsParams } from 'wechatpay-next'

// 仅适用于微信会员卡 membercard-open。名片会员的积分同步使用 brand.partner.cardMember.userPoints.sync。
// 按创建商户、卡和请求单号持久化原账本快照并去重，断连时保留未决记录，不重复增减余额。
export async function updateCardPoints(
  client: WeChatPay | PartnerClient,
  card: Pick<MemberCardRightsParams, 'card_id' | 'code' | 'out_request_no'>,
  before: number,
  after: number,
  reserve: (request: MemberCardRightsParams) => Promise<boolean>,
) {
  const request = {
    ...card,
    before_bonus_value: before,
    bonus_value: after,
    add_bonus_value: after - before,
  }
  if (!(await reserve(structuredClone(request)))) throw new Error('请先核对原积分记录')
  await client.marketing.memberCardOpen.cards.codes.rights(request)
}
