import {
  brandMemberLaunch,
  brandMemberAttach,
  type BrandMemberPreAuthTokenParams,
  type BrandMemberLaunch,
  type PartnerClient,
} from 'wechatpay-next'

// 服务端核实当前用户的 OpenID、已授权的品牌和模板，返回短期调起参数。不要把商户密钥发给前端。
export async function prepareJoin(client: PartnerClient, input: BrandMemberPreAuthTokenParams) {
  const authorization = await client.brand.partner.cardMember.preAuthTokens.create(input)
  return brandMemberLaunch(authorization)
}

// 以下两个函数只接收调起参数，不依赖服务端运行时。请按渠道放入小程序或已配置 JS-SDK 的公众号页面。
// 用户直接退出组件时可能没有 extraData。完成回调仅用于触发服务端查卡。
export function openMiniappJoin(
  wx: { openBusinessView?: (input: BrandMemberLaunch & { complete: () => void }) => void },
  params: BrandMemberLaunch,
  query: () => void,
) {
  if (!wx.openBusinessView) throw new Error('请升级微信后再试')
  wx.openBusinessView({ ...params, complete: query })
}

// 公众号内先用 wx.checkJsApi 确认 openBusinessView 可用。
export function openH5Join(
  wx: {
    invoke: (api: 'openBusinessView', params: BrandMemberLaunch, callback: () => void) => void
  },
  params: BrandMemberLaunch,
  query: () => void,
) {
  wx.invoke('openBusinessView', params, query)
}

export async function checkMembership(
  client: PartnerClient,
  { brand_id, card_id, openid }: BrandMemberPreAuthTokenParams,
) {
  const { userCards } = client.brand.partner.cardMember
  for (let offset = 0; ;) {
    const { data = [], total_count } = await userCards.list({
      brand_id,
      openid,
      offset,
      limit: 20,
      user_card_state: 'EFFECTIVE',
    })
    const card = data.find((c) => c.card_id === card_id && c.user_card_state === 'EFFECTIVE')
    if (card) return card
    offset += data.length
    if (!data.length || offset >= total_count) return undefined
  }
}

// 开通名片，确认交易商户已绑定该品牌并获得用户授权后，将返回值放在原下单请求的 attach。
// 非 0 模板可能触发自动开卡。非微信支付订单的动态用 brand.partner.cardMember.userFeeds.create。
export function attachPoints(attach: string, card_id: string, points: number) {
  if (!Number.isSafeInteger(points) || points <= 0) throw new Error('积分数量不合法')
  return brandMemberAttach({ attach, cell: '1_' + points, card_id })
}
